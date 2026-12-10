"use client";

import { useEffect } from "react";
import { useGame, type Toast } from "@/lib/game/store";
import { useMedia } from "./useMedia";
import { STAT_FULL, STAT_META, effectEntries } from "./meta";

export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  const wide = useMedia("(min-width: 640px)");
  return (
    <div
      className="pointer-events-none absolute inset-x-0 z-40 flex flex-col items-center gap-2 px-3 sm:items-end sm:pr-6"
      style={{ top: `calc(max(env(safe-area-inset-top), 10px) + ${wide ? 84 : 158}px)` }}
    >
      {toasts.slice(-4).map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useGame((s) => s.dismissToast);
  useEffect(() => {
    const t = setTimeout(() => dismiss(toast.id), 2200);
    return () => clearTimeout(t);
  }, [dismiss, toast.id]);
  const chips = effectEntries(toast.effects);
  return (
    <div className="panel a-pop pointer-events-auto max-w-[min(22rem,92vw)] !rounded-2xl px-3 py-2 !shadow-[0_4px_0_#161a24]" onClick={() => dismiss(toast.id)}>
      <div className="line-clamp-1 text-[13px] font-extrabold text-[#161a24]/80">{toast.text}</div>
      {chips.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {chips.map(([k, v], i) => {
            const Icon = STAT_META[k].icon;
            const up = v > 0;
            return (
              <span
                key={k}
                className={`a-pop flex items-center gap-1 rounded-full border-2 border-[#161a24] px-2 py-0.5 font-pixel text-xs font-bold text-white ${up ? "bg-green-500" : "bg-red-500"}`}
                style={{ animationDelay: `${120 + i * 70}ms` }}
              >
                <Icon className="h-3 w-3" strokeWidth={3} />
                {up ? "+" : ""}
                {v} {STAT_FULL[k]}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
