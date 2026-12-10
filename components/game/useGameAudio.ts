"use client";

import { sfx } from "@/lib/game/sfx";
import { useGame } from "@/lib/game/store";
import { useEffect } from "react";

export function useGameAudio() {
  useEffect(() => {
    const unlock = () => {
      if (!sfx.isMuted()) sfx.select();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    const unsub = useGame.subscribe((s, p) => {
      if (s.room !== p.room && p.room) sfx.warp();
      else if (s.px !== p.px || s.pz !== p.pz) sfx.step();
      if (s.dialogue && (!p.dialogue || s.dialogue.node !== p.dialogue.node)) sfx.open();
      if (s.phoneOpen && !p.phoneOpen) sfx.open();
      if (s.myPosts.length > p.myPosts.length) sfx.chirp();
      if (s.toasts.length > p.toasts.length) {
        const e = s.toasts[s.toasts.length - 1].effects ?? {};
        const net = Object.values(e).reduce((a, b) => a + (b ?? 0), 0);
        if (Object.keys(e).length) (net >= 0 ? sfx.good : sfx.bad)();
      }
      if (s.screen === "intro" && p.screen !== "intro") sfx.day();
      if (s.screen === "ending" && p.screen !== "ending") sfx.ending();
    });
    return () => {
      unsub();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);
}
