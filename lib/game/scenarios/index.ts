import type { Scenario } from "../types";
import { bankRun } from "./bank-run";
import { birdApp } from "./bird-app";
import { boardCoup } from "./board-coup";
import { leatherJacket } from "./leather-jacket";
import { metaverse } from "./metaverse";

export const SCENARIOS: Scenario[] = [leatherJacket, boardCoup, birdApp, bankRun, metaverse];

export function getScenario(id: string) {
  return SCENARIOS.find((s) => s.id === id);
}
