"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { CanvasTexture, NearestFilter, SRGBColorSpace, type Group, type Mesh, type MeshBasicMaterial } from "three";
import { useGame } from "@/lib/game/store";
import type { Door, Hotspot, Room } from "@/lib/game/types";
import { B, C } from "./Prims";
import { DELTA, propAt, shadeHex } from "./shared";
import { tagStyle } from "./Actors";
import { walk, walkTo } from "./tapToWalk";

const WALL_H = 2.3;
const SIDE_H = 1.1;
const T = 0.2;

function Floor({ room }: { room: Room }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    const px = 32;
    c.width = room.w * px;
    c.height = room.d * px;
    const g = c.getContext("2d")!;
    const a = room.theme.floor;
    const b = shadeHex(a, -0.07);
    for (let x = 0; x < room.w; x++)
      for (let z = 0; z < room.d; z++) {
        g.fillStyle = (x + z) % 2 ? b : a;
        g.fillRect(x * px, z * px, px, px);
        g.fillStyle = "rgba(255,255,255,0.05)";
        g.fillRect(x * px, z * px, px, 1);
        g.fillRect(x * px, z * px, 1, px);
      }
    const t = new CanvasTexture(c);
    t.magFilter = NearestFilter;
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [room]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(room.w - 1) / 2, 0, (room.d - 1) / 2]} receiveShadow>
        <planeGeometry args={[room.w, room.d]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(room.w - 1) / 2, 0.001, (room.d - 1) / 2]}
        onClick={(e) => {
          e.stopPropagation();
          walkTo(Math.round(e.point.x), Math.round(e.point.z));
        }}
      >
        <planeGeometry args={[room.w + 2, room.d + 2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}

function runs(n: number, gap: (i: number) => boolean) {
  const out: [number, number][] = [];
  let start = -1;
  for (let i = 0; i <= n; i++) {
    const open = i < n && !gap(i);
    if (open && start < 0) start = i;
    if (!open && start >= 0) {
      out.push([start, i - 1]);
      start = -1;
    }
  }
  return out;
}

function Walls({ room }: { room: Room }) {
  const { w, d, theme, doors } = room;
  const wall = theme.wall;
  const dark = shadeHex(wall, -0.18);
  const trim = theme.accent;
  const back = runs(w, (x) => doors.some((o) => o.z === -1 && o.x === x));
  const left = runs(d, (z) => doors.some((o) => o.x === -1 && o.z === z));
  const right = runs(d, (z) => doors.some((o) => o.x === w && o.z === z));
  return (
    <>
      {back.map(([a, b]) => {
        const cx = (a + b) / 2;
        const len = b - a + 1 + (a === 0 ? T : 0) + (b === w - 1 ? T : 0);
        const ox = (b === w - 1 ? T / 2 : 0) - (a === 0 ? T / 2 : 0);
        return (
          <group key={`b${a}`} position={[cx + ox, 0, -0.5 - T / 2]}>
            <B p={[0, WALL_H / 2, 0]} s={[len, WALL_H, T]} c={wall} r={0.9} />
            <B p={[0, 0.45, 0.01]} s={[len, 0.9, T]} c={dark} r={0.9} />
            <B p={[0, 0.06, 0.02]} s={[len, 0.12, T]} c={trim} />
            <B p={[0, 0.92, 0.02]} s={[len, 0.05, T]} c={trim} />
            <B p={[0, WALL_H + 0.04, 0]} s={[len, 0.08, T + 0.06]} c={shadeHex(trim, -0.2)} />
          </group>
        );
      })}
      {[
        [left, -0.5 - T / 2],
        [right, w - 0.5 + T / 2],
      ].map(([segs, x]) =>
        (segs as [number, number][]).map(([a, b]) => (
          <group key={`s${x}${a}`} position={[x as number, 0, (a + b) / 2]}>
            <B p={[0, SIDE_H / 2, 0]} s={[T, SIDE_H, b - a + 1]} c={wall} r={0.9} />
            <B p={[0, 0.06, 0]} s={[T + 0.02, 0.12, b - a + 1]} c={trim} />
            <B p={[0, SIDE_H + 0.03, 0]} s={[T + 0.06, 0.06, b - a + 1]} c={shadeHex(trim, -0.2)} />
          </group>
        )),
      )}
    </>
  );
}

function DoorMesh({ door, room, near }: { door: Door; room: Room; near: boolean }) {
  const mat = useRef<Mesh>(null);
  const arrow = useRef<Group>(null);
  const side = door.z < 0 ? "back" : door.z >= room.d ? "front" : door.x < 0 ? "left" : "right";
  const [ix, iz] = side === "back" ? [0, 1] : side === "front" ? [0, -1] : side === "left" ? [1, 0] : [-1, 0];
  const yaw = side === "back" ? 0 : side === "front" ? Math.PI : side === "left" ? Math.PI / 2 : -Math.PI / 2;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (mat.current) (mat.current.material as MeshBasicMaterial).opacity = (near ? 0.75 : 0.4) + Math.sin(t * 3) * 0.15;
    if (arrow.current) arrow.current.position.y = 0.06 + Math.abs(Math.sin(t * 2.5)) * 0.08;
  });
  const h = side === "back" ? 1.75 : SIDE_H + 0.5;
  return (
    <group
      position={[door.x + ix * 0.5, 0, door.z + iz * 0.5]}
      rotation={[0, yaw, 0]}
      onClick={(e) => {
        e.stopPropagation();
        walkTo(door.x, door.z);
      }}
    >
      {side !== "front" && (
        <>
          <B p={[-0.47, h / 2, -T / 2]} s={[0.08, h, T + 0.08]} c={room.theme.accent} />
          <B p={[0.47, h / 2, -T / 2]} s={[0.08, h, T + 0.08]} c={room.theme.accent} />
          <B p={[0, h + 0.04, -T / 2]} s={[1.02, 0.08, T + 0.08]} c={room.theme.accent} />
          <B p={[0, h / 2, -T]} s={[0.86, h, 0.04]} c="#0b0c10" e={room.theme.accent} ei={0.12} shadow={false} />
        </>
      )}
      <mesh ref={mat} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, side === "front" ? -0.05 : 0.08]}>
        <planeGeometry args={[0.86, side === "front" ? 0.8 : 0.5]} />
        <meshBasicMaterial color={room.theme.accent} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <group ref={arrow} position={[0, 0.06, side === "front" ? -0.05 : 0.08]}>
        <B p={[-0.07, 0, 0]} s={[0.2, 0.03, 0.06]} c="#ffffff" e="#ffffff" ei={0.8} rot={[0, 0.7, 0]} shadow={false} />
        <B p={[0.07, 0, 0]} s={[0.2, 0.03, 0.06]} c="#ffffff" e="#ffffff" ei={0.8} rot={[0, -0.7, 0]} shadow={false} />
      </group>
      {near && (
        <Html position={[0, side === "front" ? 0.9 : h + 0.4, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div style={tagStyle}>{door.label}</div>
        </Html>
      )}
    </group>
  );
}

function HotspotMesh({ h, room, faced }: { h: Hotspot; room: Room; faced: boolean }) {
  const gem = useRef<Group>(null);
  const onProp = !!propAt(room, h.x, h.z);
  const base = onProp ? 1.55 : 1.05;
  useFrame(({ clock }, dt) => {
    if (!gem.current) return;
    gem.current.rotation.y += dt * (faced ? 3 : 1.4);
    gem.current.position.y = base + Math.sin(clock.elapsedTime * 2.4) * 0.07;
    const s = faced ? 1.25 : 1;
    gem.current.scale.setScalar(gem.current.scale.x + (s - gem.current.scale.x) * Math.min(1, dt * 8));
  });
  const a = room.theme.accent;
  return (
    <group
      position={[h.x, 0, h.z]}
      onClick={(e) => {
        e.stopPropagation();
        walkTo(h.x, h.z);
      }}
    >
      {!onProp && (
        <>
          <C p={[0, 0.06, 0]} rad={0.34} h={0.12} c={shadeHex(room.theme.wall, -0.4)} />
          <C p={[0, 0.4, 0]} rad={0.12} h={0.6} c="#2a2d36" />
          <B p={[0, 0.76, 0.02]} s={[0.36, 0.26, 0.06]} c="#1a1c22" rot={[-0.5, 0, 0]} />
          <B p={[0, 0.765, 0.055]} s={[0.3, 0.2, 0.01]} c="#000" e={a} ei={1.3} rot={[-0.5, 0, 0]} shadow={false} />
          <C p={[0, 0.125, 0]} rad={0.36} h={0.01} c={a} e={a} ei={1.2} shadow={false} />
        </>
      )}
      <group ref={gem} position={[0, base, 0]}>
        <mesh>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#ffffff" emissive={a} emissiveIntensity={faced ? 2.2 : 1.3} />
        </mesh>
      </group>
      <mesh position={[0, 0.6, 0]} visible={false}>
        <boxGeometry args={[0.8, 1.6, 0.8]} />
      </mesh>
    </group>
  );
}

function FacingHighlight({ room }: { room: Room }) {
  const px = useGame((s) => s.px);
  const pz = useGame((s) => s.pz);
  const facing = useGame((s) => s.facing);
  const g = useRef<Group>(null);
  const tx = px + DELTA[facing][0];
  const tz = pz + DELTA[facing][1];
  const inside = tx >= 0 && tz >= 0 && tx < room.w && tz < room.d;
  useFrame(({ clock }) => {
    if (g.current) g.current.children.forEach((c) => (((c as Mesh).material as MeshBasicMaterial).opacity = 0.35 + Math.sin(clock.elapsedTime * 4) * 0.2));
  });
  if (!inside) return null;
  const e = 0.46;
  return (
    <group ref={g} position={[tx, 0.02, tz]}>
      {[
        [0, -e, 0.92, 0.05],
        [0, e, 0.92, 0.05],
        [-e, 0, 0.05, 0.92],
        [e, 0, 0.05, 0.92],
      ].map(([x, z, sx, sz], i) => (
        <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[sx, sz]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function GoalMarker({ color }: { color: string }) {
  const m = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const p = walk.plan;
    if (!m.current) return;
    m.current.visible = !!p && p.steps.length > 0;
    if (p) m.current.position.set(p.gx, 0.03, p.gz);
    const s = 0.8 + Math.sin(clock.elapsedTime * 6) * 0.1;
    m.current.scale.set(s, s, s);
  });
  return (
    <mesh ref={m} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.24, 0.32, 24]} />
      <meshBasicMaterial color={color} transparent opacity={0.85} depthWrite={false} />
    </mesh>
  );
}

export function RoomMesh({ room }: { room: Room }) {
  const px = useGame((s) => s.px);
  const pz = useGame((s) => s.pz);
  const facing = useGame((s) => s.facing);
  const tx = px + DELTA[facing][0];
  const tz = pz + DELTA[facing][1];
  return (
    <>
      <Floor room={room} />
      <Walls room={room} />
      {room.doors.map((d, i) => (
        <DoorMesh key={i} door={d} room={room} near={Math.abs(d.x - px) + Math.abs(d.z - pz) <= 1} />
      ))}
      {room.hotspots.map((h) => (
        <HotspotMesh key={h.id} h={h} room={room} faced={h.x === tx && h.z === tz} />
      ))}
      <FacingHighlight room={room} />
      <GoalMarker color={room.theme.accent} />
    </>
  );
}
