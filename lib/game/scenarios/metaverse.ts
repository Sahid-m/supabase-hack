import type { CharacterLook, Choice, ChirpPost, Dialogue, DialogueNode, Scenario } from "../types";

// "Legs Update" - satire of a widely reported 2021-22 pivot to the metaverse.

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
    N("a", "Narrator", "Good morning. You have run the 'Smile' subroutine. It worked 74% of the time. Today, the company gets a new name.", [
      { text: "Rename it Meta-Verse Inc. The future is legless.", setFlags: ["renamed_meta"], effects: { reputation: -4, board: 4, sanity: 3 }, chirp: "Introducing Meta-Verse Inc. The next chapter of human connection. Please put on a headset.", next: "b" },
      { text: "Rename it 'Facebook 2: Face Harder'", setFlags: ["renamed_other"], effects: { reputation: 4, board: -6 }, next: "b" },
      { text: "Keep the old name. Names are hard.", setFlags: ["kept_name"], effects: { board: -3, stock: 3, sanity: 4 }, next: "b" },
    ]),
    N("b", "Breaking News", "Reports: you've pledged $10B a year to a world where everyone is a floating torso. Investors ask: 'where are the legs going?'", []),
  ),
  D("open2",
    N("a", "Breaking News", "Your avatar selfie in front of a virtual Eiffel Tower goes viral. Critics say it looks like 'a 2008 Wii game that's sad.'", [
      { text: "Promise a graphics update within the week", setFlags: ["day2", "graphics_promised"], effects: { stock: 4, sanity: -4 }, next: "b" },
      { text: "Post it again, bigger", setFlags: ["day2", "horizon_selfie"], effects: { reputation: -8, sanity: 6 }, chirp: "Celebrating the launch with a quick trip to Paris. In Horizon. Which is real.", next: "b" },
      { text: "Laugh at yourself. Like a human.", setFlags: ["day2", "robot_laugh"], effects: { reputation: 6, board: 2 }, next: "b" },
    ]),
    N("b", "Narrator", "Today is the Legs Demo. The stage is set. The legs are... somewhere. Engineering says 'mostly.'", []),
  ),
  D("open3",
    N("a", "Breaking News", "Stock is down 70% from its peak. Also, a billionaire rival has challenged you to a cage match. Investor Day is at 2pm.", [
      { text: "Accept the cage match. Obviously.", setFlags: ["day3", "cage_accepted"], effects: { reputation: 8, board: -8, sanity: 4 }, chirp: "send me location", next: "b" },
      { text: "Focus on Investor Day", setFlags: ["day3", "investor_focus"], effects: { board: 6, sanity: -3 }, next: "b" },
      { text: "Pivot the whole company to AI before lunch", setFlags: ["day3", "pivot_ai"], effects: { stock: 8, reputation: -3, board: 3 }, next: "b" },
    ]),
    N("b", "Narrator", "You apply sunscreen. All of it. Every tube in the house. You are now a ghost who can bench-press.", []),
  ),

  // ---------- NPCs ----------
  D("beast",
    N("a", "Beast", "A very fluffy dog stares at you. He has no idea what the metaverse is. He has never been happier.", [
      { text: "Walk Beast around the block", setFlags: ["beast_walked"], effects: { sanity: 10 }, costsTime: true },
      { text: "Put a tiny headset on Beast", setFlags: ["beast_vr"], effects: { reputation: 5, sanity: -2 }, chirp: "Beast has entered the metaverse. He chose not to stay." },
      { text: "Pat. Good dog. Very good.", effects: { sanity: 4 } },
    ]),
  ),

  D("cheryl",
    N("a", "Cheryl Sandbox", "COO. I have seen 3 pivots, 2 congressional hearings and 1 poke button. What are we doing today?", [
      { text: "The new name. Thoughts?", forbidFlags: ["day2"], next: "name" },
      { text: "Is the demo going to be OK?", requireFlags: ["day2"], forbidFlags: ["day3"], next: "demo" },
      { text: "Investors want blood. Or at least legs.", requireFlags: ["day3"], next: "inv" },
      bye,
    ]),
    N("name", "Cheryl Sandbox", "A name change won't change what people think. But it will change the signs. We have a lot of signs.", [
      { text: "Order 40,000 new signs", setFlags: ["signs_ordered"], effects: { stock: -4, reputation: 3 }, costsTime: true },
      { text: "Ask her to stay on through the pivot", setFlags: ["cheryl_stayed"], effects: { board: 8, sanity: 2 } },
    ]),
    N("demo", "Cheryl Sandbox", "If you show legs, show real legs. Not a pre-recorded video of legs labeled 'live.'", [
      { text: "Real legs or nothing", setFlags: ["demo_live"], effects: { board: 4, sanity: -5 } },
      { text: "The video is basically real", setFlags: ["legs_faked"], effects: { stock: 4, reputation: -6 } },
    ]),
    N("inv", "Cheryl Sandbox", "They want two things: lower spending and fewer floating torsos. Pick one, ideally both.", [
      { text: "Announce a 'Year of Efficiency'", setFlags: ["layoffs_efficient"], effects: { stock: 10, reputation: -6, sanity: -3 } },
      { text: "Double the metaverse budget. Conviction!", setFlags: ["doubled_metaverse"], effects: { stock: -10, board: -6, sanity: 5 } },
    ]),
  ),

  D("dot",
    N("a", "Spin Doctor Dot", "Comms lead. My job is to make you seem relatable. Please stop saying 'I am drinking water like a human.'", [
      { text: "Coach me on being relatable", next: "coach", costsTime: true },
      { text: "Approve the BBQ sauce bit", setFlags: ["bbq_sauce"], next: "bbq" },
      bye,
    ]),
    N("coach", "Spin Doctor Dot", "Okay. Blink. Not that much. Smile. Not that much. Say something casual. ... Not 'greetings, fellow users.'", [
      { text: "Greetings, fellow users.", setFlags: ["robot_laugh"], effects: { reputation: -3, sanity: 4 } },
      { text: "Hey. Smoking some meats this weekend.", effects: { reputation: 6, sanity: -2 } },
    ]),
    N("bbq", "Spin Doctor Dot", "Great. You'll livestream yourself smoking meats and say the sauce brand name. Slowly. With feeling.", [
      { text: "Do it. Sweet baby, here we go.", effects: { reputation: 8, sanity: 3 }, chirp: "Smoking meats today. That's my sauce. Sweet." },
      { text: "Too human. Abort.", clearFlags: ["bbq_sauce"], effects: { sanity: 2, reputation: -2 } },
    ]),
  ),

  D("boz",
    N("a", "Boz Worth", "CTO, Reality Labs. We've spent $10 billion this year. The legs are... a hard problem. Legs are surprisingly hard.", [
      { text: "How hard can legs be?", next: "legs" },
      { text: "Can you make them by today?", requireFlags: ["day2"], next: "today" },
      { text: "Should we just pivot to AI?", requireFlags: ["day3"], next: "ai" },
      bye,
    ]),
    N("legs", "Boz Worth", "Your headset doesn't see your legs. So we have to guess. Our current guess is 'none.' It's a safe guess.", [
      { text: "Promise legs to the world anyway", setFlags: ["legs_promised"], effects: { stock: 5, sanity: -4 }, chirp: "Legs are coming. Trust me." },
      { text: "Fund a legs task force", setFlags: ["legs_task_force"], effects: { stock: -5, board: 3 }, costsTime: true },
    ]),
    N("today", "Boz Worth", "We can do it with motion capture actors in a studio, then call it 'a preview.' Or we can try it live. And pray.", [
      { text: "Motion capture. Call it a preview.", setFlags: ["legs_faked", "demo_prerecorded"], effects: { stock: 6, reputation: -8 } },
      { text: "Live. Real. Legs.", requireFlags: ["legs_task_force"], setFlags: ["legs_real"], effects: { stock: 10, reputation: 8, sanity: -6 } },
      { text: "Cut legs from the roadmap", setFlags: ["legs_cut"], effects: { board: 4, reputation: -4 } },
    ]),
    N("ai", "Boz Worth", "We have a lot of GPUs we bought for 'avatars.' They could also do 'AI.' Same GPUs. Different slide deck.", [
      { text: "Change the slide deck", setFlags: ["pivot_ai"], effects: { stock: 10, board: 4, reputation: -2 } },
      { text: "The metaverse will be vindicated", effects: { stock: -6, sanity: 4 } },
    ]),
  ),

  D("polly",
    N("a", "Polly Gon", "Avatar artist. I made your avatar. Everyone says it looks 'dead inside.' I say it looks like 'version one.'", [
      { text: "Make me look more human", next: "human", costsTime: true },
      { text: "Add sunscreen to the avatar", setFlags: ["sunscreen_max"], effects: { reputation: 5, sanity: 3 } },
      bye,
    ]),
    N("human", "Polly Gon", "I can add eyebrows, a little warmth, and a hint of a soul. Choose two.", [
      { text: "Eyebrows and warmth", setFlags: ["avatar_upgraded"], effects: { reputation: 7, stock: 2 } },
      { text: "Just the soul", setFlags: ["avatar_soul"], effects: { sanity: 6, reputation: 2 } },
    ]),
  ),

  D("coach",
    N("a", "Coach Arm-Bar", "Your jiu-jitsu coach. You've been training. Your choke is good. Your small talk is... also a choke.", [
      { text: "Train hard. Cage match prep.", setFlags: ["cage_trained"], effects: { sanity: 6, board: -3 }, costsTime: true },
      { text: "Spar with the coach for a photo op", effects: { reputation: 5 }, chirp: "Good session today. Ready for anything." },
      { text: "Is fighting a CEO a normal thing?", next: "normal" },
    ]),
    N("normal", "Coach Arm-Bar", "In this industry? Lately? Yes. Tap out of the metaverse, tap into reality.", [
      { text: "That's beautiful, Coach", effects: { sanity: 4 } },
      bye,
    ]),
  ),

  D("dana",
    N("a", "Dana Wiite", "Fight promoter. A cage match between two tech billionaires would be the biggest event in history. Or a podcast.", [
      { text: "Book the arena", requireFlags: ["cage_accepted"], setFlags: ["cage_booked"], effects: { reputation: 6, board: -8, sanity: 4 }, next: "booked" },
      { text: "Decline. I have a company to run.", setFlags: ["cage_declined"], clearFlags: ["cage_accepted"], effects: { board: 6, reputation: -4 } },
      { text: "Make it a metaverse cage match", effects: { reputation: -6, sanity: 3 } },
    ]),
    N("booked", "Dana Wiite", "Booked! Your opponent says he'll 'definitely be there.' He has said that about many things. Many.", []),
  ),

  D("brad",
    N("a", "Brad Gerstnope", "Activist investor. I wrote you an open letter. It said 'cut costs' 14 times. Did you read it?", [
      { text: "Read it. Agreed. Cut costs.", setFlags: ["investor_calm", "layoffs_efficient"], effects: { stock: 8, board: 8, reputation: -4 } },
      { text: "Explain the 10-year metaverse vision", setFlags: ["investor_angry"], effects: { board: -10, sanity: 3 }, next: "vision", costsTime: true },
      { text: "Offer him a free headset", effects: { board: -3, reputation: 2 } },
    ]),
    N("vision", "Brad Gerstnope", "Ten years? I measure my patience in quarters. I'm on my last quarter. Literally, I have one coin.", [
      { text: "Fine. Show him the AI slide.", requireFlags: ["pivot_ai"], clearFlags: ["investor_angry"], setFlags: ["investor_calm"], effects: { board: 10 } },
      { text: "Stand firm. Torsos are the future.", effects: { board: -5, sanity: 4 } },
    ]),
  ),

  // ---------- Hotspots ----------
  D("smoker",
    N("a", "Narrator", "Your backyard meat smoker. It's the most human thing you own. You have read the manual four times.", [
      { text: "Smoke a brisket. Mention the sauce.", setFlags: ["bbq_sauce"], effects: { sanity: 8, reputation: 3 }, costsTime: true },
      { text: "Livestream it in VR", effects: { reputation: -4, sanity: 2 } },
      bye,
    ]),
  ),
  D("surf",
    N("a", "Narrator", "Your electric hydrofoil surfboard and a family-size tub of sunscreen. The ocean awaits.", [
      { text: "Surf with maximum sunscreen", setFlags: ["sunscreen_max", "surf_video"], effects: { sanity: 8, reputation: 4 }, chirp: "Happy holidays from the water." },
      { text: "Surf with a normal amount of sunscreen", effects: { sanity: 6 } },
      bye,
    ]),
  ),
  D("headset",
    N("a", "Narrator", "A prototype headset. Inside, a virtual office where your avatar floats, legless, in a meeting with three other torsos.", [
      { text: "Mandate that all staff use it daily", setFlags: ["horizon_mandate"], effects: { board: -4, reputation: -5, stock: 2 } },
      { text: "Try it yourself for an hour", effects: { sanity: -6, reputation: 2 }, costsTime: true },
      bye,
    ]),
  ),
  D("teleprompter",
    N("a", "Narrator", "The Investor Day teleprompter. The first line reads: 'Hello. I am also a person who has legs.'", [
      { text: "Rewrite it: talk efficiency", requireFlags: ["day3"], setFlags: ["speech_efficiency"], effects: { stock: 6, board: 5 }, costsTime: true },
      { text: "Rewrite it: talk metaverse", requireFlags: ["day3"], effects: { stock: -6, sanity: 4 } },
      { text: "Leave it. It's honest.", effects: { reputation: 3 } },
    ]),
  ),
  D("octagon",
    N("a", "Narrator", "An empty octagon. The mat smells like ambition and disinfectant. A sign says 'No Avatars.'", [
      { text: "Shadowbox in the cage", effects: { sanity: 6, board: -2 } },
      { text: "Practice a staredown in the mirror", requireFlags: ["cage_accepted"], setFlags: ["staredown"], effects: { reputation: 4, sanity: 3 } },
      bye,
    ]),
  ),
];

export const metaverse: Scenario = {
  id: "metaverse",
  title: "Legs Update",
  ceo: "Mark Zuckerbot",
  company: "Meta-Verse Inc",
  tagline: "You bet the company on a world without legs.",
  inspiredBy: "Inspired by the widely reported 2021-22 pivot to the metaverse",
  cover: { bg: "#1c2b4a", fg: "#7fb2ff" },
  look: L("#f5dcc8", "#4a3424", "#9aa3ad", "#2d3a4f", "none"),
  startRoom: "home",
  startX: 4,
  startZ: 4,
  startStats: { stock: 60, reputation: 50, board: 62, sanity: 55 },
  days: [
    {
      day: 1,
      title: "Day 1 · A New Name",
      intro: "You wake at 06:00:00 exactly. Hydrate. Smile. Today you rename the company and bet it on a world of floating torsos.",
      openingDialogueId: "open1",
      feed: [
        P("m1", "Tech News", "@technews", "BREAKING: Social giant renames itself after a concept nobody can define.", 61000, 22000, true),
        P("m2", "Brand Expert", "@brandguru", "Renaming a company during a scandal is like changing your shirt during a fire. Bold. Fresh shirt.", 18000, 4000, true),
        P("m3", "Meme Lord", "@memeorama", "[image: a cartoon torso floating in a void, captioned 'the future']", 88000, 33000),
        P("m4", "Gamer Guy", "@gamerguy", "we have had legs in video games since 1985. just saying", 34000, 7000),
        P("m5", "BBQ Sauce Co", "@sweetsauce", "We've noticed some interest in our brand from a very large tech CEO. Hello?", 25000, 6000, true),
      ],
      compose: [
        { id: "m1c1", text: "The metaverse is the next chapter of the internet. And we're writing it. Without legs, for now.", effects: { reputation: -3, board: 4 }, replies: [P("mr1", "Gamer Guy", "@gamerguy", "for now is doing a lot of work", 12000, 2000)] },
        { id: "m1c2", text: "Smoking some meats this weekend. Normal human activity.", effects: { reputation: 6, sanity: 3 }, setFlags: ["bbq_sauce"], replies: [P("mr2", "BBQ Sauce Co", "@sweetsauce", "WE SEE YOU", 40000, 9000, true)] },
        { id: "m1c3", text: "Excited to share that our company now has a new name. The old one is still on the building.", requireFlags: ["renamed_meta"], effects: { reputation: 3, stock: -2 }, replies: [P("mr3", "Sign Guy", "@signguy", "I'll be there Tuesday", 6000, 400)] },
      ],
      objectives: ["Talk to Cheryl about the new name", "Ask Boz how hard legs can be", "Do one convincingly human thing"],
    },
    {
      day: 2,
      title: "Day 2 · The Legs Demo",
      intro: "Today, the world sees legs. The legs see the world. Engineering has been awake for 31 hours.",
      openingDialogueId: "open2",
      feed: [
        P("m6", "Critic", "@vrcritic", "The new avatar demo looks like a corporate training video for ghosts.", 40000, 9000, true),
        P("m7", "Stock Watch", "@stockwatch", "Shares down 20% today. Analysts cite 'legs' and 'lack thereof.'", 52000, 15000, true),
        P("m8", "Gamer Guy", "@gamerguy", "update: still no legs", 70000, 18000),
        P("m9", "Spin Doctor Dot", "@spindot", "Our CEO is a normal person who enjoys normal person things such as water.", 9000, 2000, true),
        P("m10", "Meme Lord", "@memeorama", "[image: avatar selfie in front of a blurry tower, captioned 'living my best life']", 120000, 45000),
        P("m11", "Beast", "@beastthedog", "woof (i do not have a headset)", 210000, 60000, true),
      ],
      compose: [
        { id: "m2c1", text: "Legs are coming. We showed a preview. Very real legs. Mostly real.", effects: { stock: 3, reputation: -5 }, setFlags: ["legs_promised"], replies: [P("mr4", "Critic", "@vrcritic", "'mostly real' is the new 'coming soon'", 20000, 5000, true)] },
        { id: "m2c2", text: "Okay, the selfie was rough. We'll do better. I promise more pixels.", effects: { reputation: 7, sanity: 2 }, replies: [P("mr5", "Gamer Guy", "@gamerguy", "respect. now legs", 30000, 5000)] },
        { id: "m2c3", text: "The demo legs were motion capture. We wanted to be upfront.", requireFlags: ["legs_faked"], effects: { reputation: 8, stock: -4 }, replies: [P("mr6", "Tech News", "@technews", "rare corporate honesty spotted in the wild", 33000, 8000, true)] },
      ],
      objectives: ["Ask Boz for legs by today", "Get Polly to make your avatar look alive", "Survive the stock chart"],
    },
    {
      day: 3,
      title: "Day 3 · Cage Match vs. Investor Day",
      intro: "Two events, one afternoon. In one, you fight a billionaire. In the other, you fight forty billionaires with spreadsheets.",
      openingDialogueId: "open3",
      feed: [
        P("m12", "Rival Billionaire", "@rivalbillionaire", "I'm up for a cage match if he is lol", 300000, 90000, true),
        P("m13", "Dana Wiite", "@danafights", "This would be the biggest fight in history. I am already making a poster.", 80000, 20000, true),
        P("m14", "Brad Gerstnope", "@bradg", "Open letter #2: please spend less money. Signed, everyone.", 26000, 7000, true),
        P("m15", "Stock Watch", "@stockwatch", "Investors await Investor Day like a family awaits a lost dog. With hope. And treats.", 15000, 3000, true),
        P("m16", "Sunscreen Brand", "@sunblock", "We are aware of the surfing photo. We would like to sponsor whatever that was.", 64000, 14000, true),
      ],
      compose: [
        { id: "m3c1", text: "send me location", effects: { reputation: 8, board: -6 }, setFlags: ["cage_accepted"], replies: [P("mr7", "Rival Billionaire", "@rivalbillionaire", "lol ok (will not be sending location)", 200000, 50000, true)] },
        { id: "m3c2", text: "This is a Year of Efficiency. We're getting leaner and faster.", effects: { stock: 8, reputation: -4 }, setFlags: ["layoffs_efficient"], replies: [P("mr8", "Brad Gerstnope", "@bradg", "finally", 50000, 9000, true)] },
        { id: "m3c3", text: "Our GPUs were always for AI. That's what the 'meta' stood for. Meta-AI.", requireFlags: ["pivot_ai"], effects: { stock: 6, reputation: -3 }, replies: [P("mr9", "Gamer Guy", "@gamerguy", "so... no legs?", 90000, 20000)] },
        { id: "m3c4", text: "Happy surfing. Remember sunscreen. All of it.", requireFlags: ["sunscreen_max"], effects: { reputation: 6, sanity: 4 }, replies: [P("mr10", "Sunscreen Brand", "@sunblock", "THANK YOU", 70000, 15000, true)] },
      ],
      objectives: ["Calm (or enrage) Brad on the investor stage", "Decide on the cage match in the octagon", "Choose between metaverse and AI"],
    },
  ],
  rooms: [
    {
      id: "home",
      name: "Palo Alto Home (Meat Smoker Wing)",
      w: 10,
      d: 8,
      theme: { floor: "#cbb89d", wall: "#e8e2d6", accent: "#4267b2" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "window", x: 5, z: 0, w: 2 },
        { kind: "plant", x: 9, z: 0 },
        { kind: "lamp", x: 0, z: 1 },
        { kind: "bed", x: 0, z: 2, w: 2, d: 3, color: "#4267b2" },
        { kind: "desk", x: 6, z: 1, w: 2 },
        { kind: "rug", x: 3, z: 3, w: 4, d: 3, color: "#7fb2ff" },
        { kind: "sofa", x: 6, z: 6, w: 3 },
        { kind: "plant", x: 0, z: 7 },
        { kind: "fridge", x: 9, z: 7 },
      ],
      npcs: [
        { id: "beast", name: "Beast", role: "Very Good Dog", x: 4, z: 6, facing: "up", look: L("#f4f1ea", "#f4f1ea", "#f4f1ea", "#f4f1ea", "none"), dialogueId: "beast", wander: 1 },
      ],
      hotspots: [
        { id: "bed", x: 2, z: 3, label: "Sleep (end day)", action: { type: "sleep" } },
        { id: "laptop", x: 5, z: 1, label: "Open Chirp", action: { type: "phone" } },
        { id: "smoker", x: 1, z: 6, label: "Fire up the meat smoker", action: { type: "dialogue", dialogueId: "smoker" }, oncePerDay: true },
        { id: "surf", x: 9, z: 2, label: "Grab the surfboard and sunscreen", action: { type: "dialogue", dialogueId: "surf" }, oncePerDay: true },
      ],
      doors: [{ x: 10, z: 4, to: "hq", toX: 0, toZ: 4, toFacing: "right", label: "To Meta-Verse HQ" }],
    },
    {
      id: "hq",
      name: "Meta-Verse HQ Atrium",
      w: 12,
      d: 9,
      theme: { floor: "#eef2f8", wall: "#4267b2", accent: "#7fb2ff" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "screen-wall", x: 3, z: 0, w: 2 },
        { kind: "window", x: 8, z: 0, w: 2 },
        { kind: "whiteboard", x: 10, z: 0 },
        { kind: "plant", x: 11, z: 0 },
        { kind: "desk", x: 2, z: 2, w: 2 },
        { kind: "desk", x: 8, z: 2, w: 2 },
        { kind: "rug", x: 4, z: 3, w: 5, d: 3 },
        { kind: "sofa", x: 1, z: 6, w: 3 },
        { kind: "table", x: 8, z: 6, w: 2 },
        { kind: "plant", x: 0, z: 8 },
        { kind: "lamp", x: 11, z: 8 },
      ],
      npcs: [
        { id: "cheryl", name: "Cheryl Sandbox", role: "COO, Has Seen Things", x: 2, z: 3, facing: "down", look: L("#f1d6c2", "#3b2a20", "#1f1f1f", "#1f1f1f", "jacket"), dialogueId: "cheryl" },
        { id: "dot", name: "Spin Doctor Dot", role: "Head of Comms", x: 9, z: 3, facing: "down", look: L("#c68e64", "#111111", "#e67e22", "#2c3e50", "headset"), dialogueId: "dot", days: [1, 2] },
        { id: "brad", name: "Brad Gerstnope", role: "Activist Investor", x: 9, z: 3, facing: "down", look: L("#f0d0b0", "#8a6a4a", "#2c3e50", "#7f8c8d", "tie"), dialogueId: "brad", days: [3] },
      ],
      hotspots: [
        { id: "headset", x: 10, z: 2, label: "Try the prototype headset", action: { type: "dialogue", dialogueId: "headset" }, oncePerDay: true },
      ],
      doors: [
        { x: -1, z: 4, to: "home", toX: 9, toZ: 4, toFacing: "left", label: "To home" },
        { x: 12, z: 4, to: "stage", toX: 0, toZ: 4, toFacing: "right", label: "To the Investor Day stage" },
        { x: 6, z: 9, to: "vrlab", toX: 5, toZ: 0, toFacing: "down", label: "To Reality Labs" },
        { x: 6, z: -1, to: "octagon", toX: 4, toZ: 6, toFacing: "up", label: "To the octagon gym" },
      ],
    },
    {
      id: "vrlab",
      name: "Reality Labs (Legs Division)",
      w: 10,
      d: 8,
      theme: { floor: "#1b2333", wall: "#2a3550", accent: "#00d1ff" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "window", x: 7, z: 0, w: 2 },
        { kind: "gpu-tower", x: 1, z: 2 },
        { kind: "gpu-tower", x: 2, z: 2 },
        { kind: "desk", x: 7, z: 2, w: 2 },
        { kind: "camera", x: 1, z: 5 },
        { kind: "camera", x: 8, z: 5 },
        { kind: "screen-wall", x: 0, z: 7, w: 2 },
        { kind: "whiteboard", x: 3, z: 7 },
        { kind: "plant", x: 9, z: 7 },
        { kind: "rug", x: 4, z: 3, w: 3, d: 2, color: "#00d1ff" },
      ],
      npcs: [
        { id: "boz", name: "Boz Worth", role: "CTO, Reality Labs", x: 3, z: 3, facing: "right", look: L("#f2d4bc", "#e8e8e8", "#111111", "#333333", "glasses"), dialogueId: "boz" },
        { id: "polly", name: "Polly Gon", role: "Avatar Artist", x: 6, z: 5, facing: "left", look: L("#8d5a3b", "#6a1b9a", "#26a69a", "#263238", "headset"), dialogueId: "polly", days: [1, 2] },
      ],
      hotspots: [],
      doors: [{ x: 5, z: -1, to: "hq", toX: 6, toZ: 8, toFacing: "up", label: "To the atrium" }],
    },
    {
      id: "stage",
      name: "Investor Day Stage",
      w: 10,
      d: 8,
      theme: { floor: "#222831", wall: "#393e46", accent: "#ffd369" },
      props: [
        { kind: "screen-wall", x: 2, z: 0, w: 6 },
        { kind: "lamp", x: 0, z: 0 },
        { kind: "lamp", x: 9, z: 0 },
        { kind: "podium", x: 5, z: 2 },
        { kind: "camera", x: 2, z: 6 },
        { kind: "camera", x: 7, z: 6 },
        { kind: "chair", x: 4, z: 6 },
        { kind: "chair", x: 5, z: 6 },
        { kind: "rug", x: 3, z: 1, w: 5, d: 3, color: "#b33939" },
        { kind: "plant", x: 0, z: 7 },
      ],
      npcs: [],
      hotspots: [
        { id: "teleprompter", x: 5, z: 4, label: "Check the teleprompter", action: { type: "dialogue", dialogueId: "teleprompter" } },
      ],
      doors: [{ x: -1, z: 4, to: "hq", toX: 11, toZ: 4, toFacing: "left", label: "To the atrium" }],
    },
    {
      id: "octagon",
      name: "Octagon Gym",
      w: 9,
      d: 7,
      theme: { floor: "#3b3b3b", wall: "#1a1a1a", accent: "#e53935" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "tv", x: 4, z: 0 },
        { kind: "window", x: 6, z: 0, w: 2 },
        { kind: "rug", x: 2, z: 2, w: 5, d: 3, color: "#e53935" },
        { kind: "trophy", x: 0, z: 2 },
        { kind: "bookshelf", x: 8, z: 2 },
        { kind: "plant", x: 0, z: 6 },
        { kind: "lamp", x: 8, z: 6 },
      ],
      npcs: [
        { id: "coach", name: "Coach Arm-Bar", role: "Jiu-Jitsu Coach", x: 2, z: 4, facing: "right", look: L("#a0704a", "#111111", "#ffffff", "#111111", "none"), dialogueId: "coach" },
        { id: "dana", name: "Dana Wiite", role: "Fight Promoter", x: 6, z: 4, facing: "left", look: L("#f1d3bd", "#f1d3bd", "#111111", "#2b2b2b", "none"), dialogueId: "dana", days: [3] },
      ],
      hotspots: [
        { id: "octagon", x: 4, z: 2, label: "Step into the cage", action: { type: "dialogue", dialogueId: "octagon" } },
      ],
      doors: [{ x: 4, z: 7, to: "hq", toX: 6, toZ: 0, toFacing: "down", label: "To the atrium" }],
    },
  ],
  dialogues: Object.fromEntries(dialogueList.map((d) => [d.id, d])),
  endingAxes: [
    {
      id: "stock",
      bands: [
        { stat: "stock", min: 70, label: "Comeback Stock", line: "The stock claws back to an all-time high, and analysts quietly delete their 'RIP' posts." },
        { stat: "stock", min: 35, label: "Flat Like an Avatar", line: "Shares go sideways, much like your avatar's lower half." },
        { label: "Down 70%", line: "Your market cap is now smaller than the budget for virtual legs." },
      ],
    },
    {
      id: "reputation",
      bands: [
        { stat: "reputation", min: 65, label: "Surprisingly Relatable", line: "The internet decides you're a lovable weirdo who smokes meats, which is the best outcome on record." },
        { stat: "reputation", min: 35, label: "Uncanny Valley", line: "People like you about as much as your avatar: polite nods, faint unease." },
        { label: "Meme of the Year", line: "Your face is the default reaction image for 'buffering.'" },
      ],
    },
    {
      id: "board",
      bands: [
        { stat: "board", min: 65, label: "Super-Voting Shares", line: "The board backs you, partly out of loyalty and partly because you own the votes." },
        { stat: "board", min: 35, label: "Open Letters", line: "Investors send another open letter, this one in a font that feels personal." },
        { label: "Activist Siege", line: "Activists camp outside HQ, but you still control the vote, so they just camp." },
      ],
    },
    {
      id: "sanity",
      bands: [
        { stat: "sanity", min: 65, label: "Hydrated and Human", line: "You drink water, sleep 8 hours and occasionally blink at a normal speed." },
        { stat: "sanity", min: 35, label: "Running Patch 2.3", line: "Your charm firmware is updated quarterly, with known issues." },
        { label: "Blue Screen", line: "You stare into the middle distance for an hour, then whisper 'legs.'" },
      ],
    },
    {
      id: "fate",
      bands: [
        { flag: "legs_real", label: "Legs Achieved", line: "Real avatar legs finally ship, and you walk across the metaverse with a stride that moves nations (slightly)." },
        { flag: "pivot_ai", label: "Pivot to AI", line: "Everyone forgets the metaverse ever happened, especially your slide decks." },
        { flag: "cage_booked", label: "Cage Match Pending", line: "The cage match is booked forever, and your opponent never sends the location." },
        { label: "Legless Forever", line: "The metaverse lives on as a quiet place where floating torsos hold meetings." },
      ],
    },
  ],
  signatureFlags: ["renamed_meta", "legs_faked", "legs_real", "cage_accepted", "pivot_ai", "bbq_sauce", "sunscreen_max", "layoffs_efficient"],
};
