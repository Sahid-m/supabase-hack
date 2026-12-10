"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ChevronRight, Clock, PhoneCall, Radio, Volume2, VolumeX } from "lucide-react";
import { triggerShake } from "@/components/game/world/CameraRig";
import { sfx } from "@/lib/game/sfx";
import { useGame, visibleChoices } from "@/lib/game/store";
import type { Choice, DialogueNode } from "@/lib/game/types";
import { isVoiceOn, speakLine, stopVoice, toggleVoice } from "@/lib/game/voice";
import { vibrate } from "./meta";
import { DialoguePortrait } from "./Portrait";
import { useTypewriter } from "./useTypewriter";

const CONTINUE: Choice = { text: "Continue" };

export function DialogueBox() {
  const node = useGame((s) => (s.dialogue ? s.scenario?.dialogues[s.dialogue.id]?.nodes[s.dialogue.node] : undefined));
  const key = useGame((s) => (s.dialogue ? `${s.dialogue.id}:${s.dialogue.node}` : ""));
  if (!node) return null;
  return <Box key={key} node={node} />;
}

function Box({ node }: { node: DialogueNode }) {
  const flags = useGame((s) => s.flags);
  const choose = useGame((s) => s.choose);
  const scenario = useGame((s) => s.scenario);
  const ceo = scenario?.ceo ?? "You";
  const { shown, done, skip } = useTypewriter(node.text, 75);
  const vis = visibleChoices(node.choices, flags);
  const choices = vis.length ? vis : [CONTINUE];
  const [sel, setSel] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [voiced, setVoiced] = useState(() => isVoiceOn());

  const isNews = node.speaker === "Breaking News";
  const isCall = node.speaker.startsWith("Incoming Call");
  const isThought = node.speaker === "You (thinking)";
  const isNarrator = node.speaker === "Narrator" || isThought;
  const isYou = node.speaker === "You";

  useEffect(() => {
    if (isNews) {
      sfx.newsFlash();
      triggerShake(0.42);
      vibrate(25);
    } else if (isCall) {
      sfx.ring();
      triggerShake(0.24);
      vibrate(20);
    }
    speakLine(node.speaker, node.text);
    return () => stopVoice();
  }, [node.id, node.speaker, node.text, isNews, isCall]);

  const pick = (i: number) => {
    if (picked !== null || !choices[i]) return;
    vibrate(8);
    setPicked(i);
    setTimeout(() => {
      choose(choices[i]);
      setPicked(null);
    }, 110);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      const confirm = k === "Enter" || k === " " || k === "z" || k === "Z" || k === "e" || k === "E";
      if (confirm || k.startsWith("Arrow") || /^[1-4wWsS]$/.test(k)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      if (e.repeat) return;
      if (!done) {
        if (confirm || k === "x" || k === "Escape") skip();
        return;
      }
      if (k === "ArrowUp" || k === "w" || k === "W" || k === "ArrowLeft") setSel((s) => (s - 1 + choices.length) % choices.length);
      else if (k === "ArrowDown" || k === "s" || k === "S" || k === "ArrowRight") setSel((s) => (s + 1) % choices.length);
      else if (/^[1-4]$/.test(k)) pick(Number(k) - 1);
      else if (confirm) pick(sel);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const name = isYou ? ceo : node.speaker;
  const speakerLook =
    isYou || isThought
      ? scenario?.look
      : scenario?.rooms
          .flatMap((r) => r.npcs)
          .find((n) => n.name.toLowerCase() === node.speaker.toLowerCase() || node.speaker.toLowerCase().includes(n.name.toLowerCase()))?.look;

  return (
    <>
      {isNews && (
        <div className="pointer-events-none fixed inset-0 z-20">
          <div className="absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(220,38,38,0.48)_100%)]" />
          <div className="a-stamp absolute inset-x-0 top-20 flex justify-center px-4 sm:top-24">
            <div className="flex items-center gap-2.5 rounded-2xl border-4 border-[#161a24] bg-[#dc2626] px-5 py-2.5 font-pixel text-2xl font-bold uppercase tracking-wider text-white shadow-[0_6px_0_#161a24] sm:text-4xl">
              <AlertTriangle className="h-7 w-7 animate-bounce text-[#ffcf3f]" strokeWidth={3} />
              NEWS FLASH!
              <AlertTriangle className="h-7 w-7 animate-bounce text-[#ffcf3f]" strokeWidth={3} />
            </div>
          </div>
        </div>
      )}
      {isCall && (
        <div className="pointer-events-none fixed inset-0 z-20">
          <div className="absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(34,197,94,0.35)_100%)]" />
          <div className="a-pop absolute inset-x-0 top-20 flex justify-center px-4 sm:top-24">
            <div className="flex items-center gap-3 rounded-2xl border-4 border-[#161a24] bg-[#22c55e] px-5 py-2.5 font-pixel text-xl font-bold uppercase tracking-wider text-white shadow-[0_6px_0_#161a24] sm:text-3xl">
              <PhoneCall className="h-6 w-6 animate-bounce" strokeWidth={3} />
              {name}
            </div>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pb-safe pl-safe pr-safe">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/55 to-transparent" />
      <div className="relative mx-auto max-w-3xl px-2 sm:px-4">
        {/* choices */}
        {done && (
          <div className="mb-3 flex flex-col items-stretch gap-2 sm:ml-auto sm:max-w-md">
            {choices.map((c, i) => (
              <button
                key={`${i}-${c.text}`}
                type="button"
                onPointerEnter={() => setSel(i)}
                onClick={() => pick(i)}
                data-pressed={picked === i}
                className={`btn pointer-events-auto a-up flex items-center gap-3 px-3 py-2.5 text-left text-[15px] font-extrabold leading-snug ${
                  sel === i ? "bg-[#ffcf3f]" : "bg-white"
                } ${picked !== null && picked !== i ? "opacity-50" : ""}`}
                style={{ animationDelay: `${i * 55}ms` }}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#161a24] font-pixel text-sm font-bold ${
                    sel === i ? "bg-[#161a24] text-white" : "bg-[#eef0f4]"
                  }`}
                >
                  {sel === i ? <ChevronRight className="h-4 w-4" strokeWidth={3.5} /> : i + 1}
                </span>
                <span className="flex-1 text-[#161a24]">{c.text}</span>
                {c.costsTime && (
                  <span className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[#161a24]/20 bg-[#eef0f4] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#161a24]/60" title="Takes time">
                    <Clock className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* text box + portrait */}
        <div className="flex items-end gap-2.5 sm:gap-3">
          {node.speaker !== "Narrator" && (
            <DialoguePortrait
              speaker={name}
              look={speakerLook}
              talking={!done}
              isNews={isNews}
              isCall={isCall}
              isThought={isThought}
            />
          )}
          <div
            onClick={() => !done && skip()}
            className={`panel pointer-events-auto relative flex-1 cursor-pointer px-4 pb-4 pt-6 a-up sm:px-6 sm:pt-7 ${isNews ? "!border-[#7f1d1d] !shadow-[0_5px_0_#7f1d1d]" : ""}`}
          >
          {/* name plate */}
          {isNews ? (
            <div className="absolute -top-5 left-3 right-3 flex h-9 items-stretch overflow-hidden rounded-lg border-[3px] border-[#7f1d1d] bg-[#dc2626] text-white shadow-[0_3px_0_#7f1d1d] sm:left-5 sm:right-auto sm:w-96">
              <div className="flex shrink-0 items-center gap-1.5 bg-white px-2.5 font-pixel text-sm font-bold text-[#dc2626]">
                <Radio className="h-4 w-4 animate-pulse" strokeWidth={3} /> LIVE
              </div>
              <div className="relative flex-1 overflow-hidden">
                <div className="a-ticker absolute inset-y-0 flex w-max items-center whitespace-nowrap font-pixel text-sm font-bold uppercase tracking-wider">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <span key={i} className="px-4">
                      Breaking News ●
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : isCall ? (
            <div className="absolute -top-5 left-3 flex items-center gap-2 rounded-xl border-[3px] border-[#14532d] bg-[#22c55e] px-3 py-1 font-pixel text-base font-bold text-white shadow-[0_3px_0_#14532d] sm:left-5 sm:text-lg">
              <PhoneCall className="h-4 w-4 animate-bounce" strokeWidth={3} />
              {name}
            </div>
          ) : (
            <div
              className={`absolute -top-5 left-3 rounded-xl border-[3px] border-[#161a24] px-3 py-1 font-pixel text-base font-bold shadow-[0_3px_0_#161a24] sm:left-5 sm:text-lg ${
                isThought ? "bg-[#a78bfa] italic text-white" : isNarrator ? "bg-[#161a24] italic text-white" : isYou ? "bg-[#ffcf3f] text-[#161a24]" : "bg-[#38bdf8] text-[#161a24]"
              }`}
            >
              {isThought ? `${ceo} (thinking)` : name}
            </div>
          )}
          <button
            type="button"
            aria-label={voiced ? "Mute voices" : "Unmute voices"}
            onClick={(e) => {
              e.stopPropagation();
              const next = toggleVoice();
              setVoiced(next);
              if (next) speakLine(node.speaker, node.text);
            }}
            className="absolute right-3 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#161a24]/20 bg-[#eef0f4] text-[#161a24]/70 hover:bg-[#ffcf3f] hover:text-[#161a24]"
            title={voiced ? "Voices: On (ElevenLabs)" : "Voices: Off"}
          >
            {voiced ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <p
            className={`min-h-[4rem] pr-8 text-[17px] font-bold leading-snug sm:min-h-[4.5rem] sm:text-[19px] ${isNarrator ? "italic text-[#161a24]/75" : "text-[#161a24]"} ${isNews ? "font-extrabold" : ""}`}
          >
            {shown}
            <span className="invisible">{node.text.slice(shown.length)}</span>
          </p>
          {!done && <span className="a-blink absolute bottom-2 right-4 text-sm text-[#161a24]">▼</span>}
          {done && choices.length === 1 && choices[0] === CONTINUE && (
            <span className="a-bob absolute bottom-2 right-4 text-sm text-[#ff5a3d]">▼</span>
          )}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
