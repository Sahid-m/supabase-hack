import { useFrame } from "@react-three/fiber";
import { currentRoom, npcsToday, useGame } from "@/lib/game/store";
import type { Dir, Room } from "@/lib/game/types";
import { DELTA, DIRS, dirBetween, isBlocked } from "./shared";

type Plan = { steps: Dir[]; final?: { dir: Dir; kind: "face" | "interact" | "step" }; ex: number; ez: number; room: string; gx: number; gz: number };

export const walk: { plan: Plan | null } = { plan: null };

export function cancelWalk() {
  walk.plan = null;
}

function bfs(room: Room, day: number, sx: number, sz: number, goals: Set<string>) {
  const key = (x: number, z: number) => `${x},${z}`;
  const prev = new Map<string, [string, Dir] | null>([[key(sx, sz), null]]);
  const q: [number, number][] = [[sx, sz]];
  while (q.length) {
    const [x, z] = q.shift()!;
    const k = key(x, z);
    if (goals.has(k)) {
      const steps: Dir[] = [];
      let cur = k;
      for (let p = prev.get(cur); p; p = prev.get(cur)) {
        steps.unshift(p[1]);
        cur = p[0];
      }
      return { steps, x, z };
    }
    for (const d of DIRS) {
      const nx = x + DELTA[d][0];
      const nz = z + DELTA[d][1];
      const nk = key(nx, nz);
      if (prev.has(nk) || isBlocked(room, day, nx, nz)) continue;
      prev.set(nk, [k, d]);
      q.push([nx, nz]);
    }
  }
  return null;
}

export function walkTo(tx: number, tz: number) {
  const s = useGame.getState();
  if (s.screen !== "play" || s.dialogue || s.phoneOpen) return;
  const room = currentRoom(s);
  if (!room) return;
  const door = room.doors.some((d) => d.x === tx && d.z === tz);
  const target = npcsToday(room, s.day).some((n) => n.x === tx && n.z === tz) || room.hotspots.some((h) => h.x === tx && h.z === tz);
  const free = !isBlocked(room, s.day, tx, tz);
  const goals = new Set<string>();
  if (free) goals.add(`${tx},${tz}`);
  else
    for (const d of DIRS) {
      const nx = tx + DELTA[d][0];
      const nz = tz + DELTA[d][1];
      if (nx === s.px && nz === s.pz) goals.add(`${nx},${nz}`);
      else if (!isBlocked(room, s.day, nx, nz)) goals.add(`${nx},${nz}`);
    }
  if (!goals.size) return;
  const r = bfs(room, s.day, s.px, s.pz, goals);
  if (!r) return;
  const dir = dirBetween(r.x, r.z, tx, tz);
  const final: Plan["final"] = free ? undefined : { dir, kind: door ? "step" : target ? "interact" : "face" };
  walk.plan = { steps: r.steps, final, ex: s.px, ez: s.pz, room: s.room, gx: free ? tx : r.x, gz: free ? tz : r.z };
}

export function PathRunner() {
  useFrame(() => {
    const plan = walk.plan;
    if (!plan) return;
    const s = useGame.getState();
    if (s.screen !== "play" || s.dialogue || s.phoneOpen || s.room !== plan.room || s.px !== plan.ex || s.pz !== plan.ez) {
      walk.plan = null;
      return;
    }
    if (s.moving) return;
    const step = plan.steps.shift();
    if (step) {
      if (!s.move(step)) walk.plan = null;
      else {
        const n = useGame.getState();
        plan.ex = n.px;
        plan.ez = n.pz;
      }
      return;
    }
    walk.plan = null;
    if (!plan.final) return;
    if (plan.final.kind === "step") s.move(plan.final.dir);
    else {
      s.face(plan.final.dir);
      if (plan.final.kind === "interact") useGame.getState().interact();
    }
  });
  return null;
}
