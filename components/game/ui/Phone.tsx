"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Bird, Check, Heart, MessageCircle, PenLine, Repeat2, Send, X } from "lucide-react";
import { availableCompose, useGame } from "@/lib/game/store";
import type { ChirpPost, ComposeOption } from "@/lib/game/types";
import { avatarColor, formatCount, vibrate } from "./meta";
import { useUi } from "./uiStore";

const EMPTY: ChirpPost[] = [];
const EMPTY_C: ComposeOption[] = [];

export function Phone() {
  const setPhone = useGame((s) => s.setPhone);
  const scenarioId = useGame((s) => s.scenario?.id);
  const day = useGame((s) => s.day);
  const feed = useGame((s) => s.scenario?.days.find((d) => d.day === s.day)?.feed ?? EMPTY);
  const markSeen = useUi((s) => s.markSeen);
  const [tab, setTab] = useState<"feed" | "post">("feed");
  const [time] = useState(() => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));

  useEffect(() => {
    markSeen(`${scenarioId}:${day}`, feed.length);
  }, [markSeen, scenarioId, day, feed.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "x" || e.key === "X") {
        e.preventDefault();
        e.stopImmediatePropagation();
        setPhone(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [setPhone]);

  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-end justify-center bg-[#0b0d12]/55 backdrop-blur-[2px] a-fade sm:items-center" onClick={() => setPhone(false)}>
      <div
        className="a-phone relative flex h-[min(86dvh,760px)] w-[min(94vw,390px)] flex-col overflow-hidden rounded-[44px] border-[10px] border-[#161a24] bg-white text-[#161a24] shadow-[0_10px_0_#000,0_30px_60px_rgba(0,0,0,.45)]"
        style={{ marginBottom: "max(env(safe-area-inset-bottom), 8px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* status bar + notch */}
        <div className="relative flex h-8 shrink-0 items-center justify-between bg-white px-6 text-[12px] font-extrabold">
          <span>{time}</span>
          <span className="absolute left-1/2 top-1.5 h-5 w-24 -translate-x-1/2 rounded-full bg-[#161a24]" />
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-[2px]">
              {[4, 6, 8, 10].map((h) => (
                <span key={h} className="w-[3px] rounded-sm bg-[#161a24]" style={{ height: h }} />
              ))}
            </span>
            <span className="ml-1 h-3 w-6 rounded-[4px] border-2 border-[#161a24] p-[1px]">
              <span className="block h-full w-3/4 rounded-[1px] bg-[#161a24]" />
            </span>
          </span>
        </div>

        {/* app header */}
        <div className="flex shrink-0 items-center justify-between border-b-2 border-[#161a24]/10 px-4 pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d9bf0] text-white">
              <Bird className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <span className="font-pixel text-2xl font-bold">Chirp</span>
          </div>
          <button type="button" aria-label="Close phone" onClick={() => setPhone(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef0f4] transition-transform active:scale-90">
            <X className="h-5 w-5" strokeWidth={3} />
          </button>
        </div>

        {/* tabs */}
        <div className="relative grid shrink-0 grid-cols-2 border-b-2 border-[#161a24]/10 text-sm font-black">
          {(["feed", "post"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`flex items-center justify-center gap-1.5 py-2.5 transition-colors ${tab === t ? "text-[#161a24]" : "text-[#161a24]/40"}`}>
              {t === "feed" ? <Bird className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}
              {t === "feed" ? "Feed" : "Post"}
            </button>
          ))}
          <span className={`absolute bottom-[-2px] h-1 w-1/4 rounded-full bg-[#1d9bf0] transition-all duration-300 ${tab === "feed" ? "left-[12.5%]" : "left-[62.5%]"}`} />
        </div>

        <div className="scroll-y no-scrollbar flex-1">{tab === "feed" ? <Feed feed={feed} /> : <Compose onPosted={() => setTab("feed")} />}</div>
        <div className="mx-auto mb-2 mt-1 h-1.5 w-28 shrink-0 rounded-full bg-[#161a24]" />
      </div>
    </div>
  );
}

function Feed({ feed }: { feed: ChirpPost[] }) {
  const myPosts = useGame((s) => s.myPosts);
  if (!myPosts.length && !feed.length) {
    return <div className="p-8 text-center text-sm font-bold text-[#161a24]/50">Your timeline is suspiciously quiet.</div>;
  }
  return (
    <div>
      {myPosts.map((p, i) => (
        <div key={p.id} className="border-b-2 border-[#161a24]/5 bg-[#f0f8ff]">
          <Post post={p} mine delay={i * 40} />
          {p.replies?.map((r, j) => (
            <div key={r.id} className="relative pl-8">
              <span className="absolute bottom-0 left-[34px] top-0 w-0.5 bg-[#161a24]/10" />
              <Post post={r} small delay={i * 40 + (j + 1) * 60} />
            </div>
          ))}
        </div>
      ))}
      {feed.map((p, i) => (
        <div key={p.id} className="border-b-2 border-[#161a24]/5">
          <Post post={p} delay={(myPosts.length + i) * 40} />
        </div>
      ))}
    </div>
  );
}

function Post({ post, mine, small, delay = 0 }: { post: ChirpPost; mine?: boolean; small?: boolean; delay?: number }) {
  const [liked, setLiked] = useState(false);
  return (
    <article className={`a-up flex gap-3 px-4 ${small ? "py-2.5" : "py-3"}`} style={{ animationDelay: `${Math.min(delay, 400)}ms` }}>
      <span
        className={`flex shrink-0 items-center justify-center rounded-full border-2 border-[#161a24] font-pixel font-bold text-white ${small ? "h-8 w-8 text-sm" : "h-10 w-10 text-base"}`}
        style={{ background: mine ? "#161a24" : avatarColor(post.handle) }}
      >
        {post.author.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1 text-[13px] leading-tight">
          <span className="truncate font-black">{post.author}</span>
          {post.verified && <BadgeCheck className="h-4 w-4 shrink-0 fill-[#1d9bf0] text-white" />}
          <span className="truncate font-semibold text-[#161a24]/45">{post.handle}</span>
          {mine && <span className="ml-auto shrink-0 rounded-full bg-[#1d9bf0] px-1.5 text-[10px] font-black uppercase text-white">You</span>}
        </div>
        <p className={`mt-0.5 whitespace-pre-line font-semibold leading-snug ${small ? "text-[13px]" : "text-[14px]"}`}>{post.text}</p>
        <div className="mt-2 flex items-center gap-5 text-[12px] font-bold text-[#161a24]/50">
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" />
          </span>
          <span className="flex items-center gap-1">
            <Repeat2 className="h-3.5 w-3.5" /> {formatCount(post.reposts)}
          </span>
          <button
            type="button"
            onClick={() => {
              vibrate(5);
              setLiked((l) => !l);
            }}
            className={`flex items-center gap-1 transition-transform active:scale-125 ${liked ? "text-[#f91880]" : ""}`}
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} /> {formatCount(post.likes + (liked ? 1 : 0))}
          </button>
        </div>
      </div>
    </article>
  );
}

function Compose({ onPosted }: { onPosted: () => void }) {
  const compose = useGame((s) => s.scenario?.days.find((d) => d.day === s.day)?.compose ?? EMPTY_C);
  const flags = useGame((s) => s.flags);
  const posted = useGame((s) => s.posted);
  const ceo = useGame((s) => s.scenario?.ceo ?? "You");
  const post = useGame((s) => s.post);
  const options = availableCompose(compose, flags, posted);
  const [selId, setSelId] = useState<string | null>(null);
  const sel = options.find((o) => o.id === selId) ?? null;

  if (!options.length) {
    return (
      <div className="flex flex-col items-center gap-2 p-8 text-center">
        <PenLine className="h-8 w-8 text-[#161a24]/30" />
        <p className="text-sm font-bold text-[#161a24]/50">Nothing left to say today. Your comms team thanks you.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center gap-2 px-4 pt-3 text-[11px] font-black uppercase tracking-widest text-[#161a24]/45">
        <PenLine className="h-3.5 w-3.5" /> Drafts by your comms team
      </div>
      <div className="flex-1 space-y-2 p-3">
        {options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            onClick={() => {
              vibrate(5);
              setSelId(o.id);
            }}
            className={`a-up flex w-full gap-3 rounded-2xl border-[3px] p-3 text-left transition-all active:scale-[0.98] ${
              selId === o.id ? "border-[#1d9bf0] bg-[#eaf6ff] shadow-[0_3px_0_#1d9bf0]" : "border-[#161a24]/10 bg-white"
            }`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selId === o.id ? "border-[#1d9bf0] bg-[#1d9bf0] text-white" : "border-[#161a24]/25"}`}>
              {selId === o.id && <Check className="h-3 w-3" strokeWidth={4} />}
            </span>
            <span className="text-[14px] font-semibold leading-snug">{o.text}</span>
          </button>
        ))}
      </div>
      <div className="sticky bottom-0 border-t-2 border-[#161a24]/10 bg-white/95 p-3 backdrop-blur">
        <button
          type="button"
          disabled={!sel}
          onClick={() => {
            if (!sel) return;
            vibrate(12);
            post(sel);
            setSelId(null);
            onPosted();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1d9bf0] py-3 font-pixel text-lg font-bold text-white transition-all active:scale-95 disabled:opacity-40"
        >
          <Send className="h-4 w-4" /> Post as {ceo}
        </button>
      </div>
    </div>
  );
}
