import { NextResponse } from "next/server";
import { fallbackEvent } from "@/lib/game/chaos-fallback";
import { generateChaosEvent, type EventRequest } from "@/lib/game/chaos-generate";

export const maxDuration = 30;

const str = (v: unknown, n: number, d = "") => (typeof v === "string" ? v.slice(0, n) : d);
const num = (v: unknown, lo: number, hi: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d;
const strs = (v: unknown, max: number, len: number) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(-max).map((x) => x.slice(0, len)) : [];

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    const text = await request.text();
    if (text.length > 20000) return NextResponse.json({ error: "too large" }, { status: 413 });
    body = JSON.parse(text || "{}");
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const scenarioId = str(body.scenarioId, 64).replace(/[^a-z0-9-]/gi, "");
  if (!scenarioId) return NextResponse.json({ error: "scenarioId required" }, { status: 400 });
  const s = (body.stats ?? {}) as Record<string, unknown>;
  const req: EventRequest = {
    scenarioId,
    day: num(body.day, 1, 30, 1),
    slot: num(body.slot, 0, 3, 0),
    stats: {
      stock: num(s.stock, 0, 100, 50),
      reputation: num(s.reputation, 0, 100, 50),
      board: num(s.board, 0, 100, 50),
      sanity: num(s.sanity, 0, 100, 50),
    },
    flags: strs(body.flags, 30, 40),
    history: strs(body.history, 6, 80),
    ceo: str(body.ceo, 60, "The CEO"),
    company: str(body.company, 60, "The Company"),
  };
  try {
    const result = await generateChaosEvent(req);
    return NextResponse.json({ dialogue: result.dialogue, source: result.source });
  } catch {
    return NextResponse.json({ dialogue: fallbackEvent({ id: scenarioId, ceo: req.ceo, company: req.company }, req.day), source: "fallback" });
  }
}
