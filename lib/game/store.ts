"use client";

import { create } from "zustand";
import { computeEnding } from "./endings";
import { getScenario } from "./scenarios";
import type {
  Choice, ChirpPost, ComposeOption, Dialogue, Dir, Door, Effects, Ending, Hotspot, Npc, Room, Scenario, Stats, TimeSlot,
} from "./types";

export const TIME_SLOTS: TimeSlot[] = ["morning", "afternoon", "evening", "night"];
const DELTA: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export type Toast = { id: number; text: string; effects?: Effects };
export type Screen = "select" | "intro" | "play" | "ending";

type GameState = {
  screen: Screen;
  scenario: Scenario | null;
  day: number;
  slot: number; // index into TIME_SLOTS
  stats: Stats;
  flags: string[];
  room: string;
  px: number;
  pz: number;
  facing: Dir;
  moving: boolean; // true while the step animation plays
  dialogue: { id: string; node: string } | null;
  phoneOpen: boolean;
  posted: string[]; // compose option ids used today
  myPosts: (ChirpPost & { replies?: ChirpPost[] })[];
  usedHotspots: string[]; // ids used today
  talked: string[]; // npc ids talked to today
  toasts: Toast[];
  ending: Ending | null;
  history: string[]; // choice texts picked this run, newest last (context for dynamic events)

  start: (scenarioId: string) => void;
  resume: (save: { scenarioId: string; day: number; slot: number; room: string; px: number; pz: number; stats: Stats; flags: string[] }) => void;
  beginDay: () => void; // closes the intro card, opens the day's opening dialogue
  move: (dir: Dir) => boolean; // one grid step; false if blocked
  face: (dir: Dir) => void;
  setMoving: (m: boolean) => void;
  interact: () => void; // the "A" button: talk / use whatever is in front
  facingTarget: () => { kind: "npc"; npc: Npc } | { kind: "hotspot"; hotspot: Hotspot } | null;
  openDialogue: (id: string) => void;
  injectDialogue: (dialogue: Dialogue, open?: boolean) => void; // adds a generated dialogue to the scenario
  choose: (choice: Choice) => void;
  setPhone: (open: boolean) => void;
  post: (option: ComposeOption) => void;
  sleep: () => void;
  dismissToast: (id: number) => void;
  quit: () => void;
};

let toastId = 0;

export function currentRoom(s: Pick<GameState, "scenario" | "room">): Room | null {
  return s.scenario?.rooms.find((r) => r.id === s.room) ?? null;
}

export function npcsToday(room: Room, day: number) {
  return room.npcs.filter((n) => !n.days || n.days.includes(day));
}

export function visibleChoices(choices: Choice[], flags: string[]) {
  return choices.filter(
    (c) => (c.requireFlags ?? []).every((f) => flags.includes(f)) && !(c.forbidFlags ?? []).some((f) => flags.includes(f)),
  );
}

export function availableCompose(options: ComposeOption[], flags: string[], posted: string[]) {
  return options.filter(
    (o) =>
      !posted.includes(o.id) &&
      (o.requireFlags ?? []).every((f) => flags.includes(f)) &&
      !(o.forbidFlags ?? []).some((f) => flags.includes(f)),
  );
}

function blocked(room: Room, day: number, x: number, z: number) {
  if (x < 0 || z < 0 || x >= room.w || z >= room.d) return true;
  if (npcsToday(room, day).some((n) => n.x === x && n.z === z)) return true;
  if (room.hotspots.some((h) => h.x === x && h.z === z)) return true;
  return room.props.some((p) => {
    const solid = p.solid ?? p.kind !== "rug";
    const w = p.rot === 1 || p.rot === 3 ? (p.d ?? 1) : (p.w ?? 1);
    const d = p.rot === 1 || p.rot === 3 ? (p.w ?? 1) : (p.d ?? 1);
    return solid && x >= p.x && x < p.x + w && z >= p.z && z < p.z + d;
  });
}

function applyEffects(stats: Stats, effects?: Effects): Stats {
  if (!effects) return stats;
  const next = { ...stats };
  for (const [k, v] of Object.entries(effects)) next[k as keyof Stats] = clamp(next[k as keyof Stats] + (v ?? 0));
  return next;
}

export const useGame = create<GameState>((set, get) => ({
  screen: "select",
  scenario: null,
  day: 1,
  slot: 0,
  stats: { stock: 50, reputation: 50, board: 50, sanity: 50 },
  flags: [],
  room: "",
  px: 0,
  pz: 0,
  facing: "down",
  moving: false,
  dialogue: null,
  phoneOpen: false,
  posted: [],
  myPosts: [],
  usedHotspots: [],
  talked: [],
  toasts: [],
  ending: null,
  history: [],

  start: (scenarioId) => {
    const sc = getScenario(scenarioId);
    if (!sc) return;
    set({
      screen: "intro", scenario: sc, day: 1, slot: 0, stats: { ...sc.startStats }, flags: [],
      room: sc.startRoom, px: sc.startX, pz: sc.startZ, facing: "down", moving: false,
      dialogue: null, phoneOpen: false, posted: [], myPosts: [], usedHotspots: [], talked: [], toasts: [], ending: null, history: [],
    });
  },

  resume: (save) => {
    const sc = getScenario(save.scenarioId);
    if (!sc) return;
    const validRoom = sc.rooms.some((r) => r.id === save.room) ? save.room : sc.startRoom;
    set({
      screen: "play", scenario: sc, day: save.day, slot: save.slot, stats: { ...save.stats }, flags: [...save.flags],
      room: validRoom, px: save.px, pz: save.pz, facing: "down", moving: false,
      dialogue: null, phoneOpen: false, posted: [], myPosts: [], usedHotspots: [], talked: [], toasts: [{ id: ++toastId, text: "Loaded cloud save" }], ending: null, history: [],
    });
  },

  beginDay: () => {
    const { scenario, day } = get();
    const plan = scenario?.days.find((d) => d.day === day);
    set({ screen: "play" });
    if (plan?.openingDialogueId) get().openDialogue(plan.openingDialogueId);
  },

  face: (dir) => set({ facing: dir }),
  setMoving: (m) => set({ moving: m }),

  move: (dir) => {
    const s = get();
    if (s.screen !== "play" || s.dialogue || s.phoneOpen || s.moving) return false;
    const room = currentRoom(s);
    if (!room) return false;
    const [dx, dz] = DELTA[dir];
    const nx = s.px + dx;
    const nz = s.pz + dz;
    if (s.facing !== dir) set({ facing: dir });
    const door: Door | undefined = room.doors.find((d) => d.x === nx && d.z === nz);
    if (door) {
      set({ room: door.to, px: door.toX, pz: door.toZ, facing: door.toFacing });
      return true;
    }
    if (blocked(room, s.day, nx, nz)) return false;
    set({ px: nx, pz: nz, moving: true });
    return true;
  },

  facingTarget: () => {
    const s = get();
    const room = currentRoom(s);
    if (!room) return null;
    const [dx, dz] = DELTA[s.facing];
    const tx = s.px + dx;
    const tz = s.pz + dz;
    const npc = npcsToday(room, s.day).find((n) => n.x === tx && n.z === tz);
    if (npc) return { kind: "npc", npc };
    const hotspot = room.hotspots.find((h) => h.x === tx && h.z === tz);
    return hotspot ? { kind: "hotspot", hotspot } : null;
  },

  interact: () => {
    const s = get();
    if (s.screen !== "play" || s.dialogue || s.phoneOpen) return;
    const t = s.facingTarget();
    if (!t) return;
    if (t.kind === "npc") {
      set({ talked: [...new Set([...s.talked, t.npc.id])] });
      get().openDialogue(t.npc.dialogueId);
      return;
    }
    const h = t.hotspot;
    if (h.oncePerDay && s.usedHotspots.includes(h.id)) {
      set({ toasts: [...s.toasts, { id: ++toastId, text: "Already done today." }] });
      return;
    }
    set({ usedHotspots: [...s.usedHotspots, h.id] });
    if (h.action.type === "dialogue") get().openDialogue(h.action.dialogueId);
    else if (h.action.type === "phone") set({ phoneOpen: true });
    else get().sleep();
  },

  openDialogue: (id) => {
    const d = get().scenario?.dialogues[id];
    if (d) set({ dialogue: { id, node: d.start } });
  },

  injectDialogue: (dialogue, open = true) => {
    const sc = get().scenario;
    if (!sc) return;
    set({ scenario: { ...sc, dialogues: { ...sc.dialogues, [dialogue.id]: dialogue } } });
    if (open && !get().dialogue) set({ dialogue: { id: dialogue.id, node: dialogue.start } });
  },

  choose: (choice) => {
    const s = get();
    let flags = s.flags.filter((f) => !(choice.clearFlags ?? []).includes(f));
    flags = [...new Set([...flags, ...(choice.setFlags ?? [])])];
    const stats = applyEffects(s.stats, choice.effects);
    const toasts = choice.effects && Object.keys(choice.effects).length
      ? [...s.toasts, { id: ++toastId, text: choice.text, effects: choice.effects }]
      : s.toasts;
    const myPosts = choice.chirp
      ? [{ id: `c${Date.now()}`, author: s.scenario!.ceo, handle: "@you", text: choice.chirp, likes: 0, reposts: 0, verified: true }, ...s.myPosts]
      : s.myPosts;
    const slot = choice.costsTime ? Math.min(TIME_SLOTS.length - 1, s.slot + 1) : s.slot;
    const history = choice.text === "Continue" ? s.history : [...s.history, choice.text].slice(-30);
    set({ flags, stats, toasts, myPosts, slot, history, dialogue: choice.next && s.dialogue ? { id: s.dialogue.id, node: choice.next } : null });
    if (stats.board <= 0 || stats.sanity <= 0) get().sleep();
  },

  setPhone: (open) => set({ phoneOpen: open }),

  post: (option) => {
    const s = get();
    const virality = Math.round(500 + Math.random() * 20000 * (1 + (option.effects.reputation ?? 0) / 20));
    set({
      posted: [...s.posted, option.id],
      flags: [...new Set([...s.flags, ...(option.setFlags ?? [])])],
      stats: applyEffects(s.stats, option.effects),
      myPosts: [
        { id: option.id, author: s.scenario!.ceo, handle: "@you", text: option.text, likes: Math.max(12, virality), reposts: Math.round(virality / 7), verified: true, replies: option.replies },
        ...s.myPosts,
      ],
      toasts: [...s.toasts, { id: ++toastId, text: "Posted to Chirp", effects: option.effects }],
    });
  },

  sleep: () => {
    const s = get();
    if (!s.scenario) return;
    const lastDay = Math.max(...s.scenario.days.map((d) => d.day));
    const doomed = s.stats.board <= 0 || s.stats.sanity <= 0;
    if (s.day >= lastDay || doomed) {
      set({ screen: "ending", dialogue: null, phoneOpen: false, ending: computeEnding(s.scenario, s.stats, s.flags) });
      return;
    }
    set({
      screen: "intro", day: s.day + 1, slot: 0, dialogue: null, phoneOpen: false, posted: [], usedHotspots: [], talked: [],
      room: s.scenario.startRoom, px: s.scenario.startX, pz: s.scenario.startZ, facing: "down",
      stats: applyEffects(s.stats, { sanity: 8 }),
    });
  },

  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  quit: () => set({ screen: "select", scenario: null, ending: null, dialogue: null, phoneOpen: false }),
}));
