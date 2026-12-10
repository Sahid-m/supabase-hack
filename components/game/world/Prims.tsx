"use client";
import type { ReactNode } from "react";
import { boxGeo, cylGeo, mat, sphereGeo } from "./shared";

type V3 = [number, number, number];
type Common = { p: V3; c: string; e?: string; ei?: number; r?: number; m?: number; rot?: V3; shadow?: boolean; children?: ReactNode };

export function B({ p, s, c, e, ei, r, m, rot, shadow = true }: Common & { s: V3 }) {
  return <mesh geometry={boxGeo} material={mat(c, e, ei, r, m)} position={p} scale={s} rotation={rot} castShadow={shadow} receiveShadow />;
}

export function C({ p, rad, h, c, e, ei, r, m, rot, shadow = true }: Common & { rad: number; h: number }) {
  return <mesh geometry={cylGeo} material={mat(c, e, ei, r, m)} position={p} scale={[rad, h, rad]} rotation={rot} castShadow={shadow} receiveShadow />;
}

export function S({ p, rad, c, e, ei, r, m, shadow = true }: Common & { rad: number | V3 }) {
  const s: V3 = typeof rad === "number" ? [rad, rad, rad] : rad;
  return <mesh geometry={sphereGeo} material={mat(c, e, ei, r, m)} position={p} scale={s} castShadow={shadow} receiveShadow />;
}
