"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Scene = {
  id: string;
  tag: string;
  day: string;
  room: string;
  alertKind: "news" | "call" | "chirp";
  alertLabel: string;
  headline: string;
  subline: string;
  choices: [string, string];
  stats: { stock: number; rep: number; board: number; sanity: number };
  accent: string;
};

const SCENES: Scene[] = [
  {
    id: "news",
    tag: "NEWS FLASH!",
    day: "DAY 2 · 2:14 PM",
    room: "NOVIDIA HQ · KEYNOTE HALL",
    alertKind: "news",
    alertLabel: "BREAKING · #JACKETGATE",
    headline: "Blurry 3am garage photo hits 2.1M Chirps. Keynote starts in 12 minutes.",
    subline: "Voiced live · Breaking News Anchor",
    choices: ["Call legal & the jacket guy", "Sign a fan's forehead on stage"],
    stats: { stock: 82, rep: 46, board: 68, sanity: 44 },
    accent: "#e2412a",
  },
  {
    id: "call",
    tag: "INCOMING CALL",
    day: "DAY 1 · 11:48 PM",
    room: "CHIRP HQ · 10TH FLOOR",
    alertKind: "call",
    alertLabel: "INCOMING CALL · YOUR SPOUSE",
    headline: "\"Why is CNBC parked in our driveway? And why did you carry a sink to work?\"",
    subline: "ElevenLabs Flash v2.5 · 00:19",
    choices: ["\"Let that sink in, honey\"", "Mute mic, blame the board"],
    stats: { stock: 58, rep: 71, board: 42, sanity: 35 },
    accent: "#2eb872",
  },
  {
    id: "chirp",
    tag: "CHIRP LIVE",
    day: "DAY 3 · 3:07 AM",
    room: "OPENMIND · BOARDROOM",
    alertKind: "chirp",
    alertLabel: "CHIRP · 700 SIGNATURES",
    headline: "\"i loved my time at openmind. will have more to say about what's next later.\"",
    subline: "84.2K likes · 19.4K reposts · Stock +11",
    choices: ["Call Satchel at Megasoft", "Order 40 pizzas to HQ"],
    stats: { stock: 91, rep: 84, board: 61, sanity: 56 },
    accent: "#f0b429",
  },
];

export function HeroPreview({
  className = "",
  totalEndings,
}: {
  className?: string;
  totalEndings: number;
}) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % SCENES.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, []);

  const scene = SCENES[idx];
  const progress = ((idx + 1) / SCENES.length) * 100;

  return (
    <figure className={`reel ${className}`}>
      <div className="reel-frame preview-frame">
        {/* Top handheld status bar */}
        <div className="preview-top">
          <span className="preview-day">{scene.day}</span>
          <div className="preview-dots" role="tablist" aria-label="Preview scenes">
            {SCENES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={`Preview ${s.tag}`}
                onClick={() => setIdx(i)}
                className="preview-dot"
                data-active={i === idx ? "" : undefined}
              />
            ))}
          </div>
        </div>

        {/* Mini 2.5D Isometric Office Viewport */}
        <div className="preview-viewport" aria-hidden>
          <span className="preview-room-pill">{scene.room}</span>
          <svg viewBox="0 0 260 156" className="h-full w-full">
            <defs>
              <linearGradient id="iso-floor" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2c261f" />
                <stop offset="100%" stopColor="#1b1712" />
              </linearGradient>
              <linearGradient id="iso-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#372f26" />
                <stop offset="100%" stopColor="#241e18" />
              </linearGradient>
            </defs>

            {/* Back left & right walls */}
            <polygon points="130,14 236,64 236,102 130,52" fill="url(#iso-wall)" stroke="#f2ece1" strokeOpacity="0.1" strokeWidth="1" />
            <polygon points="130,14 24,64 24,102 130,52" fill="#29231c" stroke="#f2ece1" strokeOpacity="0.1" strokeWidth="1" />

            {/* Isometric floor diamond */}
            <polygon points="130,52 236,102 130,152 24,102" fill="url(#iso-floor)" stroke="#f2ece1" strokeOpacity="0.16" strokeWidth="1" />

            {/* Floor grid lines */}
            <g stroke="#f2ece1" strokeOpacity="0.08" strokeWidth="0.8">
              <line x1="77" y1="77" x2="183" y2="127" />
              <line x1="103" y1="64" x2="209" y2="114" />
              <line x1="51" y1="89" x2="157" y2="139" />
              <line x1="183" y1="77" x2="77" y2="127" />
              <line x1="157" y1="64" x2="51" y2="114" />
              <line x1="209" y1="89" x2="103" y2="139" />
            </g>

            {/* Glowing screen wall on back-right wall */}
            <polygon points="154,32 210,58 210,80 154,54" fill="#121614" stroke={scene.accent} strokeOpacity="0.7" strokeWidth="1.2" />
            <polyline
              points="160,50 170,51 178,44 188,52 196,42 205,49"
              fill="none"
              stroke={scene.accent}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Server/GPU Rack */}
            <g transform="translate(52, 54)">
              <polygon points="14,0 28,7 14,14 0,7" fill="#3a332b" />
              <polygon points="0,7 14,14 14,34 0,27" fill="#231f1a" stroke="#f2ece1" strokeOpacity="0.14" strokeWidth="0.8" />
              <polygon points="14,14 28,7 28,27 14,34" fill="#181512" stroke="#f2ece1" strokeOpacity="0.12" strokeWidth="0.8" />
              <circle cx="6" cy="15" r="1.4" fill="#76b900" />
              <circle cx="6" cy="20" r="1.4" fill="#76b900" />
              <circle cx="6" cy="25" r="1.4" fill="#e2412a" />
            </g>

            {/* Executive Desk */}
            <g transform="translate(132, 82)">
              <polygon points="24,0 50,12 26,24 0,12" fill="#8b6240" stroke="#f2ece1" strokeOpacity="0.2" strokeWidth="0.8" />
              <polygon points="0,12 26,24 26,34 0,22" fill="#5e4028" />
              <polygon points="26,24 50,12 50,22 26,34" fill="#462f1d" />
              {/* Laptop */}
              <polygon points="20,6 30,11 24,14 14,9" fill="#d8d1c5" />
            </g>

            {/* Voxel CEO Character */}
            <g className="preview-ceo-bob" transform="translate(106, 72)">
              <ellipse cx="12" cy="40" rx="10" ry="5" fill="#000" fillOpacity="0.45" />
              {/* Legs */}
              <rect x="7" y="29" width="4.2" height="10" rx="1.5" fill="#23262c" />
              <rect x="12.8" y="29" width="4.2" height="10" rx="1.5" fill="#1b1e23" />
              {/* Leather jacket torso */}
              <rect x="5" y="15" width="14" height="15" rx="3" fill="#16130f" stroke="#f2ece1" strokeOpacity="0.35" strokeWidth="1" />
              <line x1="12" y1="16" x2="12" y2="29" stroke={scene.accent} strokeWidth="1.2" />
              {/* Head */}
              <rect x="6.5" y="4" width="11" height="11" rx="3" fill="#f1c7a0" />
              {/* Hair */}
              <path d="M6.5 8C6.5 4.8 8.5 3 12 3s5.5 1.8 5.5 5v1H6.5Z" fill="#2c241e" />
              {/* Exclamation bubble */}
              <g transform="translate(18, -8)">
                <rect x="0" y="0" width="14" height="14" rx="4" fill={scene.accent} />
                <text x="7" y="10.5" textAnchor="middle" fill="#f2ece1" fontSize="10" fontWeight="700" fontFamily="monospace">!</text>
              </g>
            </g>
          </svg>
        </div>

        {/* Live Event Card: NEWS FLASH / INCOMING CALL / CHIRP */}
        <div className="preview-card" key={scene.id}>
          <div className="preview-card-head" style={{ backgroundColor: scene.accent }}>
            <span className="preview-pulse" />
            <span>{scene.alertLabel}</span>
          </div>
          <div className="preview-card-body">
            <p className="preview-headline">{scene.headline}</p>
            <div className="preview-voice">
              <span className="preview-eq" aria-hidden>
                <i />
                <i />
                <i />
                <i />
              </span>
              <span>{scene.subline}</span>
            </div>
            <div className="preview-choices">
              <span className="preview-choice preview-choice-active">{scene.choices[0]}</span>
              <span className="preview-choice">{scene.choices[1]}</span>
            </div>
          </div>
        </div>

        {/* 4 Live Stat Meters */}
        <div className="preview-stats" aria-label="CEO vital stats">
          {(
            [
              ["STK", scene.stats.stock, "#76b900"],
              ["REP", scene.stats.rep, "#f0b429"],
              ["BRD", scene.stats.board, "#7fb2ff"],
              ["SAN", scene.stats.sanity, "#e2412a"],
            ] as const
          ).map(([label, val, color]) => (
            <div key={label} className="preview-stat">
              <div className="preview-stat-row">
                <span>{label}</span>
                <span>{val}</span>
              </div>
              <div className="preview-stat-track">
                <span style={{ width: `${val}%`, backgroundColor: color }} />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Play CTA Overlay */}
        <div className="preview-cta-wrap">
          <Link href="/game" className="preview-play-pill">
            <span className="reel-dot" data-on="" aria-hidden />
            <span>Tap to Play</span>
            <svg viewBox="0 0 14 10" className="h-2.5 w-3.5" aria-hidden>
              <path d="M1 5h11M8 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </Link>
        </div>

        <div className="reel-bar" aria-hidden>
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>

      <figcaption className="reel-cap">
        <span>2.5D Campus · 5 CEOs</span>
        <span>{totalEndings.toLocaleString()} endings</span>
      </figcaption>
    </figure>
  );
}
