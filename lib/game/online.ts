import { createClient } from "@/lib/supabase/client";
import type { Ending, Scenario, Stats } from "./types";

export type RunStats = { totalRuns: number; endingRuns: number; distinctEndings: number };
export type TopRun = { id: number; player_name: string | null; score: number; ending_title: string };
export type CloudUser = { id: string; name: string; avatar?: string };
export type CloudSave = {
  scenario_id: string;
  day: number;
  slot: number;
  room: string;
  px: number;
  pz: number;
  stats: Stats;
  flags: string[];
  updated_at: string;
};

export async function getCloudUser(): Promise<CloudUser | null> {
  const { data } = await createClient().auth.getClaims();
  const c = data?.claims;
  if (!c?.sub) return null;
  const meta = (c.user_metadata ?? {}) as { full_name?: string; avatar_url?: string };
  return { id: String(c.sub), name: meta.full_name ?? String(c.email ?? "CEO"), avatar: meta.avatar_url };
}

export async function loadAllSaves(): Promise<Record<string, CloudSave>> {
  const { data } = await createClient()
    .from("game_saves")
    .select("scenario_id, day, slot, room, px, pz, stats, flags, updated_at");
  const out: Record<string, CloudSave> = {};
  for (const row of (data ?? []) as CloudSave[]) out[row.scenario_id] = row;
  return out;
}

export async function upsertSave(save: Omit<CloudSave, "updated_at">): Promise<void> {
  const supabase = createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return;
  await supabase.from("game_saves").upsert(
    { ...save, user_id: data.claims.sub, updated_at: new Date().toISOString() },
    { onConflict: "user_id,scenario_id" },
  );
}

export async function clearSave(scenarioId: string): Promise<void> {
  const supabase = createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return;
  await supabase.from("game_saves").delete().eq("scenario_id", scenarioId);
}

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
