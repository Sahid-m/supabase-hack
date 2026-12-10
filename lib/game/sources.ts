// Server-only: scrapes public chatter (Hacker News Algolia + Reddit search JSON) about each
// scenario's topic into Supabase `source_posts`. Never import this from client components.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SCENARIO_QUERIES: Record<string, string[]> = {
  "leather-jacket": ["nvidia jensen huang", "nvidia gpu export ban", "nvidia keynote"],
  "board-coup": ["openai board altman fired", "sam altman ousted", "openai board"],
  "bird-app": ["twitter musk layoffs", "musk buys twitter", "twitter blue checkmark"],
  "bank-run": ["ftx collapse sbf", "ftx bankruptcy", "crypto exchange bank run"],
  metaverse: ["meta metaverse legs", "zuckerberg metaverse", "horizon worlds"],
};

const UA = "CEOSimulatorParodyGame/1.0 (hackathon project; contact: sahidmunjavar.s@gmail.com)";
const STALE_MS = 6 * 60 * 60 * 1000;

export function adminClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

type Row = {
  scenario_id: string;
  source: "reddit" | "hn";
  external_id: string;
  title: string;
  body: string | null;
  url: string | null;
  score: number;
  created_at: string | null;
  fetched_at: string;
};

const cut = (s: unknown, n: number) => (typeof s === "string" ? s.slice(0, n) : null);

async function getJson(url: string, ms = 5000): Promise<unknown> {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function fetchHN(scenarioId: string, q: string, now: string): Promise<Row[]> {
  const data = (await getJson(
    `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&hitsPerPage=20`,
  )) as { hits?: Record<string, unknown>[] };
  return (data.hits ?? [])
    .filter((h) => typeof h.title === "string" && h.objectID)
    .map((h) => ({
      scenario_id: scenarioId,
      source: "hn" as const,
      external_id: String(h.objectID).slice(0, 100),
      title: cut(h.title, 500)!,
      body: cut(h.story_text, 4000),
      url: cut(h.url, 2000) ?? `https://news.ycombinator.com/item?id=${h.objectID}`,
      score: Number(h.points) || 0,
      created_at: typeof h.created_at === "string" ? h.created_at : null,
      fetched_at: now,
    }));
}

async function fetchReddit(scenarioId: string, q: string, now: string): Promise<Row[]> {
  const data = (await getJson(
    `https://www.reddit.com/search.json?q=${encodeURIComponent(q)}&sort=top&t=all&limit=20&raw_json=1`,
  )) as { data?: { children?: { data: Record<string, unknown> }[] } };
  return (data.data?.children ?? [])
    .map((c) => c.data)
    .filter((p) => typeof p.title === "string" && p.id && !p.over_18)
    .map((p) => ({
      scenario_id: scenarioId,
      source: "reddit" as const,
      external_id: String(p.id).slice(0, 100),
      title: cut(p.title, 500)!,
      body: cut(p.selftext, 4000) || null,
      url: typeof p.permalink === "string" ? `https://www.reddit.com${p.permalink}`.slice(0, 2000) : null,
      score: Number(p.score) || 0,
      created_at: typeof p.created_utc === "number" ? new Date(p.created_utc * 1000).toISOString() : null,
      fetched_at: now,
    }));
}

export type RefreshResult = { skipped: boolean; hn: number; reddit: number; errors: string[] };

/** Scrape fresh chatter for a scenario unless the newest row is younger than 6h. */
export async function refreshSources(scenarioId: string, force = false): Promise<RefreshResult> {
  const result: RefreshResult = { skipped: false, hn: 0, reddit: 0, errors: [] };
  const queries = SCENARIO_QUERIES[scenarioId];
  const db = adminClient();
  if (!queries || !db) return { ...result, skipped: true, errors: [!db ? "no supabase admin env" : "unknown scenario"] };

  if (!force) {
    const { data } = await db
      .from("source_posts")
      .select("fetched_at")
      .eq("scenario_id", scenarioId)
      .order("fetched_at", { ascending: false })
      .limit(1);
    const newest = data?.[0]?.fetched_at;
    if (newest && Date.now() - new Date(newest).getTime() < STALE_MS) return { ...result, skipped: true };
  }

  const now = new Date().toISOString();
  const jobs = queries.flatMap((q) => [fetchHN(scenarioId, q, now), fetchReddit(scenarioId, q, now)]);
  const settled = await Promise.allSettled(jobs);
  const byKey = new Map<string, Row>();
  for (const s of settled) {
    if (s.status === "rejected") {
      result.errors.push(String(s.reason?.message ?? s.reason).slice(0, 200));
      continue;
    }
    for (const r of s.value) byKey.set(`${r.source}:${r.external_id}`, r);
  }
  const rows = [...byKey.values()];
  if (!rows.length) return result;
  const { error } = await db.from("source_posts").upsert(rows, { onConflict: "scenario_id,source,external_id" });
  if (error) {
    result.errors.push(error.message);
    return result;
  }
  result.hn = rows.filter((r) => r.source === "hn").length;
  result.reddit = rows.filter((r) => r.source === "reddit").length;
  return result;
}

export type SourceSnippet = { id: number; source: string; title: string };

/** Pick n random stored titles for a scenario (from the 200 most recent/top rows). */
export async function randomSourceTitles(scenarioId: string, n = 6): Promise<SourceSnippet[]> {
  const db = adminClient();
  if (!db) return [];
  const { data, error } = await db
    .from("source_posts")
    .select("id, source, title")
    .eq("scenario_id", scenarioId)
    .order("score", { ascending: false })
    .limit(200);
  if (error || !data) return [];
  const pool = [...data] as SourceSnippet[];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
