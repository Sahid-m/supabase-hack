import type { Viewport } from "next";
import Link from "next/link";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LaunchSlip, type ScenarioOption } from "@/components/landing/LaunchSlip";
import { Logo } from "@/components/landing/Logo";
import { MotionRoot } from "@/components/landing/MotionRoot";
import { Split, plain, type Part } from "@/components/landing/Split";
import { endingCount } from "@/lib/game/endings";
import { SCENARIOS } from "@/lib/game/scenarios";
import type { CharacterLook } from "@/lib/game/types";

export const viewport: Viewport = {
  themeColor: "#f2ece1",
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint: hide reveal targets only when JS is on, and un-hide everything if the
// motion script has not started within 3.5s so slow hydration never leaves a blank page.
const bootScript = `document.documentElement.classList.add('js');setTimeout(function(){var d=document.documentElement;if(!d.classList.contains('motion-ready'))d.classList.add('motion-fallback')},3500);`;

const heroTitle: Part[] = [
  "Live like a",
  { text: "CEO,", className: "italic" },
  "survive the",
  { text: "scandal.", className: "hl" },
];
const castIntroTitle: Part[] = [
  "Five infamous founders.",
  { text: "Three chaotic days.", className: "italic" },
];
const whyTitle: Part[] = [
  "Satire first.",
  { text: "Spreadsheet never.", className: "italic" },
];
const techTitle: Part[] = [
  "Real-time stack,",
  { text: "zero smoke and mirrors.", className: "italic" },
];
const ctaTitle: Part[] = [
  "Your board meeting starts in",
  { text: "30 seconds.", className: "italic" },
];

const statement =
  "Nobody plays a spreadsheet. People play chaos. Walk a 2.5D Silicon Valley campus, make impossible calls in real time, and watch every terrible tweet rewrite your ending.";

const reasons = [
  {
    title: "2.5D walkable world.",
    usual: "Static walls of text",
    body: "Step inside a Three.js isometric Silicon Valley HQ. Wander from keynote halls to frantic server rooms, corner executives, and trigger scenes where you stand.",
  },
  {
    title: "ElevenLabs voice acting.",
    usual: "Silent dialogue boxes",
    body: "Breaking news anchors, panicked spouses, rival CEOs, and hostile board members interrupt your run with live multi-voice audio synthesized on the fly.",
  },
  {
    title: "38,151 combinatorial endings.",
    usual: "Two endings: win or lose",
    body: "Every stock swing, board grudge, sanity spiral, and signature scandal flag feeds a mixed-radix ending engine — giving your disaster its own numbered epilogue.",
  },
  {
    title: "Powered by real internet chaos + Supabase.",
    usual: "Same script every run",
    body: "Live Hacker News posts are scraped into dynamic chaos events and paired with a Realtime Supabase leaderboard tracking global scores and ending rarity.",
  },
  {
    title: "Playable on phone & desktop.",
    usual: "Desktop-only controls",
    body: "Tap-to-walk, an on-screen D-pad, and a pocket Chirp phone built for thumbs — or cruise around HQ on desktop with WASD and keyboard shortcuts.",
  },
];

const techCards = [
  {
    kicker: "Database · Realtime · Auth",
    name: "Supabase",
    paper: false,
    bullets: [
      "Postgres game_runs table protected by Row-Level Security",
      "Realtime global leaderboard and ending rarity telemetry",
      "Scraped source_posts and chaos_events Hacker News pipeline",
      "Optional Google OAuth sign-in to claim your high score",
    ],
  },
  {
    kicker: "Live Voice Synthesis",
    name: "ElevenLabs",
    paper: true,
    bullets: [
      "Flash v2.5 low-latency multi-voice TTS via /api/game/tts",
      "Distinct vocal personas for anchors, spouses, and board members",
      "Real-time audio interrupts triggered mid-walk in 3D space",
      "Instant mute toggle whenever you are playing in an actual meeting",
    ],
  },
  {
    kicker: "3D World · Edge Runtime",
    name: "React Three Fiber & Vercel",
    paper: false,
    bullets: [
      "60fps 2.5D voxel campuses rendered directly in the browser",
      "Tap-to-walk pathing and smooth isometric camera tracking",
      "Serverless chaos director injecting live internet drama",
      "Zero install, instant cold load on mobile and desktop",
    ],
  },
];

const faqs = [
  {
    q: "Is this about real people?",
    a: "Live like a CEO is a work of comedy, parody, and tech-industry satire. All CEOs, companies, scandals, and dialogue are fictionalized caricatures inspired by famous Silicon Valley headlines.",
  },
  {
    q: "Can I play on my phone?",
    a: "Yes. Every campus supports tap-to-walk, a responsive thumb D-pad, and a full-screen Chirp phone HUD on iOS and Android browsers, alongside WASD and arrow keys on desktop.",
  },
  {
    q: "Are the voices really generated live?",
    a: "Yes. Dialogue lines, breaking news flashes, and incoming calls are voiced through ElevenLabs Flash v2.5 with distinct character voices, and you can toggle audio on or off anytime.",
  },
  {
    q: "How are there over 38,000 endings?",
    a: "Each of the 5 scenarios evaluates five ending axes across your final stats and story choices, then multiplies them by every combination of signature scandal flags you tripped — totaling 38,151 unique numbered epilogues tracked globally in Supabase.",
  },
  {
    q: "Is it free to play?",
    a: "Completely free in your browser with no download and no account required. If you want your runs and rare endings permanently immortalized on the global leaderboard, you can sign in with Google via Supabase.",
  },
];

function Title({
  as: Tag = "h2",
  parts,
  className,
  id,
}: {
  as?: "h1" | "h2";
  parts: Part[];
  className: string;
  id?: string;
}) {
  return (
    <Tag id={id} className={className} aria-label={plain(parts)} data-reveal="words">
      <span aria-hidden>
        <Split parts={parts} />
      </span>
    </Tag>
  );
}

/** Minimalist stylized voxel CEO portrait tinted directly from each scenario's `look` palette. */
function CeoAvatar({ look, accent }: { look: CharacterLook; accent: string }) {
  return (
    <svg viewBox="0 0 76 88" className="ceo-avatar-svg" aria-hidden>
      {/* Subtle shadow */}
      <ellipse cx="38" cy="82" rx="22" ry="5" fill="#000" fillOpacity="0.38" />
      {/* Torso / jacket / hoodie */}
      <rect
        x="16"
        y="46"
        width="44"
        height="34"
        rx="10"
        fill={look.top}
        stroke="#f2ece1"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      {/* Jacket zipper / tie / hoodie accent */}
      {look.accessory === "tie" ? (
        <polygon points="38,48 42,64 38,72 34,64" fill={accent} />
      ) : (
        <line x1="38" y1="48" x2="38" y2="79" stroke={accent} strokeOpacity="0.8" strokeWidth="2" />
      )}
      {/* Head */}
      <rect
        x="22"
        y="16"
        width="32"
        height="31"
        rx="9"
        fill={look.skin}
        stroke="#16130f"
        strokeOpacity="0.16"
        strokeWidth="1.2"
      />
      {/* Hair */}
      <path
        d="M21 28c0-10 6-15 17-15s17 5 17 15v2H21Z"
        fill={look.hair}
      />
      {/* Eyes */}
      <circle cx="32" cy="33" r="2.1" fill="#16130f" />
      <circle cx="44" cy="33" r="2.1" fill="#16130f" />
      {/* Glasses if applicable */}
      {look.accessory === "glasses" && (
        <g fill="none" stroke="#16130f" strokeWidth="1.7">
          <rect x="26.5" y="29" width="10" height="7.5" rx="2.5" />
          <rect x="39.5" y="29" width="10" height="7.5" rx="2.5" />
          <line x1="36.5" y1="32.5" x2="39.5" y2="32.5" />
        </g>
      )}
      {/* Confident satirical smirk */}
      <path
        d="M34 40.5q4 2.5 8 0"
        fill="none"
        stroke="#16130f"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  const scenarioItems = SCENARIOS.map((sc) => ({
    scenario: sc,
    endings: endingCount(sc),
  }));
  const totalEndings = scenarioItems.reduce((sum, item) => sum + item.endings, 0);

  const slipOptions: ScenarioOption[] = scenarioItems.map(({ scenario, endings }) => ({
    id: scenario.id,
    title: scenario.title,
    ceo: scenario.ceo,
    company: scenario.company,
    tagline: scenario.tagline,
    endings,
  }));

  const headlines = [
    "#JacketGate trends worldwide",
    "Fired on a Friday via video call",
    "Walking into HQ holding a sink",
    "72 hours to a bank run",
    "The legs update demo",
    "Incoming call: Your Spouse",
    `${totalEndings.toLocaleString()} unique endings`,
    "Voiced live by ElevenLabs",
  ];

  const wordmarkText = "LIVE LIKE A CEO";

  return (
    <div className="landing">
      <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      <MotionRoot />

      <header className="site-header">
        <nav className="site-nav" aria-label="Main">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            <a href="#scenarios" className="nav-link">
              Scenarios
            </a>
            <a href="#how" className="nav-link">
              How it works
            </a>
            <a href="#why" className="nav-link">
              Why play
            </a>
            <a href="#tech" className="nav-link">
              Tech
            </a>
            <a href="#faq" className="nav-link">
              FAQ
            </a>
          </div>
          <Link href="/game" className="btn-roll btn-sm" data-tone="ink">
            <span data-text="Play now ->">Play now -&gt;</span>
          </Link>
        </nav>
      </header>

      <main>
        {/* Sticky Hero on warm paper; the coal sheet slides right over it on scroll. */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-inner shell">
            <div className="hero-copy">
              <p className="label kicker" data-reveal>
                <span className="kicker-dot" aria-hidden /> 2.5D Satirical CEO RPG · Browser &amp;
                Mobile · Free to play
              </p>
              <Title as="h1" id="hero-title" parts={heroTitle} className="h1 mt-6" />
              <p
                className="lede mt-7"
                data-reveal
                style={{ "--d": "520ms" } as React.CSSProperties}
              >
                Walk the 3D office, dodge breaking news, answer frantic calls from your spouse, post
                unhinged takes on Chirp, and unlock over 38,000 endings — voiced live by ElevenLabs.
              </p>
              <div
                id="start"
                className="mt-9 scroll-mt-28"
                data-reveal
                style={{ "--d": "640ms" } as React.CSSProperties}
              >
                <LaunchSlip scenarios={slipOptions} totalEndings={totalEndings} />
              </div>
            </div>

            <div
              className="hero-media"
              data-reveal
              style={{ "--d": "260ms" } as React.CSSProperties}
            >
              <HeroPreview className="hero-phone" totalEndings={totalEndings} />
              <p className="hero-note" aria-hidden>
                <svg viewBox="0 0 60 30" className="h-6 w-12">
                  <path
                    d="M58 6C42 2 22 4 6 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4 12 5 22 15 21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Live 2.5D campus,
                <br />
                voiced news &amp; calls.
                <br />
                Tap to launch.
              </p>
            </div>
          </div>
        </section>

        <div className="sheet">
          {/* Sliding Coal Sheet: Marquee + Intro + The 5 CEOs + Manifesto Statement */}
          <section className="pilot" aria-labelledby="cast-intro-title">
            <div className="marquee" aria-label="Headlines from the game">
              <div className="marquee-track">
                {[0, 1].map((k) => (
                  <ul key={k} aria-hidden={k === 1 || undefined}>
                    {headlines.map((h) => (
                      <li key={h}>
                        {h}
                        <span className="marquee-sep" aria-hidden>
                          *
                        </span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>

            <div className="shell pilot-grid">
              <div>
                <p className="label text-[#f2ece1]/55" data-reveal>
                  Inside the simulator · 5 playable scandals
                </p>
                <Title
                  id="cast-intro-title"
                  parts={castIntroTitle}
                  className="h2 mt-5 max-w-[14ch]"
                />
              </div>
              <div
                className="pilot-copy"
                data-reveal
                style={{ "--d": "200ms" } as React.CSSProperties}
              >
                <p>
                  One leaked balance sheet, one surprise Friday video call, or one blurry 3am photo
                  is all it takes to detonate a trillion-dollar valuation. You have three in-game
                  days to survive the press, the board, your engineers, and your own Chirp timeline.
                </p>
                <p>
                  Every hallway conversation, press conference, and bad tweet mutates four live
                  meters — Stock, Reputation, Board, and Sanity — into a one-of-a-kind epilogue.
                </p>
                <dl className="pilot-meta">
                  <div>
                    <dt>Playable CEOs</dt>
                    <dd>{SCENARIOS.length} infamous scandals</dd>
                  </div>
                  <div>
                    <dt>Combinatorial Endings</dt>
                    <dd>{totalEndings.toLocaleString()} unique arcs</dd>
                  </div>
                  <div>
                    <dt>Voice Engine</dt>
                    <dd>ElevenLabs Flash v2.5</dd>
                  </div>
                  <div>
                    <dt>Live Backend</dt>
                    <dd>Supabase Realtime + HN</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* The 5 CEOs Showcase Grid */}
            <div id="scenarios" className="shell cast-head scroll-mt-24">
              <div>
                <p className="label text-[#f2ece1]/50" data-reveal>
                  The 5 CEOs · Real scenarios from the engine
                </p>
                <h3 className="h3 mt-3" data-reveal>
                  Pick your scandal.
                </h3>
              </div>
              <p
                className="max-w-md text-[#f2ece1]/65"
                data-reveal
                style={{ "--d": "120ms" } as React.CSSProperties}
              >
                Each scenario ships with custom 2.5D rooms, original NPCs, Chirp timelines, and
                thousands of mathematically distinct endings.
              </p>
            </div>

            <div className="ceo-grid shell">
              {scenarioItems.map(({ scenario, endings }, i) => (
                <article
                  key={scenario.id}
                  className="ceo-card"
                  style={{ "--k": i } as React.CSSProperties}
                  data-reveal
                >
                  <div
                    className="ceo-cover"
                    style={{
                      background: `radial-gradient(circle at 80% 15%, ${scenario.cover.fg}33 0%, ${scenario.cover.bg} 74%)`,
                    }}
                  >
                    <div className="ceo-cover-grid" aria-hidden />
                    <div className="ceo-cover-meta">
                      <span
                        className="ceo-company-pill"
                        style={{
                          color: scenario.cover.fg,
                          backgroundColor: `${scenario.cover.bg}cc`,
                        }}
                      >
                        {scenario.company}
                      </span>
                    </div>
                    <CeoAvatar look={scenario.look} accent={scenario.cover.fg} />
                  </div>

                  <div className="ceo-body">
                    <p className="ceo-role">
                      {scenario.ceo} · {scenario.company}
                    </p>
                    <h4 className="ceo-title">{scenario.title}</h4>
                    <p className="ceo-tagline">{scenario.tagline}</p>
                    <p className="ceo-inspired">{scenario.inspiredBy}</p>

                    <div className="ceo-foot">
                      <span className="ceo-endings">{endings.toLocaleString()} endings</span>
                      <Link href="/game" className="ceo-play">
                        <span>Play</span>
                        <svg viewBox="0 0 18 12" aria-hidden>
                          <path
                            d="M1 6h15M11 1l5 5-5 5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                          />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Scroll-lit Manifesto Statement */}
            <div className="shell statement-wrap">
              <p className="statement" data-progress="through" aria-label={statement}>
                {statement.split(" ").map((w, i, all) => (
                  <span
                    key={i}
                    aria-hidden
                    style={{ "--i": i, "--n": all.length } as React.CSSProperties}
                  >
                    {w}{" "}
                  </span>
                ))}
              </p>
            </div>
          </section>

          {/* Pinned 4-Step HowItWorks on warm paper */}
          <HowItWorks />

          {/* Why it hits different */}
          <section id="why" className="why shell scroll-mt-20" aria-labelledby="why-title">
            <div className="why-head">
              <p className="label text-[#6e6759]" data-reveal>
                Why it hits different
              </p>
              <Title id="why-title" parts={whyTitle} className="h2 mt-5" />
              <p
                className="mt-6 max-w-sm text-[#6e6759]"
                data-reveal
                style={{ "--d": "200ms" } as React.CSSProperties}
              >
                Business sims usually feel like filing taxes. This feels like surviving a Friday
                night Slack meltdown with your microphone live.
              </p>
            </div>
            <ol className="why-list">
              {reasons.map((r, i) => (
                <li key={r.title} className="why-row" data-reveal>
                  <span className="why-num">0{i + 1}</span>
                  <div>
                    <p className="why-usual">
                      <s>{r.usual}</s>
                    </p>
                    <h3 className="why-title">{r.title}</h3>
                    <p className="why-body">{r.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Powered by Supabase + ElevenLabs + Vercel */}
          <section id="tech" className="tech shell scroll-mt-20" aria-labelledby="tech-title">
            <div className="max-w-3xl">
              <p className="label text-[#6e6759]" data-reveal>
                Under the hood · Powered by Supabase + ElevenLabs + Vercel
              </p>
              <Title id="tech-title" parts={techTitle} className="h2 mt-5" />
            </div>
            <div className="tech-grid">
              {techCards.map((card, i) => (
                <article
                  key={card.name}
                  className={`tech-card ${card.paper ? "tech-card-paper" : ""}`}
                  data-reveal
                  style={{ "--d": `${i * 110}ms` } as React.CSSProperties}
                >
                  <p className="tech-kicker">{card.kicker}</p>
                  <h3 className="tech-name">{card.name}</h3>
                  <div className="tech-perf" aria-hidden />
                  <ul className="tech-list">
                    {card.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {/* Fair Questions FAQ */}
          <section id="faq" className="faq shell scroll-mt-20" aria-labelledby="faq-title">
            <div>
              <p className="label text-[#6e6759]" data-reveal>
                FAQ
              </p>
              <h2 id="faq-title" className="h2 mt-5" data-reveal>
                Fair questions.
              </h2>
            </div>
            <div className="faq-list" data-reveal>
              {faqs.map((f, i) => (
                <details key={f.q} className="faq-item">
                  <summary>
                    <span className="faq-no">Q{i + 1}</span>
                    <span className="faq-q">{f.q}</span>
                    <span className="faq-icon" aria-hidden />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Closing CTA + Giant Wordmark Footer on coal */}
          <section className="cta" aria-labelledby="cta-title">
            <div className="shell flex flex-col items-center text-center">
              <p className="label text-[#f2ece1]/55" data-reveal>
                All hands on deck
              </p>
              <Title id="cta-title" parts={ctaTitle} className="h1 cta-title mt-6" />
              <div
                className="mt-10 flex flex-col items-center gap-5"
                data-reveal
                style={{ "--d": "260ms" } as React.CSSProperties}
              >
                <Link href="/game" className="btn-roll btn-lg" data-tone="chilli">
                  <span data-text="Play Live like a CEO ->">Play Live like a CEO -&gt;</span>
                </Link>
                <p className="label text-[#f2ece1]/50">
                  {SCENARIOS.length} CEOs · {totalEndings.toLocaleString()} endings · Free in your
                  browser
                </p>
              </div>
            </div>

            <footer className="footer">
              <div className="shell footer-row">
                <p>A 2.5D satirical CEO simulator. Parody &amp; comedy — every scandal, your call.</p>
                <p>
                  Built with Supabase, ElevenLabs &amp; Vercel · &copy; 2026 Live like a CEO
                </p>
              </div>
              <p
                className="wordmark"
                aria-hidden
                data-reveal
                style={{ "--len": wordmarkText.length } as React.CSSProperties}
              >
                {wordmarkText}
              </p>
            </footer>
          </section>
        </div>
      </main>
    </div>
  );
}
