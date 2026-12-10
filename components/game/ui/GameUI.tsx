"use client";

import { useGame } from "@/lib/game/store";
import { DayIntro } from "./DayIntro";
import { DialogueBox } from "./DialogueBox";
import { EndingScreen } from "./EndingScreen";
import { bodyFont, pixelFont } from "./fonts";
import { GameStyles } from "./GameStyles";
import { Hud } from "./Hud";
import { InteractPrompt } from "./InteractPrompt";
import { Phone } from "./Phone";
import { SelectScreen } from "./SelectScreen";
import { Toasts } from "./Toasts";
import { TouchControls, useControls } from "./Controls";
import { useMedia } from "./useMedia";

export function GameUI() {
  const screen = useGame((s) => s.screen);
  return (
    <div className={`gui ${pixelFont.variable} ${bodyFont.variable} pointer-events-none absolute inset-0 z-10`}>
      <GameStyles />
      {screen === "select" && <SelectScreen />}
      {screen === "intro" && <DayIntro />}
      {screen === "play" && <PlayLayer />}
      {screen === "ending" && <EndingScreen />}
    </div>
  );
}

function PlayLayer() {
  useControls();
  const hasDialogue = useGame((s) => s.dialogue !== null);
  const phoneOpen = useGame((s) => s.phoneOpen);
  const touch = useMedia("(pointer: coarse), (max-width: 768px)");
  const showPad = touch && !hasDialogue && !phoneOpen;
  return (
    <>
      <Hud />
      {showPad && <TouchControls />}
      {!hasDialogue && !phoneOpen && <InteractPrompt raised={touch} />}
      {hasDialogue && <DialogueBox />}
      {phoneOpen && <Phone />}
      <Toasts />
    </>
  );
}
