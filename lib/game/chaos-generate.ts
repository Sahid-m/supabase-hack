// Server-only: LLM chaos-event generation (Vercel AI SDK + AI Gateway) with procedural fallback.
import { generateText, Output } from "ai";
import { z } from "zod";
import { fallbackEvent } from "./chaos-fallback";
import { adminClient, randomSourceTitles, refreshSources, type SourceSnippet } from "./sources";
import type { Choice, Dialogue, DialogueNode, Effects, StatKey } from "./types";

export const CHAOS_MODEL = process.env.CHAOS_MODEL ?? "anthropic/claude-haiku-4.5";
const STAT_KEYS: StatKey[] = ["stock", "reputation", "board", "sanity"];

export type EventRequest = {
  scenarioId: string;
  day: number;
  slot: number;
  stats: Record<StatKey, number>;
  flags: string[];
  history: string[];
  ceo: string;
  company: string;
};

const schema = z.object({
  nodes: z
    .array(
      z.object({
        id: z.string().describe("short node id like n0, n1"),
        speaker: z.string().describe('"Breaking News", "Narrator", or a parody NPC name'),
        text: z.string().describe("max 160 chars, punchy satire"),
        choices: z
          .array(
            z.object({
              text: z.string().describe("max 60 chars"),
              effects: z.object({
                stock: z.number().optional(),
                reputation: z.number().optional(),
                board: z.number().optional(),
                sanity: z.number().optional(),
              }),
              setFlags: z.array(z.string()).optional().describe('snake_case flags prefixed "chaos_"'),
              chirp: z.string().optional().describe("optional short social post auto-posted by the CEO"),
              next: z.string().optional().describe("id of another node in this event; omit to end"),
            }),
          )
          .min(2)
          .max(3),
      }),
    )
    .min(1)
    .max(3),
});

const clampDelta = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? Math.max(-15, Math.min(15, Math.round(n))) : 0);
const str = (s: unknown, n: number) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, n) : "");
const flagify = (f: string) => {
  const base = f.toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/^chaos_/, "").slice(0, 40);
  return base ? `chaos_${base}` : "";
};

/** Strip unknown keys, clamp effects, verify links, assign a unique id. */
export function sanitizeDialogue(raw: z.infer<typeof schema>): Dialogue | null {
  const nodesIn = raw.nodes.slice(0, 3);
  const ids = new Set(nodesIn.map((n) => str(n.id, 20)).filter(Boolean));
  const nodes: Record<string, DialogueNode> = {};
  for (const n of nodesIn) {
    const id = str(n.id, 20);
    if (!id || nodes[id]) continue;
    const choices: Choice[] = n.choices.slice(0, 3).map((c) => {
      const effects: Effects = {};
      for (const k of STAT_KEYS) {
        const d = clampDelta(c.effects?.[k]);
        if (d) effects[k] = d;
      }
      const setFlags = (c.setFlags ?? []).map(flagify).filter(Boolean).slice(0, 2);
      const chirp = str(c.chirp, 140);
      const next = c.next && ids.has(c.next) && c.next !== id ? c.next : undefined;
      return {
        text: str(c.text, 80) || "Shrug",
        effects,
        ...(setFlags.length ? { setFlags } : {}),
        ...(chirp ? { chirp } : {}),
        ...(next ? { next } : {}),
      };
    });
    if (choices.length < 2) return null;
    nodes[id] = { id, speaker: str(n.speaker, 40) || "Breaking News", text: str(n.text, 200), choices };
  }
  const start = Object.keys(nodes)[0];
  if (!start || !nodes[start].text) return null;
  return { id: `chaos-${Math.random().toString(36).slice(2, 10)}`, start, nodes };
}

const withTimeout = <T,>(p: Promise<T>, ms: number, fallback: T): Promise<T> =>
  Promise.race([p.catch(() => fallback), new Promise<T>((r) => setTimeout(() => r(fallback), ms))]);

const SLOTS = ["morning", "afternoon", "evening", "night"];

export async function generateWithLLM(req: EventRequest, sources: SourceSnippet[]): Promise<Dialogue | null> {
  const chatter = sources.map((s) => `- ${s.title.slice(0, 160)}`).join("\n") || "- (no chatter available)";
  const system = [
    "You write surprise 'chaos events' for CEO Simulator, a Pokemon-style satirical parody game about tech CEOs.",
    "Style: short, punchy, absurd corporate satire, like a breaking-news chyron or a panicked staffer.",
    "Rules: use ONLY parody names (the CEO and company given, invented NPCs/companies like 'Macrohard', 'Senator Grumbles'). Never use real people's or real companies' names.",
    "No sexual or relationship allegations about anyone, nothing hateful, no slurs, no real-world tragedies.",
    "Use the real internet chatter only as loose inspiration: paraphrase the theme, never quote it, never mention usernames or sites.",
    "Output 1-3 nodes. Node text <= 160 chars. Each node has 2-3 choices with clearly different tradeoffs.",
    "Effects are stat deltas between -15 and 15 using only keys stock, reputation, board, sanity; good choices cost something.",
    "Optional setFlags must be snake_case starting with chaos_. Optional chirp is a short in-character social post. Use next to link to another node id.",
  ].join("\n");
  const prompt = [
    `CEO: ${req.ceo} of ${req.company}. Scenario: ${req.scenarioId}. Day ${req.day}, ${SLOTS[req.slot] ?? "morning"}.`,
    `Stats (0-100): ${STAT_KEYS.map((k) => `${k} ${req.stats[k]}`).join(", ")}.`,
    `Flags: ${req.flags.join(", ") || "none"}.`,
    `Recent player choices: ${req.history.map((h) => `"${h}"`).join("; ") || "none"}.`,
    `Real internet chatter about this topic (inspiration only):\n${chatter}`,
    "Write ONE fresh chaos event that reacts to the current situation. Surprise the player.",
  ].join("\n");
  const { output } = await generateText({
    model: CHAOS_MODEL,
    output: Output.object({ schema }),
    system,
    prompt,
    temperature: 1,
    maxOutputTokens: 900,
    abortSignal: AbortSignal.timeout(12000),
  });
  return output ? sanitizeDialogue(output) : null;
}

export type EventResult = { dialogue: Dialogue; source: "llm" | "fallback"; error?: string };

/** Full pipeline: refresh sources (<=4s), pick chatter, LLM (<=12s), store, fallback on any failure. */
export async function generateChaosEvent(req: EventRequest): Promise<EventResult> {
  await withTimeout(refreshSources(req.scenarioId), 4000, null);
  const sources = await withTimeout(randomSourceTitles(req.scenarioId, 6), 2000, [] as SourceSnippet[]);
  let dialogue: Dialogue | null = null;
  let error: string | undefined;
  try {
    dialogue = await generateWithLLM(req, sources);
    if (!dialogue) error = "invalid dialogue";
  } catch (e) {
    error = e instanceof Error ? e.message.slice(0, 300) : String(e);
  }
  if (!dialogue) return { dialogue: fallbackEvent({ id: req.scenarioId, ceo: req.ceo, company: req.company }, req.day), source: "fallback", error };
  const db = adminClient();
  if (db) {
    await withTimeout(
      Promise.resolve(
        db.from("chaos_events").insert({ scenario_id: req.scenarioId, day: req.day, payload: dialogue, source_ids: sources.map((s) => s.id) }),
      ).then(() => null),
      2000,
      null,
    );
  }
  return { dialogue, source: "llm" };
}
