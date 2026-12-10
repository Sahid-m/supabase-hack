"use client";
import { useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Color, Object3D } from "three";
import { currentRoom, npcsToday, useGame } from "@/lib/game/store";
import type { Room } from "@/lib/game/types";
import { NpcActor, Player } from "./Actors";
import { CameraRig } from "./CameraRig";
import { Props } from "./Props";
import { RoomMesh } from "./RoomMesh";
import { DELTA } from "./shared";
import { PathRunner, cancelWalk } from "./tapToWalk";

function Lights({ room }: { room: Room }) {
  const target = useMemo(() => new Object3D(), []);
  const cx = (room.w - 1) / 2;
  const cz = (room.d - 1) / 2;
  const r = Math.max(room.w, room.d) * 0.75 + 2;
  target.position.set(cx, 0, cz);
  const ground = useMemo(() => `#${new Color(room.theme.floor).multiplyScalar(0.6).getHexString()}`, [room.theme.floor]);
  return (
    <>
      <hemisphereLight args={["#fff4e6", ground, 1.1]} />
      <ambientLight intensity={0.35} />
      <primitive object={target} />
      <directionalLight
        position={[cx - 4, 9, cz + 6]}
        target={target}
        color="#ffe2bd"
        intensity={2.1}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
        shadow-camera-left={-r}
        shadow-camera-right={r}
        shadow-camera-top={r}
        shadow-camera-bottom={-r}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
    </>
  );
}

function Npcs({ room }: { room: Room }) {
  const day = useGame((s) => s.day);
  const talked = useGame((s) => s.talked);
  const px = useGame((s) => s.px);
  const pz = useGame((s) => s.pz);
  const facing = useGame((s) => s.facing);
  const tx = px + DELTA[facing][0];
  const tz = pz + DELTA[facing][1];
  return (
    <>
      {npcsToday(room, day).map((n) => (
        <NpcActor key={n.id} npc={n} faced={n.x === tx && n.z === tz} talked={talked.includes(n.id)} playerFacing={facing} />
      ))}
    </>
  );
}

function Scene({ room }: { room: Room }) {
  const look = useGame((s) => s.scenario?.look);
  const bg = useMemo(() => `#${new Color(room.theme.wall).lerp(new Color("#05060a"), 0.86).getHexString()}`, [room.theme.wall]);
  if (!look) return null;
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 16, 34]} />
      <Lights room={room} />
      <RoomMesh room={room} />
      <Props props={room.props} theme={room.theme} />
      <Npcs room={room} />
      <Player look={look} />
      <CameraRig room={room} />
      <PathRunner />
    </>
  );
}

const FADE_CSS = `@keyframes ceoWorldFade{0%{opacity:1}35%{opacity:1}100%{opacity:0}}
.ceo-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,0.55) 100%)}`;

export function World() {
  const room = useGame((s) => currentRoom(s));
  const roomId = useGame((s) => s.room);
  const day = useGame((s) => s.day);
  const blocking = useGame((s) => s.screen !== "play" || !!s.dialogue || s.phoneOpen);
  useEffect(() => {
    if (blocking) cancelWalk();
  }, [blocking]);
  useEffect(() => cancelWalk, [roomId]);
  if (!room) return null;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <style>{FADE_CSS}</style>
      <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 34, near: 0.1, far: 80, position: [0, 10, 10] }}>
        <Scene key={room.id} room={room} />
      </Canvas>
      <div className="ceo-vignette" />
      <div
        key={`${roomId}-${day}`}
        style={{ position: "absolute", inset: 0, background: "#000", pointerEvents: "none", animation: "ceoWorldFade 520ms ease-out forwards" }}
      />
    </div>
  );
}
