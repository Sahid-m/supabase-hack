const steps = [
  {
    title: "Walk the 2.5D campus.",
    body: "Explore a voxel Silicon Valley HQ room by room. Tap to walk or use the D-pad, corner your CFO, dodge reporters, and duck into the server room.",
  },
  {
    title: "Breaking news hits mid-stride.",
    body: "Red-alert NEWS FLASH alerts, frantic incoming calls from your spouse, and live Hacker News chaos events interrupt your day — voiced live by ElevenLabs.",
  },
  {
    title: "Post through it on Chirp.",
    body: "Pull out your in-game phone, fire off an unhinged 3am take, and watch replies, quote-posts, and your stock price swing before you leave the hallway.",
  },
  {
    title: "Unlock 38,000+ endings.",
    body: "Every stat band and signature scandal flag combines into one of 38,151 unique epilogues, tracked live on the global Supabase leaderboard with rarity stats.",
  },
];

function Screen({ i }: { i: number }) {
  if (i === 0) {
    return (
      <div className="how-ui how-ui-campus">
        <div className="how-ui-bar">
          <span>DAY 1 · MORNING</span>
          <span className="how-ui-badge">3D WORLD</span>
        </div>
        <div className="how-ui-room-title">Novidia HQ · Keynote Hall</div>
        <div className="how-ui-iso-box" aria-hidden>
          <svg viewBox="0 0 220 190" className="h-full w-full">
            <polygon points="110,16 206,64 206,94 110,46" fill="#2c261f" stroke="#f2ece1" strokeOpacity="0.12" />
            <polygon points="110,16 14,64 14,94 110,46" fill="#221d18" stroke="#f2ece1" strokeOpacity="0.12" />
            <polygon points="110,46 206,94 110,142 14,94" fill="#1c1814" stroke="#f2ece1" strokeOpacity="0.2" />
            <g stroke="#f2ece1" strokeOpacity="0.09" strokeWidth="0.9">
              <line x1="62" y1="70" x2="158" y2="118" />
              <line x1="86" y1="58" x2="182" y2="106" />
              <line x1="38" y1="82" x2="134" y2="130" />
              <line x1="158" y1="70" x2="62" y2="118" />
              <line x1="134" y1="58" x2="38" y2="106" />
              <line x1="182" y1="82" x2="86" y2="130" />
            </g>
            {/* Path dots */}
            <circle cx="88" cy="108" r="3" fill="#f0b429" fillOpacity="0.45" />
            <circle cx="102" cy="101" r="3" fill="#f0b429" fillOpacity="0.65" />
            <circle cx="116" cy="94" r="3" fill="#f0b429" fillOpacity="0.85" />
            {/* Player tile highlight */}
            <polygon points="130,80 148,89 130,98 112,89" fill="#e2412a" fillOpacity="0.25" stroke="#e2412a" strokeWidth="1.2" />
            <circle cx="130" cy="84" r="7" fill="#e2412a" />
            <text x="130" y="87" textAnchor="middle" fill="#f2ece1" fontSize="7" fontFamily="monospace" fontWeight="700">YOU</text>
            {/* NPC marker */}
            <circle cx="72" cy="84" r="6" fill="#76b900" />
            <text x="72" y="72" textAnchor="middle" fill="#f2ece1" fontSize="7.5" fontFamily="monospace">CFO</text>
            <circle cx="164" cy="106" r="6" fill="#7fb2ff" />
            <text x="164" y="122" textAnchor="middle" fill="#f2ece1" fontSize="7.5" fontFamily="monospace">PRESS</text>
          </svg>
        </div>
        <div className="how-ui-controls">
          <div className="how-ui-dpad" aria-hidden>
            <span />
            <span className="how-ui-key">W</span>
            <span />
            <span className="how-ui-key">A</span>
            <span className="how-ui-key">S</span>
            <span className="how-ui-key">D</span>
          </div>
          <div className="how-ui-prompt">
            <span className="how-ui-btn-a">A</span>
            <div>
              <p className="how-ui-prompt-top">Talk to Collette Cash</p>
              <p className="how-ui-prompt-sub">CFO · Keynote Prep</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (i === 1) {
    return (
      <div className="how-ui how-ui-alert">
        <div className="how-ui-flash-banner">
          <span className="preview-pulse" />
          <span>NEWS FLASH · LIVE HN CHAOS</span>
        </div>
        <div className="how-ui-alert-card">
          <p className="how-ui-mono-label" style={{ color: "#e2412a" }}>
            BREAKING · BOARDROOM COUP
          </p>
          <p className="how-ui-serif-quote">
            &ldquo;Four board members, zero smiles. Sam, you&apos;re fired. You were not consistently candid.&rdquo;
          </p>
          <div className="how-ui-call-pill">
            <span className="how-ui-call-dot" />
            <div>
              <p className="how-ui-call-name">Incoming Call · Your Spouse</p>
              <p className="how-ui-call-sub">ElevenLabs Flash v2.5 · Voiced Live</p>
            </div>
            <span className="preview-eq" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
        <div className="how-ui-choice-stack">
          <div className="how-ui-choice how-ui-choice-primary">
            <span>01</span>
            <span>Post anyway: &ldquo;i loved my time at openmind&rdquo;</span>
          </div>
          <div className="how-ui-choice">
            <span>02</span>
            <span>Call Satchel at Megasoft immediately</span>
          </div>
          <div className="how-ui-choice">
            <span>03</span>
            <span>Can I at least keep the hoodie?</span>
          </div>
        </div>
      </div>
    );
  }

  if (i === 2) {
    return (
      <div className="how-ui how-ui-chirp">
        <div className="how-ui-chirp-head">
          <span className="how-ui-serif-brand">Chirp</span>
          <span className="how-ui-mono-label" style={{ color: "#6e6759" }}>
            TRENDING #1
          </span>
        </div>
        <div className="how-ui-compose">
          <div className="how-ui-compose-meta">
            <span className="how-ui-avatar">JH</span>
            <div>
              <p className="how-ui-author">Jensun Hwang</p>
              <p className="how-ui-handle">@leatherjacket_ceo</p>
            </div>
          </div>
          <p className="how-ui-compose-text">
            <span className="typing-chirp">The more you buy, the more you save.</span>
          </p>
          <div className="how-ui-deltas">
            <span style={{ background: "#e3f2d6", color: "#2b5900" }}>STOCK +6</span>
            <span style={{ background: "#fbe1dc", color: "#9e2514" }}>REP -3</span>
            <span style={{ background: "#efe6d2", color: "#5e4a12" }}>SANITY +2</span>
          </div>
        </div>
        <div className="how-ui-replies">
          <div className="how-ui-reply">
            <p className="how-ui-reply-handle">@gpu_peasant · 1m</p>
            <p className="how-ui-reply-body">Sir my electricity bill just became a mortgage.</p>
          </div>
          <div className="how-ui-reply">
            <p className="how-ui-reply-handle">@wallst_analyst · 2m</p>
            <p className="how-ui-reply-body">Upgrading price target to &ldquo;literally infinity.&rdquo;</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="how-ui how-ui-ending">
      <div className="how-ui-bar">
        <span>ENDING #4,812 / 38,151</span>
        <span className="how-ui-rarity">0.3% RARITY</span>
      </div>
      <div className="how-ui-ending-hero">
        <p className="how-ui-mono-label" style={{ color: "#f0b429" }}>
          COMBINATORIAL EPILOGUE
        </p>
        <h4 className="how-ui-ending-title">The Trillion-Dollar Gambit</h4>
        <p className="how-ui-ending-sub">(Deepfake Buster · Keynote Legend)</p>
      </div>
      <div className="how-ui-ending-bars">
        {(
          [
            ["Stock", 92, "#76b900"],
            ["Reputation", 74, "#f0b429"],
            ["Board", 81, "#7fb2ff"],
            ["Sanity", 48, "#e2412a"],
          ] as const
        ).map(([k, v, c]) => (
          <div key={k} className="how-ui-ebar">
            <span>{k}</span>
            <div className="how-ui-ebar-track">
              <span style={{ width: `${v}%`, backgroundColor: c }} />
            </div>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div className="how-ui-lb">
        <p className="how-ui-mono-label" style={{ color: "rgb(242 236 225 / 0.5)" }}>
          SUPABASE GLOBAL LEADERBOARD
        </p>
        <div className="how-ui-lb-row">
          <span>#01 · @sahid</span>
          <span>96 PTS</span>
        </div>
        <div className="how-ui-lb-row">
          <span>#02 · @jacket_king</span>
          <span>93 PTS</span>
        </div>
        <div className="how-ui-lb-row">
          <span>#03 · @sink_carrier</span>
          <span>89 PTS</span>
        </div>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <div id="how" className="how-wrap">
      <div className="shell pt-24 lg:hidden">
        <p className="label text-[#6e6759]">How it works</p>
        <h2 className="h2 mt-4 max-w-[13ch]">Three days of chaos, four ways it spirals.</h2>
      </div>
      <section
        aria-labelledby="how-title"
        className="how"
        data-progress="pin"
        data-steps={steps.length}
        data-step="0"
      >
        <div className="how-stage">
          <div className="how-grid shell">
            <div className="how-copy">
              <p className="label hidden text-[#6e6759] lg:block">How it works</p>
              <h2 id="how-title" className="h2 mt-4 hidden max-w-[13ch] lg:block">
                Three days of chaos, four ways it spirals.
              </h2>
              <ol className="how-steps mt-8 lg:mt-12">
                {steps.map((s, i) => (
                  <li key={s.title} className="how-step" data-i={i}>
                    <span className="how-num">0{i + 1}</span>
                    <div>
                      <h3 className="how-title">{s.title}</h3>
                      <div className="how-body">
                        <p>{s.body}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="how-phone-wrap">
              <div className="how-phone">
                {steps.map((_, i) => (
                  <div key={i} className="how-screen" data-i={i}>
                    <Screen i={i} />
                  </div>
                ))}
              </div>
              <div className="how-meter" aria-hidden>
                <span />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
