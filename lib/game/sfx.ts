"use client";

let ctx: AudioContext | null = null;
let muted = typeof window !== "undefined" && localStorage.getItem("ceo-sim:muted") === "1";

function ac() {
  if (typeof window === "undefined") return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.1, delay = 0, slide = 0) {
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
  osc.stop(t + dur + 0.03);
}

export const sfx = {
  // crisp sneaker tap
  step: () => {
    tone(145 + Math.random() * 45, 0.045, "triangle", 0.09, 0, -50);
  },
  // wall bonk
  bump: () => tone(85, 0.09, "square", 0.09, 0, -30),
  // Pokemon-style dialogue blip
  blip: () => tone(560 + Math.random() * 140, 0.03, "square", 0.045),
  // UI pop / dialogue open
  open: () => {
    tone(660, 0.06, "triangle", 0.11);
    tone(990, 0.09, "triangle", 0.11, 0.055);
  },
  // menu click
  select: () => tone(880, 0.055, "triangle", 0.1, 0, 120),
  // Chirp post chime
  chirp: () => {
    tone(1046, 0.06, "sine", 0.12, 0);
    tone(1318, 0.08, "sine", 0.12, 0.06);
    tone(1568, 0.12, "sine", 0.12, 0.12);
  },
  // positive stat ding
  good: () => {
    tone(587, 0.08, "triangle", 0.13, 0);
    tone(880, 0.14, "triangle", 0.14, 0.07);
    tone(1174, 0.18, "sine", 0.12, 0.14);
  },
  // negative stat buzz
  bad: () => {
    tone(260, 0.11, "sawtooth", 0.09, 0, -40);
    tone(180, 0.18, "sawtooth", 0.1, 0.1, -45);
  },
  // door transition swoosh
  warp: () => {
    tone(280, 0.2, "sine", 0.12, 0, 540);
    tone(520, 0.14, "triangle", 0.08, 0.08, 220);
  },
  // dramatic TV NEWS FLASH stinger
  newsFlash: () => {
    tone(110, 0.32, "sawtooth", 0.14, 0, -35);
    tone(880, 0.08, "square", 0.11, 0);
    tone(660, 0.08, "square", 0.11, 0.08);
    tone(880, 0.08, "square", 0.11, 0.16);
    tone(1174, 0.22, "sawtooth", 0.12, 0.24);
  },
  // vibrating smartphone ringtone
  ring: () => {
    tone(1046, 0.07, "sine", 0.13, 0);
    tone(1318, 0.07, "sine", 0.13, 0.07);
    tone(1046, 0.07, "sine", 0.13, 0.14);
    tone(1318, 0.09, "sine", 0.13, 0.21);
    tone(1046, 0.07, "sine", 0.12, 0.42);
    tone(1318, 0.1, "sine", 0.12, 0.49);
  },
  // morning fanfare
  day: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.11, i * 0.09)),
  // ending victory/drama fanfare
  ending: () => [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.24, "triangle", 0.12, i * 0.12)),
  isMuted: () => muted,
  toggle: () => {
    muted = !muted;
    try {
      localStorage.setItem("ceo-sim:muted", muted ? "1" : "0");
    } catch {
      /* ignore */
    }
    return muted;
  },
};
