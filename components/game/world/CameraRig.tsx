"use client";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, type PerspectiveCamera } from "three";
import type { Room } from "@/lib/game/types";
import { playerPos } from "./Actors";

const PITCH = (53 * Math.PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const camShake = { power: 0 };
export function triggerShake(power = 0.28) {
  camShake.power = Math.max(camShake.power, power);
}

export function CameraRig({ room }: { room: Room }) {
  const { camera, size } = useThree();
  const look = useRef(new Vector3());
  const snap = useRef(-1);
  const tmp = useRef(new Vector3());

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const cam = camera as PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const portrait = aspect < 0.8;
    const dist = portrait ? 10.2 : aspect < 1.3 ? 11.2 : 12.2;
    const fov = portrait ? 38 : 34;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const halfW = Math.tan((fov * Math.PI) / 360) * dist * aspect - 0.6;
    const minX = -0.5 + halfW;
    const maxX = room.w - 0.5 - halfW;
    const x = minX > maxX ? (room.w - 1) / 2 : clamp(playerPos.x, minX, maxX);
    const lo = Math.min((room.d - 1) / 2, 2.2);
    const hi = Math.max((room.d - 1) / 2, room.d - 3);
    const z = clamp(playerPos.z, lo, hi) + 0.3;
    const target = tmp.current.set(x, 0.4, z);
    const instant = snap.current !== playerPos.snapped;
    snap.current = playerPos.snapped;
    if (instant) look.current.copy(target);
    else look.current.lerp(target, 1 - Math.exp(-dt * 12));
    let sx = 0;
    let sy = 0;
    if (camShake.power > 0.004) {
      sx = (Math.random() - 0.5) * camShake.power;
      sy = (Math.random() - 0.5) * camShake.power;
      camShake.power *= Math.exp(-dt * 10);
    } else {
      camShake.power = 0;
    }
    cam.position.set(look.current.x + sx, look.current.y + Math.sin(PITCH) * dist + sy, look.current.z + Math.cos(PITCH) * dist);
    cam.lookAt(look.current);
  });
  return null;
}
