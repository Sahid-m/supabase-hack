"use client";
import { useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Object3D } from "three";
import { currentRoom, npcsToday, useGame } from "@/lib/game/store";
import type { Room } from "@/lib/game/types";
import { NpcActor, Player } from "./Actors";
import { CameraRig } from "./CameraRig";
import { CampusBackdrop, getTimeTheme } from "./CampusBackdrop";
import { Props } from "./Props";
import { RoomMesh } from "./RoomMesh";
import { DELTA } from "./shared";
import { PathRunner, cancelWalk } from "./tapToWalk";

function Lights({ room, slot }: { room: Room; slot: number }) {
  const theme = getTimeTheme(slot);
  const target = useMemo(() => new Object3D(), []);
  const cx = (room.w - 1) / 2;
  const cz = (room.d - 1) / 2;
  const r = Math.max(room.w, room.d) * 0.9 + 5;
  target.position.set(cx, 0, cz);
  const [ox, oy, oz] = theme.sunOffset;
  return (
    <>
      <hemisphereLight args={[theme.hemiSky, theme.hemiGround, theme.hemiInt]} />
      <ambientLight color={theme.ambColor} intensity={theme.ambInt} />
      <primitive object={target} />
      <directionalLight
        position={[cx + ox, oy, cz + oz]}
        target={target}
        color={theme.sunColor}
        intensity={theme.sunInt}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-camera-left={-r}
        shadow-camera-right={r}
        shadow-camera-top={r}
        shadow-camera-bottom={-r}
        shadow-camera-near={1}
        shadow-camera-far={40}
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
  const slot = useGame((s) => s.slot);
  const theme = getTimeTheme(slot);
  if (!look) return null;
  return (
    <>
      <color attach="background" args={[theme.bg]} />
      <fog attach="fog" args={[theme.fogColor, theme.fogNear, theme.fogFar]} />
      <Lights room={room} slot={slot} />
      <CampusBackdrop room={room} slot={slot} />
      <RoomMesh room={room} />
      <Props props={room.props} theme={room.theme} />
      <Npcs room={room} />
      <Player look={look} />
      <CameraRig room={room} />
      <PathRunner />
    </>
  );
}

const FADE_CSS = `@keyframes ceoWorldFade{0%{opacity:1}30%{opacity:1}100%{opacity:0}}
.ceo-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,transparent 68%,rgba(42,28,16,0.14) 100%)}`;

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
      <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.1, far: 140, position: [0, 8, 15] }}>
        <Scene key={room.id} room={room} />
      </Canvas>
      <div className="ceo-vignette" />
      <div
        key={`${roomId}-${day}`}
        style={{ position: "absolute", inset: 0, background: "#000", pointerEvents: "none", animation: "ceoWorldFade 420ms ease-out forwards" }}
      />
    </div>
  );
}
