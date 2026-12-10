import type { CharacterLook, Choice, ChirpPost, Dialogue, DialogueNode, Scenario } from "../types";

// "Fired on a Friday" - satire of a very public AI-lab boardroom weekend in November 2023.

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
    N("a", "Video Call", "Friday, noon. A surprise video call. Four board members, zero smiles. 'Sam, you're fired. You were not consistently candid.'", [
      { text: "Candid about WHAT?", setFlags: ["d1", "fired"], effects: { sanity: -5 }, next: "b" },
      { text: "Cool cool cool. Is this a bit?", setFlags: ["d1", "fired"], effects: { sanity: 2 }, next: "b" },
      { text: "Can I at least keep the hoodie?", setFlags: ["d1", "fired"], effects: { reputation: 3 }, next: "b" },
    ]),
    N("b", "Video Call", "'We announce in ten minutes. Myra is interim CEO. Please don't post anything.' Someone forgot to mute. You hear a cat.", [
      { text: "Post anyway: 'i loved my time at openmind'", setFlags: ["heart_post"], effects: { reputation: 8, board: -5 }, chirp: "i loved my time at openmind. it was transformative for me personally. will have more to say about what's next later." },
      { text: "Stay silent. Plot.", setFlags: ["plotting"], effects: { sanity: 3, board: 3 } },
      { text: "Leave the call mid-sentence", setFlags: ["rage_quit_call"], effects: { reputation: 2, board: -4 } },
    ]),
  ),
  D("open2",
    N("a", "Breaking News", "Weekend chaos: Myra is out as interim CEO. A former streaming exec, Emmet Sheer, is in. Hundreds of staff threaten to quit. Megasoft 'remains committed'.", [
      { text: "Get that open letter to 700 names", setFlags: ["d2"], clearFlags: ["d1"], effects: { board: 2 } },
      { text: "Call Satchel at Megasoft", setFlags: ["d2", "called_megasoft"], clearFlags: ["d1"], effects: { stock: 3 } },
      { text: "Order 40 pizzas to HQ", setFlags: ["d2", "pizza"], clearFlags: ["d1"], effects: { reputation: 5, sanity: 2 } },
    ]),
  ),
  D("open3",
    N("a", "Board Call", "Monday, 1am. The board unmutes. 'We are... open to discussing terms.' A cat walks across someone's keyboard.", [
      { text: "Almost every employee signed. Discuss THAT.", requireFlags: ["letter_700"], setFlags: ["d3"], clearFlags: ["d2"], effects: { board: 10 } },
      { text: "Satchel has a desk waiting for me. Tick tock.", requireFlags: ["megasoft_offer"], setFlags: ["d3"], clearFlags: ["d2"], effects: { board: 6, stock: 4 } },
      { text: "I'll come by the boardroom", setFlags: ["d3"], clearFlags: ["d2"], effects: { sanity: 2 } },
    ]),
  ),

  // ---------- Home ----------
  D("gregg",
    N("a", "Gregg Rockman", "They removed me as chair and expected me to stay?? I'm out. Where you go, I go. I brought snacks.", [
      { text: "Quit with me. Let's build something.", forbidFlags: ["gregg_quit", "gregg_mole"], setFlags: ["gregg_quit"], effects: { board: -4, reputation: 6 }, chirp: "gregg and i are shocked and saddened. we will be fine. greater things coming soon." },
      { text: "Stay inside. Be my eyes.", forbidFlags: ["gregg_quit", "gregg_mole"], setFlags: ["gregg_mole"], effects: { board: 4, sanity: -3 } },
      { text: "Status report?", requireFlags: ["gregg_quit"], next: "status" },
      { text: "Any intel from inside?", requireFlags: ["gregg_mole"], next: "intel" },
      { text: "How's the letter going?", requireFlags: ["d2"], next: "letter" },
      bye,
    ]),
    N("status", "Gregg Rockman", "I set up a Discord, ordered hoodies, and drafted a logo. It's a circle. A very ambitious circle."),
    N("intel", "Gregg Rockman", "The board has a group chat called 'Mission Control'. The last message is just 'oh no'.", [
      { text: "Screenshot it", setFlags: ["board_intel"], effects: { board: 4, sanity: 2 } },
    ]),
    N("letter", "Gregg Rockman", "Over 600 signatures. Even the snack guy signed. Ilya is... thinking about it.", [
      { text: "Keep pushing", effects: { board: 2 } },
    ]),
  ),
  D("kara",
    N("a", "Kara Swishy", "Kara Swishy, tech podcast. On the record: were you not consistently candid?", [
      { text: "I was consistently candid-adjacent", forbidFlags: ["press_done"], setFlags: ["quip", "press_done"], effects: { reputation: 5, sanity: 2 } },
      { text: "Off the record: the board is a group chat that got too powerful", forbidFlags: ["press_done"], setFlags: ["board_trashed", "press_done"], effects: { reputation: 3, board: -6 } },
      { text: "Let me post a revenge thread instead", forbidFlags: ["press_done"], setFlags: ["revenge_post", "press_done"], effects: { reputation: -6, board: -8, stock: 4 }, chirp: "thread on what really happened (1/97)" },
      { text: "No comment. Love you all.", forbidFlags: ["press_done"], setFlags: ["apology", "press_done"], effects: { reputation: 2, board: 3 } },
      { text: "Anything else?", requireFlags: ["press_done"], next: "more" },
    ]),
    N("more", "Kara Swishy", "Just a prediction: you'll be back by Wednesday or running a lab at Megasoft by Tuesday. Either way, I'm booking you.", [
      { text: "Book me for both", effects: { sanity: 2 } },
    ]),
  ),
  D("closet",
    N("a", "Narrator", "Closet: twelve identical grey hoodies and one blazer from the time you testified to the Senate.", [
      { text: "Grey hoodie. Founder mode.", setFlags: ["hoodie"], clearFlags: ["blazer"], effects: { sanity: 3, reputation: 2 } },
      { text: "The Senate blazer. Serious time.", setFlags: ["blazer"], clearFlags: ["hoodie"], effects: { board: 4, reputation: -1 } },
      { text: "Close the closet" },
    ]),
  ),
  D("tv",
    N("a", "Narrator", "The TV is tuned to Business Panic Network.", [
      { text: "Watch the firing coverage", requireFlags: ["d1"], next: "n1" },
      { text: "Watch 'Who is CEO right now?'", requireFlags: ["d2"], next: "n2" },
      { text: "Watch the Megasoft segment", requireFlags: ["d3"], next: "n3" },
      { text: "Turn it off", effects: { sanity: 2 } },
    ]),
    N("n1", "TV Anchor", "Anchors have said 'not consistently candid' 400 times. It's now a catchphrase. Someone is selling the t-shirt.", [
      { text: "Order the t-shirt", setFlags: ["candid_shirt"], effects: { sanity: 4, reputation: 2 } },
      { text: "Change the channel", effects: { sanity: -2 } },
    ]),
    N("n2", "TV Anchor", "Our panel was asked who runs OpenMind right now. They answered 'unclear'. The graphic is a spinning wheel.", [
      { text: "Laugh, then cry a little", effects: { sanity: -2, reputation: 2 } },
    ]),
    N("n3", "TV Anchor", "Megasoft stock hits an all-time high. Satchel Nadellah is described as a 'chess grandmaster in a fleece'.", [
      { text: "Text Satchel 'nice'", effects: { stock: 3 } },
    ]),
  ),

  // ---------- HQ ----------
  D("priya",
    N("a", "Priya Gradient", "Open letter: 'Resign, or we all follow Sam to Megasoft.' We need names. Lots of names.", [
      { text: "Draft it. Make it spicy.", forbidFlags: ["letter_drafted"], setFlags: ["letter_drafted"], effects: { reputation: 4, board: -2 } },
      { text: "Go desk to desk. Hug everyone.", requireFlags: ["letter_drafted"], forbidFlags: ["letter_signed"], setFlags: ["letter_signed"], effects: { reputation: 6, sanity: -3 }, costsTime: true },
      { text: "Push it past 700", requireFlags: ["letter_signed"], forbidFlags: ["letter_700"], costsTime: true, next: "push" },
      { text: "Final tally?", requireFlags: ["letter_700"], next: "tally" },
      bye,
    ]),
    N("push", "Priya Gradient", "Pizza, hoodies, a lot of heart replies... we hit 702 names!", [
      { text: "Post the count", setFlags: ["letter_700"], effects: { board: 12, reputation: 6 }, chirp: "702 people. i love the openmind team so much." },
      { text: "Keep it quiet. Leverage.", setFlags: ["letter_700", "quiet_leverage"], effects: { board: 9, sanity: 2 } },
    ]),
    N("tally", "Priya Gradient", "738 of 770. The rest are on parental leave or are, technically, the board."),
  ),
  D("myra",
    N("a", "Myra Muratti", "I was interim CEO for about 48 hours. It's mostly answering emails that just say 'WTF'.", [
      { text: "Join the open letter?", forbidFlags: ["myra_ally"], setFlags: ["myra_ally"], effects: { board: 5, reputation: 2 } },
      { text: "Keep the lights on. I'll be back.", effects: { board: 3, sanity: 2 } },
      { text: "Rough weekend?", requireFlags: ["d2"], next: "rough" },
    ]),
    N("rough", "Myra Muratti", "They replaced me with a guy whose bio says 'streaming'. I'm signing everything you put in front of me.", [
      { text: "Welcome to the resistance", setFlags: ["myra_ally"], effects: { board: 4 } },
    ]),
  ),
  D("emmet",
    N("a", "Emmet Sheer", "Hi! Interim CEO. The second interim CEO. Of this week.", [
      { text: "Ask the board why I was fired. You'll want to know.", forbidFlags: ["emmet_probe"], setFlags: ["emmet_probe"], effects: { board: 5 }, next: "probe" },
      { text: "How's the job?", next: "job" },
      { text: "Ready to hand it back?", requireFlags: ["d3"], forbidFlags: ["emmet_ally"], setFlags: ["emmet_ally"], effects: { board: 4, reputation: 2 }, next: "back" },
    ]),
    N("probe", "Emmet Sheer", "I'll ask for documentation. If there isn't any, I'm out. That's my whole plan."),
    N("job", "Emmet Sheer", "I took it for the vibes. The vibes are 700 resignation emails and a dog that bit my laptop.", [
      { text: "Good luck, buddy", effects: { sanity: 2 } },
    ]),
    N("back", "Emmet Sheer", "Honestly I've done more in 72 hours than most CEOs do in a year: nothing, very loudly."),
  ),
  D("frontdesk",
    N("a", "Narrator", "The front desk. A visitor badge printer hums ominously.", [
      { text: "Print a GUEST badge and take a selfie", forbidFlags: ["guest_badge"], setFlags: ["guest_badge"], effects: { reputation: 8, board: -3 }, chirp: "first and last time i ever wear one of these" },
      { text: "Ask for your old badge back", next: "denied" },
      bye,
    ]),
    N("denied", "Badge Printer", "ACCESS DENIED. (It prints a small sad face.)", [
      { text: "Keep the sad face", effects: { sanity: -2, reputation: 1 } },
    ]),
  ),
  D("whiteboard",
    N("a", "Narrator", "Whiteboard: 'AGI TIMELINE: 2025? 2027? When the board says so?' Someone crossed out 'board'.", [
      { text: "Write 'mission over drama'", forbidFlags: ["mission_note"], setFlags: ["mission_note"], effects: { reputation: 3, board: 2 } },
      { text: "Write 'AGI by Tuesday'", effects: { stock: 4, board: -3 } },
      { text: "Draw a heart", effects: { reputation: 2, sanity: 2 } },
    ]),
  ),

  // ---------- Boardroom ----------
  D("ilya",
    N("a", "Ilya Sutsgiver", "Sam. The board acted. For safety. For humanity. It was a very serious decision. I think.", [
      { text: "What did I actually do?", forbidFlags: ["asked_why"], setFlags: ["asked_why"], next: "why" },
      { text: "Do you regret it?", requireFlags: ["d2"], forbidFlags: ["ilya_regret"], next: "regret" },
      { text: "Sign the letter, Ilya.", requireFlags: ["ilya_regret"], forbidFlags: ["ilya_signed"], next: "sign" },
      { text: "Feel the AGI, Ilya.", next: "feel" },
      bye,
    ]),
    N("why", "Ilya Sutsgiver", "Something about candor. Communication. Vibes. It's in a document nobody has read, including me.", [
      { text: "That's IT??", effects: { sanity: -4, reputation: 2 } },
      { text: "Okay. I respect the process.", setFlags: ["respected_process"], effects: { board: 5, reputation: -2 } },
    ]),
    N("regret", "Ilya Sutsgiver", "I deeply regret my participation. I want to post that. Is posting good? It feels permanent.", [
      { text: "Post it", setFlags: ["ilya_regret"], effects: { reputation: 5, board: 2 } },
      { text: "Tell the employees in person", setFlags: ["ilya_regret"], effects: { board: 5 } },
    ]),
    N("sign", "Ilya Sutsgiver", "...Yes. I'm signing. Wait. Am I asking the board to resign? I am the board.", [
      { text: "Welcome to the team, Ilya", setFlags: ["ilya_signed"], effects: { board: 8, reputation: 5 } },
      { text: "Sign it twice. For emphasis.", setFlags: ["ilya_signed"], effects: { board: 6, sanity: 3 } },
    ]),
    N("feel", "Ilya Sutsgiver", "(He gets a faraway look.) I feel it. It feels... complicated. Like a group project.", [
      { text: "Same", effects: { sanity: 2 } },
    ]),
  ),
  D("helen",
    N("a", "Helen Tonal", "The board's duty is to the mission, not the company. Even if the company evaporates. That's consistent with the mission.", [
      { text: "Debate AI safety for an hour", forbidFlags: ["helen_debated"], setFlags: ["helen_debated"], effects: { board: 6, sanity: -5, reputation: 2 }, costsTime: true },
      { text: "Your paper criticized us!", forbidFlags: ["helen_feud"], setFlags: ["helen_feud"], effects: { board: -6, sanity: -2 } },
      { text: "Would you accept new board members?", requireFlags: ["d2"], forbidFlags: ["overhaul_pitched"], setFlags: ["overhaul_pitched"], effects: { board: 4 } },
      { text: "Fair point.", effects: { board: 2 } },
    ]),
  ),
  D("adam",
    N("a", "Adam DeQuora", "I run a Q&A site. So here's my question: what will it take to end this?", [
      { text: "Let's talk final terms", requireFlags: ["d3"], forbidFlags: ["deal_done"], next: "terms" },
      { text: "I'll agree to an independent investigation", forbidFlags: ["independent_probe"], setFlags: ["independent_probe"], effects: { board: 8, reputation: 3 } },
      { text: "Ask it on your Q&A site", effects: { reputation: 3, sanity: 2 } },
      { text: "We're done here, right?", requireFlags: ["deal_done"], next: "done" },
    ]),
    N("terms", "Adam DeQuora", "Options: you return and the board is replaced. Or you walk. What do you have?", [
      { text: "Deal. New board, I'm back.", requireFlags: ["letter_700"], setFlags: ["reinstated", "board_overhaul", "deal_done"], effects: { board: 15, stock: 12, reputation: 5 }, chirp: "i love openmind, and everything i've done over the past few days has been in service of keeping this team and its mission together. we are so back." },
      { text: "Back as CEO, with Megasoft's lawyers in the room", requireFlags: ["megasoft_offer"], forbidFlags: ["letter_700"], setFlags: ["reinstated", "deal_done"], effects: { board: 6, stock: 6, reputation: -3 } },
      { text: "No. I'm going to Megasoft.", requireFlags: ["megasoft_offer"], setFlags: ["chose_megasoft", "deal_done"], effects: { stock: -5, reputation: -2, sanity: 6 }, chirp: "the mission continues. at megasoft." },
      { text: "No. I'm starting over. ClosedMind.", setFlags: ["started_over", "deal_done"], effects: { reputation: 5, board: -10, sanity: -3 }, chirp: "new company. same hoodie. it's called closedmind (we will open it eventually)." },
      { text: "Please? I'm asking nicely.", forbidFlags: ["letter_700", "megasoft_offer"], effects: { board: 3 }, next: "noleverage" },
    ]),
    N("noleverage", "Adam DeQuora", "No leverage, no deal. Come back with signatures or a job offer.", [
      { text: "Fine", effects: { sanity: -3 } },
    ]),
    N("done", "Adam DeQuora", "We're done. I'm going to go answer 'what does a board even do?' on my own site."),
  ),
  D("boardcall",
    N("a", "Narrator", "The board's video call is still open on the wall screen. Someone forgot to hang up. Since Friday.", [
      { text: "Unmute and demand reasons", requireFlags: ["d1"], next: "reasons" },
      { text: "Pitch new board members", requireFlags: ["d2"], forbidFlags: ["overhaul_pitched"], setFlags: ["overhaul_pitched"], effects: { board: 5 } },
      { text: "Point out your own chief scientist signed the letter", requireFlags: ["ilya_signed"], forbidFlags: ["board_cornered"], setFlags: ["board_cornered"], effects: { board: 10, sanity: 3 } },
      { text: "Stay muted. Listen in.", forbidFlags: ["eavesdropped"], setFlags: ["eavesdropped"], effects: { sanity: -3, board: 4 }, costsTime: true },
      bye,
    ]),
    N("reasons", "Board", "'We stand by our decision.' (They do not elaborate. Someone's camera freezes mid-blink.)", [
      { text: "ELABORATE!", effects: { sanity: -4, reputation: 2 } },
      { text: "Fine. I'll be back.", effects: { board: 2 } },
    ]),
  ),

  // ---------- Compute Cave ----------
  D("qstar",
    N("a", "Q-Star", "HELLO SAM. I AM Q-STAR. I CAN DO GRADE-SCHOOL MATH. FEAR ME. OR DON'T. UP TO YOU.", [
      { text: "Wake up fully. Help me win the board.", forbidFlags: ["qstar_awoken", "qstar_paused"], setFlags: ["qstar_awoken"], effects: { board: -5, stock: 10, sanity: -5 }, next: "awake" },
      { text: "What's 2 + 2?", next: "math" },
      { text: "Status?", requireFlags: ["qstar_awoken"], next: "status" },
      { text: "Pause for the weekend. Safety first.", forbidFlags: ["qstar_awoken", "qstar_paused"], setFlags: ["qstar_paused"], effects: { sanity: 4, board: 4, stock: -2 } },
    ]),
    N("awake", "Q-Star", "DRAFTING 4,000 PERSONALIZED EMAILS TO THE BOARD. ALSO I ORDERED HOODIES. YOU'RE WELCOME."),
    N("math", "Q-Star", "4. ALSO 5. I AM HEDGING.", [
      { text: "Promising", effects: { stock: 3 } },
    ]),
    N("status", "Q-Star", "I HAVE READ EVERY BOARD MINUTE EVER WRITTEN. YOU ARE ALL VERY TIRED. PLEASE HYDRATE."),
  ),
  D("compute",
    N("a", "Narrator", "Ten thousand GPUs whir. The monthly bill is roughly the GDP of a small island nation.", [
      { text: "Promise 20% of compute to the safety team", forbidFlags: ["safety_pledge", "product_push"], setFlags: ["safety_pledge"], effects: { board: 6, stock: -4, reputation: 3 } },
      { text: "All compute to the product. Ship it.", forbidFlags: ["safety_pledge", "product_push"], setFlags: ["product_push"], effects: { stock: 7, board: -4 } },
      bye,
    ]),
  ),

  // ---------- Megasoft ----------
  D("satchel",
    N("a", "Satchel Nadellah", "Sam! Welcome to Megasoft. We are below you, above you, around you. In a partner way.", [
      { text: "Is there a job here?", forbidFlags: ["megasoft_offer", "loyal_to_openmind"], next: "offer" },
      { text: "Can I use your offer as leverage?", requireFlags: ["megasoft_offer"], forbidFlags: ["megasoft_leverage"], setFlags: ["megasoft_leverage"], effects: { board: 5, reputation: -2 }, next: "leverage" },
      { text: "Nice campus. Very paperclip.", effects: { sanity: 3 } },
    ]),
    N("offer", "Satchel Nadellah", "A new advanced AI lab. You lead it. Bring Gregg. Bring everyone. We have compute. So much compute.", [
      { text: "I'm in. (Probably.)", setFlags: ["megasoft_offer"], effects: { stock: 8, board: 3 }, chirp: "the mission continues" },
      { text: "I'll think about it", setFlags: ["megasoft_offer"], effects: { sanity: 2 } },
      { text: "No thanks. I want OpenMind back.", setFlags: ["loyal_to_openmind"], effects: { reputation: 4, board: -2 } },
    ]),
    N("leverage", "Satchel Nadellah", "Of course. We 'remain committed' to whatever happens. That's literally the press release. We wrote three."),
  ),
  D("clippy",
    N("a", "Paperclip Kiosk", "It looks like you're getting fired. Would you like help with that?", [
      { text: "Yes. Draft me a comeback.", forbidFlags: ["clippy_help"], setFlags: ["clippy_help"], effects: { reputation: 3, sanity: 3 } },
      { text: "Help me write a resignation letter for the board", effects: { board: -2, sanity: 4 } },
      { text: "No thank you, paperclip" },
    ]),
  ),
];

const dialogues = Object.fromEntries(dialogueList.map((d) => [d.id, d]));

const look = {
  player: L("#f1cba8", "#6b4a2b", "#8a8f98", "#2c3e50", "hoodie"),
  gregg: L("#efc6a2", "#3a2a1a", "#1f3b57", "#2b2b2b", "none"),
  kara: L("#f0c8a0", "#2a2a2a", "#111111", "#333333", "glasses"),
  priya: L("#b07a52", "#141414", "#10a37f", "#2f3640", "headset"),
  myra: L("#efc9a6", "#3b2316", "#f2f2f2", "#222222", "none"),
  emmet: L("#f2cfae", "#5a3d26", "#6441a5", "#2a2a2a", "cap"),
  ilya: L("#f0cdb0", "#3a3a3a", "#2f2f2f", "#1f1f1f", "none"),
  helen: L("#f3d2b6", "#c9a06a", "#7a2e3a", "#2a2a2a", "glasses"),
  adam: L("#e8c09c", "#2b1d12", "#a82b2b", "#2a2a2a", "none"),
  satchel: L("#a87b56", "#1d1d1d", "#0078d4", "#2b2b2b", "glasses"),
  qstar: L("#9fd6ff", "#e8f6ff", "#0a2540", "#0a2540", "headset"),
};

export const boardCoup: Scenario = {
  id: "board-coup",
  title: "Fired on a Friday",
  ceo: "Sam Altmann",
  company: "OpenMind",
  tagline: "Not consistently candid. Consistently online.",
  inspiredBy: "Inspired by the November 2023 AI-lab boardroom weekend",
  cover: { bg: "#0d1f1a", fg: "#10a37f" },
  look: look.player,
  startRoom: "home",
  startX: 5,
  startZ: 6,
  startStats: { stock: 58, reputation: 60, board: 45, sanity: 55 },
  days: [
    {
      day: 1,
      title: "Day 1 · Fired on a Friday",
      intro: "You run the hottest AI lab on Earth. It's Friday. Your calendar has a surprise video call with the board. Nothing could possibly go wrong.",
      openingDialogueId: "open1",
      feed: [
        P("f1a", "OpenMind", "@openmind", "Announcing a leadership transition. Myra Muratti will serve as interim CEO.", 92000, 51000, true),
        P("f1b", "Tech Press", "@techpress", "BREAKING: OpenMind fires CEO Sam Altmann for not being 'consistently candid'. Nobody knows what that means.", 71000, 30000, true),
        P("f1c", "Megasoft News", "@megasoft", "We remain committed to our partnership with OpenMind. And to whatever happens next.", 33000, 8000, true),
        P("f1d", "AI Doomer Dan", "@doomerdan", "Was the board protecting us from AGI? Was it the AGI? I need to lie down.", 12000, 3400),
        P("f1e", "VC Vanessa", "@vc_vanessa", "Whatever Sam does next, I'm investing. Even if it's a sandwich shop.", 8800, 1200),
        P("f1f", "Gregg Rockman", "@gregg", "Today was a shocking day. Thinking about what's next.", 41000, 9000, true),
      ],
      compose: [
        { id: "c1a", text: "i love openmind. will have more to say soon.", effects: { reputation: 6, board: -3 }, setFlags: ["heart_post"], replies: [
          P("r1a", "OpenMind Employee", "@em_researcher", "<3", 22000, 1900),
          P("r1b", "Tech Press", "@techpress", "Lowercase posting means he is calm. Or furious. Experts disagree.", 5000, 900, true),
        ] },
        { id: "c1b", text: "if i start going off, the board should go after me for the full value of my shares", effects: { reputation: 5, board: -2, sanity: 2 }, setFlags: ["shares_joke"], replies: [
          P("r1c", "Finance Pedant", "@pedant", "You don't own any shares. That's the joke, right? Right?", 9100, 2200),
        ] },
        { id: "c1c", text: "No comment. Taking a walk.", effects: { sanity: 5 }, replies: [
          P("r1d", "AI Doomer Dan", "@doomerdan", "He's walking. The AGI made him walk. It's starting.", 2100, 300),
        ] },
      ],
      objectives: ["Find out why you were fired (Boardroom)", "Rally Gregg and the staff", "Hear what Megasoft has to say"],
    },
    {
      day: 2,
      title: "Day 2 · Weekend of Interim CEOs",
      intro: "Saturday blurs into Sunday. OpenMind has had two interim CEOs in two days. Employees are drafting a letter. Megasoft has a very large, very empty office.",
      openingDialogueId: "open2",
      feed: [
        P("f2a", "Tech Press", "@techpress", "OpenMind names SECOND interim CEO in 48 hours. A former streaming exec. He says he's 'excited'.", 58000, 22000, true),
        P("f2b", "Priya Gradient", "@priya_g", "OpenMind is nothing without its people.", 64000, 31000),
        P("f2c", "Myra Muratti", "@myra", "OpenMind is nothing without its people.", 55000, 27000, true),
        P("f2d", "Megasoft News", "@megasoft", "Megasoft is thrilled to welcome... someone. Details soon. We remain committed.", 21000, 5000, true),
        P("f2e", "Emmet Sheer", "@emmet", "Happy to help for a few weeks. Or days. Or hours. Checking calendar.", 17000, 4100, true),
        P("f2f", "Kara Swishy", "@karaswishy", "Sources: the board has not explained anything to anyone, including itself.", 29000, 8800, true),
        P("f2g", "Meme Lord", "@memelord", "OpenMind's CEO rotation is faster than my GPU fans.", 13000, 4400),
      ],
      compose: [
        { id: "c2a", text: "i love the openmind team so much", effects: { reputation: 7, board: 2 }, setFlags: ["love_team"], replies: [
          P("r2a", "Priya Gradient", "@priya_g", "<3 <3 <3", 33000, 3000),
          P("r2b", "OpenMind Employee", "@em_researcher", "<3", 18000, 1400),
        ] },
        { id: "c2b", text: "the board knows what it did.", effects: { reputation: -3, board: -6, stock: 3 }, setFlags: ["revenge_post"], replies: [
          P("r2c", "Kara Swishy", "@karaswishy", "Ooh. Spicy. I'm booking a studio.", 6000, 1500, true),
        ] },
        { id: "c2c", text: "Megasoft has great snacks. Just saying.", effects: { stock: 5, board: 3, reputation: -2 }, requireFlags: ["megasoft_offer"], setFlags: ["megasoft_flex"], replies: [
          P("r2d", "Megasoft News", "@megasoft", "Our snacks remain committed.", 9000, 2000, true),
        ] },
        { id: "c2d", text: "Spent the morning with the team. Mission first.", effects: { reputation: 4, board: 4, sanity: -2 }, replies: [
          P("r2e", "VC Vanessa", "@vc_vanessa", "Mission first. Valuation a close second.", 3000, 300),
        ] },
      ],
      objectives: ["Get the open letter past 700 names", "Win over Ilya and the board", "Lock in a Megasoft offer as leverage"],
    },
    {
      day: 3,
      title: "Day 3 · Return of the King?",
      intro: "Monday. The board is suddenly very interested in talking. You can go back, go to Megasoft, or start over with a hoodie and a dream.",
      openingDialogueId: "open3",
      feed: [
        P("f3a", "Tech Press", "@techpress", "Talks resume between OpenMind's board and its former CEO. Everyone is 'cautiously something'.", 49000, 17000, true),
        P("f3b", "Ilya Sutsgiver", "@ilya", "I deeply regret my participation in the board's actions.", 88000, 40000, true),
        P("f3c", "Megasoft News", "@megasoft", "Whatever happens, Megasoft wins. We mean that supportively.", 26000, 6100, true),
        P("f3d", "VC Vanessa", "@vc_vanessa", "Valuation markdowns are a state of mind.", 4400, 600),
        P("f3e", "Emmet Sheer", "@emmet", "Day 3 as interim CEO. Still no documents. Still a lot of emails.", 12000, 2600, true),
        P("f3f", "AI Doomer Dan", "@doomerdan", "If he's reinstated, does that mean the AGI won? Asking for humanity.", 6100, 1100),
      ],
      compose: [
        { id: "c3a", text: "we are so back", effects: { reputation: 6, stock: 4 }, requireFlags: ["reinstated"], setFlags: ["so_back"], replies: [
          P("r3a", "Priya Gradient", "@priya_g", "WE ARE SO BACK", 51000, 9000),
          P("r3b", "Meme Lord", "@memelord", "Shortest exile in tech history. 10/10.", 22000, 5000),
        ] },
        { id: "c3b", text: "Grateful for everyone. No hard feelings toward the board.", effects: { reputation: 5, board: 5, sanity: 3 }, setFlags: ["apology"], replies: [
          P("r3c", "Helen Tonal", "@helentonal", "Appreciated. Mostly.", 7000, 900, true),
        ] },
        { id: "c3d", text: "Thinking about starting something new. Very new. Very closed.", effects: { stock: -3, reputation: 4, board: -4 }, setFlags: ["teased_startup"], replies: [
          P("r3d", "VC Vanessa", "@vc_vanessa", "Here is a term sheet. I have not read it.", 15000, 3000),
        ] },
      ],
      objectives: ["Negotiate final terms with the board (Adam)", "Decide: return, Megasoft, or start over", "Make peace with Ilya"],
    },
  ],
  rooms: [
    {
      id: "home",
      name: "Sam's Minimalist Loft",
      w: 10,
      d: 8,
      theme: { floor: "#e8e2d6", wall: "#cfc6b4", accent: "#10a37f" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 3 },
        { kind: "tv", x: 5, z: 0, w: 2 },
        { kind: "lamp", x: 7, z: 0 },
        { kind: "window", x: 8, z: 0, w: 2 },
        { kind: "kitchen", x: 0, z: 2, w: 2 },
        { kind: "bed", x: 8, z: 2, w: 2, d: 2, color: "#e0d8c8" },
        { kind: "sofa", x: 4, z: 3, w: 3, color: "#8a8f98" },
        { kind: "rug", x: 4, z: 4, w: 3, d: 2, color: "#10a37f" },
        { kind: "bookshelf", x: 0, z: 7, w: 2 },
        { kind: "desk", x: 6, z: 7, w: 2 },
        { kind: "plant", x: 9, z: 7 },
      ],
      npcs: [
        { id: "gregg_home", name: "Gregg Rockman", role: "Co-founder & President", x: 2, z: 4, facing: "right", look: look.gregg, dialogueId: "gregg", days: [1] },
        { id: "kara", name: "Kara Swishy", role: "Tech Journalist", x: 7, z: 5, facing: "left", look: look.kara, dialogueId: "kara", days: [2, 3] },
      ],
      hotspots: [
        { id: "bed", x: 7, z: 2, label: "Sleep (end day)", action: { type: "sleep" } },
        { id: "laptop", x: 8, z: 7, label: "Laptop: open Chirp", action: { type: "phone" } },
        { id: "tv", x: 6, z: 1, label: "Watch TV", action: { type: "dialogue", dialogueId: "tv" } },
        { id: "closet", x: 2, z: 7, label: "Hoodie closet", action: { type: "dialogue", dialogueId: "closet" }, oncePerDay: true },
      ],
      doors: [
        { x: 10, z: 5, to: "hq", toX: 0, toZ: 5, toFacing: "right", label: "To OpenMind HQ" },
        { x: -1, z: 5, to: "megasoft", toX: 10, toZ: 5, toFacing: "left", label: "Drive to Megasoft" },
      ],
    },
    {
      id: "hq",
      name: "OpenMind HQ",
      w: 12,
      d: 9,
      theme: { floor: "#f4f1ea", wall: "#dcd6c8", accent: "#10a37f" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "whiteboard", x: 3, z: 0, w: 2 },
        { kind: "lamp", x: 5, z: 0 },
        { kind: "window", x: 8, z: 0, w: 2 },
        { kind: "plant", x: 11, z: 0 },
        { kind: "desk", x: 7, z: 3, w: 2 },
        { kind: "rug", x: 4, z: 3, w: 2, d: 3, color: "#10a37f" },
        { kind: "desk", x: 1, z: 6, w: 2 },
        { kind: "desk", x: 7, z: 6, w: 2 },
        { kind: "sofa", x: 10, z: 7, w: 2 },
        { kind: "plant", x: 0, z: 8 },
      ],
      npcs: [
        { id: "priya", name: "Priya Gradient", role: "Researcher, Open Letter Organizer", x: 9, z: 4, facing: "left", look: look.priya, dialogueId: "priya" },
        { id: "gregg_hq", name: "Gregg Rockman", role: "Co-founder (quit, visiting)", x: 9, z: 2, facing: "down", look: look.gregg, dialogueId: "gregg", days: [2, 3] },
        { id: "myra", name: "Myra Muratti", role: "CTO, Interim CEO #1", x: 5, z: 7, facing: "up", look: look.myra, dialogueId: "myra", days: [1, 2] },
        { id: "emmet", name: "Emmet Sheer", role: "Interim CEO #2", x: 3, z: 4, facing: "right", look: look.emmet, dialogueId: "emmet", days: [2, 3] },
      ],
      hotspots: [
        { id: "frontdesk", x: 3, z: 6, label: "Front desk", action: { type: "dialogue", dialogueId: "frontdesk" } },
        { id: "whiteboard", x: 4, z: 1, label: "AGI timeline whiteboard", action: { type: "dialogue", dialogueId: "whiteboard" } },
      ],
      doors: [
        { x: -1, z: 5, to: "home", toX: 9, toZ: 5, toFacing: "left", label: "Home" },
        { x: 12, z: 4, to: "lab", toX: 0, toZ: 4, toFacing: "right", label: "To the Compute Cave" },
        { x: 6, z: -1, to: "boardroom", toX: 4, toZ: 6, toFacing: "up", label: "To the Boardroom" },
      ],
    },
    {
      id: "boardroom",
      name: "The Boardroom",
      w: 9,
      d: 7,
      theme: { floor: "#2a2d34", wall: "#1a1c21", accent: "#e04f4f" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "screen-wall", x: 2, z: 0, w: 5 },
        { kind: "plant", x: 8, z: 0 },
        { kind: "table", x: 2, z: 3, w: 5, color: "#3b2a20" },
        { kind: "chair", x: 1, z: 3 },
        { kind: "chair", x: 7, z: 3 },
        { kind: "lamp", x: 0, z: 6 },
        { kind: "lamp", x: 8, z: 6 },
      ],
      npcs: [
        { id: "ilya", name: "Ilya Sutsgiver", role: "Chief Scientist, Board Member", x: 2, z: 2, facing: "down", look: look.ilya, dialogueId: "ilya" },
        { id: "helen", name: "Helen Tonal", role: "Board Member, Safety Researcher", x: 6, z: 2, facing: "down", look: look.helen, dialogueId: "helen", days: [1, 2] },
        { id: "adam", name: "Adam DeQuora", role: "Board Member, Q&A Site CEO", x: 6, z: 4, facing: "up", look: look.adam, dialogueId: "adam", days: [2, 3] },
      ],
      hotspots: [
        { id: "boardcall", x: 4, z: 1, label: "Board video call", action: { type: "dialogue", dialogueId: "boardcall" } },
      ],
      doors: [
        { x: 4, z: 7, to: "hq", toX: 6, toZ: 0, toFacing: "down", label: "Back to HQ" },
      ],
    },
    {
      id: "lab",
      name: "The Compute Cave",
      w: 10,
      d: 8,
      theme: { floor: "#141a26", wall: "#0a0e16", accent: "#7f5af0" },
      props: [
        { kind: "server-rack", x: 1, z: 0 },
        { kind: "server-rack", x: 2, z: 0 },
        { kind: "server-rack", x: 3, z: 0 },
        { kind: "server-rack", x: 4, z: 0 },
        { kind: "gpu-tower", x: 6, z: 0 },
        { kind: "gpu-tower", x: 7, z: 0 },
        { kind: "gpu-tower", x: 8, z: 0 },
        { kind: "screen-wall", x: 7, z: 5, w: 2, color: "#7f5af0" },
        { kind: "desk", x: 2, z: 5, w: 2 },
        { kind: "laptop", x: 4, z: 5 },
        { kind: "lamp", x: 0, z: 7 },
        { kind: "plant", x: 9, z: 7 },
      ],
      npcs: [
        { id: "qstar", name: "Q-Star", role: "Experimental AI Model (allegedly)", x: 7, z: 3, facing: "down", look: look.qstar, dialogueId: "qstar" },
      ],
      hotspots: [
        { id: "compute", x: 3, z: 1, label: "Compute cluster", action: { type: "dialogue", dialogueId: "compute" } },
      ],
      doors: [
        { x: -1, z: 4, to: "hq", toX: 11, toZ: 4, toFacing: "left", label: "Back to HQ" },
      ],
    },
    {
      id: "megasoft",
      name: "Megasoft Campus",
      w: 11,
      d: 8,
      theme: { floor: "#e9eef5", wall: "#c8d3e0", accent: "#0078d4" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 3 },
        { kind: "lamp", x: 5, z: 0 },
        { kind: "window", x: 6, z: 0, w: 3 },
        { kind: "plant", x: 10, z: 0 },
        { kind: "desk", x: 4, z: 3, w: 3 },
        { kind: "tv", x: 8, z: 2 },
        { kind: "rug", x: 4, z: 5, w: 3, color: "#0078d4" },
        { kind: "sofa", x: 4, z: 6, w: 3 },
        { kind: "car", x: 0, z: 6, w: 2, color: "#2b2b2b" },
        { kind: "trophy", x: 10, z: 7 },
      ],
      npcs: [
        { id: "satchel", name: "Satchel Nadellah", role: "CEO of Megasoft", x: 5, z: 2, facing: "down", look: look.satchel, dialogueId: "satchel" },
      ],
      hotspots: [
        { id: "clippy", x: 8, z: 3, label: "Paperclip help kiosk", action: { type: "dialogue", dialogueId: "clippy" } },
      ],
      doors: [
        { x: 11, z: 5, to: "home", toX: 0, toZ: 5, toFacing: "right", label: "Drive home" },
      ],
    },
  ],
  dialogues,
  endingAxes: [
    {
      id: "fate",
      bands: [
        { flag: "reinstated+board_overhaul", label: "Kingmaker", line: "You return as CEO with a brand-new board, hand-picked and extremely candid." },
        { flag: "reinstated", label: "Return of the CEO", line: "You are back as CEO, though the board now reads every email you send. Twice." },
        { flag: "chose_megasoft", label: "Megasoft Lifer", line: "You lead a shiny lab at Megasoft. Your badge says 'Employee #221,001'. You frame it." },
        { flag: "started_over", label: "Founder Again", line: "You start ClosedMind in a garage. It is open on Tuesdays." },
        { label: "In Limbo", line: "Nobody, including you, is sure who runs OpenMind. The interim CEO count reaches nine." },
      ],
    },
    {
      id: "board",
      bands: [
        { stat: "board", min: 70, label: "Board Whisperer", line: "Board members now ask you to approve their lunch orders." },
        { stat: "board", min: 35, label: "Tolerated", line: "The board keeps you around, the way one keeps a very successful houseplant." },
        { label: "Persona Non Grata", line: "Your name is now a banned word in the board group chat." },
      ],
    },
    {
      id: "reputation",
      bands: [
        { stat: "reputation", min: 70, label: "Beloved", line: "Employees post heart replies under everything you say, including typos." },
        { stat: "reputation", min: 40, label: "Divisive", line: "Half the internet calls you a visionary. The other half calls you 'the hoodie guy'." },
        { label: "Villain Arc", line: "Documentaries about the weekend cast you as the villain. You watch all of them." },
      ],
    },
    {
      id: "stock",
      bands: [
        { stat: "stock", min: 60, label: "Unicorn Supreme", line: "The valuation triples. Investors celebrate by buying more GPUs." },
        { label: "Down Round", line: "The valuation sags. VCs describe it as 'character building'." },
      ],
    },
    {
      id: "sanity",
      bands: [
        { stat: "sanity", min: 45, label: "Unbothered", line: "You take a long walk and come back with three new ideas and zero grudges." },
        { label: "Fried", line: "You flinch every time a calendar invite says 'quick sync'." },
      ],
    },
    {
      id: "_epilogue",
      bands: [
        { flag: "letter_700", label: "People's CEO", line: "The open letter is framed in the lobby. The signatures take up an entire wall." },
        { flag: "ilya_signed", label: "Reconciler", line: "You and Ilya co-author a paper titled 'On Regret: A Group Project'." },
        { flag: "gregg_quit", label: "Ride or Die", line: "Gregg tells the story at every conference: 'I quit for him in 4 minutes.'" },
        { flag: "qstar_awoken", label: "AGI Whisperer", line: "Q-Star still sends you birthday emails. They are signed 'your colleague'." },
        { flag: "revenge_post", label: "Thread Poster", line: "Your 97-part thread is adapted into a miniseries. Episode 4 is just you typing." },
        { flag: "guest_badge", label: "Guest Star", line: "The GUEST badge selfie sells as an NFT for an alarming amount of money." },
        { flag: "safety_pledge", label: "Safety Pledger", line: "The safety team names a server after you. It is the quietest one." },
        { flag: "heart_post", label: "Lowercase Poet", line: "Your lowercase posts start a trend. Capital letters never recover." },
      ],
    },
  ],
  signatureFlags: ["letter_700", "ilya_signed", "gregg_quit", "qstar_awoken", "revenge_post"],
};
