"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CanvasTexture,
  ClampToEdgeWrapping,
  LinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
} from "three";
import type { Door, Room } from "@/lib/game/types";
import { B, C, S } from "./Prims";
import { boxGeo, mat, shadeHex, sphereGeo } from "./shared";

export type TimeTheme = {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  bg: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  hemiSky: string;
  hemiGround: string;
  hemiInt: number;
  ambColor: string;
  ambInt: number;
  sunColor: string;
  sunInt: number;
  sunOffset: [number, number, number];
  cloudColor: string;
  hillColor: string;
  windowColor: string;
  windowEmissive: string;
  windowGlow: number;
  lampGlow: number;
  headlightGlow: number;
  isNight: boolean;
  isEvening: boolean;
};

export const TIME_THEMES: readonly TimeTheme[] = [
  // 0: Morning - warm golden-blue sky, peach sun
  {
    skyTop: "#7bbce8",
    skyMid: "#b8dff8",
    skyHorizon: "#ffe4c4",
    bg: "#b8dff8",
    fogColor: "#d9ecfa",
    fogNear: 26,
    fogFar: 68,
    hemiSky: "#fff3e0",
    hemiGround: "#68a862",
    hemiInt: 1.15,
    ambColor: "#ffeedd",
    ambInt: 0.28,
    sunColor: "#ffd6a0",
    sunInt: 2.2,
    sunOffset: [-9, 10, 8],
    cloudColor: "#fffaf2",
    hillColor: "#6eb379",
    windowColor: "#89b8d4",
    windowEmissive: "#ffe4a8",
    windowGlow: 0.14,
    lampGlow: 0.2,
    headlightGlow: 0.35,
    isNight: false,
    isEvening: false,
  },
  // 1: Afternoon - bright crisp sky, warm daylight
  {
    skyTop: "#4ea8e8",
    skyMid: "#7ec8f2",
    skyHorizon: "#ccebfb",
    bg: "#7ec8f2",
    fogColor: "#bce3f9",
    fogNear: 28,
    fogFar: 74,
    hemiSky: "#ffffff",
    hemiGround: "#5ca658",
    hemiInt: 1.25,
    ambColor: "#edf7ff",
    ambInt: 0.32,
    sunColor: "#fff4d9",
    sunInt: 2.4,
    sunOffset: [4, 14, 9],
    cloudColor: "#ffffff",
    hillColor: "#5ea86b",
    windowColor: "#78adc9",
    windowEmissive: "#d9f0ff",
    windowGlow: 0.12,
    lampGlow: 0.12,
    headlightGlow: 0.25,
    isNight: false,
    isEvening: false,
  },
  // 2: Evening - dramatic sunset orange/purple, long warm golden light
  {
    skyTop: "#4f3b78",
    skyMid: "#d96b52",
    skyHorizon: "#f7a974",
    bg: "#d96b52",
    fogColor: "#ec956b",
    fogNear: 24,
    fogFar: 64,
    hemiSky: "#ffbe8c",
    hemiGround: "#4b4059",
    hemiInt: 1.05,
    ambColor: "#ffd0b0",
    ambInt: 0.3,
    sunColor: "#ff9b57",
    sunInt: 2.35,
    sunOffset: [12, 7.5, 6],
    cloudColor: "#ffd2b3",
    hillColor: "#7c5c75",
    windowColor: "#4f627d",
    windowEmissive: "#ffd278",
    windowGlow: 1.45,
    lampGlow: 1.7,
    headlightGlow: 1.6,
    isNight: false,
    isEvening: true,
  },
  // 3: Night - deep twilight indigo, moonlight, glowing windows & warm streetlights
  {
    skyTop: "#0a0f22",
    skyMid: "#141b33",
    skyHorizon: "#233056",
    bg: "#141b33",
    fogColor: "#1a2442",
    fogNear: 22,
    fogFar: 62,
    hemiSky: "#7492d4",
    hemiGround: "#1c2638",
    hemiInt: 0.92,
    ambColor: "#8ea8d9",
    ambInt: 0.38,
    sunColor: "#adc9ff",
    sunInt: 1.45,
    sunOffset: [-6, 13, 9],
    cloudColor: "#2f3d63",
    hillColor: "#1d2a49",
    windowColor: "#24304a",
    windowEmissive: "#ffe082",
    windowGlow: 2.15,
    lampGlow: 2.4,
    headlightGlow: 2.4,
    isNight: true,
    isEvening: false,
  },
];

export function getTimeTheme(slot: number): TimeTheme {
  return TIME_THEMES[Math.max(0, Math.min(TIME_THEMES.length - 1, slot))] ?? TIME_THEMES[1];
}

function createGrassTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#6ac263";
  g.fillRect(0, 0, 256, 256);

  // Soft sunlit mowing stripes
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) {
      g.fillStyle = "rgba(145, 224, 118, 0.24)";
      g.fillRect(i * 32, 0, 32, 256);
    }
  }
  // Subtle organic meadow patches & tiny clover/wildflower dots
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 42; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rad = 8 + rand() * 18;
    g.fillStyle = rand() > 0.5 ? "rgba(130, 214, 108, 0.2)" : "rgba(74, 162, 74, 0.16)";
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    g.fillStyle = rand() > 0.25 ? "rgba(86, 174, 78, 0.35)" : "rgba(255, 246, 185, 0.45)";
    g.fillRect(x, y, 2, 2);
  }

  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(14, 14);
  t.magFilter = LinearFilter;
  t.colorSpace = SRGBColorSpace;
  return t;
}

function createSkyTexture(theme: TimeTheme) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(0.55, theme.skyMid);
  grad.addColorStop(1, theme.skyHorizon);
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 128);
  const t = new CanvasTexture(c);
  t.wrapS = ClampToEdgeWrapping;
  t.wrapT = ClampToEdgeWrapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}

function createGlowDiscTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 224, 148, 0.52)");
  grad.addColorStop(0.45, "rgba(255, 210, 120, 0.2)");
  grad.addColorStop(1, "rgba(255, 200, 100, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function nearAnyDoor(doors: Door[], x: number, z: number, minDist = 2.1) {
  return doors.some((d) => Math.hypot(d.x - x, d.z - z) < minDist);
}

function Tree({ p, scale = 1, shadow = true, variant = 0 }: { p: [number, number, number]; scale?: number; shadow?: boolean; variant?: number }) {
  const c1 = variant === 0 ? "#48a64c" : variant === 1 ? "#58b854" : "#3f9649";
  const c2 = shadeHex(c1, 0.14);
  const c3 = shadeHex(c1, -0.1);
  return (
    <group position={p} scale={scale}>
      <C p={[0, 0.65, 0]} rad={0.18} h={1.3} c="#7d5233" r={0.9} shadow={shadow} />
      <S p={[0, 1.55, 0]} rad={[0.78, 0.66, 0.78]} c={c3} r={0.9} shadow={shadow} />
      <S p={[-0.35, 1.82, 0.18]} rad={[0.56, 0.5, 0.56]} c={c1} r={0.9} shadow={shadow} />
      <S p={[0.36, 1.86, -0.14]} rad={[0.54, 0.48, 0.54]} c={c1} r={0.9} shadow={shadow} />
      <S p={[0.04, 2.2, 0.04]} rad={[0.52, 0.44, 0.52]} c={c2} r={0.9} shadow={shadow} />
    </group>
  );
}

function PalmTree({ p, scale = 1, rotY = 0, shadow = true }: { p: [number, number, number]; scale?: number; rotY?: number; shadow?: boolean }) {
  const fronds = [0, 1.25, 2.5, 3.75, 5.0];
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={scale}>
      <C p={[0, 0.65, 0]} rad={0.15} h={1.3} c="#8d6242" rot={[0, 0, -0.06]} r={0.9} shadow={shadow} />
      <C p={[0.08, 1.8, 0]} rad={0.12} h={1.2} c="#986c4a" rot={[0, 0, -0.1]} r={0.9} shadow={shadow} />
      <C p={[0.2, 2.85, 0]} rad={0.095} h={1.05} c="#a17552" rot={[0, 0, -0.12]} r={0.9} shadow={shadow} />
      <group position={[0.28, 3.35, 0]}>
        <S p={[0, -0.06, 0]} rad={0.14} c="#6d4c30" shadow={false} />
        {fronds.map((a, i) => (
          <group key={i} rotation={[0, a, 0]}>
            <B p={[0.58, 0.08, 0]} s={[1.15, 0.07, 0.34]} c={i % 2 === 0 ? "#4ca84a" : "#5cb852"} rot={[0, 0, -0.26]} r={0.85} shadow={shadow} />
            <B p={[1.18, -0.16, 0]} s={[0.52, 0.06, 0.24]} c="#3f9442" rot={[0, 0, -0.62]} r={0.85} shadow={false} />
          </group>
        ))}
      </group>
    </group>
  );
}

function Bush({ p, scale = 1, flowers }: { p: [number, number, number]; scale?: number; flowers?: string }) {
  return (
    <group position={p} scale={scale}>
      <S p={[0, 0.22, 0]} rad={[0.42, 0.3, 0.38]} c="#459e48" r={0.9} shadow={false} />
      <S p={[0.24, 0.18, 0.08]} rad={[0.28, 0.22, 0.28]} c="#58b854" r={0.9} shadow={false} />
      <S p={[-0.22, 0.17, -0.06]} rad={[0.26, 0.2, 0.26]} c="#3c8f42" r={0.9} shadow={false} />
      {flowers && (
        <>
          <S p={[0.1, 0.38, 0.14]} rad={0.065} c={flowers} shadow={false} />
          <S p={[-0.14, 0.34, 0.12]} rad={0.06} c={flowers} shadow={false} />
          <S p={[0.28, 0.28, -0.02]} rad={0.055} c="#fff2a6" shadow={false} />
        </>
      )}
    </group>
  );
}

function Bench({ p, rotY = 0 }: { p: [number, number, number]; rotY?: number }) {
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <B p={[0, 0.32, 0]} s={[1.15, 0.07, 0.4]} c="#a87449" r={0.8} shadow={false} />
      <B p={[0, 0.56, -0.17]} s={[1.15, 0.26, 0.06]} c="#96653d" rot={[-0.12, 0, 0]} r={0.8} shadow={false} />
      <B p={[-0.46, 0.16, 0]} s={[0.07, 0.32, 0.36]} c="#2f3540" shadow={false} />
      <B p={[0.46, 0.16, 0]} s={[0.07, 0.32, 0.36]} c="#2f3540" shadow={false} />
    </group>
  );
}

function StreetLamp({
  p,
  theme,
  glowTex,
}: {
  p: [number, number, number];
  theme: TimeTheme;
  glowTex: CanvasTexture;
}) {
  const lit = theme.isNight || theme.isEvening;
  return (
    <group position={p}>
      <C p={[0, 0.08, 0]} rad={0.14} h={0.16} c="#2c3340" shadow={false} />
      <C p={[0, 1.35, 0]} rad={0.055} h={2.5} c="#343c4a" m={0.35} r={0.5} shadow={false} />
      <B p={[0, 2.6, 0]} s={[0.26, 0.06, 0.26]} c="#2c3340" shadow={false} />
      <S
        p={[0, 2.74, 0]}
        rad={0.17}
        c="#fff6d9"
        e="#ffcf70"
        ei={theme.lampGlow}
        r={0.2}
        shadow={false}
      />
      {lit && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <planeGeometry args={[2.9, 2.9]} />
          <meshBasicMaterial
            map={glowTex}
            transparent
            opacity={theme.isNight ? 0.85 : 0.45}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

function CampusCar({
  p,
  rotY = 0,
  color,
  theme,
  lidar = false,
}: {
  p: [number, number, number];
  rotY?: number;
  color: string;
  theme: TimeTheme;
  lidar?: boolean;
}) {
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      {/* Body */}
      <B p={[0, 0.32, 0]} s={[1.85, 0.34, 0.92]} c={color} r={0.25} m={0.35} shadow={false} />
      {/* Cabin */}
      <B p={[-0.08, 0.62, 0]} s={[1.02, 0.3, 0.78]} c={shadeHex(color, -0.06)} r={0.25} m={0.35} shadow={false} />
      {/* Windows */}
      <B p={[-0.08, 0.62, 0]} s={[0.92, 0.22, 0.8]} c="#25364a" r={0.1} m={0.6} shadow={false} />
      <B p={[-0.08, 0.62, 0]} s={[1.04, 0.22, 0.68]} c="#25364a" r={0.1} m={0.6} shadow={false} />
      {/* Wheels */}
      {[
        [-0.56, 0.16, 0.45],
        [0.56, 0.16, 0.45],
        [-0.56, 0.16, -0.45],
        [0.56, 0.16, -0.45],
      ].map(([wx, wy, wz], i) => (
        <C key={i} p={[wx, wy, wz]} rad={0.16} h={0.12} c="#1a1d22" rot={[Math.PI / 2, 0, 0]} shadow={false} />
      ))}
      {/* Headlights (+x front) */}
      <B p={[0.93, 0.35, 0.28]} s={[0.02, 0.09, 0.18]} c="#fffbe0" e="#fff3b0" ei={theme.headlightGlow} shadow={false} />
      <B p={[0.93, 0.35, -0.28]} s={[0.02, 0.09, 0.18]} c="#fffbe0" e="#fff3b0" ei={theme.headlightGlow} shadow={false} />
      {/* Taillights (-x rear) */}
      <B p={[-0.93, 0.35, 0.28]} s={[0.02, 0.08, 0.18]} c="#ff4d4d" e="#ff2e2e" ei={theme.headlightGlow * 0.9} shadow={false} />
      <B p={[-0.93, 0.35, -0.28]} s={[0.02, 0.08, 0.18]} c="#ff4d4d" e="#ff2e2e" ei={theme.headlightGlow * 0.9} shadow={false} />
      {/* Silicon Valley autonomous lidar dome */}
      {lidar && (
        <>
          <C p={[-0.06, 0.82, 0]} rad={0.07} h={0.12} c="#2b303a" shadow={false} />
          <C p={[-0.06, 0.9, 0]} rad={0.11} h={0.09} c="#f0f4f8" e="#4cd4ff" ei={0.6} shadow={false} />
        </>
      )}
    </group>
  );
}

function CruisingCars({ cx, theme, accent }: { cx: number; theme: TimeTheme; accent: string }) {
  const carA = useRef<Group>(null);
  const carB = useRef<Group>(null);
  const span = 58;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (carA.current) {
      carA.current.position.x += dt * 3.1;
      if (carA.current.position.x > cx + span / 2) carA.current.position.x = cx - span / 2;
    }
    if (carB.current) {
      carB.current.position.x -= dt * 2.45;
      if (carB.current.position.x < cx - span / 2) carB.current.position.x = cx + span / 2;
    }
  });

  return (
    <>
      <group ref={carA} position={[cx - 10, -0.04, -4.55]}>
        <CampusCar p={[0, 0, 0]} rotY={0} color="#f2f5f9" theme={theme} lidar />
      </group>
      <group ref={carB} position={[cx + 14, -0.04, -6.2]}>
        <CampusCar p={[0, 0, 0]} rotY={Math.PI} color={accent} theme={theme} />
      </group>
    </>
  );
}

function OfficeTower({
  p,
  w,
  h,
  d,
  facade,
  trim,
  theme,
  solar = false,
  accent,
}: {
  p: [number, number, number];
  w: number;
  h: number;
  d: number;
  facade: string;
  trim: string;
  theme: TimeTheme;
  solar?: boolean;
  accent?: string;
}) {
  const floors = Math.max(2, Math.floor((h - 0.8) / 0.92));
  const cols = Math.max(2, Math.floor((w - 0.6) / 0.95));
  const winMat = mat(theme.windowColor, theme.windowEmissive, theme.windowGlow, 0.2, 0.35);
  const dimWinMat = mat(shadeHex(theme.windowColor, -0.18), theme.windowEmissive, theme.windowGlow * 0.25, 0.25, 0.3);

  return (
    <group position={p}>
      {/* Main concrete/glass volume */}
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={facade} r={0.75} shadow={false} />
      {/* Architectural plinth & roofline parapet */}
      <B p={[0, 0.22, 0]} s={[w + 0.18, 0.44, d + 0.18]} c={trim} r={0.8} shadow={false} />
      <B p={[0, h + 0.08, 0]} s={[w + 0.16, 0.16, d + 0.16]} c={trim} r={0.7} shadow={false} />
      {/* Optional accent brand band */}
      {accent && (
        <B p={[0, h - 0.32, d / 2 + 0.03]} s={[w * 0.6, 0.14, 0.04]} c={accent} e={accent} ei={theme.isNight ? 1.5 : 0.45} shadow={false} />
      )}
      {/* Front window grid */}
      {Array.from({ length: floors }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const lit = (r * 7 + c * 11 + Math.round(p[0])) % 5 !== 0;
          const x = (c - (cols - 1) / 2) * ((w - 0.7) / cols);
          const y = 0.85 + r * 0.88;
          return (
            <mesh
              key={`${r}-${c}`}
              geometry={boxGeo}
              material={lit ? winMat : dimWinMat}
              position={[x, y, d / 2 + 0.02]}
              scale={[0.56, 0.48, 0.03]}
            />
          );
        }),
      )}
      {/* Rooftop solar panel array */}
      {solar && (
        <group position={[0, h + 0.24, 0]}>
          {[-0.25, 0.25].map((off, i) => (
            <B key={i} p={[0, 0.08, off * d]} s={[w * 0.72, 0.05, d * 0.28]} c="#1e3456" m={0.4} r={0.25} rot={[0.26, 0, 0]} shadow={false} />
          ))}
        </group>
      )}
    </group>
  );
}

function SpaceshipDome({ p, theme, accent }: { p: [number, number, number]; theme: TimeTheme; accent: string }) {
  return (
    <group position={p}>
      {/* Wide circular glass ring HQ (Silicon Valley spaceship campus) */}
      <C p={[0, 0.16, 0]} rad={4.3} h={0.32} c="#d6dce3" r={0.75} shadow={false} />
      <C p={[0, 1.1, 0]} rad={4.05} h={1.55} c={theme.windowColor} e={theme.windowEmissive} ei={theme.windowGlow * 0.7} r={0.18} m={0.35} shadow={false} />
      {/* Horizontal sunshade fins */}
      <C p={[0, 0.75, 0]} rad={4.25} h={0.1} c="#eef2f6" r={0.5} shadow={false} />
      <C p={[0, 1.4, 0]} rad={4.25} h={0.1} c="#eef2f6" r={0.5} shadow={false} />
      <C p={[0, 1.98, 0]} rad={4.35} h={0.18} c="#eef2f6" r={0.5} shadow={false} />
      {/* Lush rooftop park + central glass atrium dome */}
      <C p={[0, 2.09, 0]} rad={3.35} h={0.08} c="#56ad57" r={0.9} shadow={false} />
      <S p={[0, 2.05, 0]} rad={[2.1, 1.15, 2.1]} c="#a6daf2" e={accent} ei={theme.isNight ? 0.55 : 0.12} r={0.15} m={0.3} shadow={false} />
    </group>
  );
}

function CampusMonolith({ p, accent, theme }: { p: [number, number, number]; accent: string; theme: TimeTheme }) {
  const glow = theme.isNight ? 1.8 : theme.isEvening ? 1.2 : 0.45;
  return (
    <group position={p}>
      {/* Stone planter base */}
      <B p={[0, 0.18, 0]} s={[3.2, 0.36, 0.9]} c="#d4d0c7" r={0.85} shadow={false} />
      {/* Brushed aluminum billboard frame */}
      <B p={[0, 1.55, 0]} s={[2.8, 2.35, 0.24]} c="#272d38" m={0.45} r={0.4} shadow={false} />
      {/* Glowing screen panel tinted with room.theme.accent */}
      <B p={[0, 1.62, 0.13]} s={[2.5, 1.88, 0.03]} c={accent} e={accent} ei={glow} r={0.25} shadow={false} />
      {/* Crisp geometric logo bars */}
      <B p={[-0.45, 1.85, 0.16]} s={[0.85, 0.22, 0.02]} c="#ffffff" e="#ffffff" ei={glow * 0.9} shadow={false} />
      <B p={[0.35, 1.48, 0.16]} s={[1.1, 0.12, 0.02]} c="#ffffff" e="#ffffff" ei={glow * 0.65} shadow={false} />
      <B p={[-0.25, 1.2, 0.16]} s={[0.6, 0.1, 0.02]} c="#ffffff" e="#ffffff" ei={glow * 0.5} shadow={false} />
    </group>
  );
}

function Clouds({ cx, theme }: { cx: number; theme: TimeTheme }) {
  const refs = useRef<(Group | null)[]>([]);
  const clouds = useMemo(
    () => [
      // Distant horizon-layer clouds (framed right above the campus skyline)
      { x: -18, y: 3.4, z: -31, s: 1.35, speed: 0.36 },
      { x: -4, y: 3.8, z: -33, s: 1.55, speed: 0.28 },
      { x: 11, y: 3.3, z: -30, s: 1.25, speed: 0.42 },
      { x: 24, y: 3.7, z: -34, s: 1.45, speed: 0.31 },
      // High overhead clouds (y = 14..18)
      { x: -12, y: 14.8, z: -12, s: 1.8, speed: 0.48 },
      { x: 6, y: 16.4, z: -6, s: 2.0, speed: 0.35 },
      { x: 20, y: 15.2, z: -16, s: 1.7, speed: 0.41 },
    ],
    [],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.position.x += dt * clouds[i].speed;
      if (g.position.x > cx + 34) g.position.x = cx - 34;
    });
  });

  const cMat = mat(theme.cloudColor, theme.isEvening ? "#ff9f73" : undefined, theme.isEvening ? 0.22 : 0, 0.95, 0);
  return (
    <>
      {clouds.map((cl, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[cx + cl.x, cl.y, cl.z]}
          scale={cl.s}
        >
          <mesh geometry={sphereGeo} material={cMat} position={[0, 0, 0]} scale={[1.15, 0.56, 0.72]} />
          <mesh geometry={sphereGeo} material={cMat} position={[-0.75, -0.08, 0.06]} scale={[0.78, 0.44, 0.62]} />
          <mesh geometry={sphereGeo} material={cMat} position={[0.78, -0.06, -0.05]} scale={[0.84, 0.46, 0.6]} />
          <mesh geometry={sphereGeo} material={cMat} position={[0.18, 0.26, 0]} scale={[0.66, 0.42, 0.55]} />
        </group>
      ))}
    </>
  );
}

function CelestialSky({ cx, cz, slot, theme }: { cx: number; cz: number; slot: number; theme: TimeTheme }) {
  const skyTex = useMemo(() => createSkyTexture(theme), [theme]);
  useEffect(() => () => skyTex.dispose(), [skyTex]);

  const starRefs = useRef<(Mesh | null)[]>([]);
  const skyZ = cz - 42.5;
  const starZ = cz - 41.5;
  const bodyZ = cz - 41.0;

  const stars = useMemo(
    () => [
      [-22, 3.8],
      [-17, 3.0],
      [-13, 4.2],
      [-7, 3.3],
      [-2, 4.1],
      [3, 2.9],
      [8, 4.0],
      [13, 3.4],
      [18, 4.3],
      [23, 3.1],
      [-19, 4.4],
      [1, 4.3],
      [15, 4.2],
      [-5, 3.7],
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!theme.isNight) return;
    const t = clock.elapsedTime;
    starRefs.current.forEach((m, i) => {
      if (!m) return;
      (m.material as MeshBasicMaterial).opacity = 0.5 + 0.5 * Math.sin(t * (1.8 + (i % 4) * 0.6) + i * 2.1);
    });
  });

  const sunPos: [number, number, number] =
    slot === 0
      ? [cx - 14, 3.35, bodyZ]
      : slot === 1
        ? [cx + 5, 3.55, bodyZ]
        : slot === 2
          ? [cx + 13, 2.4, bodyZ]
          : [cx - 11, 3.35, bodyZ];

  return (
    <>
      {/* Painted horizon sky backdrop behind the 80x80 ground edge */}
      <mesh position={[cx, 4.2, skyZ]}>
        <planeGeometry args={[140, 10]} />
        <meshBasicMaterial map={skyTex} fog={false} depthWrite={false} />
      </mesh>

      {/* Sun or Crescent Moon */}
      {!theme.isNight ? (
        <group position={sunPos}>
          <mesh>
            <sphereGeometry args={[slot === 2 ? 1.45 : 1.15, 18, 14]} />
            <meshBasicMaterial color={slot === 2 ? "#ff9852" : slot === 0 ? "#ffe0a3" : "#fff7c9"} fog={false} />
          </mesh>
          <mesh>
            <circleGeometry args={[slot === 2 ? 2.8 : 2.1, 24]} />
            <meshBasicMaterial
              color={slot === 2 ? "#ffad6e" : "#ffe7b3"}
              transparent
              opacity={0.28}
              fog={false}
              depthWrite={false}
            />
          </mesh>
        </group>
      ) : (
        <group position={sunPos}>
          {/* Crescent moon: luminous orb + sky-indigo offset mask */}
          <mesh>
            <circleGeometry args={[1.05, 24]} />
            <meshBasicMaterial color="#fff8d6" fog={false} />
          </mesh>
          <mesh position={[0.42, 0.16, 0.04]}>
            <circleGeometry args={[0.92, 24]} />
            <meshBasicMaterial color={theme.skyMid} fog={false} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <circleGeometry args={[2.1, 24]} />
            <meshBasicMaterial color="#9bb8ff" transparent opacity={0.14} fog={false} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* Twinkling stars at night */}
      {theme.isNight &&
        stars.map(([sx, sy], i) => (
          <mesh
            key={i}
            ref={(el) => {
              starRefs.current[i] = el;
            }}
            position={[cx + sx, sy, starZ]}
          >
            <octahedronGeometry args={[i % 3 === 0 ? 0.11 : 0.075, 0]} />
            <meshBasicMaterial color="#fff9df" transparent opacity={0.85} fog={false} />
          </mesh>
        ))}
    </>
  );
}

export function CampusBackdrop({ room, slot }: { room: Room; slot: number }) {
  const theme = getTimeTheme(slot);
  const cx = (room.w - 1) / 2;
  const cz = (room.d - 1) / 2;
  const westRoadX = -5.6;
  const eastRoadX = room.w + 4.6;
  const backRoadZ = -5.4;

  const grassTex = useMemo(() => createGrassTexture(), []);
  const glowTex = useMemo(() => createGlowDiscTexture(), []);
  useEffect(() => () => grassTex.dispose(), [grassTex]);
  useEffect(() => () => glowTex.dispose(), [glowTex]);

  const streetLamps = useMemo(() => {
    const pts: [number, number, number][] = [
      [cx - 10, -0.05, -3.5],
      [cx - 3.5, -0.05, -3.5],
      [cx + 3.5, -0.05, -3.5],
      [cx + 10, -0.05, -3.5],
      [westRoadX + 2.1, -0.05, cz - 2.2],
      [westRoadX + 2.1, -0.05, cz + 2.6],
      [eastRoadX - 2.1, -0.05, cz - 2.2],
      [eastRoadX - 2.1, -0.05, cz + 2.6],
    ];
    return pts.filter(([x, , z]) => !nearAnyDoor(room.doors, x, z, 1.8));
  }, [cx, cz, eastRoadX, westRoadX, room.doors]);

  const trees = useMemo(() => {
    const list: { p: [number, number, number]; s: number; palm?: boolean; v?: number; shadow?: boolean }[] = [
      // Left & right campus greenbelts (safe 2+ tile apron around room)
      { p: [-3.1, -0.05, -1.8], s: 1.05, v: 0 },
      { p: [-3.4, -0.05, cz + 1.8], s: 0.92, v: 1 },
      { p: [room.w + 2.2, -0.05, -1.6], s: 1.0, v: 2 },
      { p: [room.w + 2.4, -0.05, cz + 1.9], s: 0.95, v: 0 },
      // Iconic California palms along the avenues & boulevard
      { p: [-7.8, -0.05, -2.5], s: 1.05, palm: true },
      { p: [-8.0, -0.05, 4.2], s: 0.95, palm: true },
      { p: [room.w + 6.9, -0.05, -2.4], s: 1.08, palm: true },
      { p: [room.w + 7.1, -0.05, 4.4], s: 0.96, palm: true },
      { p: [cx - 11.5, -0.05, -8.5], s: 1.02, palm: true, shadow: false },
      { p: [cx + 11.2, -0.05, -8.6], s: 1.05, palm: true, shadow: false },
      // Lush park trees across the back boulevard
      { p: [cx - 16.5, -0.05, -9.0], s: 1.15, v: 1, shadow: false },
      { p: [cx - 6.8, -0.05, -8.8], s: 1.0, v: 0, shadow: false },
      { p: [cx + 1.2, -0.05, -9.2], s: 1.08, v: 2, shadow: false },
      { p: [cx + 15.8, -0.05, -9.1], s: 1.12, v: 1, shadow: false },
      // Far flank parklands
      { p: [-10.8, -0.05, 0.5], s: 1.15, v: 0, shadow: false },
      { p: [-11.5, -0.05, -8.2], s: 1.2, v: 2, shadow: false },
      { p: [room.w + 9.8, -0.05, 0.8], s: 1.12, v: 1, shadow: false },
      { p: [room.w + 10.6, -0.05, -8.0], s: 1.18, v: 0, shadow: false },
    ];
    return list.filter((t) => !nearAnyDoor(room.doors, t.p[0], t.p[2], 2.5));
  }, [cx, cz, room.w, room.doors]);

  const frontBushes = useMemo(() => {
    const zFront = room.d + 1.45;
    const candidates: { p: [number, number, number]; s: number; f?: string }[] = [
      { p: [-1.4, -0.05, zFront], s: 0.95, f: "#ff8585" },
      { p: [1.2, -0.05, zFront + 0.55], s: 0.82, f: "#ffd84d" },
      { p: [cx, -0.05, zFront + 0.95], s: 0.86, f: "#b794ff" },
      { p: [room.w - 2.1, -0.05, zFront + 0.55], s: 0.84, f: "#ff8585" },
      { p: [room.w + 0.4, -0.05, zFront], s: 0.95, f: "#ffd84d" },
    ];
    return candidates.filter((b) => !nearAnyDoor(room.doors, b.p[0], b.p[2], 2.1));
  }, [cx, room.d, room.w, room.doors]);

  const showPond = !nearAnyDoor(room.doors, room.w + 2.5, 0.8, 2.5);

  return (
    <group>
      {/* Sky backdrop, sun/moon, stars & drifting clouds */}
      <CelestialSky cx={cx} cz={cz} slot={slot} theme={theme} />
      <Clouds cx={cx} theme={theme} />

      {/* Expansive 80x80 lush Silicon Valley campus lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.06, cz]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>

      {/* Architectural stone courtyard plaza surrounding the building */}
      <B p={[cx, -0.056, cz]} s={[room.w + 3.2, 0.014, room.d + 2.8]} c="#dcd6c8" r={0.9} shadow={false} />
      <B p={[cx, -0.058, cz]} s={[room.w + 3.5, 0.01, room.d + 3.1]} c="#c4bdb0" r={0.9} shadow={false} />

      {/* Stone pathways extending cleanly from every door */}
      {room.doors.map((d, i) => {
        if (d.z < 0) {
          return <B key={`dp-${i}`} p={[d.x, -0.052, -2.2]} s={[1.45, 0.014, 3.0]} c="#e2ddd1" r={0.85} shadow={false} />;
        }
        if (d.z >= room.d) {
          return <B key={`dp-${i}`} p={[d.x, -0.052, room.d + 1.7]} s={[1.45, 0.014, 3.6]} c="#e2ddd1" r={0.85} shadow={false} />;
        }
        if (d.x < 0) {
          return <B key={`dp-${i}`} p={[-2.7, -0.052, d.z]} s={[4.2, 0.014, 1.45]} c="#e2ddd1" r={0.85} shadow={false} />;
        }
        return <B key={`dp-${i}`} p={[room.w + 1.8, -0.052, d.z]} s={[4.2, 0.014, 1.45]} c="#e2ddd1" r={0.85} shadow={false} />;
      })}

      {/* Low decorative garden curb along the open front (+z) */}
      <B p={[cx, -0.01, room.d + 2.8]} s={[room.w + 8.0, 0.1, 0.24]} c="#d3cec3" r={0.85} shadow={false} />

      {/* Back Silicon Valley Boulevard + raised sidewalks + dashed lane divider */}
      <B p={[cx, -0.052, backRoadZ]} s={[78, 0.016, 3.3]} c="#414854" r={0.92} shadow={false} />
      <B p={[cx, -0.036, backRoadZ + 2.0]} s={[78, 0.05, 0.85]} c="#d4d8de" r={0.85} shadow={false} />
      <B p={[cx, -0.036, backRoadZ - 2.0]} s={[78, 0.05, 0.85]} c="#d4d8de" r={0.85} shadow={false} />
      {Array.from({ length: 17 }, (_, i) => (
        <B key={`dash-${i}`} p={[cx - 32 + i * 4, -0.042, backRoadZ]} s={[1.7, 0.008, 0.14]} c="#f5c747" r={0.8} shadow={false} />
      ))}

      {/* West & East campus avenues + sidewalks */}
      <B p={[westRoadX, -0.052, cz + 4]} s={[2.8, 0.016, 28]} c="#414854" r={0.92} shadow={false} />
      <B p={[westRoadX + 1.75, -0.036, cz + 5.5]} s={[0.75, 0.05, 22]} c="#d4d8de" r={0.85} shadow={false} />
      <B p={[eastRoadX, -0.052, cz + 4]} s={[2.8, 0.016, 28]} c="#414854" r={0.92} shadow={false} />
      <B p={[eastRoadX - 1.75, -0.036, cz + 5.5]} s={[0.75, 0.05, 22]} c="#d4d8de" r={0.85} shadow={false} />

      {/* Crosswalk stripes on the back boulevard */}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((zOff, i) => (
        <B key={`cw-c-${i}`} p={[cx, -0.042, backRoadZ + zOff]} s={[1.6, 0.008, 0.24]} c="#eef2f6" r={0.8} shadow={false} />
      ))}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((xOff, i) => (
        <B key={`cw-w-${i}`} p={[westRoadX + xOff, -0.042, cz]} s={[0.24, 0.008, 1.5]} c="#eef2f6" r={0.8} shadow={false} />
      ))}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((xOff, i) => (
        <B key={`cw-e-${i}`} p={[eastRoadX + xOff, -0.042, cz]} s={[0.24, 0.008, 1.5]} c="#eef2f6" r={0.8} shadow={false} />
      ))}

      {/* Parked low-poly Silicon Valley EVs along side avenues */}
      <CampusCar p={[westRoadX - 0.5, -0.04, 1.2]} rotY={Math.PI / 2} color="#3468b8" theme={theme} />
      <CampusCar p={[eastRoadX + 0.5, -0.04, 2.2]} rotY={-Math.PI / 2} color="#e05353" theme={theme} />
      <CampusCar p={[eastRoadX + 0.5, -0.04, 5.4]} rotY={-Math.PI / 2} color="#dce2e8" theme={theme} />

      {/* Slowly cruising cars along the back boulevard */}
      <CruisingCars cx={cx} theme={theme} accent={room.theme.accent} />

      {/* Campus trees & California palms */}
      {trees.map((t, i) =>
        t.palm ? (
          <PalmTree key={`tr-${i}`} p={t.p} scale={t.s} rotY={i * 1.1} shadow={t.shadow ?? true} />
        ) : (
          <Tree key={`tr-${i}`} p={t.p} scale={t.s} variant={t.v ?? 0} shadow={t.shadow ?? true} />
        ),
      )}

      {/* Low flower bushes along front garden & plaza edges */}
      {frontBushes.map((b, i) => (
        <Bush key={`fb-${i}`} p={b.p} scale={b.s} flowers={b.f} />
      ))}
      <Bush p={[cx - 5.5, -0.05, -2.5]} scale={0.9} flowers="#ffd84d" />
      <Bush p={[cx + 5.8, -0.05, -2.5]} scale={0.9} flowers="#ff8585" />

      {/* Wooden campus benches along sidewalks */}
      <Bench p={[cx - 5.8, -0.03, -3.2]} rotY={0} />
      <Bench p={[cx + 6.2, -0.03, -3.2]} rotY={0} />

      {/* Shimmering side courtyard reflection pond when clear of doors */}
      {showPond && (
        <group position={[room.w + 2.45, -0.04, 0.8]}>
          <B p={[0, 0.08, 0]} s={[1.9, 0.16, 2.6]} c="#d4d0c7" r={0.85} shadow={false} />
          <B p={[0, 0.13, 0]} s={[1.56, 0.08, 2.26]} c="#4bc2db" e="#38a6c4" ei={theme.isNight ? 0.35 : 0.12} r={0.12} m={0.2} shadow={false} />
          <C p={[0, 0.25, 0]} rad={0.22} h={0.26} c="#c4bfb4" shadow={false} />
          <S p={[0, 0.42, 0]} rad={0.15} c="#9ceaff" e="#bfefff" ei={0.35} shadow={false} />
        </group>
      )}

      {/* Warm glowing campus streetlamps (emissive orbs + ground glow discs, 0 extra lights) */}
      {streetLamps.map((lp, i) => (
        <StreetLamp key={`sl-${i}`} p={lp} theme={theme} glowTex={glowTex} />
      ))}

      {/* Accent-tinted Silicon Valley campus monolith / billboard */}
      <CampusMonolith p={[cx + 5.8, -0.05, -9.4]} accent={room.theme.accent} theme={theme} />

      {/* Neighboring Silicon Valley Campus Skyline (z = -11 to -24 + flanks) */}
      <SpaceshipDome p={[cx - 10.5, -0.05, -14.8]} theme={theme} accent={room.theme.accent} />

      <OfficeTower
        p={[cx - 1.5, -0.05, -13.8]}
        w={5.6}
        h={4.4}
        d={3.4}
        facade="#e6eaef"
        trim="#c5cdd6"
        theme={theme}
        solar
        accent={room.theme.accent}
      />
      <OfficeTower
        p={[cx + 10.5, -0.05, -14.2]}
        w={4.8}
        h={5.2}
        d={3.4}
        facade="#dde3eb"
        trim="#b8c2ce"
        theme={theme}
        solar
      />
      <OfficeTower
        p={[cx - 19.5, -0.05, -15.5]}
        w={4.4}
        h={4.8}
        d={3.2}
        facade="#e2ded5"
        trim="#c5bfb3"
        theme={theme}
        solar
      />
      <OfficeTower
        p={[cx + 18.5, -0.05, -16.0]}
        w={5.0}
        h={4.5}
        d={3.4}
        facade="#d6dde6"
        trim="#aeb8c6"
        theme={theme}
        solar
      />
      {/* Deeper skyline towers */}
      <OfficeTower
        p={[cx - 6.0, -0.05, -21.5]}
        w={6.2}
        h={6.0}
        d={3.8}
        facade="#d0d8e4"
        trim="#a8b4c4"
        theme={theme}
        accent={room.theme.accent}
      />
      <OfficeTower
        p={[cx + 4.8, -0.05, -22.2]}
        w={5.8}
        h={6.4}
        d={3.8}
        facade="#dbe1ea"
        trim="#b4bfd0"
        theme={theme}
        solar
      />
      {/* Side flank campus labs */}
      <OfficeTower
        p={[westRoadX - 6.4, -0.05, 1.5]}
        w={4.2}
        h={3.4}
        d={6.2}
        facade="#e4e7ec"
        trim="#c2cad4"
        theme={theme}
        solar
      />
      <OfficeTower
        p={[eastRoadX + 6.4, -0.05, 1.2]}
        w={4.2}
        h={3.6}
        d={6.4}
        facade="#e1ded7"
        trim="#c0bab0"
        theme={theme}
        solar
      />

      {/* Distant Santa Cruz / Palo Alto rolling foothills fading into horizon fog */}
      <S p={[cx - 20, -2.2, -31]} rad={[15, 3.9, 6.5]} c={theme.hillColor} r={0.95} shadow={false} />
      <S p={[cx - 2, -2.3, -32.5]} rad={[18, 4.1, 7.0]} c={shadeHex(theme.hillColor, 0.06)} r={0.95} shadow={false} />
      <S p={[cx + 18, -2.1, -31]} rad={[16, 3.9, 6.5]} c={shadeHex(theme.hillColor, -0.05)} r={0.95} shadow={false} />
    </group>
  );
}
