"use client";

import Link from "next/link";
import { useState } from "react";

export type ScenarioOption = {
  id: string;
  title: string;
  ceo: string;
  company: string;
  tagline: string;
  endings: number;
};

export function LaunchSlip({
  scenarios,
  totalEndings,
  tone = "light",
}: {
  scenarios: ScenarioOption[];
  totalEndings: number;
  tone?: "light" | "dark";
}) {
  const [selectedId, setSelectedId] = useState<string>("all");
  const active = scenarios.find((s) => s.id === selectedId);

  return (
    <div className="start-form w-full max-w-xl" data-tone={tone}>
      <div className="start-slip">
        <div className="start-top label" aria-hidden>
          <span>The corner office · 5 playable scandals</span>
          <span>Free · Instant play</span>
        </div>
        <div className="start-row">
          <label htmlFor={`ceo-select-${tone}`} className="sr-only">
            Choose a CEO scandal to preview
          </label>
          <div className="start-select-wrap">
            <select
              id={`ceo-select-${tone}`}
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="start-input start-select"
            >
              <option value="all">Pick a CEO in the lobby (all 5)</option>
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.ceo} — {s.title}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 14 9" className="start-chevron" aria-hidden>
              <path
                d="M1.5 1.5 7 7l5.5-5.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <Link href="/game" className="start-go">
            <span>Jump into the office</span>
            <svg viewBox="0 0 20 12" aria-hidden>
              <path d="M1 6h17M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </Link>
        </div>
      </div>
      <p className="start-note">
        {active ? (
          <>
            &ldquo;{active.tagline}&rdquo; · {active.company} ·{" "}
            {active.endings.toLocaleString()} endings.
          </>
        ) : (
          <>
            {totalEndings.toLocaleString()} combinatorial endings · Voiced live by ElevenLabs ·
            Plays in browser &amp; mobile.
          </>
        )}
      </p>
    </div>
  );
}
