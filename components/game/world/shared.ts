import { BoxGeometry, CanvasTexture, CylinderGeometry, Color, MeshStandardMaterial, SphereGeometry, type Texture } from "three";
import type { Dir, Prop, Room } from "@/lib/game/types";
import { npcsToday } from "@/lib/game/store";

export const DELTA: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const DIRS: Dir[] = ["up", "down", "left", "right"];
export const YAW: Record<Dir, number> = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
export const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

export function dirBetween(ax: number, az: number, bx: number, bz: number): Dir {
  const dx = bx - ax;
  const dz = bz - az;
  if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? "right" : "left";
  return dz > 0 ? "down" : "up";
}

export function footprint(p: Prop) {
  const swap = p.rot === 1 || p.rot === 3;
  return { w: swap ? (p.d ?? 1) : (p.w ?? 1), d: swap ? (p.w ?? 1) : (p.d ?? 1) };
}

export function propAt(room: Room, x: number, z: number, solidOnly = true) {
  return room.props.find((p) => {
    if (solidOnly && !(p.solid ?? p.kind !== "rug")) return false;
    const f = footprint(p);
    return x >= p.x && x < p.x + f.w && z >= p.z && z < p.z + f.d;
  });
}

export function isBlocked(room: Room, day: number, x: number, z: number) {
  if (x < 0 || z < 0 || x >= room.w || z >= room.d) return true;
  if (npcsToday(room, day).some((n) => n.x === x && n.z === z)) return true;
  if (room.hotspots.some((h) => h.x === x && h.z === z)) return true;
  return !!propAt(room, x, z);
}

export const boxGeo = new BoxGeometry(1, 1, 1);
export const cylGeo = new CylinderGeometry(1, 1, 1, 18);
export const sphereGeo = new SphereGeometry(1, 16, 12);

const mats = new Map<string, MeshStandardMaterial>();
export function mat(color: string, emissive?: string, intensity = 1, rough = 0.75, metal = 0.05) {
  const key = `${color}|${emissive ?? ""}|${intensity}|${rough}|${metal}`;
  let m = mats.get(key);
  if (!m) {
    m = new MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    if (emissive) {
      m.emissive = new Color(emissive);
      m.emissiveIntensity = intensity;
    }
    mats.set(key, m);
  }
  return m;
}

export function shade(hex: string, amt: number) {
  const c = new Color(hex);
  return amt < 0 ? c.lerp(new Color("#000000"), -amt) : c.lerp(new Color("#ffffff"), amt);
}
export const shadeHex = (hex: string, amt: number) => `#${shade(hex, amt).getHexString()}`;

let blob: Texture | null = null;
export function blobTexture() {
  if (blob) return blob;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(0.6, "rgba(0,0,0,0.25)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  blob = new CanvasTexture(c);
  return blob;
}
