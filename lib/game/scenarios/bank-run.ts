import type { CharacterLook, Choice, ChirpPost, Dialogue, DialogueNode, Scenario } from "../types";

// "72 Hours to Bank Run" - satire of a widely reported 2022 crypto exchange collapse.

const L = (skin: string, hair: string, top: string, bottom: string, accessory?: CharacterLook["accessory"]): CharacterLook => ({
  skin, hair, top, bottom, accessory,
});
const N = (id: string, speaker: string, text: string, choices: Choice[] = []): DialogueNode => ({ id, speaker, text, choices });
const D = (id: string, ...nodes: DialogueNode[]): Dialogue => ({
  id, start: nodes[0].id, nodes: Object.fromEntries(nodes.map((n) => [n.id, n])),
});
const P = (id: string, author: string, handle: string, text: string, likes: number, reposts: number, verified = false): ChirpPost => ({
  id, author, handle, text, likes, reposts, verified,
});
const bye: Choice = { text: "Leave" };

const dialogueList: Dialogue[] = [
  // ---------- Day openers ----------
  D("open1",
    N("a", "Breaking News", "A leaked balance sheet shows your sister trading firm's biggest asset is... your own token. Analysts: 'that's a circle, not a balance sheet.'", [
      { text: "Chirp: 'FTEX is fine. Assets are fine.'", setFlags: ["said_fine"], effects: { stock: 5, reputation: -6 }, chirp: "FTEX is fine. Assets are fine.", next: "b" },
      { text: "Say nothing, play one more round of your game", setFlags: ["gamed_during_call"], effects: { sanity: 6, board: -5 }, next: "b" },
      { text: "Call an emergency all-hands", effects: { board: 5, sanity: -4 }, costsTime: true, next: "b" },
    ]),
    N("b", "Narrator", "Withdrawals tick up. Then up again. Your dashboard begins to look like a ski jump, but backwards.", []),
  ),
  D("open2",
    N("a", "Breaking News", "Rival exchange CEO Zhao Bao chirps he is 'liquidating all remaining FTEX tokens due to recent revelations.' Withdrawals: $6B in 72 hours.", [
      { text: "Offer to buy his tokens at market. Publicly.", setFlags: ["day2", "token_defended"], effects: { reputation: 4, stock: -6, sanity: -3 }, chirp: "Hey Zhao, happy to buy your tokens at market. Let's work together.", next: "b" },
      { text: "Quietly pause withdrawals", setFlags: ["day2", "withdrawals_paused"], effects: { stock: 4, reputation: -12, board: -4 }, next: "b" },
      { text: "Call Zhao Bao and ask for a rescue", setFlags: ["day2", "bailout_sought"], effects: { board: 6, sanity: -5 }, next: "b" },
    ]),
    N("b", "Narrator", "Your phone has 900 notifications. One is from your mom. 899 are from people who would like their money back.", []),
  ),
  D("open3",
    N("a", "Breaking News", "The rescue deal is 'under review.' Regulators in three countries would like a word. One has a very nice briefcase.", [
      { text: "Fly to the regulators. Wear actual pants.", setFlags: ["day3", "wore_pants"], effects: { board: 6, sanity: -4, reputation: 3 }, next: "b" },
      { text: "Stay in the penthouse and DM a reporter", setFlags: ["day3", "dm_reporter"], effects: { reputation: -8, sanity: 6 }, next: "b" },
      { text: "Start a 14-part apology thread", setFlags: ["day3", "apologized_thread"], effects: { reputation: 4, board: -4 }, chirp: "1) I'm sorry. 2) I f-ed up. 3) Let me explain what a margin is...", next: "b" },
    ]),
    N("b", "Narrator", "Day 3. Somewhere, a documentary crew is updating its pitch deck with your face on slide one.", []),
  ),

  // ---------- NPCs ----------
  D("max",
    N("a", "Utility Max", "Your housemate. I've calculated that if you lose every dollar, the expected value is still technically positive. Somewhere.", [
      { text: "Explain effective altruism to me again", forbidFlags: ["day2"], next: "ea" },
      { text: "Can the house chip in for a bailout?", requireFlags: ["day2"], forbidFlags: ["day3"], next: "chip" },
      { text: "Should I talk to the documentary people?", requireFlags: ["day3"], next: "doc" },
      bye,
    ]),
    N("ea", "Utility Max", "Earn to give! Make infinite money, give it away later. 'Later' is load-bearing. Please don't look at 'later' too hard.", [
      { text: "Pledge it all. Again. Loudly.", setFlags: ["ea_pledge"], effects: { reputation: 6, stock: -3 }, chirp: "Still committed to giving it all away. Expected value says hi." },
      { text: "Ask what 'later' means", effects: { sanity: -5, board: 3 } },
    ]),
    N("chip", "Utility Max", "We have $112, a bag of rice, and a whiteboard of utilitarian math. The math is very compelling.", [
      { text: "Take the $112", setFlags: ["house_bailout"], effects: { stock: 1, sanity: 4 } },
      { text: "Cook the house a group dinner instead", setFlags: ["housemates_cooking"], effects: { sanity: 8 }, costsTime: true },
    ]),
    N("doc", "Utility Max", "Expected value of a documentary: high for viewers, low for you. Unless you narrate it. Then low for everyone.", [
      { text: "Sign the doc deal", setFlags: ["doc_deal"], effects: { reputation: -5, sanity: 5, stock: 2 } },
      { text: "Say no. Finally, a no.", effects: { board: 4, sanity: 2 } },
    ]),
  ),

  D("carol",
    N("a", "Carol Ellipsis", "CEO of Almeda Research, the sister firm. The balance sheet is... a spreadsheet. With feelings.", [
      { text: "Where exactly is the money?", forbidFlags: ["day2"], next: "where" },
      { text: "Can we hedge our way out?", requireFlags: ["day2"], next: "hedge" },
      bye,
    ]),
    N("where", "Carol Ellipsis", "Some is in tokens. Some is in loans. Some is in a category the accountant labeled 'vibes (illiquid).'", [
      { text: "Rename 'vibes' to 'strategic reserves'", setFlags: ["books_renamed"], effects: { stock: 4, reputation: -6, sanity: -2 } },
      { text: "Hire a real accountant today", setFlags: ["accountant_hired"], effects: { board: 8, stock: -4 }, costsTime: true },
    ]),
    N("hedge", "Carol Ellipsis", "We could hedge. With what? With the stuff that's already gone? That's not hedging, that's a garden.", [
      { text: "Close the sister firm's positions", setFlags: ["almeda_closed"], effects: { board: 6, stock: -6, sanity: -3 } },
      { text: "Double down on the token", setFlags: ["doubled_down"], effects: { stock: 8, reputation: -6, sanity: -6 } },
    ]),
  ),

  D("gary",
    N("a", "Gary Wrongway", "CTO. I wrote most of the code. Including the bit you asked me to not mention. I'm mentioning it.", [
      { text: "What does the Special Toggle do?", next: "toggle" },
      { text: "Can we pay withdrawals faster?", requireFlags: ["day2"], next: "faster" },
      bye,
    ]),
    N("toggle", "Gary Wrongway", "It lets the sister firm go negative without, you know, the system noticing. It's a feature. Lawyers call it something else.", [
      { text: "Turn it off. Right now.", setFlags: ["toggle_off"], effects: { board: 8, stock: -6, sanity: -2 } },
      { text: "Rename it 'Advanced Mode'", setFlags: ["toggle_hidden"], effects: { stock: 4, reputation: -8, board: -4 } },
    ]),
    N("faster", "Gary Wrongway", "Faster is easy. Paying is hard. We need actual money for that part.", [
      { text: "Reopen withdrawals anyway", setFlags: ["withdrawals_open"], clearFlags: ["withdrawals_paused"], effects: { reputation: 6, stock: -8 } },
      { text: "Add a cute loading spinner", effects: { reputation: -4, sanity: 3 } },
    ]),
  ),

  D("vc",
    N("a", "Seqwoia Partner", "We wrote a 13,000-word profile calling you a generational genius. We'd like to not regret that. Reassure us.", [
      { text: "Play your game during the call", setFlags: ["gamed_during_call"], effects: { board: -8, sanity: 6 }, next: "game" },
      { text: "Walk them through the real numbers", setFlags: ["vc_reassured"], effects: { board: 6, sanity: -5 }, costsTime: true },
      { text: "Pitch them a new token", requireFlags: ["day2"], effects: { board: -6, stock: 3 } },
    ]),
    N("game", "Seqwoia Partner", "...Are you clicking? You're clicking. We can hear you leveling up. We loved that in 2021. We are less in love now.", [
      { text: "Sorry, I was on a ranked match", effects: { board: -4, reputation: -3 } },
      { text: "Multitasking is my edge", effects: { sanity: 3 } },
    ]),
  ),

  D("brody",
    N("a", "Tim Brody", "Quarterback and brand ambassador. I was paid in your token. Is the token... OK? My agent is making a face.", [
      { text: "Pay him in actual dollars", setFlags: ["ambassador_paid"], effects: { reputation: 6, stock: -5 } },
      { text: "Film another ad: 'Are you in?'", setFlags: ["new_ad"], effects: { stock: 4, reputation: -4, sanity: -2 }, costsTime: true, next: "ad" },
      bye,
    ]),
    N("ad", "Narrator", "The ad wraps. It's very charming. Lawyers will later play it in court, also very charmingly.", []),
  ),

  D("zhao",
    N("a", "Zhao Bao", "Rival exchange CEO. I am here for 'due diligence.' I have brought a calculator. And a smile that is also a calculator.", [
      { text: "Sign the rescue letter of intent", forbidFlags: ["bailout_signed"], setFlags: ["bailout_signed"], effects: { board: 8, stock: 6, sanity: -4 }, next: "loi" },
      { text: "Show him the balance sheet", requireFlags: ["bailout_signed"], next: "show" },
      { text: "Challenge him to a game instead", effects: { sanity: 5, board: -5 } },
    ]),
    N("loi", "Zhao Bao", "Wonderful. Non-binding, of course. 'Non-binding' is my favorite pair of words.", []),
    N("show", "Zhao Bao", "...I see. I see a lot. I see a hole shaped like an arena. I will be chirping shortly.", [
      { text: "Beg him to stay", setFlags: ["bailout_collapsed"], effects: { sanity: -8, board: -6 } },
      { text: "Offer him the arena naming rights", requireFlags: ["arena_kept"], setFlags: ["rescue_found"], effects: { stock: 10, board: 6, reputation: -3 } },
    ]),
  ),

  D("ray",
    N("a", "Ray Restructure", "Restructuring CEO. I cleaned up history's worst collapses. This is worse. Your bookkeeping was a group chat.", [
      { text: "Hand him the keys and step down", setFlags: ["cooperated"], effects: { board: 10, sanity: 6, stock: -4 } },
      { text: "Insist you can still fix it", setFlags: ["refused_ray"], effects: { board: -8, sanity: -6 }, next: "fix" },
      bye,
    ]),
    N("fix", "Ray Restructure", "With what? You approved expenses with emoji. I found a thumbs-up that cost $40 million.", [
      { text: "The thumbs-up was strategic", effects: { reputation: -5, sanity: 3 } },
      { text: "Okay. Fine. Take the keys.", setFlags: ["cooperated"], effects: { board: 5 } },
    ]),
  ),

  D("genz",
    N("a", "Commissioner Genz", "Regulator. You visited our office 11 times last year asking for 'clarity.' Here is some clarity: we're concerned.", [
      { text: "Testify. Shorts and all.", setFlags: ["testified"], effects: { reputation: 5, board: 4, sanity: -8 }, costsTime: true },
      { text: "Lawyer up first", setFlags: ["lawyered_up"], effects: { board: 6, sanity: 3, reputation: -3 } },
      { text: "Explain that rules are a 'coordination problem'", effects: { reputation: -6, board: -6 } },
    ]),
  ),

  D("kelly",
    N("a", "Kelly Pipe", "Reporter. You DMed me at 2am. You said the regulators were 'dumb' and the ethics stuff was 'mostly a front.' Still on record?", [
      { text: "I thought DMs were private!", setFlags: ["dm_reporter"], effects: { reputation: -10, sanity: -4 } },
      { text: "No comment, on the advice of everyone", effects: { board: 6, sanity: -2 } },
      { text: "Offer an exclusive about your hair", effects: { reputation: 3, sanity: 4 } },
    ]),
  ),

  // ---------- Hotspots ----------
  D("game",
    N("a", "Narrator", "Your gaming PC. 4,000 hours played. You do your best thinking mid-match. Or so you tell investors.", [
      { text: "One quick match (during the call)", setFlags: ["gamed_during_call"], effects: { sanity: 8, board: -6 }, costsTime: true },
      { text: "Uninstall it. Grow up.", setFlags: ["uninstalled"], effects: { board: 5, sanity: -6 } },
      bye,
    ]),
  ),
  D("dashboard",
    N("a", "Narrator", "The Withdrawal Dashboard. A red line climbs. A smaller green line tries its best. You feel for the green line.", [
      { text: "Pause withdrawals 'for maintenance'", forbidFlags: ["withdrawals_paused"], setFlags: ["withdrawals_paused"], effects: { stock: 5, reputation: -10 } },
      { text: "Keep paying out every dollar you can", setFlags: ["withdrawals_open"], effects: { reputation: 8, stock: -8, sanity: -3 }, costsTime: true },
      bye,
    ]),
  ),
  D("toggle",
    N("a", "Narrator", "A single checkbox in an admin panel, labeled in Comic Sans: 'allow_negative.' Next to it, a doodle of a smiley face.", [
      { text: "Uncheck it", setFlags: ["toggle_off"], effects: { board: 6, stock: -4 } },
      { text: "Hide the panel behind a password", setFlags: ["toggle_hidden"], effects: { reputation: -6, sanity: -3 } },
      bye,
    ]),
  ),
  D("plaque",
    N("a", "Narrator", "The arena naming-rights plaque. 19 years, $135M. Your logo on a stadium, a jersey and a very confused hot-dog stand.", [
      { text: "Keep the arena. It's brand equity.", setFlags: ["arena_kept"], effects: { reputation: 3, stock: -4 } },
      { text: "Sell the naming rights back for cash", forbidFlags: ["arena_sold"], setFlags: ["arena_sold"], clearFlags: ["arena_kept"], effects: { stock: 8, reputation: -4 }, costsTime: true },
      bye,
    ]),
  ),
  D("binder",
    N("a", "Narrator", "A binder labeled 'Corporate Controls.' Inside: three pages, two doodles, and a sticky note that says 'ask Gary.'", [
      { text: "Write actual controls tonight", setFlags: ["controls_written"], effects: { board: 8, sanity: -8 }, costsTime: true },
      { text: "Set the group chat to auto-delete", setFlags: ["chats_deleted"], effects: { board: -6, reputation: -6, sanity: 3 } },
      bye,
    ]),
  ),
  D("mirror",
    N("a", "Narrator", "A mirror. You see shorts, a T-shirt, and hair that has its own weather system.", [
      { text: "Get a haircut before the regulators", setFlags: ["hair_cut"], effects: { board: 4, reputation: 3, sanity: -3 } },
      { text: "The hair is the brand", setFlags: ["shorts_worn"], effects: { reputation: 2, sanity: 4 } },
    ]),
  ),
];

export const bankRun: Scenario = {
  id: "bank-run",
  title: "72 Hours to Bank Run",
  ceo: "Sam Bankrun-Fried",
  company: "FTEX",
  tagline: "Your balance sheet leaked. Your hair did not get the memo.",
  inspiredBy: "Inspired by the widely reported 2022 crypto exchange collapse",
  cover: { bg: "#0b1a2e", fg: "#5fd3c8" },
  look: L("#f2cfae", "#3b2a1e", "#4a5a6a", "#3f5f7f", "none"),
  startRoom: "home",
  startX: 4,
  startZ: 4,
  startStats: { stock: 62, reputation: 58, board: 55, sanity: 52 },
  days: [
    {
      day: 1,
      title: "Day 1 · The Leak",
      intro: "Nassau. 31 degrees. You're in shorts, the AC is broken, and a journalist just published your balance sheet.",
      openingDialogueId: "open1",
      feed: [
        P("k1", "CoinGossip", "@coingossip", "SCOOP: Leaked balance sheet shows Almeda's assets are mostly FTEX's own token. That's like a bakery's assets being 'bread we promise to bake.'", 48000, 21000, true),
        P("k2", "Crypto Uncle", "@hodlhodl", "this is FINE. this is a DIP. buy the dip. what's a balance sheet", 9000, 1200),
        P("k3", "Effective Analyst", "@ea_math", "Expected value of this week: undefined.", 15000, 3000),
        P("k4", "Seqwoia Capital", "@seqwoia", "Deleting our blog post about our blog post. Unrelated.", 22000, 6000, true),
        P("k5", "Meme Lord", "@memeorama", "[image: a man in shorts on a beanbag, captioned 'it's handled']", 71000, 25000),
      ],
      compose: [
        { id: "k1c1", text: "FTEX is fine. Assets are fine. Withdrawals are fine. Everything is fine.", effects: { stock: 5, reputation: -6 }, setFlags: ["said_fine"], replies: [P("kr1", "Everyone", "@everyone", "this is the most not-fine post I've ever read", 50000, 9000)] },
        { id: "k1c2", text: "Spending the night in the office. Beanbags are underrated.", effects: { sanity: 4, reputation: 2 }, replies: [P("kr2", "Beanbag Co", "@beanbags", "we're honored, and also a little scared", 4000, 300)] },
        { id: "k1c3", text: "Thread on why our token is like a store of value, but for vibes", effects: { stock: 3, reputation: -4 }, replies: [P("kr3", "Economist", "@realecon", "I need everyone to stop", 11000, 2000, true)] },
      ],
      objectives: ["Ask Carol where the money is", "Find out what Gary's Special Toggle does", "Keep the VCs from reading their own blog post"],
    },
    {
      day: 2,
      title: "Day 2 · Zhao Bao Is Typing",
      intro: "A rival CEO has chirped one sentence. Your company is now speedrunning a bank run.",
      openingDialogueId: "open2",
      feed: [
        P("k6", "Zhao Bao", "@zhaobao", "Due to recent revelations, we are liquidating our FTEX tokens. Not a move against a competitor. Just vibes.", 210000, 70000, true),
        P("k7", "FTEX Support", "@ftexsupport", "Withdrawals are processing normally!!! (please refresh less)", 3000, 900, true),
        P("k8", "Crypto Uncle", "@hodlhodl", "hey so how long does 'processing' usually take. asking for my entire life savings", 40000, 9000),
        P("k9", "Tim Brody", "@brodytd", "Hey friends, just a reminder that I am a quarterback, not a financial advisor.", 88000, 14000, true),
        P("k10", "Utility Max", "@utilitymax", "Running the numbers on our group house. Good news: we still have rice.", 6000, 700),
        P("k11", "Meme Lord", "@memeorama", "[image: a stadium sign with letters falling off one by one]", 99000, 40000),
      ],
      compose: [
        { id: "k2c1", text: "A competitor is going after us with false rumors. FTEX is fine. Assets are fine.", effects: { reputation: -8, stock: 3 }, replies: [P("kr4", "Community Notes", "@notes", "Readers added context: they are not fine.", 140000, 50000)] },
        { id: "k2c2", text: "We are working with Zhao Bao on a strategic transaction. Thank you for your patience.", requireFlags: ["bailout_signed"], effects: { stock: 8, board: 4 }, replies: [P("kr5", "Zhao Bao", "@zhaobao", "non-binding", 60000, 20000, true)] },
        { id: "k2c3", text: "Pausing a few withdrawals for maintenance. The maintenance is emotional.", requireFlags: ["withdrawals_paused"], effects: { reputation: -6, sanity: 4 }, replies: [P("kr6", "Crypto Uncle", "@hodlhodl", "please maintain my money back into my account", 20000, 4000)] },
        { id: "k2c4", text: "Expected value of this week is still positive, I've checked twice", effects: { reputation: -4, sanity: -3 }, replies: [P("kr7", "Effective Analyst", "@ea_math", "I've checked three times. It isn't.", 25000, 5000)] },
      ],
      objectives: ["Meet Zhao Bao in the arena box", "Decide whether withdrawals stay open", "Keep the brand ambassador from quitting on camera"],
    },
    {
      day: 3,
      title: "Day 3 · The Documentary Pitch",
      intro: "The rescue is wobbling. A restructuring expert is on a plane. Your hair has achieved sentience.",
      openingDialogueId: "open3",
      feed: [
        P("k12", "Zhao Bao", "@zhaobao", "After due diligence, we will not be pursuing the deal. Due diligence was very diligent.", 180000, 60000, true),
        P("k13", "Streaming Service", "@streamflix", "Greenlit: an untitled crypto documentary. Casting a guy in shorts.", 76000, 18000, true),
        P("k14", "Kelly Pipe", "@kellypipe", "Interesting DMs this morning. Very interesting. Story at noon.", 45000, 12000, true),
        P("k15", "Commissioner Genz", "@commgenz", "We remain committed to investor protection. We have also cleared our calendar.", 30000, 8000, true),
        P("k16", "Meme Lord", "@memeorama", "[image: a beanbag with a 'for sale' sign]", 120000, 44000),
      ],
      compose: [
        { id: "k3c1", text: "I'm sorry. That's the biggest thing. I f-ed up and should have done better.", effects: { reputation: 6, board: -3, sanity: -2 }, setFlags: ["apologized_thread"], replies: [P("kr8", "Crypto Uncle", "@hodlhodl", "appreciate it. now the money pls", 30000, 5000)] },
        { id: "k3c2", text: "Still committed to raising money to make customers whole. Anyone have $8 billion?", effects: { stock: 4, reputation: 2 }, replies: [P("kr9", "Utility Max", "@utilitymax", "I have $112 and rice", 15000, 3000)] },
        { id: "k3c3", text: "Gonna play one more match and then fix everything", effects: { sanity: 6, board: -8 }, setFlags: ["gamed_during_call"], replies: [P("kr10", "Seqwoia Capital", "@seqwoia", "please do not", 9000, 1000, true)] },
        { id: "k3c4", text: "Thrilled to announce our documentary deal", requireFlags: ["doc_deal"], effects: { reputation: -6, sanity: 4 }, replies: [P("kr11", "Streamflix", "@streamflix", "we did not say you could announce it", 40000, 9000, true)] },
      ],
      objectives: ["Face Commissioner Genz in the war room", "Decide whether to hand the keys to Ray", "Avoid (or don't) the reporter in your DMs"],
    },
  ],
  rooms: [
    {
      id: "home",
      name: "Penthouse Group House",
      w: 10,
      d: 8,
      theme: { floor: "#e9dcc4", wall: "#7fb3c8", accent: "#f2a65a" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "window", x: 5, z: 0, w: 3 },
        { kind: "plant", x: 9, z: 0 },
        { kind: "lamp", x: 0, z: 1 },
        { kind: "bed", x: 0, z: 2, w: 2, d: 3, color: "#8c9bab" },
        { kind: "kitchen", x: 6, z: 1, w: 3 },
        { kind: "rug", x: 3, z: 3, w: 4, d: 3 },
        { kind: "sofa", x: 6, z: 6, w: 3, color: "#c9b28a" },
        { kind: "gpu-tower", x: 0, z: 7 },
        { kind: "fridge", x: 9, z: 7 },
      ],
      npcs: [
        { id: "max", name: "Utility Max", role: "Effective Altruist Housemate", x: 4, z: 6, facing: "up", look: L("#f6d7c3", "#b5651d", "#7a9e7e", "#5c4a3a", "glasses"), dialogueId: "max", wander: 1 },
      ],
      hotspots: [
        { id: "bed", x: 2, z: 3, label: "Sleep (end day)", action: { type: "sleep" } },
        { id: "laptop", x: 5, z: 1, label: "Check Chirp", action: { type: "phone" } },
        { id: "game", x: 1, z: 6, label: "Play one quick match", action: { type: "dialogue", dialogueId: "game" }, oncePerDay: true },
        { id: "mirror", x: 9, z: 2, label: "Look in the mirror", action: { type: "dialogue", dialogueId: "mirror" }, oncePerDay: true },
      ],
      doors: [{ x: 10, z: 4, to: "hq", toX: 0, toZ: 4, toFacing: "right", label: "To the FTEX office" }],
    },
    {
      id: "hq",
      name: "FTEX Office (Beanbag Floor)",
      w: 12,
      d: 9,
      theme: { floor: "#d8e4ea", wall: "#0b1a2e", accent: "#5fd3c8" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "screen-wall", x: 3, z: 0, w: 2 },
        { kind: "window", x: 8, z: 0, w: 2 },
        { kind: "bookshelf", x: 10, z: 0 },
        { kind: "plant", x: 11, z: 0 },
        { kind: "desk", x: 2, z: 2, w: 2 },
        { kind: "desk", x: 8, z: 2, w: 2 },
        { kind: "rug", x: 4, z: 3, w: 5, d: 3, color: "#5fd3c8" },
        { kind: "sofa", x: 1, z: 6, w: 3, color: "#f2a65a" },
        { kind: "table", x: 8, z: 6, w: 2 },
        { kind: "plant", x: 0, z: 8 },
        { kind: "lamp", x: 11, z: 8 },
      ],
      npcs: [
        { id: "vc", name: "Seqwoia Partner", role: "VC Who Wrote the Profile", x: 2, z: 3, facing: "down", look: L("#f0d0b0", "#9a9a9a", "#2c3e50", "#7f8c8d", "jacket"), dialogueId: "vc", days: [1, 2] },
        { id: "brody", name: "Tim Brody", role: "Quarterback, Brand Ambassador", x: 5, z: 7, facing: "up", look: L("#f3d2b5", "#8b6b3e", "#ffffff", "#1c2b4a", "cap"), dialogueId: "brody", days: [1, 2] },
        { id: "kelly", name: "Kelly Pipe", role: "Reporter in Your DMs", x: 3, z: 7, facing: "up", look: L("#e6b89c", "#2b1b12", "#8e44ad", "#2c2c2c", "glasses"), dialogueId: "kelly", days: [3] },
        { id: "ray", name: "Ray Restructure", role: "Restructuring CEO", x: 9, z: 3, facing: "down", look: L("#f1d3bd", "#dddddd", "#1f2a44", "#1f2a44", "tie"), dialogueId: "ray", days: [3] },
      ],
      hotspots: [
        { id: "dashboard", x: 10, z: 2, label: "Check the withdrawal dashboard", action: { type: "dialogue", dialogueId: "dashboard" }, oncePerDay: true },
      ],
      doors: [
        { x: -1, z: 4, to: "home", toX: 9, toZ: 4, toFacing: "left", label: "To the penthouse" },
        { x: 12, z: 4, to: "legal", toX: 0, toZ: 4, toFacing: "right", label: "To the legal war room" },
        { x: 6, z: 9, to: "trading", toX: 5, toZ: 0, toFacing: "down", label: "To the Almeda trading desk" },
        { x: 6, z: -1, to: "arena", toX: 4, toZ: 6, toFacing: "up", label: "To the arena luxury box" },
      ],
    },
    {
      id: "trading",
      name: "Almeda Research Trading Desk",
      w: 10,
      d: 8,
      theme: { floor: "#2a2d34", wall: "#3d4451", accent: "#ff6b6b" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "window", x: 7, z: 0, w: 2 },
        { kind: "desk", x: 1, z: 2, w: 2 },
        { kind: "desk", x: 7, z: 2, w: 2 },
        { kind: "desk", x: 1, z: 5, w: 2 },
        { kind: "desk", x: 7, z: 5, w: 2 },
        { kind: "screen-wall", x: 0, z: 7, w: 2 },
        { kind: "whiteboard", x: 3, z: 7 },
        { kind: "plant", x: 9, z: 7 },
        { kind: "rug", x: 4, z: 3, w: 3, d: 2 },
      ],
      npcs: [
        { id: "carol", name: "Carol Ellipsis", role: "CEO, Almeda Research", x: 3, z: 3, facing: "right", look: L("#f5dcc8", "#5a3e2b", "#9b59b6", "#2d2d2d", "glasses"), dialogueId: "carol", days: [1, 2] },
        { id: "gary", name: "Gary Wrongway", role: "CTO, Wrote the Toggle", x: 6, z: 5, facing: "left", look: L("#e8c39e", "#111111", "#34495e", "#2c3e50", "hoodie"), dialogueId: "gary" },
      ],
      hotspots: [
        { id: "toggle", x: 8, z: 4, label: "Open the admin panel", action: { type: "dialogue", dialogueId: "toggle" } },
      ],
      doors: [{ x: 5, z: -1, to: "hq", toX: 6, toZ: 8, toFacing: "up", label: "To the FTEX office" }],
    },
    {
      id: "legal",
      name: "Legal War Room",
      w: 10,
      d: 8,
      theme: { floor: "#4a3b2e", wall: "#6b5a48", accent: "#d4af37" },
      props: [
        { kind: "window", x: 2, z: 0, w: 2 },
        { kind: "bookshelf", x: 5, z: 0, w: 2 },
        { kind: "window", x: 7, z: 0, w: 2 },
        { kind: "table", x: 3, z: 2, w: 4, d: 1 },
        { kind: "chair", x: 3, z: 1 },
        { kind: "chair", x: 6, z: 1 },
        { kind: "plant", x: 0, z: 0 },
        { kind: "rug", x: 3, z: 5, w: 4, d: 2 },
        { kind: "bookshelf", x: 8, z: 7, w: 2 },
        { kind: "lamp", x: 0, z: 7 },
      ],
      npcs: [
        { id: "genz", name: "Commissioner Genz", role: "Regulator With a Briefcase", x: 5, z: 6, facing: "up", look: L("#f0d5bf", "#5c5c5c", "#2f3640", "#2f3640", "tie"), dialogueId: "genz", days: [3] },
      ],
      hotspots: [
        { id: "binder", x: 9, z: 3, label: "Read the 'Corporate Controls' binder", action: { type: "dialogue", dialogueId: "binder" }, oncePerDay: true },
      ],
      doors: [{ x: -1, z: 4, to: "hq", toX: 11, toZ: 4, toFacing: "left", label: "To the FTEX office" }],
    },
    {
      id: "arena",
      name: "FTEX Arena Luxury Box",
      w: 9,
      d: 7,
      theme: { floor: "#1e2a3a", wall: "#14213d", accent: "#fca311" },
      props: [
        { kind: "window", x: 0, z: 0, w: 3 },
        { kind: "screen-wall", x: 3, z: 0, w: 3 },
        { kind: "window", x: 6, z: 0, w: 3 },
        { kind: "sofa", x: 1, z: 2, w: 2, color: "#fca311" },
        { kind: "trophy", x: 8, z: 2 },
        { kind: "kitchen", x: 6, z: 6, w: 2 },
        { kind: "plant", x: 0, z: 6 },
        { kind: "rug", x: 3, z: 3, w: 3, d: 2 },
      ],
      npcs: [
        { id: "zhao", name: "Zhao Bao", role: "Rival Exchange CEO", x: 6, z: 4, facing: "left", look: L("#efd2b4", "#1a1a1a", "#f3ba2f", "#1a1a1a", "none"), dialogueId: "zhao", days: [2, 3] },
      ],
      hotspots: [
        { id: "plaque", x: 4, z: 1, label: "Read the naming-rights plaque", action: { type: "dialogue", dialogueId: "plaque" } },
      ],
      doors: [{ x: 4, z: 7, to: "hq", toX: 6, toZ: 0, toFacing: "down", label: "To the FTEX office" }],
    },
  ],
  dialogues: Object.fromEntries(dialogueList.map((d) => [d.id, d])),
  endingAxes: [
    {
      id: "stock",
      bands: [
        { stat: "stock", min: 70, label: "Somehow Solvent", line: "Against all math, customers get their money back, and the token is briefly worth more than a sandwich." },
        { stat: "stock", min: 35, label: "Cents on the Dollar", line: "Customers get some money back, mostly in the form of a very long email." },
        { label: "Token to Zero", line: "Your token is now used exclusively as a punchline in finance lectures." },
      ],
    },
    {
      id: "reputation",
      bands: [
        { stat: "reputation", min: 65, label: "Sympathetic Nerd", line: "The public sees a disheveled kid who got in over his head, and some even buy the hoodie." },
        { stat: "reputation", min: 35, label: "Cautionary Tale", line: "Your name becomes a verb for 'losing other people's money confidently.'" },
        { label: "Villain Arc", line: "Three podcasts, two books and a musical all cast you as the bad guy." },
      ],
    },
    {
      id: "board",
      bands: [
        { stat: "board", min: 65, label: "Grown-ups in the Room", line: "Real governance arrives, with real accountants, and you get to keep one beanbag." },
        { stat: "board", min: 35, label: "Advisors Unavailable", line: "Your investors write down their stake to zero and their profile of you to 'fiction.'" },
        { label: "Governance Was a Group Chat", line: "Investigators find that the board meeting was an emoji in a channel called 'lol.'" },
      ],
    },
    {
      id: "sanity",
      bands: [
        { stat: "sanity", min: 65, label: "Calm in Shorts", line: "You stay eerily calm, which everyone finds either inspiring or alarming." },
        { stat: "sanity", min: 35, label: "Doom Gaming", line: "You process your feelings through 400 straight ranked matches." },
        { label: "Hair Achieved Orbit", line: "Your hair is now visible from space, and frankly so is your stress." },
      ],
    },
    {
      id: "fate",
      bands: [
        { flag: "rescue_found", label: "Miraculous Rescue", line: "A last-second deal saves the exchange, and finance professors update their slides with a sigh." },
        { flag: "cooperated", label: "Handed Over the Keys", line: "You hand the company to the grown-ups and spend your days explaining spreadsheets to lawyers." },
        { flag: "dm_reporter", label: "The Documentary Is About You", line: "A streaming documentary about the collapse premieres, and you are on the poster in shorts." },
        { label: "Run on the Bank", line: "The bank run finishes the job, and your company becomes a case study for every compliance seminar." },
      ],
    },
  ],
  signatureFlags: ["withdrawals_paused", "bailout_signed", "bailout_collapsed", "toggle_off", "gamed_during_call", "dm_reporter", "doc_deal", "rescue_found"],
};
