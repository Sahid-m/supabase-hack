"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import type { CharacterLook, Dir } from "@/lib/game/types";
import { B } from "./Prims";
import { YAW, blobTexture, shadeHex } from "./shared";

const EYE = "#1b1b24";

function angleLerp(a: number, b: number, t: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export function BlobShadow({ size = 0.75 }: { size?: number }) {
  const tex = useMemo(() => blobTexture(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} renderOrder={1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

export function Character({ look, facing, moving }: { look: CharacterLook; facing: Dir; moving: boolean }) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const anim = useRef({ blend: 0, phase: 0, yaw: YAW[facing], t: Math.random() * 6 });

  useFrame((_, dt) => {
    const a = anim.current;
    const k = Math.min(1, dt * 12);
    a.blend += ((moving ? 1 : 0) - a.blend) * Math.min(1, dt * (moving ? 18 : 8));
    a.phase += dt * 17 * a.blend;
    a.t += dt;
    a.yaw = angleLerp(a.yaw, YAW[facing], k * 1.3);
    if (root.current) root.current.rotation.y = a.yaw;
    const sw = Math.sin(a.phase) * 0.75 * a.blend;
    if (legL.current) legL.current.rotation.x = sw;
    if (legR.current) legR.current.rotation.x = -sw;
    if (armL.current) armL.current.rotation.x = -sw * 0.9;
    if (armR.current) armR.current.rotation.x = sw * 0.9;
    if (body.current) {
      body.current.position.y = Math.abs(Math.sin(a.phase)) * 0.06 * a.blend + Math.sin(a.t * 2.2) * 0.012 * (1 - a.blend);
      body.current.rotation.z = Math.sin(a.phase) * 0.04 * a.blend;
    }
  });

  const acc = look.accessory ?? "none";
  const jacket = acc === "jacket";
  const hoodie = acc === "hoodie";
  const sleeve = jacket ? "#1c1b20" : look.top;
  const torso = jacket ? "#1c1b20" : look.top;
  const shoe = shadeHex(look.bottom, -0.6);
  const hairDark = shadeHex(look.hair, -0.15);

  return (
    <group>
      <BlobShadow />
      <group ref={root}>
        <group ref={legL} position={[-0.085, 0.3, 0]}>
          <B p={[0, -0.13, 0]} s={[0.13, 0.26, 0.14]} c={look.bottom} />
          <B p={[0, -0.27, 0.02]} s={[0.14, 0.06, 0.18]} c={shoe} />
        </group>
        <group ref={legR} position={[0.085, 0.3, 0]}>
          <B p={[0, -0.13, 0]} s={[0.13, 0.26, 0.14]} c={look.bottom} />
          <B p={[0, -0.27, 0.02]} s={[0.14, 0.06, 0.18]} c={shoe} />
        </group>
        <group ref={body}>
          <B p={[0, 0.46, 0]} s={[0.36, 0.34, 0.24]} c={torso} />
          {jacket && (
            <>
              <B p={[0, 0.47, 0.121]} s={[0.1, 0.3, 0.01]} c={look.top} shadow={false} />
              <B p={[-0.07, 0.56, 0.123]} s={[0.05, 0.12, 0.01]} c="#2c2b33" rot={[0, 0, 0.4]} shadow={false} />
              <B p={[0.07, 0.56, 0.123]} s={[0.05, 0.12, 0.01]} c="#2c2b33" rot={[0, 0, -0.4]} shadow={false} />
            </>
          )}
          {acc === "tie" && (
            <>
              <B p={[0, 0.58, 0.122]} s={[0.12, 0.05, 0.01]} c="#ffffff" shadow={false} />
              <B p={[0, 0.48, 0.124]} s={[0.05, 0.18, 0.01]} c="#c0262d" shadow={false} />
            </>
          )}
          {hoodie && (
            <>
              <B p={[0, 0.68, -0.15]} s={[0.4, 0.22, 0.12]} c={shadeHex(look.top, -0.1)} />
              <B p={[-0.05, 0.5, 0.122]} s={[0.015, 0.12, 0.01]} c="#eeeeee" shadow={false} />
              <B p={[0.05, 0.5, 0.122]} s={[0.015, 0.12, 0.01]} c="#eeeeee" shadow={false} />
              <B p={[0, 0.38, 0.122]} s={[0.2, 0.08, 0.01]} c={shadeHex(look.top, -0.12)} shadow={false} />
            </>
          )}
          <group ref={armL} position={[-0.23, 0.6, 0]}>
            <B p={[0, -0.13, 0]} s={[0.1, 0.26, 0.12]} c={sleeve} />
            <B p={[0, -0.29, 0]} s={[0.09, 0.07, 0.1]} c={look.skin} />
          </group>
          <group ref={armR} position={[0.23, 0.6, 0]}>
            <B p={[0, -0.13, 0]} s={[0.1, 0.26, 0.12]} c={sleeve} />
            <B p={[0, -0.29, 0]} s={[0.09, 0.07, 0.1]} c={look.skin} />
          </group>
          <group position={[0, 0.85, 0]}>
            <B p={[0, 0, 0]} s={[0.46, 0.42, 0.42]} c={look.skin} />
            <B p={[-0.1, -0.02, 0.212]} s={[0.06, 0.1, 0.01]} c={EYE} shadow={false} />
            <B p={[0.1, -0.02, 0.212]} s={[0.06, 0.1, 0.01]} c={EYE} shadow={false} />
            <B p={[-0.09, 0.0, 0.214]} s={[0.02, 0.03, 0.01]} c="#ffffff" shadow={false} />
            <B p={[0.11, 0.0, 0.214]} s={[0.02, 0.03, 0.01]} c="#ffffff" shadow={false} />
            <B p={[-0.16, -0.1, 0.212]} s={[0.06, 0.03, 0.01]} c="#f29a9a" shadow={false} />
            <B p={[0.16, -0.1, 0.212]} s={[0.06, 0.03, 0.01]} c="#f29a9a" shadow={false} />
            <B p={[0, -0.12, 0.212]} s={[0.07, 0.02, 0.01]} c="#8a3a3a" shadow={false} />
            {acc === "cap" ? (
              <>
                <B p={[0, 0.23, 0]} s={[0.49, 0.1, 0.45]} c={look.top} />
                <B p={[0, 0.2, 0.28]} s={[0.4, 0.03, 0.16]} c={shadeHex(look.top, -0.15)} />
                <B p={[0, 0.06, -0.18]} s={[0.48, 0.24, 0.1]} c={look.hair} />
              </>
            ) : (
              <>
                <B p={[0, 0.24, -0.01]} s={[0.5, 0.12, 0.46]} c={look.hair} />
                <B p={[0, 0.05, -0.19]} s={[0.5, 0.32, 0.1]} c={hairDark} />
                <B p={[-0.12, 0.16, 0.2]} s={[0.24, 0.07, 0.06]} c={look.hair} />
                <B p={[-0.235, 0.08, 0]} s={[0.04, 0.2, 0.4]} c={hairDark} />
                <B p={[0.235, 0.08, 0]} s={[0.04, 0.2, 0.4]} c={hairDark} />
              </>
            )}
            {acc === "glasses" && (
              <>
                <B p={[-0.1, -0.02, 0.222]} s={[0.13, 0.12, 0.012]} c="#111111" e="#7fd6ff" ei={0.15} r={0.3} shadow={false} />
                <B p={[0.1, -0.02, 0.222]} s={[0.13, 0.12, 0.012]} c="#111111" e="#7fd6ff" ei={0.15} r={0.3} shadow={false} />
                <B p={[0, 0, 0.222]} s={[0.08, 0.02, 0.01]} c="#111111" shadow={false} />
              </>
            )}
            {acc === "headset" && (
              <>
                <B p={[0, 0.3, 0]} s={[0.52, 0.04, 0.06]} c="#222428" />
                <B p={[-0.25, 0.0, 0]} s={[0.06, 0.14, 0.12]} c="#222428" />
                <B p={[0.25, 0.0, 0]} s={[0.06, 0.14, 0.12]} c="#222428" />
                <B p={[-0.2, -0.1, 0.14]} s={[0.03, 0.03, 0.2]} c="#222428" rot={[0, -0.5, 0]} />
                <B p={[-0.15, -0.12, 0.23]} s={[0.05, 0.05, 0.05]} c="#ff5a5a" e="#ff3030" ei={0.6} shadow={false} />
              </>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
