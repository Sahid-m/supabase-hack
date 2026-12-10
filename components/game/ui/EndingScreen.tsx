"use client";

import { useEffect, useState } from "react";
import { Check, RotateCcw, Share2, Sparkles, Users } from "lucide-react";
import { EndingOnline } from "@/components/game/EndingOnline";
import { useGame } from "@/lib/game/store";
import type { Ending } from "@/lib/game/types";
import { ENDINGS_KEY, STAT_FULL, STAT_KEYS, STAT_META, readEndings, vibrate } from "./meta";

// Computed once per ending id (StrictMode-safe): was it new, then persist it.
const newCache = new Map<string, boolean>();
function registerEnding(id: string) {
  const cached = newCache.get(id);
  if (cached !== undefined) return cached;
  const found = readEndings();
  const isNew = !found.includes(id);
  if (isNew) {
    try {
      localStorage.setItem(ENDINGS_KEY, JSON.stringify([...found, id]));
    } catch {
      /* storage full / private mode */
    }
  }
  newCache.set(id, isNew);
  return isNew;
}

export function EndingScreen() {
  const ending = useGame((s) => s.ending);
  if (!ending) return null;
  return <Reveal key={ending.id} ending={ending} />;
}

function grade(score: number) {
  if (score >= 85) return { g: "S", c: "#facc15" };
  if (score >= 70) return { g: "A", c: "#4ade80" };
  if (score >= 55) return { g: "B", c: "#38bdf8" };
  if (score >= 40) return { g: "C", c: "#a78bfa" };
  if (score >= 25) return { g: "D", c: "#fb923c" };
  return { g: "F", c: "#ef4444" };
}

function Reveal({ ending }: { ending: Ending }) {
  const scenario = useGame((s) => s.scenario);
  const start = useGame((s) => s.start);
  const quit = useGame((s) => s.quit);
  const [isNew] = useState(() => registerEnding(ending.id));
  const [shown, setShown] = useState(0);
  const [copied, setCopied] = useState(false);
  const allShown = shown >= ending.lines.length;

  useEffect(() => {
    if (allShown) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 1100 : 950);
    return () => clearTimeout(t);
  }, [shown, allShown]);

  const share = async () => {
    vibrate(8);
    const text = `I got ending #${ending.number}/${ending.total} '${ending.title}' in Live like a CEO as ${scenario?.ceo ?? "a CEO"}`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url: window.location.href });
        return;
      }
    } catch {
      /* cancelled; fall through to copy */
    }
    try {
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const gr = grade(ending.score);
  const bg = scenario?.cover.bg ?? "#161a24";

  return (
    <div className="pointer-events-auto absolute inset-0 overflow-hidden bg-[#0b0d12] a-fade" onClick={() => !allShown && setShown(ending.lines.length)}>
      <div className="absolute inset-0 opacity-50" style={{ background: `radial-gradient(ellipse at 50% 0%, ${bg}, transparent 65%)` }} />
      <div
        className="a-pan absolute inset-0 opacity-[0.06]"
        style={{ backgroundImage: "radial-gradient(#fff 1.5px, transparent 1.5px)", backgroundSize: "22px 22px" }}
      />
      <div className="scroll-y no-scrollbar relative h-full pt-safe pb-safe pl-safe pr-safe">
        <div className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-4 py-8">
          <div className="a-down text-center">
            <div className="inline-block rounded-full border-[3px] border-white/90 px-4 py-1 font-pixel text-sm font-bold tracking-[0.25em] text-white/90">
              ENDING #{ending.number} / {ending.total}
            </div>
          </div>
          <div className="relative mt-4 text-center">
            <h1
              className="a-pop font-pixel text-[11vw] font-bold leading-[0.95] text-white [paint-order:stroke] [-webkit-text-stroke:6px_#161a24] sm:text-6xl"
              style={{ animationDelay: "250ms", textShadow: `0 6px 0 ${bg}` }}
            >
              {ending.title}
            </h1>
            {isNew && (
              <span className="a-stamp absolute -right-1 -top-6 inline-flex items-center gap-1 rounded-lg border-[3px] border-[#161a24] bg-[#ffcf3f] px-2.5 py-1 font-pixel text-sm font-bold text-[#161a24] shadow-[0_3px_0_#161a24] sm:-right-6" style={{ animationDelay: "800ms" }}>
                <Sparkles className="h-4 w-4" /> NEW ENDING
              </span>
            )}
            {scenario && (
              <p className="a-fade mt-3 text-sm font-extrabold text-white/60" style={{ animationDelay: "500ms" }}>
                {scenario.ceo} · {scenario.company}
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            {ending.lines.slice(0, shown).map((l, i) => (
              <p key={i} className="panel a-up px-4 py-3 text-[15px] font-bold leading-snug">
                {l}
              </p>
            ))}
            {!allShown && <div className="a-blink text-center text-white/60">▼</div>}
          </div>

          {allShown && (
            <>
              <div className="panel a-up mt-6 p-4">
                <div className="flex items-center gap-4">
                  <div className="a-stamp flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#161a24] font-pixel text-4xl font-bold shadow-[0_4px_0_#161a24]" style={{ background: gr.c, animationDelay: "300ms" }}>
                    {gr.g}
                  </div>
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-widest text-[#161a24]/50">Final score</div>
                    <div className="font-pixel text-4xl font-bold leading-none">{ending.score}</div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {STAT_KEYS.map((k, i) => {
                    const m = STAT_META[k];
                    const Icon = m.icon;
                    return (
                      <div key={k} className="flex items-center gap-2">
                        <Icon className="h-4 w-4 shrink-0" style={{ color: m.color }} strokeWidth={3} />
                        <span className="w-20 text-xs font-black uppercase tracking-wide text-[#161a24]/60">{STAT_FULL[k]}</span>
                        <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#161a24] bg-[#eef0f4]">
                          <div className="a-fill h-full rounded-full" style={{ width: `${ending.stats[k]}%`, background: m.color, animationDelay: `${200 + i * 120}ms` }} />
                        </div>
                        <span className="w-8 text-right font-pixel text-sm font-bold tabular-nums">{ending.stats[k]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="a-up mt-4" style={{ animationDelay: "100ms" }}>
                <EndingOnline />
              </div>

              <div className="a-up mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3" style={{ animationDelay: "150ms" }}>
                <button type="button" onClick={() => scenario && start(scenario.id)} className="btn flex items-center justify-center gap-2 bg-[#ff5a3d] py-3 font-pixel text-lg font-bold text-white">
                  <RotateCcw className="h-5 w-5" /> Play again
                </button>
                <button type="button" onClick={quit} className="btn flex items-center justify-center gap-2 bg-[#ffcf3f] py-3 font-pixel text-lg font-bold text-[#161a24]">
                  <Users className="h-5 w-5" /> Another CEO
                </button>
                <button type="button" onClick={share} className="btn flex items-center justify-center gap-2 bg-white py-3 font-pixel text-lg font-bold text-[#161a24]">
                  {copied ? <Check className="h-5 w-5" /> : <Share2 className="h-5 w-5" />} {copied ? "Copied" : "Share"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
