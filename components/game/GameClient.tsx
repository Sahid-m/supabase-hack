"use client";

import dynamic from "next/dynamic";
import ChaosDirector from "@/components/game/ChaosDirector";
import { CloudSaveSync } from "@/components/game/CloudSaveSync";
import { GameUI } from "@/components/game/ui/GameUI";
import { useGameAudio } from "@/components/game/useGameAudio";
import { useGame } from "@/lib/game/store";

const World = dynamic(() => import("@/components/game/world/World").then((m) => m.World), { ssr: false });

export function GameClient() {
  const screen = useGame((s) => s.screen);
  useGameAudio();
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0b0d12] text-white select-none touch-none">
      {(screen === "play" || screen === "intro") && <World />}
      <ChaosDirector />
      <CloudSaveSync />
      <GameUI />
    </div>
  );
}
