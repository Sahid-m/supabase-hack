import { GameClient } from "@/components/game/GameClient";

export const metadata = {
  title: "Live like a CEO",
  description: "A 2.5D satirical CEO simulator. Walk the office, post on Chirp, survive the board.",
};

export default function GamePage() {
  return <GameClient />;
}
