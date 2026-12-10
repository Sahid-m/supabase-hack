"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Flag, LogOut, Menu, Moon, Play, Smartphone, Sun, Sunrise, Sunset, Volume2, VolumeX, X } from "lucide-react";
import { sfx } from "@/lib/game/sfx";
import { TIME_SLOTS, useGame } from "@/lib/game/store";
import type { StatKey } from "@/lib/game/types";
import { stopVoice } from "@/lib/game/voice";
import { STAT_KEYS, STAT_META, vibrate } from "./meta";
import { useUi } from "./uiStore";

const SLOT_ICON = { morning: Sunrise, afternoon: Sun, evening: Sunset, night: Moon } as const;
const SLOT_COLOR = { morning: "#fb923c", afternoon: "#facc15", evening: "#f472b6", night: "#818cf8" } as const;

export function Hud() {
  const company = useGame((s) => s.scenario?.company ?? "");
  const day = useGame((s) => s.day);
  const slot = TIME_SLOTS[useGame((s) => s.slot)] ?? "morning";
  const SlotIcon = SLOT_ICON[slot];

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 pt-safe pl-safe pr-safe">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-2 sm:px-4">
        <div className="flex items-stretch gap-2 a-down">
          <div className="panel pointer-events-auto flex min-w-0 flex-1 items-center gap-2.5 px-3 py-1.5 sm:flex-none sm:py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#161a24]" style={{ background: SLOT_COLOR[slot] }}>
              <SlotIcon className="h-4 w-4 text-[#161a24]" strokeWidth={2.5} />
            </span>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[11px] font-black uppercase tracking-widest text-[#161a24]/55">{company}</div>
              <div className="font-pixel text-base font-bold capitalize sm:text-lg">
                Day {day} · {slot}
              </div>
            </div>
          </div>
          <div className="hidden flex-1 sm:block" />
          <div className="hidden sm:flex sm:flex-1">
            <StatBar />
          </div>
          <PhoneButton />
          <MenuButton />
        </div>
        <div className="sm:hidden">
          <StatBar />
        </div>
        <Objectives />
      </div>
      <PauseMenu />
    </div>
  );
}

function StatBar() {
  return (
    <div className="panel pointer-events-auto grid w-full grid-cols-4 gap-1.5 px-2 py-1.5 a-down sm:gap-2 sm:px-3" style={{ animationDelay: "60ms" }}>
      {STAT_KEYS.map((k) => (
        <StatMeter key={k} stat={k} />
      ))}
    </div>
  );
}

function StatMeter({ stat }: { stat: StatKey }) {
  const value = useGame((s) => s.stats[stat]);
  const meta = STAT_META[stat];
  const Icon = meta.icon;
  const [prev, setPrev] = useState(value);
  const [delta, setDelta] = useState<{ d: number; k: number } | null>(null);

  if (prev !== value) {
    setPrev(value);
    setDelta({ d: value - prev, k: (delta?.k ?? 0) + 1 });
  }

  useEffect(() => {
    if (!delta) return;
    const t = setTimeout(() => setDelta(null), 1100);
    return () => clearTimeout(t);
  }, [delta]);

  const low = value <= 20;
  return (
    <div
      key={delta?.k ?? 0}
      className={`relative flex min-w-0 items-center gap-1.5 rounded-lg px-1 py-0.5 ${delta ? (delta.d > 0 ? "a-flash-up" : "a-flash-down") : ""}`}
      title={`${meta.label}: ${value}`}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-[#161a24]" style={{ background: meta.soft }}>
        <Icon className="h-3.5 w-3.5" style={{ color: meta.color }} strokeWidth={3} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between text-[10px] font-black uppercase leading-none tracking-wide">
          <span className="truncate text-[#161a24]/60">{meta.label}</span>
          <span className={`font-pixel text-[11px] tabular-nums ${low ? "text-red-600" : ""}`}>{value}</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full border-[1.5px] border-[#161a24] bg-[#eef0f4]">
          <div
            className={`h-full rounded-full transition-[width] duration-700 ease-out ${low ? "animate-pulse" : ""}`}
            style={{ width: `${value}%`, background: low ? "#ef4444" : meta.color }}
          />
        </div>
      </div>
      {delta && (
        <span
          className={`a-float pointer-events-none absolute -bottom-1 left-1/2 rounded-full border-2 border-[#161a24] px-1.5 font-pixel text-[11px] font-bold text-white ${delta.d > 0 ? "bg-green-500" : "bg-red-500"}`}
        >
          {delta.d > 0 ? "+" : ""}
          {delta.d}
        </span>
      )}
    </div>
  );
}

function PhoneButton() {
  const setPhone = useGame((s) => s.setPhone);
  const key = useGame((s) => `${s.scenario?.id}:${s.day}`);
  const feedLen = useGame((s) => s.scenario?.days.find((d) => d.day === s.day)?.feed.length ?? 0);
  const seen = useUi((s) => s.seenFeed[key] ?? 0);
  const badge = Math.max(0, feedLen - seen);
  return (
    <button
      type="button"
      aria-label="Open Chirp"
      onClick={() => {
        vibrate(6);
        setPhone(true);
      }}
      className="btn pointer-events-auto relative flex w-12 shrink-0 items-center justify-center bg-[#38bdf8] text-[#161a24] a-down sm:w-14"
      style={{ animationDelay: "90ms" }}
    >
      <Smartphone className="h-6 w-6" strokeWidth={2.5} />
      {badge > 0 && (
        <span className="a-pop absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[#161a24] bg-[#ff3b5c] px-1 font-pixel text-xs font-bold text-white">
          {badge}
        </span>
      )}
    </button>
  );
}

function MenuButton() {
  const setMenu = useUi((s) => s.setMenu);
  return (
    <button
      type="button"
      aria-label="Menu"
      onClick={() => setMenu(true)}
      className="btn pointer-events-auto flex w-12 shrink-0 items-center justify-center bg-white text-[#161a24] a-down sm:w-14"
      style={{ animationDelay: "120ms" }}
    >
      <Menu className="h-6 w-6" strokeWidth={2.5} />
    </button>
  );
}

function Objectives() {
  const objectives = useGame((s) => s.scenario?.days.find((d) => d.day === s.day)?.objectives);
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 640);
  if (!objectives?.length) return null;
  return (
    <div className="pointer-events-auto self-start a-down" style={{ animationDelay: "150ms" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="panel flex items-center gap-1.5 !rounded-xl px-2.5 py-1 text-[11px] font-black uppercase tracking-widest !shadow-[0_3px_0_#161a24]"
      >
        <Flag className="h-3.5 w-3.5 text-[#ff5a3d]" strokeWidth={3} /> Objectives
        <span className="rounded-full bg-[#161a24] px-1.5 text-[10px] text-white">{objectives.length}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={3} />
      </button>
      {open && (
        <ul className="panel a-pop mt-1.5 max-w-[19rem] origin-top-left space-y-1 !rounded-xl px-3 py-2 !shadow-[0_3px_0_#161a24]">
          {objectives.map((o) => (
            <li key={o} className="flex gap-2 text-[13px] font-bold leading-snug">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#ff5a3d]" />
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PauseMenu() {
  const open = useUi((s) => s.menuOpen);
  const setMenu = useUi((s) => s.setMenu);
  const quit = useGame((s) => s.quit);
  const scenario = useGame((s) => s.scenario);
  const [muted, setMuted] = useState(() => sfx.isMuted());

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, setMenu]);

  if (!open) return null;
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d12]/60 p-4 backdrop-blur-sm a-fade" onClick={() => setMenu(false)}>
      <div className="panel a-pop w-full max-w-xs p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-3xl font-bold">Paused</h3>
          <button type="button" aria-label="Close" onClick={() => setMenu(false)} className="rounded-full p-1 hover:bg-black/5">
            <X className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>
        {scenario && (
          <p className="mt-1 text-sm font-bold text-[#161a24]/60">
            {scenario.ceo} · {scenario.company}
          </p>
        )}
        <div className="mt-5 space-y-2.5">
          <button type="button" onClick={() => setMenu(false)} className="btn flex w-full items-center justify-center gap-2 bg-[#4ade80] py-3 font-pixel text-lg font-bold">
            <Play className="h-5 w-5 fill-current" /> Resume
          </button>
          <button
            type="button"
            onClick={() => {
              const m = sfx.toggle();
              setMuted(m);
              if (m) stopVoice();
            }}
            className="btn flex w-full items-center justify-center gap-2 bg-[#ffcf3f] py-3 font-pixel text-lg font-bold"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />} {muted ? "Sound: Off" : "Sound: On"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              quit();
            }}
            className="btn flex w-full items-center justify-center gap-2 bg-white py-3 font-pixel text-lg font-bold"
          >
            <LogOut className="h-5 w-5" /> Quit to title
          </button>
        </div>
        <p className="mt-4 text-center text-[11px] font-semibold text-[#161a24]/50">Progress in this run will be lost.</p>
      </div>
    </div>
  );
}
