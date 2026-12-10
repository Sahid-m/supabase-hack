"use client";

import { recordRun, topRuns, type RunStats, type TopRun } from "@/lib/game/online";
import { useGame } from "@/lib/game/store";
import { createClient } from "@/lib/supabase/client";
import { Globe, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function EndingOnline() {
  const scenario = useGame((s) => s.scenario);
  const ending = useGame((s) => s.ending);
  const [stats, setStats] = useState<RunStats | null>(null);
  const [top, setTop] = useState<TopRun[]>([]);
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (!scenario || !ending || sent.current === ending.id + ending.score) return;
    sent.current = ending.id + ending.score;
    recordRun(scenario, ending).then(setStats).then(() => topRuns(scenario.id)).then(setTop).catch(() => {});
    const supabase = createClient();
    const channel = supabase
      .channel(`runs-${scenario.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "game_runs", filter: `scenario_id=eq.${scenario.id}` }, () =>
        topRuns(scenario.id).then(setTop).catch(() => {}),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [scenario, ending]);

  if (!stats) return null;
  const pct = stats.totalRuns ? Math.max(1, Math.round((stats.endingRuns / stats.totalRuns) * 100)) : 100;

  return (
    <div className="w-full rounded-2xl border-4 border-black/80 bg-white p-4 text-black shadow-[0_6px_0_rgba(0,0,0,0.8)]">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Globe className="size-4" />
        {stats.endingRuns <= 1 ? "You're the first player to find this ending!" : `${pct}% of players got this ending`}
      </p>
      <p className="mt-1 text-xs text-black/60">
        {stats.totalRuns} runs · {stats.distinctEndings} different endings found worldwide
      </p>
      {top.length > 0 && (
        <ol className="mt-3 space-y-1 text-xs">
          <li className="flex items-center gap-1 font-bold"><Trophy className="size-3.5" /> Top CEOs (live)</li>
          {top.map((r, i) => (
            <li key={r.id} className="flex justify-between gap-2">
              <span className="truncate">{i + 1}. {r.player_name ?? "Anonymous"} · {r.ending_title}</span>
              <span className="font-mono font-bold">{r.score}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
