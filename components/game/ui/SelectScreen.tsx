"use client";

import { useSyncExternalStore } from "react";
import { ChevronRight, Loader2, Sparkles, Trophy } from "lucide-react";
import { endingCount } from "@/lib/game/endings";
import { SCENARIOS } from "@/lib/game/scenarios";
import { useGame } from "@/lib/game/store";
import type { Scenario } from "@/lib/game/types";
import { ENDINGS_KEY, vibrate } from "./meta";

function useEndingsRaw() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => localStorage.getItem(ENDINGS_KEY) ?? "[]",
    () => "[]",
  );
}

function parse(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function SelectScreen() {
  const start = useGame((s) => s.start);
  const found = parse(useEndingsRaw());

  return (
    <div className="pointer-events-auto absolute inset-0 overflow-hidden bg-[#ffcf3f] text-[#161a24]">
      {/* checker backdrop */}
      <div
        className="a-pan absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage:
            "linear-gradient(45deg,#161a24 25%,transparent 25%,transparent 75%,#161a24 75%),linear-gradient(45deg,#161a24 25%,transparent 25%,transparent 75%,#161a24 75%)",
          backgroundSize: "64px 64px",
          backgroundPosition: "0 0, 32px 32px",
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#ff8a3d]/60 to-transparent" />

      <div className="scroll-y no-scrollbar relative h-full pt-safe pb-safe pl-safe pr-safe">
        <div className="mx-auto flex min-h-full max-w-5xl flex-col px-3 sm:px-6">
          <header className="a-down pt-6 text-center sm:pt-12">
            <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border-[3px] border-[#161a24] bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-[0_3px_0_#161a24]">
              <Sparkles className="h-3.5 w-3.5" /> A parody RPG
            </div>
            <h1 className="font-pixel text-[13vw] font-bold leading-[0.9] text-white [paint-order:stroke] [-webkit-text-stroke:8px_#161a24] [text-shadow:0_7px_0_#161a24] sm:text-7xl md:text-8xl">
              LIVE LIKE
              <br className="sm:hidden" /> A CEO
            </h1>
            <p className="mt-4 text-base font-extrabold sm:text-lg">Parody. Every scandal, your call.</p>
          </header>

          <main className="mt-6 flex-1 sm:mt-10">
            {SCENARIOS.length === 0 ? (
              <div className="panel mx-auto flex max-w-sm items-center justify-center gap-3 p-6 font-bold">
                <Loader2 className="h-5 w-5 animate-spin" /> Loading scenarios…
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">
                {SCENARIOS.map((sc, i) => (
                  <ScenarioCard
                    key={sc.id}
                    sc={sc}
                    index={i}
                    found={found.filter((id) => id.startsWith(`${sc.id}:`)).length}
                    onPick={() => {
                      vibrate(10);
                      start(sc.id);
                    }}
                  />
                ))}
              </div>
            )}
          </main>

          <footer className="py-5 text-center text-[11px] font-semibold leading-snug text-[#161a24]/70 sm:text-xs">
            All characters and events are fictional parody inspired by public news. Not affiliated with any real person or
            company.
          </footer>
        </div>
      </div>
    </div>
  );
}

function ScenarioCard({ sc, index, found, onPick }: { sc: Scenario; index: number; found: number; onPick: () => void }) {
  const total = Math.max(1, endingCount(sc));
  const pct = Math.min(100, (found / total) * 100);
  return (
    <button
      type="button"
      onClick={onPick}
      className="btn a-up group flex flex-col overflow-hidden rounded-[20px] bg-white text-left"
      style={{ animationDelay: `${120 + index * 70}ms` }}
    >
      <div className="shine relative flex h-32 flex-col justify-end p-4 sm:h-36" style={{ background: sc.cover.bg, color: sc.cover.fg }}>
        <div
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: `radial-gradient(${sc.cover.fg} 1.5px, transparent 1.5px)`, backgroundSize: "14px 14px" }}
        />
        <div className="absolute right-3 top-3 rounded-full border-2 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider" style={{ borderColor: sc.cover.fg }}>
          {sc.days.length} days
        </div>
        <div className="relative font-pixel text-2xl font-bold leading-tight sm:text-[26px]">{sc.title}</div>
        <div className="relative mt-0.5 text-sm font-extrabold opacity-90">
          {sc.ceo} · {sc.company}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t-[3px] border-[#161a24] p-4">
        <p className="text-[15px] font-bold leading-snug">{sc.tagline}</p>
        <p className="text-xs font-semibold italic text-[#161a24]/60">{sc.inspiredBy}</p>
        <div className="mt-auto flex items-center gap-3 pt-2">
          <div className="flex-1">
            <div className="mb-1 flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide text-[#161a24]/70">
              <Trophy className="h-3.5 w-3.5" /> {found} / {total} endings found
            </div>
            <div className="h-2.5 overflow-hidden rounded-full border-2 border-[#161a24] bg-[#eef0f4]">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: sc.cover.bg }} />
            </div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[#161a24] bg-[#ffcf3f] transition-transform group-hover:translate-x-1">
            <ChevronRight className="h-5 w-5" strokeWidth={3} />
          </span>
        </div>
      </div>
    </button>
  );
}
