"use client";

// Invisible director that drops random "chaos events" (LLM-generated from real internet chatter,
// procedural fallback) into the run. Mount once inside the game; renders nothing.
import { useEffect, useRef } from "react";
import { fallbackEvent } from "@/lib/game/chaos-fallback";
import { useGame } from "@/lib/game/store";
import type { Dialogue } from "@/lib/game/types";

const CHANCE = 0.55;
const MAX_PER_DAY = 3;
const DELAY_MS = 900;
const STEP_TRIGGER = 14;

type GameSnap = ReturnType<typeof useGame.getState>;

async function fetchEvent(s: GameSnap): Promise<Dialogue> {
  const sc = s.scenario!;
  try {
    const res = await fetch("/api/game/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scenarioId: sc.id, day: s.day, slot: s.slot, stats: s.stats, flags: s.flags.slice(-30),
        history: s.history.slice(-6), ceo: sc.ceo, company: sc.company,
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as { dialogue?: Dialogue };
    if (!json.dialogue?.nodes?.[json.dialogue.start]) throw new Error("bad dialogue");
    return json.dialogue;
  } catch {
    return fallbackEvent(sc, s.day);
  }
}

export default function ChaosDirector() {
  const prefetched = useRef<{ scenarioId: string; dialogue: Dialogue } | null>(null);
  const inflight = useRef(false);
  const pending = useRef(false);
  const perDay = useRef<{ key: string; count: number }>({ key: "", count: 0 });
  const steps = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const prefetch = () => {
      const s = useGame.getState();
      if (!s.scenario || inflight.current) return;
      if (prefetched.current?.scenarioId === s.scenario.id) return;
      const scenarioId = s.scenario.id;
      inflight.current = true;
      fetchEvent(s)
        .then((dialogue) => {
          if (useGame.getState().scenario?.id === scenarioId) prefetched.current = { scenarioId, dialogue };
        })
        .finally(() => {
          inflight.current = false;
        });
    };

    const tryFire = () => {
      const s = useGame.getState();
      if (!pending.current || !s.scenario || s.screen !== "play" || s.dialogue || s.phoneOpen || timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        const now = useGame.getState();
        if (!pending.current || !now.scenario || now.screen !== "play" || now.dialogue || now.phoneOpen) return;
        const ready = prefetched.current?.scenarioId === now.scenario.id ? prefetched.current.dialogue : null;
        const dialogue = ready ?? fallbackEvent(now.scenario, now.day);
        prefetched.current = null;
        pending.current = false;
        perDay.current.count += 1;
        now.injectDialogue(dialogue, true);
        prefetch();
      }, DELAY_MS);
    };

    const unsub = useGame.subscribe((s, prev) => {
      if (!s.scenario) {
        prefetched.current = null;
        pending.current = false;
        return;
      }
      if (s.scenario.id !== prev.scenario?.id) {
        prefetched.current = null;
        pending.current = false;
      }
      const dayKey = `${s.scenario.id}:${s.day}`;
      if (perDay.current.key !== dayKey) perDay.current = { key: dayKey, count: 0 };
      if (s.screen === "play") prefetch();

      if (s.screen === "play" && prev.screen === "play" && s.day === prev.day && !pending.current) {
        const stepped = s.px !== prev.px || s.pz !== prev.pz;
        if (stepped) steps.current += 1;
        const walkHit = stepped && steps.current % STEP_TRIGGER === 0;
        const slotAdvanced = s.slot > prev.slot;
        const thirdChoice = s.history.length > prev.history.length && s.history.length % 3 === 0;
        if ((walkHit || slotAdvanced || thirdChoice) && perDay.current.count < MAX_PER_DAY && Math.random() < CHANCE) {
          pending.current = true;
        }
      }
      if (s.screen !== "play") pending.current = false;
      tryFire();
    });

    return () => {
      unsub();
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
    };
  }, []);

  return null;
}
