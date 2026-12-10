"use client";

let ctx: AudioContext | null = null;
let muted = typeof window !== "undefined" && localStorage.getItem("ceo-sim:muted") === "1";

function ac() {
  if (typeof window === "undefined") return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.05, delay = 0, slide = 0) {
  const a = ac();
  if (!a || muted) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  step: () => tone(110 + Math.random() * 30, 0.05, "triangle", 0.04),
  bump: () => tone(70, 0.08, "square", 0.04),
  blip: () => tone(520 + Math.random() * 120, 0.035, "square", 0.025),
  open: () => { tone(660, 0.06, "square", 0.04); tone(990, 0.08, "square", 0.04, 0.06); },
  select: () => tone(880, 0.06, "square", 0.04),
  good: () => { tone(660, 0.08, "triangle", 0.06); tone(880, 0.12, "triangle", 0.06, 0.08); },
  bad: () => { tone(300, 0.1, "sawtooth", 0.04); tone(200, 0.16, "sawtooth", 0.04, 0.1); },
  warp: () => tone(300, 0.25, "sine", 0.06, 0, 600),
  newsFlash: () => {
    tone(880, 0.09, "sawtooth", 0.07, 0);
    tone(660, 0.09, "sawtooth", 0.07, 0.09);
    tone(880, 0.14, "sawtooth", 0.08, 0.18);
  },
  ring: () => {
    tone(1046, 0.08, "sine", 0.07, 0);
    tone(1318, 0.08, "sine", 0.07, 0.08);
    tone(1046, 0.08, "sine", 0.07, 0.22);
    tone(1318, 0.1, "sine", 0.07, 0.3);
  },
  day: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.05, i * 0.1)),
  ending: () => [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.06, i * 0.13)),
  isMuted: () => muted,
  toggle: () => {
    muted = !muted;
    localStorage.setItem("ceo-sim:muted", muted ? "1" : "0");
    return muted;
  },
};
