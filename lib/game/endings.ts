import type { EndingAxis, Ending, Scenario, StatKey, Stats } from "./types";

// Combinatorial ending engine.
//
// An ending is the combination of:
//   1. one band per ending axis (first matching band wins, the last band is the fallback), and
//   2. a "signature combo": none, one, or the first two present signature flags (in declared order).
//
// Ending id:  `${scenario.id}:${bandIndexes.join("-")}:${topTwoPresentSignatureFlags.join(",")}`
// Ending number: 1-based mixed-radix index over (axis bands x signature combos), stable per id.
//
// Band matching:
//   - `stat` + `min`/`max` (inclusive). If `stat` is omitted but the axis id is a stat key, that stat is used.
//   - `flag` supports a tiny expression language: "a+b" (all of), "!a" (not a), e.g. "rumor_sued+!keynote_hit".
//   - A band with both stat and flag needs both. A band with neither always matches (fallback).
//
// Epilogue convention (no type changes): an axis whose id starts with "_" (e.g. "_epilogue") is NOT part of the
// combinatorics. Every one of its bands whose flag matches adds its `line` to the epilogue (max 4), and its
// `label` is used as the display name of that flag in titles.

const STAT_KEYS: StatKey[] = ["stock", "reputation", "board", "sanity"];
const MAX_EPILOGUES = 4;

const NOUNS = ["Era", "Gambit", "Saga", "Reign", "Legacy", "Comeback", "Chapter", "Playbook", "Encore", "Arc", "Finale", "Doctrine"];
const TEMPLATES: ((a: string, b: string, c: string, n: string) => string)[] = [
  (a, _b, _c, n) => `The ${a} ${n}`,
  (a, b) => `${a}, ${b}`,
  (a, b, c) => `${a}, ${b} and ${c}`,
  (_a, b, _c, n) => `${b}: A ${n}`,
  (a, b) => `${a} but ${b}`,
  (a, b, c, n) => `The ${c} ${n}, ${a} Edition`,
  (a, b) => `Somehow ${a}, Mostly ${b}`,
  (a, _b, c) => `${a} Meets ${c}`,
  (a, _b, _c, n) => `${n} of the ${a}`,
  (a, b, c) => `${c}. ${a}. ${b}.`,
];

function isMeta(axis: EndingAxis) {
  return axis.id.startsWith("_");
}

function matchFlagExpr(expr: string, flags: string[]) {
  return expr
    .split("+")
    .map((t) => t.trim())
    .filter(Boolean)
    .every((t) => (t.startsWith("!") ? !flags.includes(t.slice(1)) : flags.includes(t)));
}

type Band = EndingAxis["bands"][number];

function bandMatches(axis: EndingAxis, band: Band, stats: Stats, flags: string[]) {
  const stat = band.stat ?? (STAT_KEYS.includes(axis.id as StatKey) ? (axis.id as StatKey) : undefined);
  if (stat && (band.min !== undefined || band.max !== undefined)) {
    const v = stats[stat];
    if (band.min !== undefined && v < band.min) return false;
    if (band.max !== undefined && v > band.max) return false;
  }
  if (band.flag && !matchFlagExpr(band.flag, flags)) return false;
  return true;
}

function bandIndex(axis: EndingAxis, stats: Stats, flags: string[]) {
  const i = axis.bands.findIndex((b) => bandMatches(axis, b, stats, flags));
  return i === -1 ? axis.bands.length - 1 : i;
}

function comboCount(n: number) {
  return 1 + n + (n * (n - 1)) / 2;
}

// none = 0; single flag i = 1 + i; pair (i < j) = 1 + n + rank of (i, j) in lexicographic order
function comboIndex(n: number, present: number[]) {
  if (present.length === 0) return 0;
  if (present.length === 1) return 1 + present[0];
  const [i, j] = present;
  const before = i * n - (i * (i + 1)) / 2; // pairs whose first element is < i
  return 1 + n + before + (j - i - 1);
}

function humanize(flag: string) {
  return flag
    .split(/[_-]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

// small deterministic PRNG so titles vary per ending but stay stable
function seeded(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

function axes(scenario: Scenario) {
  return scenario.endingAxes.filter((a) => !isMeta(a) && a.bands.length > 0);
}

function flagLabel(scenario: Scenario, flag: string) {
  for (const a of scenario.endingAxes.filter(isMeta)) {
    const b = a.bands.find((x) => x.flag === flag);
    if (b) return b.label;
  }
  return humanize(flag);
}

export function endingCount(scenario: Scenario): number {
  const product = axes(scenario).reduce((n, a) => n * a.bands.length, 1);
  return product * comboCount(scenario.signatureFlags.length);
}

export function computeEnding(scenario: Scenario, stats: Stats, flags: string[]): Ending {
  const real = axes(scenario);
  const idx = real.map((a) => bandIndex(a, stats, flags));
  const sig = scenario.signatureFlags;
  const presentIdx = sig.map((f, i) => (flags.includes(f) ? i : -1)).filter((i) => i >= 0);
  const topTwo = presentIdx.slice(0, 2);

  // mixed-radix index: axes in declared order, then the signature combo as the least significant digit
  let n = 0;
  real.forEach((a, k) => {
    n = n * a.bands.length + idx[k];
  });
  n = n * comboCount(sig.length) + comboIndex(sig.length, topTwo);
  const number = n + 1;
  const total = endingCount(scenario);

  // title
  const rand = seeded(number + scenario.id.length * 7919);
  const labels = real.map((a, k) => a.bands[idx[k]].label);
  const pool = [...labels];
  const pick = () => (pool.length ? pool.splice(Math.floor(rand() * pool.length), 1)[0] : "Unknown");
  const a = pick();
  const b = pick();
  const c = pick();
  const noun = NOUNS[Math.floor(rand() * NOUNS.length)];
  let title = TEMPLATES[Math.floor(rand() * TEMPLATES.length)](a, b, c, noun);
  if (topTwo.length) title += ` (${flagLabel(scenario, sig[topTwo[0]])})`;

  // epilogue lines
  const lines = real.map((ax, k) => ax.bands[idx[k]].line);
  const extra: string[] = [];
  for (const meta of scenario.endingAxes.filter(isMeta)) {
    for (const band of meta.bands) {
      if (band.flag && matchFlagExpr(band.flag, flags) && !extra.includes(band.line)) extra.push(band.line);
    }
  }
  lines.push(...extra.slice(0, MAX_EPILOGUES));

  // score: weighted stats + bonuses for "best band" outcomes on flag-driven axes
  const weighted = stats.stock * 0.3 + stats.reputation * 0.25 + stats.board * 0.25 + stats.sanity * 0.2;
  const flagAxisBonus = real.reduce((s, ax, k) => {
    const flagDriven = ax.bands.some((bd) => bd.flag) && !ax.bands.some((bd) => bd.stat);
    return flagDriven && idx[k] < ax.bands.length - 1 ? s + 4 : s;
  }, 0);
  const score = Math.max(0, Math.min(100, Math.round(weighted + flagAxisBonus + presentIdx.length)));

  const id = `${scenario.id}:${idx.join("-")}:${topTwo.map((i) => sig[i]).join(",")}`;
  return { id, number, total, title, lines, stats, score };
}
