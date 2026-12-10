"use client";

import { useGame } from "@/lib/game/store";
import { vibrate } from "./meta";

export function InteractPrompt({ raised }: { raised: boolean }) {
  // Selector returns a primitive, so it re-evaluates on px/pz/facing/room changes but only re-renders when the label changes.
  const label = useGame((s) => {
    if (s.dialogue || s.phoneOpen || s.screen !== "play") return null;
    const t = s.facingTarget();
    if (!t) return null;
    return t.kind === "npc" ? `Talk to ${t.npc.name}` : t.hotspot.label;
  });
  const interact = useGame((s) => s.interact);
  if (!label) return null;
  return (
    <div
      className="pointer-events-none absolute inset-x-0 flex justify-center px-4"
      style={{ bottom: `calc(max(env(safe-area-inset-bottom), 12px) + ${raised ? 172 : 28}px)` }}
    >
      <button
        key={label}
        type="button"
        onClick={() => {
          vibrate(8);
          interact();
        }}
        className="btn pointer-events-auto a-pop flex max-w-full items-center gap-2.5 !rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[#161a24]"
      >
        <span className="a-glow flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#161a24] bg-[#ff3b5c] font-pixel text-base font-bold text-white">
          A
        </span>
        <span className="truncate text-[15px] font-extrabold">{label}</span>
      </button>
    </div>
  );
}
