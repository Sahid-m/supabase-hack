// Shared contract for the CEO Simulator. Every module (world, ui, scenarios, endings) builds on these types.

export type StatKey = "stock" | "reputation" | "board" | "sanity";
export type Stats = Record<StatKey, number>; // each 0..100
export type Effects = Partial<Record<StatKey, number>>; // deltas applied to Stats, clamped to 0..100

export type Dir = "up" | "down" | "left" | "right";
export type TimeSlot = "morning" | "afternoon" | "evening" | "night";

// Props the 3D engine knows how to build. Scenarios may only use these.
export type PropKind =
  | "desk" | "chair" | "sofa" | "bed" | "plant" | "bookshelf" | "tv" | "whiteboard"
  | "server-rack" | "podium" | "table" | "kitchen" | "window" | "rug" | "lamp"
  | "gpu-tower" | "screen-wall" | "car" | "camera" | "trophy" | "fridge" | "laptop";

export type Theme = {
  floor: string; // hex colours
  wall: string;
  accent: string;
};

export type Prop = {
  kind: PropKind;
  x: number; // tile column (0 = left)
  z: number; // tile row (0 = back wall)
  w?: number; // footprint in tiles, default 1
  d?: number; // default 1
  rot?: 0 | 1 | 2 | 3; // quarter turns
  solid?: boolean; // default true (blocks movement); rugs default false
  color?: string; // optional tint
};

export type Action =
  | { type: "dialogue"; dialogueId: string }
  | { type: "phone" }
  | { type: "sleep" }; // ends the current day

export type Hotspot = {
  id: string;
  x: number;
  z: number;
  label: string; // shown as an "A: label" prompt when facing it
  action: Action;
  oncePerDay?: boolean;
};

export type Door = {
  x: number;
  z: number;
  to: string; // room id
  toX: number;
  toZ: number;
  toFacing: Dir;
  label: string; // e.g. "To the office"
};

export type Npc = {
  id: string;
  name: string;
  role: string;
  x: number;
  z: number;
  facing: Dir;
  look: CharacterLook;
  dialogueId: string;
  // optional: only present on these days (1-based). Omit = every day.
  days?: number[];
  // optional: wanders within this many tiles of home (0/undefined = static)
  wander?: number;
};

export type CharacterLook = {
  skin: string;
  hair: string;
  top: string; // shirt/jacket colour
  bottom: string;
  accessory?: "glasses" | "headset" | "cap" | "tie" | "jacket" | "hoodie" | "none";
};

export type Room = {
  id: string;
  name: string;
  w: number; // tiles wide (x)
  d: number; // tiles deep (z)
  theme: Theme;
  props: Prop[];
  npcs: Npc[];
  hotspots: Hotspot[];
  doors: Door[];
};

export type Choice = {
  text: string;
  effects?: Effects;
  next?: string; // node id in same dialogue; omit = close dialogue
  setFlags?: string[];
  clearFlags?: string[];
  requireFlags?: string[]; // choice only shown if all flags set
  forbidFlags?: string[]; // choice hidden if any of these flags set
  chirp?: string; // auto-posts this to the player's Chirp feed
  costsTime?: boolean; // advances the time slot (default false)
};

export type DialogueNode = {
  id: string;
  speaker: string; // npc name, "You", "Narrator", "Breaking News"
  text: string;
  choices: Choice[]; // empty = single "Continue" that closes
};

export type Dialogue = {
  id: string;
  start: string;
  nodes: Record<string, DialogueNode>;
};

export type ChirpPost = {
  id: string;
  author: string;
  handle: string;
  text: string;
  likes: number;
  reposts: number;
  verified?: boolean;
};

export type ComposeOption = {
  id: string;
  text: string; // what the player posts
  effects: Effects;
  setFlags?: string[];
  requireFlags?: string[];
  forbidFlags?: string[];
  replies?: ChirpPost[]; // reactions shown under the post
};

export type DayPlan = {
  day: number; // 1-based
  title: string; // e.g. "Day 1 · Keynote Eve"
  intro: string; // narration card shown at day start
  openingDialogueId?: string; // auto-opens after the intro (breaking news, a call…)
  feed: ChirpPost[]; // Chirp timeline for this day
  compose: ComposeOption[]; // things the player can post today (each once)
  objectives: string[]; // human-readable goals shown in HUD
};

export type EndingAxis = {
  // one dimension of the combinatorial ending, evaluated in order; first matching band wins
  id: string;
  bands: { min?: number; max?: number; stat?: StatKey; flag?: string; label: string; line: string }[];
};

export type Scenario = {
  id: string;
  title: string; // "The Leather Jacket"
  ceo: string; // parody name
  company: string; // parody company
  tagline: string;
  inspiredBy: string; // one line, e.g. "Inspired by the 2024 AI chip boom"
  cover: { bg: string; fg: string }; // colours for the select card
  look: CharacterLook; // the player character
  startRoom: string;
  startX: number;
  startZ: number;
  startStats: Stats;
  days: DayPlan[];
  rooms: Room[];
  dialogues: Record<string, Dialogue>;
  endingAxes: EndingAxis[]; // combinatorial endings (see lib/game/endings.ts)
  signatureFlags: string[]; // flags that add epilogue lines + change the ending id
};

export type Ending = {
  id: string; // stable id, e.g. "nvidia:3-1-4:keynote_hit,rumor_denied"
  number: number; // 1..total, stable per id
  total: number; // total endings possible in this scenario
  title: string;
  lines: string[]; // epilogue lines
  stats: Stats;
  score: number;
};
