"use client";

import type { CharacterLook } from "@/lib/game/types";

const DEFAULT_LOOK: CharacterLook = {
  skin: "#f1c27d",
  hair: "#2a2433",
  top: "#38bdf8",
  bottom: "#1e293b",
  accessory: "none",
};

/** Illustrated SVG portrait card shown next to the dialogue box (characters, Breaking News TV, Incoming Call). */
export function DialoguePortrait({
  speaker,
  look,
  talking,
  isNews,
  isCall,
  isThought,
}: {
  speaker: string;
  look?: CharacterLook;
  talking: boolean;
  isNews: boolean;
  isCall: boolean;
  isThought: boolean;
}) {
  if (isNews) {
    return (
      <div className="a-pop relative flex h-24 w-28 shrink-0 flex-col overflow-hidden rounded-2xl border-[3px] border-[#7f1d1d] bg-[#111827] shadow-[0_5px_0_#7f1d1d] sm:h-28 sm:w-36">
        <div className="flex items-center justify-between bg-[#dc2626] px-2 py-0.5 font-pixel text-[10px] font-bold tracking-widest text-white">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 animate-ping rounded-full bg-[#ffcf3f]" /> LIVE TV
          </span>
          <span>CNNBC</span>
        </div>
        <svg viewBox="0 0 120 82" className="h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="tvbg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>
          <rect width="120" height="82" fill="url(#tvbg)" />
          {/* studio globe rings */}
          <circle cx="95" cy="24" r="22" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
          <ellipse cx="95" cy="24" rx="10" ry="22" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          {/* anchor silhouette */}
          <path d="M22 82 C24 58 76 58 78 82 Z" fill="#0f172a" />
          <path d="M44 60 L50 76 L56 60 Z" fill="#ffffff" />
          <path d="M48 63 L50 76 L52 63 Z" fill="#dc2626" />
          <circle cx="50" cy="37" r="16" fill="#f1c27d" stroke="#161a24" strokeWidth="2.5" />
          <path d="M34 34 C35 18 65 18 66 34 C60 27 40 27 34 34 Z" fill="#1e293b" />
          <circle cx="44" cy="37" r="2.2" fill="#161a24" />
          <circle cx="56" cy="37" r="2.2" fill="#161a24" />
          <ellipse cx="50" cy="45" rx="4.5" ry={talking ? 3.5 : 1.5} fill="#7f1d1d" />
          {/* news desk */}
          <rect x="0" y="68" width="120" height="14" fill="#dc2626" />
          <rect x="6" y="72" width="66" height="6" rx="2" fill="#ffcf3f" />
        </svg>
      </div>
    );
  }

  if (isCall) {
    return (
      <div className="a-pop relative flex h-24 w-24 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border-[3px] border-[#14532d] bg-gradient-to-b from-[#16a34a] to-[#15803d] text-white shadow-[0_5px_0_#14532d] sm:h-28 sm:w-28">
        <div className="absolute inset-0 animate-ping rounded-full bg-white/15" />
        <svg viewBox="0 0 96 96" className="relative h-20 w-20" aria-hidden>
          <circle cx="48" cy="48" r="36" fill="#fef3c7" stroke="#161a24" strokeWidth="3" />
          <path d="M22 46 C22 20 74 20 74 46 C68 32 28 32 22 46 Z" fill="#3b1f14" />
          <circle cx="48" cy="48" r="22" fill="#f1c27d" />
          <path d="M26 42 C28 24 68 24 70 42 C60 35 36 35 26 42 Z" fill="#3b1f14" />
          {/* annoyed eyebrows */}
          <path d="M35 42 L44 45" stroke="#161a24" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M61 42 L52 45" stroke="#161a24" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="40" cy="48" r="2.5" fill="#161a24" />
          <circle cx="56" cy="48" r="2.5" fill="#161a24" />
          <ellipse cx="48" cy="59" rx="5.5" ry={talking ? 4.5 : 2} fill="#991b1b" />
        </svg>
        <span className="relative -mt-1 rounded-full bg-black/40 px-2 py-0.5 font-pixel text-[9px] font-bold uppercase tracking-wider">
          RINGING
        </span>
      </div>
    );
  }

  const c = look ?? DEFAULT_LOOK;
  const bg = isThought ? "#ede9fe" : "#fef3c7";

  return (
    <div
      className="a-pop relative flex h-24 w-24 shrink-0 flex-col items-center justify-end overflow-hidden rounded-2xl border-[3px] border-[#161a24] shadow-[0_5px_0_#161a24] sm:h-28 sm:w-28"
      style={{ background: bg }}
      title={speaker}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{ backgroundImage: "radial-gradient(#161a24 1.2px, transparent 1.2px)", backgroundSize: "10px 10px" }}
      />
      <svg viewBox="0 0 96 96" className="relative h-full w-full" aria-hidden>
        {/* shoulders / outfit */}
        <path d="M12 96 C14 66 82 66 84 96 Z" fill={c.top} stroke="#161a24" strokeWidth="3" />
        {c.accessory === "jacket" && (
          <>
            <path d="M34 70 L48 88 L62 70" fill="none" stroke="#4b5563" strokeWidth="3" />
            <line x1="48" y1="84" x2="48" y2="96" stroke="#9ca3af" strokeWidth="2.5" />
          </>
        )}
        {c.accessory === "tie" && <path d="M45 72 L51 72 L53 95 L43 95 Z" fill="#dc2626" stroke="#161a24" strokeWidth="2" />}
        {c.accessory === "hoodie" && (
          <>
            <line x1="42" y1="74" x2="40" y2="90" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="54" y1="74" x2="56" y2="90" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}
        {/* head */}
        <rect x="26" y="22" width="44" height="46" rx="18" fill={c.skin} stroke="#161a24" strokeWidth="3" />
        {/* hair */}
        <path d="M24 40 C24 14 72 14 72 40 C62 30 34 30 24 40 Z" fill={c.hair} stroke="#161a24" strokeWidth="2.8" />
        {c.accessory === "cap" && (
          <>
            <path d="M22 30 C24 14 72 14 74 30 Z" fill="#ef4444" stroke="#161a24" strokeWidth="2.5" />
            <rect x="20" y="28" width="58" height="6" rx="3" fill="#b91c1c" stroke="#161a24" strokeWidth="2" />
          </>
        )}
        {/* eyes */}
        <circle cx="39" cy="45" r="3" fill="#161a24" />
        <circle cx="57" cy="45" r="3" fill="#161a24" />
        <circle cx="40" cy="44" r="1" fill="#ffffff" />
        <circle cx="58" cy="44" r="1" fill="#ffffff" />
        {/* blush */}
        <ellipse cx="33" cy="51" rx="4" ry="2.2" fill="#fb7185" opacity="0.45" />
        <ellipse cx="63" cy="51" rx="4" ry="2.2" fill="#fb7185" opacity="0.45" />
        {c.accessory === "glasses" && (
          <g fill="rgba(255,255,255,0.28)" stroke="#161a24" strokeWidth="2.4">
            <rect x="30" y="39" width="16" height="12" rx="4" />
            <rect x="50" y="39" width="16" height="12" rx="4" />
            <line x1="46" y1="45" x2="50" y2="45" />
          </g>
        )}
        {c.accessory === "headset" && (
          <g stroke="#161a24" strokeWidth="2.5">
            <path d="M23 44 C23 18 73 18 73 44" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
            <rect x="19" y="40" width="7" height="13" rx="3" fill="#38bdf8" />
            <rect x="70" y="40" width="7" height="13" rx="3" fill="#38bdf8" />
          </g>
        )}
        {/* mouth */}
        {isThought ? (
          <circle cx="48" cy="57" r="4.5" fill="#161a24" />
        ) : talking ? (
          <ellipse cx="48" cy="57" rx="6" ry="4" fill="#991b1b" stroke="#161a24" strokeWidth="2" />
        ) : (
          <path d="M42 56 Q48 61 54 56" fill="none" stroke="#161a24" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
