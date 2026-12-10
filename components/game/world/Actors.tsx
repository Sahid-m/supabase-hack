"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Group } from "three";
import { useGame } from "@/lib/game/store";
import type { CharacterLook, Npc } from "@/lib/game/types";
import { input, useUi } from "@/components/game/ui/uiStore";
import { Character } from "./Character";
import { B } from "./Prims";
import { DELTA, OPPOSITE } from "./shared";
import { walkTo } from "./tapToWalk";

const STEP = 0.115;

export const playerPos = { x: 0, z: 0, room: "", snapped: 0 };

export function Player({ look }: { look: CharacterLook }) {
  const g = useRef<Group>(null);
  const facing = useGame((s) => s.facing);
  const moving = useGame((s) => s.moving);
  const tw = useRef({ fx: 0, fz: 0, tx: NaN, tz: NaN, room: "", t: 1 });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = useGame.getState();
    const w = tw.current;
    if (s.px !== w.tx || s.pz !== w.tz || s.room !== w.room) {
      const near = Math.abs(s.px - w.tx) + Math.abs(s.pz - w.tz) === 1 && s.room === w.room;
      if (near) {
        w.fx = Number.isFinite(w.tx) ? w.tx : playerPos.x;
        w.fz = Number.isFinite(w.tz) ? w.tz : playerPos.z;
        w.t = 0;
      } else {
        w.t = 1;
        playerPos.snapped++;
      }
      w.tx = s.px;
      w.tz = s.pz;
      w.room = s.room;
    }
    if (w.t < 1) {
      w.t += dt / STEP;
      if (w.t >= 1) {
        const overflow = w.t - 1;
        playerPos.x = w.tx;
        playerPos.z = w.tz;
        w.t = 1;
        if (s.moving) s.setMoving(false);
        // Chain the next step on the exact same frame if a direction is still held (zero-stutter glide)
        const held = input.touch ?? input.keys[input.keys.length - 1];
        if (held && s.screen === "play" && !s.dialogue && !s.phoneOpen && !useUi.getState().menuOpen) {
          const moved = useGame.getState().move(held);
          if (moved) {
            const next = useGame.getState();
            if (next.room === w.room && Math.abs(next.px - w.tx) + Math.abs(next.pz - w.tz) === 1) {
              w.fx = w.tx;
              w.fz = w.tz;
              w.tx = next.px;
              w.tz = next.pz;
              w.t = Math.min(0.9, overflow);
              playerPos.x = w.fx + (w.tx - w.fx) * w.t;
              playerPos.z = w.fz + (w.tz - w.fz) * w.t;
            }
          } else {
            useGame.getState().face(held);
          }
        }
      } else {
        playerPos.x = w.fx + (w.tx - w.fx) * w.t;
        playerPos.z = w.fz + (w.tz - w.fz) * w.t;
      }
    } else {
      playerPos.x = w.tx;
      playerPos.z = w.tz;
      if (s.moving) s.setMoving(false);
    }
    playerPos.room = w.room;
    g.current?.position.set(playerPos.x, 0, playerPos.z);
  });

  return (
    <group ref={g}>
      <Character look={look} facing={facing} moving={moving} />
    </group>
  );
}

function Exclaim() {
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime;
    g.current.position.y = 1.45 + Math.abs(Math.sin(t * 3.2)) * 0.14;
    g.current.rotation.y = Math.sin(t * 1.5) * 0.4;
  });
  return (
    <group ref={g}>
      <B p={[0, 0.12, 0]} s={[0.09, 0.2, 0.09]} c="#ffd23f" e="#ffb000" ei={1.1} shadow={false} />
      <B p={[0, -0.06, 0]} s={[0.09, 0.08, 0.09]} c="#ffd23f" e="#ffb000" ei={1.1} shadow={false} />
    </group>
  );
}

const tag: React.CSSProperties = {
  background: "rgba(12,14,20,0.82)", color: "#fff", padding: "4px 9px", borderRadius: 8, whiteSpace: "nowrap",
  fontFamily: "ui-sans-serif, system-ui", fontSize: 12, lineHeight: 1.2, textAlign: "center", pointerEvents: "none",
  border: "1px solid rgba(255,255,255,0.18)", boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
};

export function NpcActor({ npc, faced, talked, playerFacing }: { npc: Npc; faced: boolean; talked: boolean; playerFacing: ReturnType<typeof useGame.getState>["facing"] }) {
  return (
    <group
      position={[npc.x, 0, npc.z]}
      onClick={(e) => {
        e.stopPropagation();
        walkTo(npc.x, npc.z);
      }}
    >
      <Character look={npc.look} facing={faced ? OPPOSITE[playerFacing] : npc.facing} moving={false} />
      <mesh position={[0, 0.6, 0]} visible={false}>
        <boxGeometry args={[0.7, 1.3, 0.7]} />
      </mesh>
      {!talked && <Exclaim />}
      {faced && (
        <Html position={[0, talked ? 1.5 : 1.85, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div style={tag}>
            <div style={{ fontWeight: 700 }}>{npc.name}</div>
            <div style={{ opacity: 0.7, fontSize: 10 }}>{npc.role}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function facedTile(px: number, pz: number, facing: keyof typeof DELTA) {
  return [px + DELTA[facing][0], pz + DELTA[facing][1]] as const;
}

export { tag as tagStyle };
