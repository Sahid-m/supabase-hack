"use client";

import { create } from "zustand";
import type { Dir } from "@/lib/game/types";

type UiState = {
  seenFeed: Record<string, number>; // `${scenario}:${day}` -> feed posts seen
  markSeen: (key: string, n: number) => void;
  menuOpen: boolean;
  setMenu: (open: boolean) => void;
};

export const useUi = create<UiState>((set, get) => ({
  seenFeed: {},
  markSeen: (key, n) => {
    if ((get().seenFeed[key] ?? 0) >= n) return;
    set({ seenFeed: { ...get().seenFeed, [key]: n } });
  },
  menuOpen: false,
  setMenu: (open) => set({ menuOpen: open }),
}));

// Directional input shared by the keyboard and the on-screen D-pad.
export const input: { keys: Dir[]; touch: Dir | null } = { keys: [], touch: null };
