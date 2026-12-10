import { Brain, Briefcase, Megaphone, TrendingUp, type LucideIcon } from "lucide-react";
import type { Effects, StatKey } from "@/lib/game/types";

export const STAT_META: Record<StatKey, { label: string; icon: LucideIcon; color: string; soft: string }> = {
  stock: { label: "Stock", icon: TrendingUp, color: "#22c55e", soft: "#dcfce7" },
  reputation: { label: "Rep", icon: Megaphone, color: "#f59e0b", soft: "#fef3c7" },
  board: { label: "Board", icon: Briefcase, color: "#3b82f6", soft: "#dbeafe" },
  sanity: { label: "Sanity", icon: Brain, color: "#d946ef", soft: "#fae8ff" },
};

export const STAT_KEYS: StatKey[] = ["stock", "reputation", "board", "sanity"];
export const STAT_FULL: Record<StatKey, string> = { stock: "Stock", reputation: "Reputation", board: "Board", sanity: "Sanity" };

export function effectEntries(effects?: Effects) {
  return STAT_KEYS.flatMap((k) => (effects?.[k] ? [[k, effects[k] as number] as const] : []));
}

export function formatCount(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return String(n);
}

const AVATAR_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"];
export function avatarColor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export const ENDINGS_KEY = "ceo-sim:endings";

export function readEndings(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(ENDINGS_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function vibrate(ms = 8) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
}
