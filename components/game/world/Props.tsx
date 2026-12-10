"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh, MeshStandardMaterial } from "three";
import type { Prop, Theme } from "@/lib/game/types";
import { B, C, S } from "./Prims";
import { boxGeo, footprint, shadeHex } from "./shared";

const WOOD = "#9a6a43";
const DARK = "#2a2c33";
const METAL = "#9aa3ad";
const SCREEN = "#0d1626";
const seg = (W: number) => Array.from({ length: Math.max(1, Math.round(W)) }, (_, i) => i);

function Leds({ W, D, h }: { W: number; D: number; h: number }) {
  const refs = useRef<(Mesh | null)[]>([]);
  const rows = Math.max(3, Math.floor(h / 0.22));
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const on = Math.sin(t * (3 + (i % 5)) + i * 1.7) > 0.2;
      (m.material as MeshStandardMaterial).emissiveIntensity = on ? 2.2 : 0.2;
    });
  });
  const cols = Math.max(1, Math.round(W * 2));
  const items: [number, number, string][] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) items.push([(c - (cols - 1) / 2) * (W * 0.8) / cols, 0.25 + r * ((h - 0.35) / rows), (r + c) % 3 === 0 ? "#ffb547" : "#4dff88"]);
  return (
    <>
      {items.map(([x, y, col], i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} geometry={boxGeo} position={[x, y, D * 0.42 + 0.01]} scale={[0.06, 0.03, 0.02]}>
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1} />
        </mesh>
      ))}
    </>
  );
}

function Pulse({ children, speed = 2, base = 1.4, amp = 0.6 }: { children: React.ReactNode; speed?: number; base?: number; amp?: number }) {
  const g = useRef<Group>(null);
  useFrame(({ clock }) => {
    g.current?.traverse((o) => {
      const m = (o as Mesh).material as MeshStandardMaterial | undefined;
      if (m && "emissiveIntensity" in m && o.userData.pulse) m.emissiveIntensity = base + Math.sin(clock.elapsedTime * speed) * amp;
    });
  });
  return <group ref={g}>{children}</group>;
}

function PulseMesh({ p, s, c }: { p: [number, number, number]; s: [number, number, number]; c: string }) {
  return (
    <mesh geometry={boxGeo} position={p} scale={s} userData={{ pulse: true }}>
      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.4} />
    </mesh>
  );
}

function Model({ p, theme, light }: { p: Prop; theme: Theme; light: boolean }) {
  const W = p.w ?? 1;
  const D = p.d ?? 1;
  const tint = p.color ?? theme.accent;
  switch (p.kind) {
    case "desk": {
      const top = p.color ?? WOOD;
      return (
        <>
          <B p={[0, 0.5, 0]} s={[W * 0.94, 0.07, D * 0.8]} c={top} r={0.5} />
          <B p={[-W * 0.36, 0.25, 0]} s={[W * 0.18, 0.46, D * 0.72]} c={shadeHex(top, -0.25)} />
          <B p={[W * 0.36, 0.25, 0]} s={[W * 0.18, 0.46, D * 0.72]} c={shadeHex(top, -0.25)} />
          <B p={[0, 0.3, -D * 0.33]} s={[W * 0.6, 0.36, 0.04]} c={shadeHex(top, -0.3)} />
          <B p={[0, 0.82, -D * 0.2]} s={[0.62, 0.38, 0.04]} c={DARK} />
          <B p={[0, 0.82, -D * 0.175]} s={[0.56, 0.32, 0.01]} c={SCREEN} e="#5fb8ff" ei={0.9} shadow={false} />
          <B p={[0, 0.6, -D * 0.22]} s={[0.06, 0.14, 0.06]} c={DARK} />
          <B p={[0, 0.55, D * 0.08]} s={[0.4, 0.02, 0.14]} c="#d8dbe0" />
          <C p={[W * 0.3, 0.59, 0.05]} rad={0.04} h={0.1} c={tint} />
        </>
      );
    }
    case "chair":
      return (
        <>
          <B p={[0, 0.42, 0]} s={[0.46, 0.08, 0.44]} c={tint} r={0.6} />
          <B p={[0, 0.72, -0.2]} s={[0.46, 0.5, 0.07]} c={tint} r={0.6} />
          <C p={[0, 0.22, 0]} rad={0.04} h={0.36} c={METAL} m={0.6} r={0.3} />
          <B p={[0, 0.05, 0]} s={[0.42, 0.04, 0.06]} c={DARK} />
          <B p={[0, 0.05, 0]} s={[0.06, 0.04, 0.42]} c={DARK} />
        </>
      );
    case "sofa": {
      const col = p.color ?? shadeHex(theme.accent, -0.1);
      return (
        <>
          <B p={[0, 0.22, 0.04]} s={[W * 0.94, 0.3, D * 0.78]} c={col} r={0.9} />
          <B p={[0, 0.52, -D * 0.34]} s={[W * 0.94, 0.62, D * 0.22]} c={shadeHex(col, -0.12)} r={0.9} />
          <B p={[-W * 0.44, 0.38, 0.04]} s={[0.12, 0.36, D * 0.78]} c={shadeHex(col, -0.12)} r={0.9} />
          <B p={[W * 0.44, 0.38, 0.04]} s={[0.12, 0.36, D * 0.78]} c={shadeHex(col, -0.12)} r={0.9} />
          {seg(W).map((i, _, a) => (
            <B key={i} p={[(i - (a.length - 1) / 2) * (W * 0.8 / a.length), 0.42, 0.06]} s={[W * 0.8 / a.length - 0.04, 0.1, D * 0.6]} c={shadeHex(col, 0.1)} r={0.95} />
          ))}
        </>
      );
    }
    case "bed": {
      const col = p.color ?? theme.accent;
      return (
        <>
          <B p={[0, 0.15, 0]} s={[W * 0.9, 0.24, D * 0.92]} c={WOOD} />
          <B p={[0, 0.32, 0.02]} s={[W * 0.86, 0.14, D * 0.86]} c="#f3f1ec" r={0.95} />
          <B p={[0, 0.4, D * 0.12]} s={[W * 0.88, 0.06, D * 0.62]} c={col} r={0.95} />
          <B p={[0, 0.43, -D * 0.33]} s={[W * 0.6, 0.1, 0.22]} c="#ffffff" r={1} />
          <B p={[0, 0.5, -D * 0.46]} s={[W * 0.92, 0.7, 0.08]} c={shadeHex(WOOD, -0.2)} />
        </>
      );
    }
    case "plant": {
      const leaf = p.color ?? "#3f9e4f";
      return (
        <>
          <C p={[0, 0.17, 0]} rad={0.18} h={0.34} c="#c96f4a" />
          <C p={[0, 0.33, 0]} rad={0.2} h={0.04} c="#a3573a" />
          <S p={[0, 0.62, 0]} rad={0.26} c={leaf} r={0.9} />
          <S p={[0.13, 0.82, 0.05]} rad={0.17} c={shadeHex(leaf, 0.12)} r={0.9} />
          <S p={[-0.12, 0.78, -0.06]} rad={0.16} c={shadeHex(leaf, -0.1)} r={0.9} />
        </>
      );
    }
    case "bookshelf": {
      const books = ["#c0392b", "#2e86de", "#f1c40f", "#27ae60", "#8e44ad", "#e67e22"];
      return (
        <>
          <B p={[0, 0.85, 0]} s={[W * 0.92, 1.7, D * 0.6]} c={shadeHex(WOOD, -0.15)} />
          {[0, 1, 2, 3].map((r) =>
            Array.from({ length: Math.round(W * 6) }, (_, i) => (
              <B key={`${r}-${i}`} p={[-W * 0.4 + (i + 0.5) * (W * 0.8 / Math.round(W * 6)), 0.28 + r * 0.38, D * 0.12]} s={[W * 0.8 / Math.round(W * 6) - 0.02, 0.24 + ((i * 7 + r) % 3) * 0.03, D * 0.4]} c={books[(i * 3 + r) % books.length]} shadow={false} />
            )),
          )}
        </>
      );
    }
    case "tv":
      return (
        <>
          <B p={[0, 0.2, 0]} s={[W * 0.9, 0.4, D * 0.5]} c={p.color ?? DARK} />
          <B p={[0, 0.85, -D * 0.1]} s={[W * 0.86, 0.6, 0.06]} c="#111" />
          <B p={[0, 0.85, -D * 0.06]} s={[W * 0.8, 0.52, 0.01]} c={SCREEN} e={theme.accent} ei={0.8} shadow={false} />
        </>
      );
    case "whiteboard":
      return (
        <>
          <B p={[0, 1.05, 0]} s={[W * 0.92, 0.75, 0.05]} c="#f6f7f9" r={0.3} />
          <B p={[0, 0.66, 0.04]} s={[W * 0.92, 0.04, 0.08]} c={METAL} />
          <B p={[-W * 0.2, 1.15, 0.03]} s={[W * 0.3, 0.03, 0.01]} c="#2e86de" shadow={false} />
          <B p={[-W * 0.1, 1.02, 0.03]} s={[W * 0.45, 0.03, 0.01]} c="#c0392b" shadow={false} />
          <B p={[W * 0.2, 0.92, 0.03]} s={[W * 0.2, 0.2, 0.01]} c="#27ae60" rot={[0, 0, 0.6]} shadow={false} />
          <B p={[-W * 0.4, 0.34, 0]} s={[0.04, 0.68, 0.04]} c={METAL} />
          <B p={[W * 0.4, 0.34, 0]} s={[0.04, 0.68, 0.04]} c={METAL} />
        </>
      );
    case "server-rack":
      return (
        <>
          <B p={[0, 0.9, 0]} s={[W * 0.86, 1.8, D * 0.84]} c="#1b1e24" m={0.4} r={0.4} />
          <B p={[0, 0.9, D * 0.42]} s={[W * 0.8, 1.7, 0.01]} c="#262a32" shadow={false} />
          <Leds W={W} D={D} h={1.7} />
        </>
      );
    case "podium":
      return (
        <>
          <B p={[0, 0.5, 0]} s={[0.6, 1, 0.45]} c={p.color ?? DARK} />
          <B p={[0, 1.02, -0.02]} s={[0.7, 0.06, 0.55]} c={shadeHex(p.color ?? DARK, 0.15)} rot={[0.25, 0, 0]} />
          <B p={[0, 0.6, 0.23]} s={[0.4, 0.18, 0.01]} c={theme.accent} e={theme.accent} ei={0.8} shadow={false} />
          <C p={[0.15, 1.18, 0.1]} rad={0.012} h={0.25} c="#111" />
        </>
      );
    case "table": {
      const top = p.color ?? "#e7e2d8";
      return (
        <>
          <B p={[0, 0.48, 0]} s={[W * 0.92, 0.06, D * 0.86]} c={top} r={0.4} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
            <B key={i} p={[sx * W * 0.4, 0.23, sz * D * 0.36]} s={[0.06, 0.46, 0.06]} c={DARK} />
          ))}
          <C p={[-W * 0.2, 0.56, 0]} rad={0.05} h={0.1} c="#ffffff" />
          <B p={[W * 0.15, 0.52, 0.05]} s={[0.22, 0.01, 0.3]} c="#f8f8f8" rot={[0, 0.3, 0]} />
        </>
      );
    }
    case "kitchen": {
      const col = p.color ?? "#e9e6df";
      return (
        <>
          <B p={[0, 0.42, 0]} s={[W * 0.96, 0.84, D * 0.8]} c={col} />
          <B p={[0, 0.86, 0]} s={[W * 0.98, 0.05, D * 0.84]} c="#3c3f46" r={0.3} />
          {seg(W).map((i, _, a) => (
            <B key={i} p={[(i - (a.length - 1) / 2) * (W / a.length), 0.45, D * 0.4 + 0.005]} s={[W / a.length - 0.08, 0.6, 0.01]} c={shadeHex(col, -0.08)} shadow={false} />
          ))}
          <B p={[-W * 0.25, 0.89, 0]} s={[0.36, 0.02, 0.3]} c={METAL} m={0.7} r={0.25} />
          <C p={[-W * 0.25, 1.0, -0.15]} rad={0.015} h={0.22} c={METAL} m={0.7} />
          <B p={[W * 0.25, 1.0, -D * 0.1]} s={[0.22, 0.24, 0.2]} c={tint} />
          <B p={[0, 1.55, -D * 0.25]} s={[W * 0.9, 0.45, D * 0.3]} c={shadeHex(col, -0.04)} />
        </>
      );
    }
    case "window": {
      const mullions = Math.max(1, Math.round(W) - 1);
      return (
        <group position={[0, 0, -D / 2 - 0.1]}>
          {/* Window sill & architectural frame seated in the back-wall aperture (y = 0.92..1.82) */}
          <B p={[0, 0.92, 0.02]} s={[W, 0.05, 0.28]} c="#f0efe9" r={0.5} shadow={false} />
          <B p={[0, 1.81, 0]} s={[W, 0.05, 0.22]} c="#f0efe9" r={0.5} shadow={false} />
          <B p={[-W / 2 + 0.04, 1.365, 0]} s={[0.08, 0.9, 0.22]} c="#f0efe9" r={0.5} shadow={false} />
          <B p={[W / 2 - 0.04, 1.365, 0]} s={[0.08, 0.9, 0.22]} c="#f0efe9" r={0.5} shadow={false} />
          {/* Slender mullions */}
          {Array.from({ length: mullions }, (_, i) => (
            <B
              key={i}
              p={[((i + 1) / (mullions + 1) - 0.5) * (W - 0.16), 1.365, 0]}
              s={[0.04, 0.86, 0.08]}
              c="#e8e8e6"
              shadow={false}
            />
          ))}
          <B p={[0, 1.4, 0]} s={[W - 0.14, 0.035, 0.06]} c="#e8e8e6" shadow={false} />
          {/* Translucent glass pane showing the open campus outside */}
          <mesh position={[0, 1.365, 0]}>
            <planeGeometry args={[W - 0.12, 0.86]} />
            <meshStandardMaterial
              color="#c8ebff"
              transparent
              opacity={0.2}
              roughness={0.08}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
        </group>
      );
    }
    case "rug": {
      const col = p.color ?? theme.accent;
      return (
        <>
          <B p={[0, 0.012, 0]} s={[W * 0.96, 0.02, D * 0.96]} c={col} r={1} shadow={false} />
          <B p={[0, 0.016, 0]} s={[W * 0.8, 0.02, D * 0.8]} c={shadeHex(col, 0.18)} r={1} shadow={false} />
          <B p={[0, 0.02, 0]} s={[W * 0.6, 0.02, D * 0.6]} c={col} r={1} shadow={false} />
        </>
      );
    }
    case "lamp": {
      const glow = p.color ?? "#ffd89a";
      return (
        <>
          <C p={[0, 0.03, 0]} rad={0.16} h={0.05} c={DARK} />
          <C p={[0, 0.65, 0]} rad={0.025} h={1.25} c={METAL} m={0.6} r={0.3} />
          <C p={[0, 1.3, 0]} rad={0.2} h={0.26} c="#fff4dc" e={glow} ei={1.4} shadow={false} />
          {light && <pointLight position={[0, 1.2, 0]} color={glow} intensity={2.2} distance={3.5} decay={1.6} />}
        </>
      );
    }
    case "gpu-tower": {
      const glow = p.color ?? "#76ff3a";
      return (
        <Pulse speed={2.4} base={1.5} amp={0.8}>
          <B p={[0, 0.6, 0]} s={[W * 0.7, 1.2, D * 0.8]} c="#16181d" m={0.5} r={0.35} />
          <B p={[0, 0.6, D * 0.4 + 0.005]} s={[W * 0.6, 1.1, 0.01]} c="#0c0e12" shadow={false} />
          {[0.3, 0.6, 0.9].map((y) => (
            <PulseMesh key={y} p={[0, y, D * 0.41]} s={[W * 0.5, 0.05, 0.02]} c={glow} />
          ))}
          <PulseMesh p={[W * 0.36, 0.6, 0]} s={[0.02, 1.0, D * 0.6]} c={glow} />
          <PulseMesh p={[-W * 0.36, 0.6, 0]} s={[0.02, 1.0, D * 0.6]} c={glow} />
        </Pulse>
      );
    }
    case "screen-wall": {
      const col = p.color ?? theme.accent;
      return (
        <Pulse speed={1.2} base={1.1} amp={0.25}>
          <B p={[0, 1.15, -D * 0.35]} s={[W * 0.96, 1.5, 0.1]} c="#0b0c10" />
          <PulseMesh p={[0, 1.17, -D * 0.29]} s={[W * 0.9, 1.38, 0.01]} c={col} />
          <B p={[0, 1.3, -D * 0.28]} s={[W * 0.5, 0.18, 0.01]} c="#ffffff" e="#ffffff" ei={1.2} shadow={false} />
          <B p={[-W * 0.15, 0.95, -D * 0.28]} s={[W * 0.3, 0.06, 0.01]} c="#ffffff" e="#ffffff" ei={0.6} shadow={false} />
          <B p={[0, 0.2, -D * 0.35]} s={[W * 0.3, 0.4, 0.12]} c="#0b0c10" />
        </Pulse>
      );
    }
    case "car": {
      const col = p.color ?? "#d6262e";
      return (
        <>
          <B p={[0, 0.32, 0]} s={[W * 0.86, 0.3, D * 0.9]} c={col} r={0.25} m={0.4} />
          <B p={[0, 0.58, -D * 0.06]} s={[W * 0.7, 0.26, D * 0.5]} c={shadeHex(col, -0.1)} r={0.25} m={0.4} />
          <B p={[0, 0.58, -D * 0.06]} s={[W * 0.72, 0.18, D * 0.42]} c="#1d2a3a" r={0.1} m={0.6} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
            <C key={i} p={[sx * W * 0.42, 0.16, sz * D * 0.3]} rad={0.15} h={0.12} c="#111" rot={[0, 0, Math.PI / 2]} />
          ))}
          <B p={[-W * 0.28, 0.36, D * 0.451]} s={[0.14, 0.07, 0.01]} c="#fff" e="#fff6c8" ei={1.5} shadow={false} />
          <B p={[W * 0.28, 0.36, D * 0.451]} s={[0.14, 0.07, 0.01]} c="#fff" e="#fff6c8" ei={1.5} shadow={false} />
        </>
      );
    }
    case "camera":
      return (
        <>
          {[0, 2.1, 4.2].map((a) => (
            <B key={a} p={[Math.sin(a) * 0.12, 0.4, Math.cos(a) * 0.12]} s={[0.03, 0.82, 0.03]} c={DARK} rot={[Math.cos(a) * 0.28, 0, -Math.sin(a) * 0.28]} />
          ))}
          <B p={[0, 0.9, 0]} s={[0.24, 0.2, 0.34]} c="#1a1a1f" />
          <C p={[0, 0.9, 0.22]} rad={0.07} h={0.12} c="#2a2a30" rot={[Math.PI / 2, 0, 0]} />
          <B p={[0.08, 1.03, -0.1]} s={[0.04, 0.04, 0.04]} c="#ff3030" e="#ff2020" ei={2} shadow={false} />
        </>
      );
    case "trophy": {
      const gold = p.color ?? "#f2c230";
      return (
        <>
          <B p={[0, 0.35, 0]} s={[0.44, 0.7, 0.44]} c={shadeHex(theme.wall, -0.3)} />
          <B p={[0, 0.74, 0]} s={[0.2, 0.08, 0.2]} c="#333" />
          <C p={[0, 0.84, 0]} rad={0.03} h={0.14} c={gold} m={0.8} r={0.25} />
          <C p={[0, 1.0, 0]} rad={0.11} h={0.2} c={gold} m={0.8} r={0.25} e={gold} ei={0.25} />
        </>
      );
    }
    case "fridge": {
      const col = p.color ?? "#e8ecef";
      return (
        <>
          <B p={[0, 0.8, 0]} s={[W * 0.8, 1.6, D * 0.75]} c={col} r={0.35} m={0.2} />
          <B p={[0, 1.12, D * 0.376]} s={[W * 0.78, 0.015, 0.01]} c="#9aa0a6" shadow={false} />
          <B p={[W * 0.3, 1.35, D * 0.39]} s={[0.04, 0.3, 0.03]} c={METAL} m={0.7} />
          <B p={[W * 0.3, 0.75, D * 0.39]} s={[0.04, 0.4, 0.03]} c={METAL} m={0.7} />
          <B p={[-W * 0.15, 1.3, D * 0.38]} s={[0.1, 0.1, 0.01]} c={theme.accent} shadow={false} />
        </>
      );
    }
    case "laptop":
      return (
        <>
          <B p={[0, 0.25, 0]} s={[0.5, 0.5, 0.4]} c={shadeHex(theme.wall, -0.35)} />
          <B p={[0, 0.52, 0.04]} s={[0.36, 0.02, 0.24]} c="#c9ccd1" m={0.6} r={0.3} />
          <B p={[0, 0.64, -0.08]} s={[0.36, 0.24, 0.015]} c="#c9ccd1" m={0.6} r={0.3} rot={[-0.25, 0, 0]} />
          <B p={[0, 0.64, -0.07]} s={[0.32, 0.2, 0.005]} c={SCREEN} e={tint} ei={1.1} rot={[-0.25, 0, 0]} shadow={false} />
        </>
      );
    default:
      return <B p={[0, 0.4, 0]} s={[W * 0.8, 0.8, D * 0.8]} c={tint} />;
  }
}

export function Props({ props, theme }: { props: Prop[]; theme: Theme }) {
  let lamps = 0;
  return (
    <>
      {props.map((p, i) => {
        const f = footprint(p);
        const light = p.kind === "lamp" && lamps++ < 1;
        return (
          <group key={i} position={[p.x + (f.w - 1) / 2, 0, p.z + (f.d - 1) / 2]} rotation={[0, -(p.rot ?? 0) * (Math.PI / 2), 0]}>
            <Model p={p} theme={theme} light={light} />
          </group>
        );
      })}
    </>
  );
}
