# Live like a CEO

**Play live:** [https://supabase-hack.vercel.app](https://supabase-hack.vercel.app)

A 2.5D satirical Silicon Valley RPG built with Next.js, React Three Fiber, ElevenLabs, Vercel AI SDK, and Supabase. Walk five parody tech campuses, post unhinged updates on Chirp, survive mid-walk Breaking News crises fueled by real-world Hacker News chatter, and unlock 38,151 combinatorial endings tracked on a live global Supabase Realtime leaderboard.

![Live like a CEO landing screen](docs/screenshots/landing.png)

---

## Screenshots

| Scenario Select | Breaking News Flash |
| :---: | :---: |
| ![Scenario select screen](docs/screenshots/select.png) | ![Breaking News flash dialogue](docs/screenshots/news-flash.png) |
| **Desktop 2.5D Gameplay & HUD** | **Chirp In-Game Social Feed** |
| ![Desktop gameplay room and HUD](docs/screenshots/gameplay-desktop.png) | ![Chirp phone overlay](docs/screenshots/chirp-phone.png) |

### Mobile Portrait (Touch D-Pad + A/B Controls)

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile portrait gameplay with touch D-pad and A/B buttons" width="320" />
</p>

---

## What It Is & Features

### 2.5D Walkable Silicon Valley Campus
- Built with **React Three Fiber** (`@react-three/fiber`), **Three.js**, and **Zustand** (`components/game/world/World.tsx`, `lib/game/store.ts`).
- **60fps continuous grid movement** with same-frame step chaining (`115ms` per tile in `Actors.tsx`) for zero-stutter walking across rooms, doorways, NPCs, and interactive props (`desk`, `gpu-tower`, `screen-wall`, `podium`, `server-rack`, `whiteboard`, and 16 more prop kinds).
- **Tap-to-walk BFS pathfinding** (`components/game/world/tapToWalk.ts`) lets players click or tap any tile, NPC, hotspot, or doorway to automatically route around obstacles and interact on arrival.
- **Full desktop and mobile controls** with keyboard support and responsive touch controls (virtual D-pad + A/B buttons on coarse-pointer or small viewports).

### 5 Playable Parody Scenarios

Each scenario spans **3 in-game days** across **5 interconnected 3D rooms** (25 walkable rooms total), balancing four stats from `0` to `100` (**Stock**, **Reputation**, **Board**, **Sanity**). Dropping **Board** or **Sanity** to `0` ends your reign immediately.

| Scenario | Parody CEO | Company | Inspired By | Rooms | Endings |
| :--- | :--- | :--- | :--- | :--- | ---: |
| **The Leather Jacket** | Jensun Hwang | Novidia | The AI chip boom and a GPU maker's trillion-dollar run | Penthouse, Novidia HQ, GPU Lab, Keynote Arena, Podcast Studio | 2,304 |
| **Fired on a Friday** | Sam Altmann | OpenMind | The November 2023 AI-lab boardroom weekend | Minimalist Loft, OpenMind HQ, The Boardroom, The Compute Cave, Megasoft Campus | 2,880 |
| **Bird Is the Word** | Elon Mask | Chirp | The widely reported 2022 takeover of a social network | Guest Room, Chirp HQ Lobby, Engineering Floor, Server Room, Brand Studio | 8,991 |
| **72 Hours to Bank Run** | Sam Bankrun-Fried | FTEX | The widely reported 2022 crypto exchange collapse | Penthouse Group House, FTEX Office, Almeda Research Trading Desk, Legal War Room, FTEX Arena Luxury Box | 11,988 |
| **Legs Update** | Mark Zuckerbot | Meta-Verse Inc | The widely reported 2021-22 pivot to the metaverse | Palo Alto Home, Meta-Verse HQ Atrium, Reality Labs, Investor Day Stage, Octagon Gym | 11,988 |
| **Total** | | | **5 Scenarios / 15 Days / 25 Rooms** | | **38,151** |

### 38,151 Combinatorial Endings
Instead of a handful of hardcoded outcomes, `lib/game/endings.ts` computes every ending deterministically from two layers:

1. **Ending Axes**: Each scenario defines 5 axes (the 4 core stats plus a flag-driven `legacy` or `fate` axis). Each axis evaluates its bands in order; the first matching band wins.
2. **Signature Flag Combinations**: Each scenario declares `n` signature flags (`n = 5` or `n = 8`). The engine takes none, one, or the first two triggered flags in declared order, producing `1 + n + n(n - 1) / 2` combinations (`16` for 5 flags; `37` for 8 flags).

The total ending count for a scenario is:

```text
total = (product of band counts across axes) * (1 + n + n * (n - 1) / 2)
```

A mixed-radix encoding maps every outcome to a stable 1-based `#number / total` and canonical `ending_id` (for example, `leather-jacket:0-1-0-0-0:deepfake_exposed,keynote_hit`), seeds a deterministic PRNG to compose unique titles from 10 templates and 12 nouns, and appends up to 4 additional flag-driven epilogue lines from the `_epilogue` meta-axis.

### Mid-Walk Breaking News & Incoming Calls
- An invisible `ChaosDirector` (`components/game/ChaosDirector.tsx`) prefetches live AI-generated crises from `POST /api/game/event` and injects up to 3 surprise interruptions per day (triggered at a 55% chance every 14 steps, on time-slot advances, or every 3rd choice).
- Interruptions include live **Breaking News** chyrons (`NEWS FLASH!` banner, red vignette pulse, camera shake, and news alert audio), panicked inner monologue (`You (thinking)`), and vibrating **Incoming Calls** from your spouse or staff.
- If the LLM route is unavailable or times out, the game falls back seamlessly to a procedural event generator (`lib/game/chaos-fallback.ts`) so runs never stall.

### ElevenLabs Multi-Voice Acting
- `POST /api/game/tts` (`app/api/game/tts/route.ts`) synthesizes dialogue using ElevenLabs **`eleven_flash_v2_5`** (`mp3_22050_32`).
- **11 speaker voice archetypes** are mapped by character role (`news`, `narrator`, `ceo`, `spouse`, `pr`, `bro`, `fierce`, `board`, `eng`, `cfo`, `chill`), with a deterministic hash across an 8-voice pool for dynamically generated NPCs.
- Expressive voice settings (`stability: 0.35`, `style: 0.65`) activate automatically for Breaking News, Incoming Calls, and inner thoughts.
- **Two-tier LRU caching** (80-entry server `ArrayBuffer` cache + 60-entry browser `Blob` URL cache in `lib/game/voice.ts`) keeps repeated lines instant, with automatic fallback to the browser Web Speech API (`speechSynthesis`) when `ELEVENLABS_API_KEY` is omitted or returns `503`.

### Chirp (In-Game Social Feed)
- Press `P` / `C` or tap the phone button to open **Chirp** (`components/game/ui/Phone.tsx`), a smartphone overlay with unread notification badges, daily parody feeds, and a **Post** tab.
- Posting comms-drafted takes triggers immediate stat swings, sets story flags, simulates viral likes/reposts, and renders threaded NPC replies. Specific dialogue choices also auto-post straight to your feed.

---

## How Supabase Powers the Game

Supabase is the backend data, realtime, auth, and content-pipeline layer behind **Live like a CEO**:

### 1. Postgres + Row Level Security (RLS) & SQL RPC
- **`public.game_runs`**: Records every finished run (`scenario_id`, `ending_id`, `ending_title`, `score`, `player_name`, optional `user_id`), indexed on `(scenario_id, ending_id)` and `(scenario_id, score desc)`. RLS allows anyone (`anon` and `authenticated`) to read runs and log finished runs while ensuring `user_id` is either `null` or matches `auth.uid()`.
- **`public.ending_stats(p_scenario, p_ending)` RPC**: A `SECURITY INVOKER` SQL function (with `search_path = ''`) that aggregates `total_runs`, `ending_runs`, and `distinct_endings` in one query so every ending card displays real global rarity (for example, `"You're the first player to find this ending!"` or `"4% of players got this ending"`).
- **`public.source_posts`**: Stores scraped Hacker News and Reddit stories per scenario (`unique (scenario_id, source, external_id)`). Publicly readable via RLS; written only server-side with the Supabase secret/service-role key.
- **`public.chaos_events`**: Archives every LLM-generated chaos event (`payload jsonb`) alongside `source_ids bigint[]` referencing the `source_posts` rows that inspired it.
- **`public.game_saves`**: Stores per-user cloud save slots (`unique (user_id, scenario_id)`) with room coordinates, day/slot, `stats jsonb`, and `flags text[]`, protected by a strict per-user RLS policy (`auth.uid() = user_id`).
- **`public.posts` + `wall` Storage Bucket**: Powers the companion `/demo` Live Wall showcasing Postgres RLS, Realtime inserts, and public Storage uploads scoped to per-user folders.

### 2. Supabase Realtime
- `public.game_runs` is published to `supabase_realtime`.
- On the ending screen (`components/game/EndingOnline.tsx`), each client subscribes to `postgres_changes` (`INSERT` events filtered by `scenario_id=eq.<id>`), updating the **Top CEOs (live)** leaderboard automatically whenever another player completes a run.

### 3. Real-World Content Pipeline
- `lib/game/sources.ts` scrapes public tech news chatter from the **Hacker News Algolia API** (`hn.algolia.com/api/v1/search`) and **Reddit search JSON** for each scenario's topic queries, refreshing automatically when cached data is older than 6 hours and upserting rows into `public.source_posts`.
- `lib/game/chaos-generate.ts` samples 6 random top-scoring headlines from `source_posts`, pairs them with the player's current stats, flags, and recent choice history, generates a structured 1-to-3 node satirical event via Vercel AI SDK (`generateText` + Zod schema), clamps all stat deltas to `[-15, 15]`, and stores the payload in `public.chaos_events`.

### 4. Google OAuth (`@supabase/ssr`)
- Cookie-based SSR session handling is wired through `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/proxy.ts`, and `app/auth/callback/route.ts`.
- Sign-in is optional: anyone can play immediately and submit anonymous scores, while signing in with Google attaches your first name (`user_metadata.full_name`) to your runs on the global leaderboard.

### 5. Database Migrations
All schema, RLS policies, RPCs, storage buckets, and realtime publications live in `supabase/migrations/`:

| Migration | Purpose |
| :--- | :--- |
| `20261210190709_demo_wall.sql` | Creates `public.posts`, RLS policies, `supabase_realtime` publication entry, and public `wall` Storage bucket with per-user folder policies. |
| `20261210191606_wall_profiles.sql` | Adds `author_name` and `avatar_url` defaults sourced from JWT `user_metadata` on `public.posts`. |
| `20261210195336_game_runs.sql` | Creates `public.game_runs`, composite indexes, RLS policies, `public.ending_stats(text, text)` RPC, and adds `game_runs` to `supabase_realtime`. |
| `20261210195558_chaos_events.sql` | Creates `public.source_posts` and `public.chaos_events` with RLS read policies and scenario indexes for the live chaos pipeline. |
| `20261210201507_game_saves.sql` | Creates `public.game_saves` (`unique (user_id, scenario_id)`) with per-user RLS for authenticated cloud saves. |

---

## Architecture

```text
+-----------------------------------------------------------------------+
|                         Browser (Next.js App)                         |
|                                                                       |
|  +-----------------------+    +------------------------------------+  |
|  |  React Three Fiber    |    |  Zustand Store (lib/game/store.ts) |  |
|  |  3D World, Actors,    |<-->|  Stats, Flags, Rooms, Dialogues,   |  |
|  |  CameraRig, BFS Walk  |    |  Combinatorial Endings Engine      |  |
|  +-----------------------+    +------------------------------------+  |
|               ^                                 ^                     |
|               |                                 |                     |
|  +------------+---------------------------------+------------------+  |
|  |  Game UI (HUD, DialogueBox, Chirp Phone, Controls, EndingScreen)|  |
|  |  ChaosDirector (prefetch)  |  Voice Player (LRU + Web Speech)   |  |
|  +----------------------------+------------------------------------+  |
+--------+--------------------+------------------------+----------------+
         |                    |                        |
         | Supabase JS        | POST /api/game/event   | POST /api/game/tts
         | (RLS + Realtime    | (Next.js Route)        | (Next.js Route)
         |  + RPC + OAuth)    |                        |
         v                    v                        v
+------------------+   +--------------+      +----------------------+
|    Supabase      |   | Chaos Engine |      |  ElevenLabs TTS API  |
|                  |<->|              |      |  eleven_flash_v2_5   |
| - Postgres + RLS |   | - sources.ts |      |  11 voice archetypes |
| - ending_stats() |   | - Zod schema |      |  80-item server LRU  |
| - Realtime       |   +------+-------+      +----------------------+
| - Google OAuth   |          |
| - Storage (wall) |          +----> Hacker News Algolia & Reddit JSON
+------------------+          +----> Vercel AI Gateway (Claude Haiku 4.5)
```

---

## Controls

| Action | Desktop | Mobile / Touch |
| :--- | :--- | :--- |
| Move | `W` `A` `S` `D` or Arrow keys | On-screen D-pad or tap any floor tile |
| Walk & Interact | Click any tile, NPC, hotspot, or door | Tap any tile, NPC, hotspot, or door |
| Interact / Confirm | `Space`, `Enter`, `E`, or `Z` | Red **A** button (`Action`) |
| Dialogue Choices | Arrow keys / `W` `S` + `Enter`, or keys `1`-`4` | Tap choice button directly |
| Skip Typewriter | `Space`, `Enter`, `E`, `Z`, `X`, or `Esc` | Tap dialogue box |
| Open / Close Chirp | `P` or `C` (`Esc` or `X` to close) | Blue **B** button (`Chirp`) or phone icon |
| Pause / Sound Menu | `Esc` | Top-right menu button |

---

## Run Locally & Deploy

### Prerequisites
- Node.js 20+
- `pnpm` (recommended) or `npm`
- A [Supabase](https://supabase.com) project (or Supabase CLI for local development)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```env
# Required — Supabase client & SSR sessions
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-or-anon-key

# Optional — Enables server-side source scraping & chaos_events logging
SUPABASE_SECRET_KEY=your-supabase-secret-or-service-role-key

# Optional — Enables LLM-generated chaos events via Vercel AI Gateway (falls back procedurally if unset)
AI_GATEWAY_API_KEY=your-vercel-ai-gateway-key
CHAOS_MODEL=anthropic/claude-haiku-4.5

# Optional — Enables ElevenLabs multi-voice acting (falls back to Web Speech API if unset)
ELEVENLABS_API_KEY=your-elevenlabs-api-key
```

### 3. Apply Supabase migrations

Push the SQL migrations in `supabase/migrations/` to your Supabase project using the Supabase CLI:

```bash
npx supabase link --project-ref your-project-ref
npx supabase db push
```

To enable Google Sign-In, configure the Google OAuth provider in your Supabase Dashboard and add `http://localhost:3000/auth/callback` (and your production `/auth/callback` URL) to your Auth redirect URLs.

### 4. Start the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to play (or `/game` directly, and `/demo` for the companion Realtime Live Wall).

### 5. Build & deploy to Vercel

```bash
pnpm build
pnpm start
```

Deploy to Vercel by connecting the repository (or running `vercel --prod`) and configuring the environment variables above in your Vercel project settings.

---

## Parody Disclaimer

All characters, companies, posts, and events in **Live like a CEO** are fictional satire inspired by public news coverage. This project is not affiliated with, endorsed by, or representative of any real person or company.
