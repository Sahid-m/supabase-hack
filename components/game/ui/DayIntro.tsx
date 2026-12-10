"use client";

import { Flag, Play } from "lucide-react";
import { useEffect } from "react";
import { useGame } from "@/lib/game/store";
import { vibrate } from "./meta";
import { useTypewriter } from "./useTypewriter";

export function DayIntro() {
  const scenario = useGame((s) => s.scenario);
  const day = useGame((s) => s.day);
  const plan = scenario?.days.find((d) => d.day === day);
  if (!scenario || !plan) return null;
  return <IntroCard key={`${scenario.id}:${day}`} day={day} total={scenario.days.length} title={plan.title} intro={plan.intro} objectives={plan.objectives} company={scenario.company} />;
}

function IntroCard({ day, total, title, intro, objectives, company }: { day: number; total: number; title: string; intro: string; objectives: string[]; company: string }) {
  const beginDay = useGame((s) => s.beginDay);
  const { shown, done, skip } = useTypewriter(intro, 55);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === "Enter" || e.key === " " || e.key === "z" || e.key === "e") {
        e.preventDefault();
        if (!done) skip();
        else beginDay();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, skip, beginDay]);

  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#0b0d12]/70 p-4 backdrop-blur-[3px] a-fade" onClick={() => !done && skip()}>
      {/* letterbox bars */}
      <div className="absolute inset-x-0 top-0 h-[7vh] bg-black" />
      <div className="absolute inset-x-0 bottom-0 h-[7vh] bg-black" />
      <div className="relative w-full max-w-lg">
        <div className="a-pop mb-[-18px] flex justify-center">
          <div className="relative z-10 rounded-2xl border-[3px] border-[#161a24] bg-[#ffcf3f] px-6 py-2 shadow-[0_5px_0_#161a24]">
            <div className="font-pixel text-5xl font-bold leading-none text-[#161a24] sm:text-6xl">DAY {day}</div>
          </div>
        </div>
        <div className="panel a-up px-5 pb-5 pt-8 sm:px-7" style={{ animationDelay: "120ms" }}>
          <div className="text-center text-[11px] font-black uppercase tracking-[0.2em] text-[#161a24]/50">
            {company} · Day {day} of {total}
          </div>
          <h2 className="mt-1 text-center font-pixel text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
          <p className="mt-4 min-h-[5.5rem] text-[15px] font-semibold leading-relaxed text-[#161a24]/85 sm:text-base">
            {shown}
            {!done && <span className="a-blink ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-[#161a24]" />}
          </p>
          {objectives.length > 0 && (
            <div className={`mt-4 rounded-xl border-2 border-dashed border-[#161a24]/30 bg-[#f6f7fb] p-3 transition-opacity duration-300 ${done ? "opacity-100" : "opacity-40"}`}>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#161a24]/60">
                <Flag className="h-3.5 w-3.5" /> Today
              </div>
              <ul className="space-y-1">
                {objectives.map((o) => (
                  <li key={o} className="flex gap-2 text-sm font-bold leading-snug">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-[#ff5a3d]" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              vibrate(10);
              if (!done) skip();
              else beginDay();
            }}
            className="btn mt-5 flex w-full items-center justify-center gap-2 bg-[#ff5a3d] py-3.5 font-pixel text-xl font-bold text-white"
          >
            {done ? (
              <>
                <Play className="h-5 w-5 fill-current" /> Start day
              </>
            ) : (
              "Skip"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
