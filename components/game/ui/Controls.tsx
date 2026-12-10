"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useGame } from "@/lib/game/store";
import type { Dir } from "@/lib/game/types";
import { vibrate } from "./meta";
import { input, useUi } from "./uiStore";

const KEY_DIR: Record<string, Dir> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right",
};
const INTERACT = new Set([" ", "Enter", "e", "E", "z", "Z"]);
const STEP_MS = 60; // fast poll when starting from standstill or retrying a blocked tile

/** Keyboard + movement loop. Always mounted during play. */
export function useControls() {
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const s = useGame.getState();
      if (s.screen !== "play" || useUi.getState().menuOpen) return;
      const dir = KEY_DIR[e.key];
      if (dir) {
        e.preventDefault();
        if (!input.keys.includes(dir)) input.keys.push(dir);
        if (!s.dialogue && !s.phoneOpen && !s.moving) {
          if (!s.move(dir)) s.face(dir);
        }
        return;
      }
      if (INTERACT.has(e.key)) {
        e.preventDefault();
        if (!e.repeat && !s.dialogue && !s.phoneOpen) s.interact();
        return;
      }
      if (e.repeat) return;
      if ((e.key === "p" || e.key === "P" || e.key === "c" || e.key === "C") && !s.dialogue) s.setPhone(!s.phoneOpen);
      else if (e.key === "Escape") {
        if (s.phoneOpen) s.setPhone(false);
        else if (!s.dialogue) useUi.getState().setMenu(true);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      const dir = KEY_DIR[e.key];
      if (dir) input.keys = input.keys.filter((k) => k !== dir);
    };
    const clear = () => {
      input.keys = [];
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);

    let raf = 0;
    let last = -Infinity;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dir = input.touch ?? input.keys[input.keys.length - 1];
      if (!dir) return;
      const s = useGame.getState();
      if (s.screen !== "play" || s.dialogue || s.phoneOpen || s.moving || useUi.getState().menuOpen) return;
      if (t - last < STEP_MS) return;
      last = t;
      if (!s.move(dir)) s.face(dir);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
      input.keys = [];
      input.touch = null;
    };
  }, []);
}

/** On-screen D-pad + A/B for touch / small screens. */
export function TouchControls() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-safe pl-safe pr-safe a-up">
      <DPad />
      <ActionButtons />
    </div>
  );
}

function DPad() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Dir | null>(null);

  useEffect(() => () => {
    input.touch = null;
  }, []);

  const update = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let dir: Dir | null = null;
    if (Math.hypot(dx, dy) > 10) dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    if (dir !== input.touch && dir) vibrate(4);
    input.touch = dir;
    setActive(dir);
  };
  const end = () => {
    input.touch = null;
    setActive(null);
  };

  const arm = (dir: Dir, cls: string, Icon: typeof ChevronUp) => (
    <div
      className={`absolute flex items-center justify-center bg-[#2a2f3d] text-white/80 transition-transform duration-75 ${cls} ${
        active === dir ? "scale-95 bg-[#161a24] text-[#ffcf3f]" : ""
      }`}
    >
      <Icon className="h-7 w-7" strokeWidth={3.5} />
    </div>
  );

  return (
    <div
      ref={ref}
      className="pointer-events-auto relative mb-2 h-[144px] w-[144px] touch-none select-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => e.buttons && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* outline/shadow cross */}
      <div className="absolute left-1/3 top-0 h-full w-1/3 translate-y-[5px] rounded-xl bg-[#0a0c12]" />
      <div className="absolute left-0 top-1/3 h-1/3 w-full translate-y-[5px] rounded-xl bg-[#0a0c12]" />
      <div className="absolute left-1/3 top-0 h-full w-1/3 rounded-xl border-[3px] border-[#0a0c12] bg-[#2a2f3d]" />
      <div className="absolute left-0 top-1/3 h-1/3 w-full rounded-xl border-[3px] border-[#0a0c12] bg-[#2a2f3d]" />
      {arm("up", "left-1/3 top-[3px] h-1/3 w-1/3 rounded-t-lg", ChevronUp)}
      {arm("down", "bottom-[3px] left-1/3 h-1/3 w-1/3 rounded-b-lg", ChevronDown)}
      {arm("left", "left-[3px] top-1/3 h-1/3 w-1/3 rounded-l-lg", ChevronLeft)}
      {arm("right", "right-[3px] top-1/3 h-1/3 w-1/3 rounded-r-lg", ChevronRight)}
      <div className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1b1f2a] shadow-[inset_0_2px_4px_rgba(0,0,0,.6)]" />
    </div>
  );
}

function ActionButtons() {
  const interact = useGame((s) => s.interact);
  const setPhone = useGame((s) => s.setPhone);
  const [pressed, setPressed] = useState<"a" | "b" | null>(null);

  const btn = (id: "a" | "b", label: string, caption: string, size: string, color: string, onPress: () => void) => (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        aria-label={caption}
        onPointerDown={(e) => {
          e.preventDefault();
          setPressed(id);
          vibrate(8);
          onPress();
        }}
        onPointerUp={() => setPressed(null)}
        onPointerLeave={() => setPressed(null)}
        onPointerCancel={() => setPressed(null)}
        onContextMenu={(e) => e.preventDefault()}
        className={`pointer-events-auto flex touch-none select-none items-center justify-center rounded-full border-[3px] border-[#0a0c12] font-pixel font-bold text-white transition-all duration-75 ${size} ${
          pressed === id ? "translate-y-[4px] shadow-[0_1px_0_#0a0c12]" : "shadow-[0_5px_0_#0a0c12]"
        }`}
        style={{ background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,.35), transparent 45%), ${color}` }}
      >
        {label}
      </button>
      <span className="rounded-full bg-black/40 px-2 text-[10px] font-black uppercase tracking-widest text-white/90">{caption}</span>
    </div>
  );

  return (
    <div className="relative mb-2 flex h-[150px] w-[160px] items-end">
      <div className="absolute bottom-3 left-0">{btn("b", "B", "Chirp", "h-14 w-14 text-xl", "#3b82f6", () => setPhone(true))}</div>
      <div className="absolute bottom-[54px] right-0">{btn("a", "A", "Action", "h-[76px] w-[76px] text-3xl", "#ff3b5c", interact)}</div>
    </div>
  );
}
