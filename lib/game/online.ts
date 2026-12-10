import { createClient } from "@/lib/supabase/client";
import type { Ending, Scenario } from "./types";

export type RunStats = { totalRuns: number; endingRuns: number; distinctEndings: number };
export type TopRun = { id: number; player_name: string | null; score: number; ending_title: string };

export async function recordRun(scenario: Scenario, ending: Ending): Promise<RunStats | null> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const meta = auth?.claims.user_metadata as { full_name?: string } | undefined;
  await supabase.from("game_runs").insert({
    scenario_id: scenario.id,
    ending_id: ending.id,
    ending_title: ending.title.slice(0, 120),
    score: Math.max(0, Math.min(1000, Math.round(ending.score))),
    player_name: meta?.full_name?.split(" ")[0] ?? null,
  });
  const { data } = await supabase.rpc("ending_stats", { p_scenario: scenario.id, p_ending: ending.id }).single<{
    total_runs: number; ending_runs: number; distinct_endings: number;
  }>();
  return data ? { totalRuns: Number(data.total_runs), endingRuns: Number(data.ending_runs), distinctEndings: Number(data.distinct_endings) } : null;
}

export async function topRuns(scenarioId: string): Promise<TopRun[]> {
  const { data } = await createClient()
    .from("game_runs")
    .select("id, player_name, score, ending_title")
    .eq("scenario_id", scenarioId)
    .order("score", { ascending: false })
    .limit(5);
  return data ?? [];
}
