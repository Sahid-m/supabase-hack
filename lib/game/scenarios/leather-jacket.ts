import type { CharacterLook, Choice, ChirpPost, Dialogue, DialogueNode, Scenario } from "../types";

// "The Leather Jacket" - satire of the AI chip boom. The tabloid storyline is a deepfake rumor that is never confirmed.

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
    N("a", "Breaking News", "Novidia closes at $4 TRILLION. Analysts describe the stock chart as 'a wall'. You have 400 missed calls.", [
      { text: "Buy the whole office GPU-shaped cake", setFlags: ["d1"], effects: { reputation: 5, stock: -2 }, next: "b" },
      { text: "Remind the world: the more you buy, the more you save", setFlags: ["d1", "more_you_buy"], effects: { stock: 6, reputation: -3 }, chirp: "The more you buy, the more you save. That's just math.", next: "b" },
      { text: "Stare at the chart in silence for 40 minutes", setFlags: ["d1"], effects: { sanity: 6 }, costsTime: true, next: "b" },
    ]),
    N("b", "Collette Cash", "Boss, CFO here. Keynote is tomorrow. Gamers are rioting over GPU prices and you haven't picked a jacket. Priorities?", [
      { text: "Jacket first. Always.", effects: { sanity: 3 } },
      { text: "Engineers first. Chips don't ship themselves.", effects: { board: 3 } },
      { text: "Gamers? They'll come around. They always do.", effects: { reputation: -4, stock: 2 } },
    ]),
  ),
  D("open2",
    N("a", "Breaking News", "New export rules hit AI chips. Also trending: a blurry photo of 'Jensun' handing a briefcase to someone in a parking garage at 3am. #JacketGate", [
      { text: "Call legal. And the jacket guy.", setFlags: ["d2", "rumor_storm"], clearFlags: ["d1"], effects: { board: 2 }, next: "b" },
      { text: "Who is in that photo? Even I want to know.", setFlags: ["d2", "rumor_storm"], clearFlags: ["d1"], effects: { sanity: -3, reputation: 2 }, next: "b" },
      { text: "I rehearsed for chaos. Bring it.", requireFlags: ["rehearsed"], setFlags: ["d2", "rumor_storm"], clearFlags: ["d1"], effects: { sanity: 5 }, next: "b" },
    ]),
    N("b", "Narrator", "Chirp counts 2.1M posts about #JacketGate in an hour. Zoomed in, the 'briefcase' is four pixels. The keynote starts this afternoon.", [
      { text: "Deep breath. Leather on." },
    ]),
  ),
  D("open3",
    N("a", "Breaking News", "Earnings call at 4pm. Wall Street expects 'everything, plus a bit more'. Also, the blurry photo now has a blurry video.", [
      { text: "The video is AI. We already proved it.", requireFlags: ["deepfake_exposed"], setFlags: ["d3"], clearFlags: ["d2"], effects: { reputation: 5, sanity: 3 } },
      { text: "Get the CFO and the slides. Now.", setFlags: ["d3"], clearFlags: ["d2"], effects: { board: 3 } },
      { text: "Spend the morning signing things", setFlags: ["d3", "signed_stuff"], clearFlags: ["d2"], effects: { sanity: 6, reputation: 2 }, costsTime: true, chirp: "Signed 300 things today. A GPU, a laptop, a fan's forehead. Ask me anything." },
    ]),
  ),

  // ---------- Home ----------
  D("cat",
    N("a", "Pixel", "Mrrp. (The cat stares at your jacket like it owes her money.)", [
      { text: "Serve Pixel the premium tuna", forbidFlags: ["cat_fed"], setFlags: ["cat_fed"], effects: { sanity: 6 }, next: "fed" },
      { text: "Ask Pixel for keynote advice", next: "advice" },
      { text: "Ask Pixel if she leaked the photo", requireFlags: ["rumor_storm"], next: "leak" },
      bye,
    ]),
    N("fed", "Pixel", "Purrrr. Morale is up 400%. Analysts upgrade the cat to Strong Buy."),
    N("advice", "Pixel", "(She knocks a GPU off the table.) Clearly a metaphor for the competition.", [
      { text: "Noted. Ruthless.", effects: { sanity: 2 } },
    ]),
    N("leak", "Pixel", "(She blinks slowly. It is not a denial. It is not a confirmation. It is a cat.)", [
      { text: "Fair. No comment from me either.", effects: { sanity: 3 } },
    ]),
  ),
  D("wardrobe",
    N("a", "Narrator", "The closet holds 47 identical black leather jackets and one gold one, labeled 'ONLY FOR TRILLIONS'.", [
      { text: "Classic black. Iconic.", setFlags: ["jacket_classic"], clearFlags: ["jacket_gold", "jacket_none"], effects: { sanity: 3, reputation: 2 } },
      { text: "The gold one. It's a $4T week.", setFlags: ["jacket_gold"], clearFlags: ["jacket_classic", "jacket_none"], effects: { stock: 4, reputation: -3 }, chirp: "Some days call for gold." },
      { text: "No jacket. Shock the world.", setFlags: ["jacket_none"], clearFlags: ["jacket_classic", "jacket_gold"], effects: { reputation: 5, sanity: -5, stock: -3 }, chirp: "Today I am just a man in a black t-shirt." },
      { text: "Close the closet" },
    ]),
  ),
  D("fridge",
    N("a", "Narrator", "Fridge contents: oat milk, one suspicious egg from the lab, and nine energy drinks named 'TENSOR'.", [
      { text: "Chug two TENSORs. Productivity!", effects: { sanity: -4, board: 3 } },
      { text: "Eat the lab egg", forbidFlags: ["ate_egg"], setFlags: ["ate_egg"], effects: { sanity: 6 } },
      { text: "Close the fridge" },
    ]),
  ),
  D("tv",
    N("a", "Narrator", "The TV is on Business Shouting Network.", [
      { text: "Watch 'Is Novidia a bubble?'", requireFlags: ["d1"], next: "bubble" },
      { text: "Watch the #JacketGate coverage", requireFlags: ["d2"], next: "gate" },
      { text: "Watch the pre-earnings hype", requireFlags: ["d3"], next: "earn" },
      { text: "Turn it off", effects: { sanity: 2 } },
    ]),
    N("bubble", "TV Anchor", "Three men in suits agree it's a bubble, then each confess to buying more on the dip.", [
      { text: "Buy more too? (Of your own stock.)", effects: { stock: 3, board: -2 } },
      { text: "Change the channel", effects: { sanity: 2 } },
    ]),
    N("gate", "TV Anchor", "Our experts enhanced the photo. It is now nine pixels. One pixel looks guilty. We'll be right back.", [
      { text: "Throw a slipper at the TV", effects: { sanity: 3 } },
      { text: "Screenshot it for the lawyers", setFlags: ["evidence_saved"], effects: { board: 2 } },
    ]),
    N("earn", "TV Anchor", "Analysts expect revenue of 'yes'. If you miss by a cent, the economy will apparently end.", [
      { text: "No pressure, then", effects: { sanity: -3 } },
    ]),
  ),

  // ---------- HQ ----------
  D("cfo",
    N("a", "Collette Cash", "Boss. I have spreadsheets, and the spreadsheets have feelings.", [
      { text: "How bad is the GPU shortage?", requireFlags: ["d1"], forbidFlags: ["supply_decided"], next: "short" },
      { text: "How does the export ban hit us?", requireFlags: ["d2"], forbidFlags: ["export_compliant", "export_loophole", "lobbied_dc"], next: "ban" },
      { text: "Prep me for earnings", requireFlags: ["d3"], forbidFlags: ["guidance_raised", "guidance_sandbag", "adlib"], next: "earn" },
      { text: "Did I just sign your spreadsheet?", requireFlags: ["signed_stuff"], next: "signed" },
      { text: "Carry on" },
    ]),
    N("short", "Collette Cash", "Demand: infinite. Supply: a rounding error. Gamers say we hoard. Data centers say we're slow. Everyone says the jacket is nice.", [
      { text: "Ramp supply. Eat the margin.", setFlags: ["ramped_supply", "supply_decided"], effects: { stock: -5, reputation: 8 } },
      { text: "Raise prices. Scarcity is a feature.", setFlags: ["price_hike", "supply_decided"], effects: { stock: 8, reputation: -8 }, chirp: "Scarcity is a feature. The more you buy, the more you save." },
      { text: "Blame crypto miners. Classic.", setFlags: ["blamed_crypto", "supply_decided"], effects: { reputation: 2, board: -3 } },
    ]),
    N("ban", "Collette Cash", "A chunk of data center revenue is now 'complicated'. We can comply, lobby, or build a sad, slower chip.", [
      { text: "Comply fully. Patriots in leather.", setFlags: ["export_compliant"], effects: { board: 6, stock: -6 } },
      { text: "Ship a slower 'compliant' chip. The H-Twenty-ish.", setFlags: ["export_loophole"], effects: { stock: 7, reputation: -4, board: -2 } },
      { text: "Fly to the capital. I'll sign their chips too.", setFlags: ["lobbied_dc"], effects: { board: 5, sanity: -6 }, costsTime: true },
    ]),
    N("earn", "Collette Cash", "Revenue beat. Big. The question is guidance. Raise it to the moon, or sandbag and beat again next quarter?", [
      { text: "Raise guidance. Moon.", setFlags: ["guidance_raised"], effects: { stock: 10, board: -4 } },
      { text: "Sandbag. Under-promise, over-deliver.", setFlags: ["guidance_sandbag"], effects: { board: 7, stock: -3 } },
      { text: "I'll just ad-lib it", setFlags: ["adlib"], effects: { sanity: 4, board: -5 } },
    ]),
    N("signed", "Collette Cash", "You did. It was the Q3 forecast. It's now worth more than the forecast.", [
      { text: "Frame it", effects: { sanity: 2 } },
    ]),
  ),
  D("earnings",
    N("a", "Narrator", "The earnings deck. 34 slides. Slide 1 is just a photo of you in a jacket, lit dramatically.", [
      { text: "Dial into the earnings call", requireFlags: ["d3"], forbidFlags: ["earnings_done"], next: "q1" },
      { text: "Peek at the draft numbers", forbidFlags: ["d3"], next: "peek" },
      { text: "Admire the stock chart", requireFlags: ["earnings_done"], effects: { sanity: 3 } },
      bye,
    ]),
    N("peek", "Narrator", "The numbers are very large. Next quarter's are larger. Someone drew a rocket next to them in pen.", [
      { text: "Add a second rocket", effects: { sanity: 2 } },
    ]),
    N("q1", "Operator", "First question, Goldman Sacks: 'Is AI a bubble, and are you personally the bubble?'", [
      { text: "Demand is insane. Next question.", effects: { stock: 8, board: 2 }, next: "q2" },
      { text: "Every company will be an AI factory. Every human, a token.", effects: { stock: 5, reputation: -3 }, next: "q2" },
      { text: "Our 'compliant' chip is very... compliant.", requireFlags: ["export_loophole"], effects: { stock: 6, board: -5 }, next: "q2" },
      { text: "Gamers are back. We gave them cards.", requireFlags: ["gamers_appeased"], effects: { reputation: 6, stock: 2 }, next: "q2" },
    ]),
    N("q2", "Operator", "Final question: 'Will you ever change the jacket?'", [
      { text: "Never. The jacket is the moat.", setFlags: ["earnings_done"], effects: { stock: 4, reputation: 3 } },
      { text: "Guidance for next year: 'yes'.", requireFlags: ["guidance_raised"], setFlags: ["earnings_done", "earnings_moon"], effects: { stock: 12, board: -4 }, chirp: "Guidance: up. Jacket: on." },
      { text: "We'll see. Humble. Conservative. Ish.", requireFlags: ["guidance_sandbag"], setFlags: ["earnings_done"], effects: { board: 7, stock: 2 } },
      { text: "Gold. Every day now.", requireFlags: ["jacket_gold"], setFlags: ["earnings_done"], effects: { reputation: -3, stock: 3 } },
      { text: "Uh. Tokens? Tokens.", requireFlags: ["adlib"], setFlags: ["earnings_done", "earnings_flop"], effects: { stock: -10, sanity: 4 } },
    ]),
  ),
  D("gamer",
    N("a", "xX_FrameRate_Xx", "Bro. $2,000 for a graphics card?? I sold my car. My CAR had one of your chips in it!", [
      { text: "Free GPU for everyone in this lobby", forbidFlags: ["gamers_appeased", "gamers_mocked"], setFlags: ["gamers_appeased"], effects: { stock: -6, reputation: 10 } },
      { text: "Have you tried buying two? You'd save more.", forbidFlags: ["gamers_appeased", "gamers_mocked"], setFlags: ["gamers_mocked", "more_you_buy"], effects: { reputation: -9, stock: 3 } },
      { text: "We gave the new fan RGB. For you.", requireFlags: ["rgb_fan"], forbidFlags: ["gamers_appeased"], setFlags: ["gamers_appeased"], effects: { reputation: 6 } },
      { text: "Did YOU make that deepfake?", requireFlags: ["deepfake_exposed"], next: "fake" },
      { text: "Sign his graphics card instead", setFlags: ["signed_stuff"], effects: { sanity: 2, reputation: 3 }, next: "sign" },
    ]),
    N("fake", "xX_FrameRate_Xx", "...It was a protest art piece. Rendered on your own card. Which, honestly, proves how good it is?", [
      { text: "Hire him. That's talent.", setFlags: ["hired_faker", "gamers_appeased"], effects: { reputation: 8, board: -4 } },
      { text: "Ask him to post a correction", setFlags: ["correction"], effects: { reputation: 5 } },
    ]),
    N("sign", "xX_FrameRate_Xx", "You signed... my card. I can never install it now. It's an heirloom.", [
      { text: "The more you sign, the more you save", effects: { sanity: 2 } },
    ]),
  ),
  D("journalist",
    N("a", "Tabitha Leak", "Tabitha Leak, The Daily Leak. Is that you in the blurry parking-garage photo? Yes or no?", [
      { text: "No comment.", forbidFlags: ["press_handled"], setFlags: ["rumor_ignored", "press_handled"], effects: { reputation: -2, sanity: 2 } },
      { text: "Absolutely not. It's fake.", forbidFlags: ["press_handled", "deepfake_exposed"], setFlags: ["rumor_denied", "press_handled"], effects: { reputation: 3 } },
      { text: "My lawyers will be in touch.", forbidFlags: ["press_handled"], setFlags: ["rumor_sued", "press_handled"], effects: { board: 4, reputation: -7, sanity: -3 }, next: "sue" },
      { text: "Is that me? I wish I had that jawline.", forbidFlags: ["press_handled"], setFlags: ["rumor_joked", "press_handled"], effects: { reputation: 6, sanity: 3 } },
      { text: "Here's the forensic report. Run that.", requireFlags: ["deepfake_exposed"], forbidFlags: ["press_won"], setFlags: ["press_won"], effects: { reputation: 8, stock: 2 } },
      { text: "Any follow-up questions?", requireFlags: ["press_handled"], next: "follow" },
    ]),
    N("sue", "Tabitha Leak", "Suing a newspaper over nine pixels. Bold. That's tomorrow's headline, by the way."),
    N("follow", "Tabitha Leak", "Just one: is the jacket load-bearing? Our readers need to know.", [
      { text: "Structurally, yes", effects: { reputation: 3 } },
      { text: "Off the record: it's three jackets in a trenchcoat", effects: { sanity: 3 } },
    ]),
  ),
  D("commerce",
    N("a", "Agent Tariff", "Department of Commerce-ish. Your chips are too fast for some countries. Slow them down or stop selling.", [
      { text: "We will comply, sir.", forbidFlags: ["export_compliant", "export_loophole"], setFlags: ["export_compliant"], effects: { board: 6, stock: -6 } },
      { text: "What if the chip were... slightly slower?", forbidFlags: ["export_compliant", "export_loophole"], setFlags: ["export_loophole"], effects: { stock: 6, board: -4 } },
      { text: "Can I sign your badge?", setFlags: ["signed_stuff"], effects: { sanity: 3 }, next: "badge" },
    ]),
    N("badge", "Agent Tariff", "...Make it out to 'Agent Tariff, a big fan'. This changes nothing. Officially."),
  ),

  // ---------- Lab ----------
  D("eng",
    N("a", "Ray Tracer", "Chief, the new Blackwall chip runs hot. 'Cook an egg' hot. Gary literally cooked an egg. It's in your fridge.", [
      { text: "Demo it live, or pre-record?", requireFlags: ["d1"], forbidFlags: ["demo_decided"], next: "demo" },
      { text: "Can you trace where the blurry photo came from?", requireFlags: ["rumor_storm"], forbidFlags: ["deepfake_traced", "rumor_ignored"], next: "trace" },
      { text: "Results on the photo?", requireFlags: ["deepfake_traced"], forbidFlags: ["deepfake_exposed", "deepfake_secret"], next: "reveal" },
      { text: "Show me the egg setup", effects: { sanity: 3 } },
    ]),
    N("demo", "Ray Tracer", "Live is risky. Recorded is safe. Or we bolt on a bigger fan and make it RGB. Gamers love RGB.", [
      { text: "Live. Fortune favors the jacket.", setFlags: ["demo_live", "demo_decided"], effects: { stock: 4, sanity: -4 } },
      { text: "Pre-record it. No surprises.", setFlags: ["demo_recorded", "demo_decided"], effects: { board: 3, reputation: -2 } },
      { text: "Bigger fan. Make it RGB.", setFlags: ["rgb_fan", "demo_decided"], effects: { reputation: 5, stock: -2 } },
    ]),
    N("trace", "Ray Tracer", "I can run it through our deepfake detector. On our own GPUs. The irony is free.", [
      { text: "Do it.", setFlags: ["deepfake_traced"], costsTime: true, next: "running" },
      { text: "Leave it. Ignore the noise.", setFlags: ["rumor_ignored"], effects: { sanity: 3 } },
    ]),
    N("running", "Ray Tracer", "Running... the shadow has six fingers already. Check back with me soon."),
    N("reveal", "Ray Tracer", "It's AI. The parking garage is a render. Metadata points to a gamer meme account. Rendered on one of our cards. Rookie.", [
      { text: "Publish the proof", setFlags: ["deepfake_exposed"], effects: { reputation: 12, stock: 4 }, chirp: "That photo? AI-generated. We checked. On our own GPUs, which honestly is the real flex." },
      { text: "Keep it quiet. Let the story die alone.", setFlags: ["deepfake_secret"], effects: { sanity: 5, reputation: -2 } },
    ]),
  ),
  D("whiteboard",
    N("a", "Narrator", "Whiteboard: 'ROADMAP: Blackwall -> Rubbin -> Feynmann -> ???'", [
      { text: "Write 'Sentient toaster, 2027'", forbidFlags: ["roadmap_toaster"], setFlags: ["roadmap_toaster"], effects: { reputation: 3, stock: 3, board: -2 } },
      { text: "Erase it. Secrecy is a moat.", effects: { board: 3 } },
      { text: "Draw a jacket on it", effects: { sanity: 4 } },
    ]),
  ),

  // ---------- Stage ----------
  D("podium",
    N("a", "Narrator", "The podium. 18,000 seats. A screen the size of a city block. A single spotlight waiting for leather.", [
      { text: "Rehearse the keynote", requireFlags: ["d1"], forbidFlags: ["rehearsed"], setFlags: ["rehearsed"], effects: { sanity: -3, board: 4 }, costsTime: true, next: "reh" },
      { text: "Deliver the keynote", requireFlags: ["d2"], forbidFlags: ["keynote_done"], next: "k1" },
      { text: "Relive your keynote", requireFlags: ["keynote_done"], effects: { sanity: 2 } },
      { text: "Not now" },
    ]),
    N("reh", "Narrator", "You nail the 'accelerated computing' bit. The robot dog trips. Moe catches it. Nobody speaks of this."),
    N("k1", "Narrator", "Lights. 18,000 fans. Your jacket glints. How do you open?", [
      { text: "Unveil Blackwall: 'So fast it finished this keynote already.'", effects: { stock: 5 }, next: "k2" },
      { text: "Bring out the robot sidekick", requireFlags: ["robot_sidekick"], effects: { reputation: 8 }, next: "k2" },
      { text: "Address #JacketGate head-on", requireFlags: ["rumor_storm"], next: "k3" },
      { text: "Walk out with no jacket. Gasps.", requireFlags: ["jacket_none"], effects: { reputation: 6, stock: -4 }, next: "k2" },
    ]),
    N("k3", "Narrator", "'About that photo...' The arena goes silent. Someone drops a GPU.", [
      { text: "'It's not me. My jacket has better lighting.'", setFlags: ["rumor_joked"], effects: { reputation: 8 }, next: "k2" },
      { text: "'Anyway: 208 billion transistors.'", setFlags: ["rumor_ignored"], effects: { reputation: -2, stock: 2 }, next: "k2" },
      { text: "Put the forensic proof on the giant screen", requireFlags: ["deepfake_exposed"], setFlags: ["press_won"], effects: { reputation: 12, stock: 4 }, next: "k2" },
    ]),
    N("k2", "Narrator", "The crowd roars. Time for the closer.", [
      { text: "The rehearsed, perfect closer", requireFlags: ["rehearsed"], setFlags: ["keynote_done", "keynote_hit"], effects: { stock: 10, reputation: 6 }, chirp: "Thank you, everyone. The future is accelerated." },
      { text: "Live demo: the chip cooks an egg on stage", requireFlags: ["demo_live"], setFlags: ["keynote_done", "keynote_hit", "egg_demo"], effects: { stock: 12, reputation: 6, sanity: -3 } },
      { text: "'The more you buy, the more you save!'", setFlags: ["keynote_done", "more_you_buy"], effects: { stock: 8, reputation: -4 } },
      { text: "Wing it. Mumble about tokens for 20 minutes.", forbidFlags: ["rehearsed"], setFlags: ["keynote_done", "keynote_flop"], effects: { stock: -8, reputation: -5, sanity: -5 } },
    ]),
  ),
  D("stagemgr",
    N("a", "Steph Cue", "Rehearsal time! Teleprompter says 'accelerated computing' 94 times. Want to cut some?", [
      { text: "Cut nothing. Repetition is branding.", effects: { stock: 3 } },
      { text: "Add a robot sidekick", forbidFlags: ["robot_sidekick"], setFlags: ["robot_sidekick"], effects: { reputation: 4, sanity: -3 } },
      { text: "Add a bit about buying more to save more", setFlags: ["more_you_buy"], effects: { stock: 4, reputation: -2 } },
    ]),
  ),
  D("rival",
    N("a", "Dr. Lisa Shoe", "Nice jacket. Ours are cheaper and run cooler. Just like our chips.", [
      { text: "Truce? Share the stage. And maybe the market.", forbidFlags: ["rival_truce", "rival_roasted"], setFlags: ["rival_truce"], effects: { board: -3, reputation: 6 } },
      { text: "Roast her on Chirp", forbidFlags: ["rival_truce", "rival_roasted"], setFlags: ["rival_roasted"], effects: { reputation: -3, stock: 4 }, chirp: "Some chips run cool because nobody's using them." },
      { text: "Compliment her shoes. Sincerely.", effects: { sanity: 3, reputation: 1 } },
      { text: "Did you see #JacketGate?", requireFlags: ["rumor_storm"], next: "gate" },
    ]),
    N("gate", "Dr. Lisa Shoe", "Please. That photo is so blurry it could be me. Or a coat rack. Get a forensic team, cousin.", [
      { text: "...Cousin?", effects: { sanity: 2 } },
    ]),
  ),
  D("security",
    N("a", "Big Moe", "Arena's locked down. A guy tried to sneak in dressed as you. Third one today. Good jackets, though.", [
      { text: "Any threats before the keynote?", requireFlags: ["d2"], forbidFlags: ["keynote_done", "crowd_handled"], next: "crowd" },
      { text: "Paparazzi situation?", requireFlags: ["rumor_storm"], forbidFlags: ["paparazzi_blocked", "transparent"], next: "pap" },
      { text: "Carry on, Moe" },
    ]),
    N("crowd", "Big Moe", "18,000 nerds and one guy with a 'GPU POOR' sign. Want him out?", [
      { text: "Give him a front-row seat", setFlags: ["crowd_handled"], effects: { reputation: 5 } },
      { text: "Escort him out", setFlags: ["crowd_handled", "fan_ejected"], effects: { reputation: -5, sanity: 2 } },
    ]),
    N("pap", "Big Moe", "Twelve photographers. One drone. I can 'misplace' their batteries.", [
      { text: "Do it.", setFlags: ["paparazzi_blocked"], effects: { sanity: 4, reputation: -5 } },
      { text: "Let them in. Nothing to hide.", setFlags: ["transparent"], effects: { reputation: 5, sanity: -3 } },
    ]),
  ),

  // ---------- Studio ----------
  D("podcast",
    N("a", "Joe Rogaine", "Jensun! Welcome to the pod. Three hours, no edits. Ever tried elk jerky?", [
      { text: "Let's do it. Ask me anything.", forbidFlags: ["podcast_done"], costsTime: true, next: "q" },
      { text: "Round two?", requireFlags: ["podcast_done"], next: "again" },
      { text: "Rain check" },
    ]),
    N("q", "Joe Rogaine", "So. The photo. Was that you? And what is it with the jacket, man?", [
      { text: "The jacket is armor against bad quarters", setFlags: ["podcast_done"], effects: { reputation: 6, sanity: 4 }, next: "viral" },
      { text: "The photo is AI. Here's how deepfakes work, for two hours.", setFlags: ["podcast_done", "explained_ai"], effects: { reputation: 8, stock: 2, sanity: -2 }, next: "viral" },
      { text: "Let's talk about how the more you buy, the more you save", setFlags: ["podcast_done", "more_you_buy"], effects: { stock: 6, reputation: -3 }, next: "viral" },
    ]),
    N("viral", "Narrator", "The clip hits 40M views. Someone already made a remix. It slaps."),
    N("again", "Joe Rogaine", "Fans want a four-hour sequel. Just you, me, and a sensory deprivation tank.", [
      { text: "Maybe next quarter", effects: { sanity: 2 } },
    ]),
  ),
  D("camera",
    N("a", "Narrator", "A ring light and a camera. Perfect for content.", [
      { text: "Record a jacket unboxing. ASMR style.", forbidFlags: ["unboxing"], setFlags: ["unboxing"], effects: { reputation: 5, sanity: 3 }, chirp: "New video: unboxing my 48th leather jacket. Listen to that zipper." },
      { text: "Record a 'how to spot a deepfake' PSA", requireFlags: ["deepfake_exposed"], forbidFlags: ["psa"], setFlags: ["psa"], effects: { reputation: 6, board: 2 } },
      bye,
    ]),
  ),
];

const dialogues = Object.fromEntries(dialogueList.map((d) => [d.id, d]));

const look = {
  player: L("#e2b48c", "#2a2a2a", "#111111", "#1d1d1d", "jacket"),
  cat: L("#f0a860", "#f0a860", "#f0a860", "#d98a40", "none"),
  cfo: L("#f1c7a0", "#c9a36b", "#3c4a5c", "#2b2b2b", "glasses"),
  eng: L("#c68a5e", "#1f1a17", "#76b900", "#33393f", "headset"),
  gamer: L("#f6d3b3", "#6b3fa0", "#2b2b2b", "#3b3b6d", "hoodie"),
  journalist: L("#8d5a3b", "#111111", "#b33a3a", "#2a2a2a", "glasses"),
  commerce: L("#e8c4a0", "#5a4a3a", "#1f2e4a", "#1f2e4a", "tie"),
  stagemgr: L("#d9a77f", "#e05a2b", "#222222", "#555555", "headset"),
  rival: L("#e9c19c", "#1a1a1a", "#c0392b", "#222222", "none"),
  security: L("#6b4430", "#0d0d0d", "#0d0d0d", "#0d0d0d", "glasses"),
  podcast: L("#e0b08a", "#e0b08a", "#2d2d2d", "#4a4a3a", "headset"),
};

export const leatherJacket: Scenario = {
  id: "leather-jacket",
  title: "The Leather Jacket",
  ceo: "Jensun Hwang",
  company: "Novidia",
  tagline: "The more you buy, the more you save.",
  inspiredBy: "Inspired by the AI chip boom and a GPU maker's trillion-dollar run",
  cover: { bg: "#0b0f08", fg: "#76b900" },
  look: look.player,
  startRoom: "home",
  startX: 4,
  startZ: 6,
  startStats: { stock: 62, reputation: 55, board: 58, sanity: 52 },
  days: [
    {
      day: 1,
      title: "Day 1 · Keynote Eve",
      intro: "Novidia just became a $4 trillion company. Tomorrow is the keynote. Gamers are furious, engineers are frying eggs on prototypes, and the jacket must be chosen.",
      openingDialogueId: "open1",
      feed: [
        P("f1a", "Market Watcher", "@marketwatcher", "NOVIDIA HITS $4T. That's roughly one jacket per human on Earth.", 48200, 9100, true),
        P("f1b", "xX_FrameRate_Xx", "@framerate", "GPU prices are a war crime against my wallet. #GamersRiseUp", 31200, 7700),
        P("f1c", "AMB Official", "@amb_chips", "Reminder: our chips are cheaper. And cooler. Like, temperature-wise.", 12100, 2300, true),
        P("f1d", "Crypto Bro Kyle", "@kyle_hodl", "I am NOT the reason GPUs are sold out. I only have 400.", 2200, 310),
        P("f1e", "Leather Fan Club", "@jacketwatch", "Day 1,402 of tracking the jacket. Current status: on.", 9400, 1200),
        P("f1f", "Daily Leak", "@dailyleak", "Sources say tomorrow's keynote will include 'a surprise'. The surprise is probably a jacket.", 6100, 900, true),
      ],
      compose: [
        { id: "c1a", text: "The more you buy, the more you save.", effects: { stock: 5, reputation: -4 }, setFlags: ["more_you_buy"], replies: [
          P("r1a", "Econ Professor", "@econprof", "This is not how math works. Please stop.", 9100, 800),
          P("r1b", "Shareholder Sue", "@sue_invests", "It is how MY math works.", 4200, 300),
        ] },
        { id: "c1b", text: "To gamers: we hear you. More cards are coming.", effects: { reputation: 6, stock: -2 }, setFlags: ["gamer_promise"], replies: [
          P("r1c", "xX_FrameRate_Xx", "@framerate", "Screenshotting this. You're on notice, leather man.", 3100, 400),
        ] },
        { id: "c1c", text: "Tomorrow, everything accelerates.", effects: { stock: 4, sanity: -2 }, replies: [
          P("r1d", "Tech Bro", "@techbro", "Accelerate WHAT? Doesn't matter. Bought calls.", 5100, 600),
        ] },
        { id: "c1d", text: "Picking a jacket. Black, black, or black?", effects: { reputation: 4, sanity: 3 }, replies: [
          P("r1e", "Leather Fan Club", "@jacketwatch", "BLACK. This is the most important decision of the decade.", 12000, 2100),
        ] },
      ],
      objectives: ["Rehearse at the Keynote Arena podium", "Decide how to handle the GPU shortage", "Pick tomorrow's jacket"],
    },
    {
      day: 2,
      title: "Day 2 · The Keynote",
      intro: "Keynote day. New export rules land before breakfast, and a blurry 'parking garage' photo of someone in a leather jacket is going viral. Nobody knows who it is. Everyone has an opinion.",
      openingDialogueId: "open2",
      feed: [
        P("f2a", "Daily Leak", "@dailyleak", "EXCLUSIVE: Is THIS Jensun Hwang at 3am in a parking garage? (photo: 9 pixels) #JacketGate", 88000, 41000, true),
        P("f2b", "Deepfake Detective", "@pixelpeeper", "That 'photo' has a hand with six fingers and a shadow from two suns. Just saying.", 22000, 8800),
        P("f2c", "Policy Wonk", "@policywonk", "New export rules: chips above a certain speed need a permission slip.", 15000, 3900, true),
        P("f2d", "Market Watcher", "@marketwatcher", "NOVIDIA -3% pre-market on export news. Jacket sentiment: neutral.", 19000, 2500, true),
        P("f2e", "Keynote Hype", "@keynotehype", "Doors open at 1pm. 18,000 people. 1 jacket. Let's go.", 7700, 1100),
        P("f2f", "Joe Rogaine", "@joerogaine", "Jensun, come on the pod. Three hours. We'll figure out the photo together.", 30000, 5200, true),
        P("f2g", "Conspiracy Carl", "@carl_knows", "The briefcase contained 10,000 GPUs. In a briefcase. Think about it.", 4100, 2200),
      ],
      compose: [
        { id: "c2a", text: "That's not me. My jacket has way better lighting.", effects: { reputation: 7, sanity: 3 }, setFlags: ["rumor_joked"], replies: [
          P("r2a", "Leather Fan Club", "@jacketwatch", "Confirmed: the lapels are wrong. It's not him.", 15000, 3000),
          P("r2b", "Daily Leak", "@dailyleak", "Interesting that he didn't deny the briefcase.", 2100, 400, true),
        ] },
        { id: "c2b", text: "The photo is fake. Legal action is being considered.", effects: { board: 4, reputation: -4 }, setFlags: ["rumor_denied"], replies: [
          P("r2c", "Free Speech Fran", "@fran_speaks", "Threatening lawyers over a blurry JPEG? Streisand effect incoming.", 8000, 2500),
        ] },
        { id: "c2c", text: "Keynote in 3 hours. No briefcases, I promise.", effects: { reputation: 4, stock: 2 }, replies: [
          P("r2d", "Conspiracy Carl", "@carl_knows", "That's exactly what a briefcase guy would say.", 3300, 900),
        ] },
        { id: "c2d", text: "We will follow every export rule. Proudly. In leather.", effects: { board: 5, stock: -3 }, setFlags: ["public_compliance"], replies: [
          P("r2e", "Policy Wonk", "@policywonk", "Noted. We'll be checking. With a magnifying glass.", 2200, 300, true),
        ] },
      ],
      objectives: ["Deliver the keynote at the arena podium", "Handle the #JacketGate rumor", "Respond to the export ban"],
    },
    {
      day: 3,
      title: "Day 3 · Earnings Call",
      intro: "Earnings day. The numbers are huge, the expectations are bigger, and the rumor has upgraded itself to a blurry video. Time to land the plane. In leather.",
      openingDialogueId: "open3",
      feed: [
        P("f3a", "Market Watcher", "@marketwatcher", "Novidia reports after the bell. Options market pricing a move the size of Portugal.", 26000, 4400, true),
        P("f3b", "Daily Leak", "@dailyleak", "NEW: #JacketGate video surfaces. It is also blurry. Very blurry.", 41000, 15000, true),
        P("f3c", "Deepfake Detective", "@pixelpeeper", "The 'video' loops every 2 seconds and the jacket changes color. Please.", 18000, 6100),
        P("f3d", "xX_FrameRate_Xx", "@framerate", "If they announce a gamer card today I'll forgive everything. Probably.", 9000, 1300),
        P("f3e", "Hedge Fund Hal", "@hal_alpha", "If guidance isn't raised I'm selling my yacht's yacht.", 5200, 700),
        P("f3f", "AMB Official", "@amb_chips", "Good luck on earnings! (We mean it.) (Mostly.)", 7100, 900, true),
      ],
      compose: [
        { id: "c3a", text: "Earnings at 4. Jacket on. Let's go.", effects: { stock: 4, sanity: 2 }, replies: [
          P("r3a", "Hedge Fund Hal", "@hal_alpha", "Jacket on is bullish. Buying.", 6100, 800),
        ] },
        { id: "c3b", text: "That video is AI-generated. Here's our forensic report.", requireFlags: ["deepfake_exposed"], effects: { reputation: 8, stock: 3 }, setFlags: ["press_won"], replies: [
          P("r3b", "Deepfake Detective", "@pixelpeeper", "Told you all. Six fingers never lie.", 21000, 5000),
          P("r3c", "Daily Leak", "@dailyleak", "We are... updating our story.", 3000, 1100, true),
        ] },
        { id: "c3c", text: "To the gamers: we see you. A new card is coming, priced for humans.", effects: { reputation: 7, stock: -3 }, setFlags: ["gamers_appeased"], replies: [
          P("r3d", "xX_FrameRate_Xx", "@framerate", "...I'm not crying, my GPU fan is just loud.", 14000, 2600),
        ] },
        { id: "c3d", text: "I don't read blurry rumors. I read balance sheets.", effects: { board: 4, reputation: -2, sanity: 3 }, setFlags: ["rumor_ignored"], replies: [
          P("r3e", "Shareholder Sue", "@sue_invests", "This is the energy we need.", 3800, 400),
        ] },
      ],
      objectives: ["Run the earnings call (HQ slides)", "Settle #JacketGate for good", "Make peace with gamers or your rival"],
    },
  ],
  rooms: [
    {
      id: "home",
      name: "Jensun's Penthouse",
      w: 10,
      d: 8,
      theme: { floor: "#2b2b33", wall: "#16161c", accent: "#76b900" },
      props: [
        { kind: "lamp", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "tv", x: 4, z: 0, w: 2 },
        { kind: "window", x: 7, z: 0, w: 2 },
        { kind: "plant", x: 9, z: 0 },
        { kind: "bed", x: 0, z: 2, w: 2, d: 2, color: "#3a3a44" },
        { kind: "sofa", x: 3, z: 3, w: 3, color: "#202024" },
        { kind: "rug", x: 3, z: 4, w: 3, d: 2, color: "#76b900" },
        { kind: "kitchen", x: 8, z: 2, w: 2 },
        { kind: "fridge", x: 9, z: 3 },
        { kind: "bookshelf", x: 0, z: 7, w: 2, color: "#2a1d14" },
        { kind: "desk", x: 6, z: 7, w: 2 },
        { kind: "plant", x: 9, z: 7 },
      ],
      npcs: [
        { id: "pixel", name: "Pixel", role: "Chief Morale Officer (cat)", x: 7, z: 4, facing: "left", look: look.cat, dialogueId: "cat" },
      ],
      hotspots: [
        { id: "bed", x: 2, z: 2, label: "Sleep (end day)", action: { type: "sleep" } },
        { id: "laptop", x: 8, z: 7, label: "Laptop: open Chirp", action: { type: "phone" } },
        { id: "wardrobe", x: 2, z: 7, label: "Jacket closet", action: { type: "dialogue", dialogueId: "wardrobe" }, oncePerDay: true },
        { id: "fridge", x: 8, z: 3, label: "Raid the fridge", action: { type: "dialogue", dialogueId: "fridge" }, oncePerDay: true },
        { id: "tv", x: 5, z: 1, label: "Watch TV", action: { type: "dialogue", dialogueId: "tv" } },
      ],
      doors: [
        { x: 10, z: 5, to: "hq", toX: 0, toZ: 5, toFacing: "right", label: "To Novidia HQ" },
        { x: -1, z: 5, to: "studio", toX: 8, toZ: 3, toFacing: "left", label: "To the podcast studio" },
      ],
    },
    {
      id: "hq",
      name: "Novidia HQ",
      w: 12,
      d: 9,
      theme: { floor: "#1e2a1e", wall: "#0e150e", accent: "#76b900" },
      props: [
        { kind: "trophy", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "screen-wall", x: 4, z: 0, w: 3 },
        { kind: "window", x: 8, z: 0, w: 2 },
        { kind: "plant", x: 11, z: 0 },
        { kind: "desk", x: 1, z: 2, w: 2 },
        { kind: "gpu-tower", x: 9, z: 2 },
        { kind: "gpu-tower", x: 10, z: 2 },
        { kind: "rug", x: 4, z: 3, w: 3, d: 3, color: "#2f4a1f" },
        { kind: "sofa", x: 8, z: 7, w: 3 },
        { kind: "table", x: 1, z: 7, w: 2 },
        { kind: "plant", x: 0, z: 8 },
        { kind: "plant", x: 11, z: 8 },
        { kind: "lamp", x: 4, z: 8 },
      ],
      npcs: [
        { id: "cfo", name: "Collette Cash", role: "CFO", x: 1, z: 3, facing: "down", look: look.cfo, dialogueId: "cfo" },
        { id: "gamer", name: "xX_FrameRate_Xx", role: "Angry Gamer", x: 9, z: 5, facing: "left", look: look.gamer, dialogueId: "gamer", days: [1, 3], wander: 1 },
        { id: "journalist", name: "Tabitha Leak", role: "Reporter, The Daily Leak", x: 3, z: 6, facing: "right", look: look.journalist, dialogueId: "journalist", days: [2, 3] },
        { id: "commerce", name: "Agent Tariff", role: "Export Control Officer", x: 8, z: 4, facing: "left", look: look.commerce, dialogueId: "commerce", days: [2] },
      ],
      hotspots: [
        { id: "earnings", x: 5, z: 1, label: "Earnings slides", action: { type: "dialogue", dialogueId: "earnings" } },
      ],
      doors: [
        { x: -1, z: 5, to: "home", toX: 9, toZ: 5, toFacing: "left", label: "Home" },
        { x: 12, z: 4, to: "lab", toX: 0, toZ: 4, toFacing: "right", label: "To the GPU Lab" },
        { x: 6, z: 9, to: "stage", toX: 6, toZ: 8, toFacing: "up", label: "To the Keynote Arena" },
      ],
    },
    {
      id: "lab",
      name: "GPU Lab",
      w: 10,
      d: 8,
      theme: { floor: "#1a1f2b", wall: "#0b0f17", accent: "#00e0ff" },
      props: [
        { kind: "server-rack", x: 1, z: 0 },
        { kind: "server-rack", x: 2, z: 0 },
        { kind: "server-rack", x: 3, z: 0 },
        { kind: "gpu-tower", x: 6, z: 0 },
        { kind: "gpu-tower", x: 7, z: 0 },
        { kind: "lamp", x: 9, z: 0 },
        { kind: "whiteboard", x: 6, z: 3, w: 2 },
        { kind: "desk", x: 2, z: 5, w: 2 },
        { kind: "laptop", x: 4, z: 5 },
        { kind: "table", x: 7, z: 6, w: 2 },
        { kind: "plant", x: 0, z: 7 },
        { kind: "plant", x: 9, z: 7 },
      ],
      npcs: [
        { id: "ray", name: "Ray Tracer", role: "Chief Engineer", x: 3, z: 2, facing: "down", look: look.eng, dialogueId: "eng" },
      ],
      hotspots: [
        { id: "whiteboard", x: 6, z: 4, label: "Roadmap whiteboard", action: { type: "dialogue", dialogueId: "whiteboard" } },
      ],
      doors: [
        { x: -1, z: 4, to: "hq", toX: 11, toZ: 4, toFacing: "left", label: "Back to HQ" },
      ],
    },
    {
      id: "stage",
      name: "Keynote Arena",
      w: 12,
      d: 9,
      theme: { floor: "#121212", wall: "#050505", accent: "#76b900" },
      props: [
        { kind: "lamp", x: 0, z: 0 },
        { kind: "screen-wall", x: 2, z: 0, w: 8, color: "#76b900" },
        { kind: "lamp", x: 11, z: 0 },
        { kind: "podium", x: 6, z: 2 },
        { kind: "rug", x: 3, z: 4, w: 6, d: 2, color: "#1f1f1f" },
        { kind: "camera", x: 1, z: 5 },
        { kind: "camera", x: 10, z: 5 },
        { kind: "chair", x: 1, z: 7 },
        { kind: "chair", x: 2, z: 7 },
        { kind: "chair", x: 3, z: 7 },
        { kind: "chair", x: 4, z: 7 },
        { kind: "chair", x: 8, z: 7 },
        { kind: "chair", x: 9, z: 7 },
        { kind: "chair", x: 10, z: 7 },
      ],
      npcs: [
        { id: "steph", name: "Steph Cue", role: "Stage Manager", x: 8, z: 3, facing: "left", look: look.stagemgr, dialogueId: "stagemgr", days: [1] },
        { id: "lisa", name: "Dr. Lisa Shoe", role: "CEO of AMB (rival)", x: 9, z: 3, facing: "left", look: look.rival, dialogueId: "rival", days: [2, 3] },
        { id: "moe", name: "Big Moe", role: "Head of Security", x: 11, z: 6, facing: "left", look: look.security, dialogueId: "security" },
      ],
      hotspots: [
        { id: "podium", x: 5, z: 2, label: "Take the podium", action: { type: "dialogue", dialogueId: "podium" } },
      ],
      doors: [
        { x: 6, z: 9, to: "hq", toX: 6, toZ: 8, toFacing: "up", label: "Back to HQ" },
      ],
    },
    {
      id: "studio",
      name: "Podcast Studio",
      w: 9,
      d: 7,
      theme: { floor: "#3a2a20", wall: "#20140e", accent: "#d98e04" },
      props: [
        { kind: "plant", x: 0, z: 0 },
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "bookshelf", x: 5, z: 0, w: 2 },
        { kind: "lamp", x: 8, z: 0 },
        { kind: "table", x: 3, z: 3, w: 3 },
        { kind: "camera", x: 0, z: 5 },
        { kind: "rug", x: 3, z: 5, w: 3, color: "#5a3a22" },
        { kind: "sofa", x: 6, z: 6, w: 2 },
      ],
      npcs: [
        { id: "joe", name: "Joe Rogaine", role: "Podcast Host", x: 4, z: 2, facing: "down", look: look.podcast, dialogueId: "podcast", days: [2, 3] },
      ],
      hotspots: [
        { id: "camera", x: 1, z: 5, label: "Ring light & camera", action: { type: "dialogue", dialogueId: "camera" }, oncePerDay: true },
      ],
      doors: [
        { x: 9, z: 3, to: "home", toX: 0, toZ: 5, toFacing: "right", label: "Home" },
      ],
    },
  ],
  dialogues,
  endingAxes: [
    {
      id: "stock",
      bands: [
        { stat: "stock", min: 75, label: "Trillion-Dollar", line: "The stock goes so vertical that analysts start measuring it in jackets per share." },
        { stat: "stock", min: 45, label: "Range-Bound", line: "The stock does a respectable sideways shuffle, like a CEO avoiding a reporter." },
        { label: "Meme Stock", line: "Novidia becomes a meme stock, traded mostly by people who think GPU is a new cryptocurrency." },
      ],
    },
    {
      id: "reputation",
      bands: [
        { stat: "reputation", min: 70, label: "Folk Hero", line: "Fans tattoo the jacket on their forearms. One tattoos the earnings guidance." },
        { stat: "reputation", min: 40, label: "Polarizing", line: "Half of Chirp loves you, half wants a refund, and both halves bought your chips." },
        { label: "Supervillain", line: "Gamers now refer to you exclusively as 'The Leather Menace'." },
      ],
    },
    {
      id: "board",
      bands: [
        { stat: "board", min: 50, label: "Untouchable", line: "The board votes to make the jacket a permanent member." },
        { label: "On Thin Ice", line: "The board starts its meetings with 'So, about succession planning...'" },
      ],
    },
    {
      id: "sanity",
      bands: [
        { stat: "sanity", min: 45, label: "Zen", line: "You sleep eight hours, like a GPU in a well-ventilated rack." },
        { label: "Fried", line: "You now answer every question, including 'how are you?', with 'accelerated computing'." },
      ],
    },
    {
      id: "legacy",
      bands: [
        { flag: "deepfake_exposed+keynote_hit", label: "Jacket Immortal", line: "You beat a deepfake and nailed a keynote in one week. The jacket gets its own museum wing." },
        { flag: "rumor_sued+keynote_flop", label: "Courtroom Keynote", line: "Your next keynote is held in a courtroom. The judge asks if the jacket is a witness." },
        { flag: "jacket_none", label: "The Unjacketed", line: "History remembers the week you went jacketless. So does the jacket, and it is hurt." },
        { label: "Still in Leather", line: "Whatever happened, the jacket stayed on. Some say it is the real CEO." },
      ],
    },
    {
      // epilogue lines + display names for flags (not part of the ending combinatorics)
      id: "_epilogue",
      bands: [
        { flag: "deepfake_exposed", label: "Deepfake Buster", line: "Your forensic report becomes the internet's go-to guide for spotting six-fingered fakes." },
        { flag: "keynote_hit", label: "Keynote Legend", line: "The keynote is studied in business schools, mostly the part where the crowd chanted 'jacket'." },
        { flag: "export_loophole", label: "Loophole Artist", line: "Regulators publish a new rule written specifically about your 'compliant' chip." },
        { flag: "rumor_sued", label: "Litigator", line: "The lawsuit over nine pixels drags on for years. The pixels hire their own lawyer." },
        { flag: "gamers_appeased", label: "Gamer's Champion", line: "Gamers forgive you and name a speedrun category after your keynote." },
        { flag: "egg_demo", label: "Egg Chef", line: "The on-stage egg sells at auction for $2.4M." },
        { flag: "hired_faker", label: "Talent Scout", line: "The meme-maker you hired now runs Novidia's 'Definitely Real Photos' division." },
        { flag: "rival_truce", label: "Peacemaker", line: "You and Dr. Shoe co-host a charity LAN party. Nobody is sure who won." },
        { flag: "gamers_mocked", label: "Gamer Villain", line: "'Have you tried buying two?' is now printed on protest signs worldwide." },
      ],
    },
  ],
  signatureFlags: ["deepfake_exposed", "keynote_hit", "export_loophole", "rumor_sued", "gamers_appeased"],
};
