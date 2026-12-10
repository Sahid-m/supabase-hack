"use client";

import { clearSave, upsertSave } from "@/lib/game/online";
import { useGame } from "@/lib/game/store";
import { useEffect, useRef } from "react";

/** Automatically persists progress to Supabase `game_saves` when signed in. */
export function CloudSaveSync() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsub = useGame.subscribe((s, p) => {
      if (!s.scenario) return;
      if (s.screen === "ending" && p.screen !== "ending") {
        clearSave(s.scenario.id).catch(() => {});
        return;
      }
      if (s.screen !== "play") return;
      const changed =
        s.day !== p.day ||
        s.slot !== p.slot ||
        s.room !== p.room ||
        s.flags.length !== p.flags.length ||
        s.history.length !== p.history.length;
      if (!changed) return;
      if (timer.current) clearTimeout(timer.current);
      const snap = {
        scenario_id: s.scenario.id,
        day: s.day,
        slot: s.slot,
        room: s.room,
        px: s.px,
        pz: s.pz,
        stats: s.stats,
        flags: s.flags,
      };
      timer.current = setTimeout(() => {
        upsertSave(snap).catch(() => {});
      }, 600);
    });
    return () => {
      unsub();
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return null;
}
