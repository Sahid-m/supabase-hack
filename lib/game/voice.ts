"use client";

import { sfx } from "./sfx";

let voiceOn = typeof window === "undefined" ? true : localStorage.getItem("ceo-sim:voice") !== "0";
let elevenDisabled = false;
let currentAudio: HTMLAudioElement | null = null;
let currentAbort: AbortController | null = null;
const blobCache = new Map<string, string>();

export function isVoiceOn() {
  return voiceOn;
}

export function toggleVoice() {
  voiceOn = !voiceOn;
  try {
    localStorage.setItem("ceo-sim:voice", voiceOn ? "1" : "0");
  } catch {
    /* ignore */
  }
  if (!voiceOn) stopVoice();
  return voiceOn;
}

export function stopVoice() {
  currentAbort?.abort();
  currentAbort = null;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function speakBrowserFallback(speaker: string, text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const s = speaker.toLowerCase();
  u.rate = s.includes("breaking news") ? 1.15 : s.includes("incoming call") ? 1.1 : 1.04;
  u.pitch = s.includes("spouse") || s.includes("incoming call") ? 1.25 : s.includes("narrator") ? 0.85 : 1.0;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export async function speakLine(speaker: string, text: string) {
  stopVoice();
  if (!voiceOn || sfx.isMuted() || typeof window === "undefined") return;
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return;

  const key = `${speaker}:${clean}`;
  const cachedUrl = blobCache.get(key);
  if (cachedUrl) {
    const audio = new Audio(cachedUrl);
    currentAudio = audio;
    audio.play().catch(() => {});
    return;
  }

  if (elevenDisabled) {
    speakBrowserFallback(speaker, clean);
    return;
  }

  const ctrl = new AbortController();
  currentAbort = ctrl;
  try {
    const res = await fetch("/api/game/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ speaker, text: clean }),
      signal: ctrl.signal,
    });
    if (res.status === 503) {
      elevenDisabled = true;
      speakBrowserFallback(speaker, clean);
      return;
    }
    if (!res.ok) throw new Error(String(res.status));
    const blob = await res.blob();
    if (ctrl.signal.aborted) return;
    const url = URL.createObjectURL(blob);
    if (blobCache.size > 60) {
      const first = blobCache.keys().next().value;
      if (first) {
        const old = blobCache.get(first);
        if (old) URL.revokeObjectURL(old);
        blobCache.delete(first);
      }
    }
    blobCache.set(key, url);
    const audio = new Audio(url);
    currentAudio = audio;
    await audio.play().catch(() => {});
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return;
    speakBrowserFallback(speaker, clean);
  }
}
