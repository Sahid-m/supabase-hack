import type { CharacterLook, Choice, ChirpPost, Dialogue, DialogueNode, Scenario } from "../types";

// "Bird Is the Word" - satire of a very public 2022 social-network acquisition.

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
    N("a", "Breaking News", "The $44B deal for Chirp has closed. Analysts call it 'the most expensive impulse buy since the Louisiana Purchase.'", [
      { text: "Walk into HQ carrying a sink. Let that sink in.", setFlags: ["carried_sink"], effects: { reputation: 6, sanity: 4, board: -4 }, chirp: "Entering Chirp HQ - let that sink in!", next: "b" },
      { text: "Walk in normally, like a CEO", effects: { board: 6, reputation: -3 }, next: "b" },
    ]),
    N("b", "Narrator", "Security asks why you have a sink. Then they realize who signs their checks now. They hold the door.", [
      { text: "First order of business: the bird is freed", effects: { reputation: 4 }, chirp: "the bird is freed" },
      { text: "First order of business: find the layoff spreadsheet", effects: { stock: 4, sanity: -3 } },
    ]),
  ),
  D("open2",
    N("a", "Breaking News", "A famous horror novelist chirps: 'Pay $20 for a blue check? No way.' Ten million people quote-chirp it.", [
      { text: "Reply: 'How about $8?'", setFlags: ["day2", "blue_check_8"], effects: { stock: 6, reputation: -6 }, chirp: "We need to pay the bills somehow! $8?", next: "b" },
      { text: "Make blue checks free for everyone", setFlags: ["day2", "blue_check_free"], effects: { reputation: 8, stock: -8 }, next: "b" },
      { text: "Offer the novelist a free check, privately", setFlags: ["day2"], effects: { board: 4, sanity: -2 }, next: "b" },
    ]),
    N("b", "Breaking News", "Also: advertisers are 'pausing spend.' A soda company, a car brand and a cereal mascot all left before breakfast.", []),
  ),
  D("open3",
    N("a", "Narrator", "3:07am. You sit bolt upright. The bird is too... bird. The company needs a single letter. Any letter.", [
      { text: "Y. Because why not.", setFlags: ["day3", "rebrand_y"], effects: { reputation: -6, sanity: 6, board: -6 }, chirp: "Soon we shall bid adieu to the bird. Y.", next: "b" },
      { text: "Run a poll at 3am instead", setFlags: ["day3", "poll_posted"], effects: { reputation: 4, sanity: -4 }, chirp: "Should Chirp become a single letter? Vox populi, vox dei.", next: "b" },
      { text: "Go back to sleep like a normal person", setFlags: ["day3"], effects: { sanity: 8, stock: -2 }, next: "b" },
    ]),
    N("b", "Breaking News", "Also: the server room is 'making a noise like a jet engine eating a kazoo.' Engineers (both of them) are concerned.", []),
  ),

  // ---------- NPCs ----------
  D("jake",
    N("a", "Jake Cal-a-Canis", "Bro. BRO. What are we doing today? I have ideas. All of them are polls. Some are podcasts about the polls.", [
      { text: "Who should I fire first?", forbidFlags: ["day2"], next: "fire" },
      { text: "Advertisers are fleeing. Ideas?", requireFlags: ["day2"], forbidFlags: ["day3"], next: "ads" },
      { text: "Is 'Y' a good company name?", requireFlags: ["day3"], next: "y" },
      bye,
    ]),
    N("fire", "Jake Cal-a-Canis", "Easy. Anyone who has ever said the word 'actually' in a meeting. That's... everyone. Hardcore mode!", [
      { text: "Make him Head of Polls (unpaid)", setFlags: ["jake_advisor"], effects: { sanity: 4, board: -4 } },
      { text: "Ignore him, he's just vibing", effects: { board: 3 } },
    ]),
    N("ads", "Jake Cal-a-Canis", "Simple. Replace advertisers with subscribers. Replace subscribers with fans. Replace fans with bots. Infinite loop!", [
      { text: "Chirp it as official strategy", effects: { reputation: -5, sanity: 3 }, chirp: "New business model: vibes. Subscribers welcome." },
      { text: "Gently mute Jake", effects: { sanity: 5 } },
    ]),
    N("y", "Jake Cal-a-Canis", "Y is the best letter. It's in 'yes' AND 'yikes.' Range, bro.", [
      { text: "Agreed. Lock it in.", setFlags: ["rebrand_y"], effects: { reputation: -4, sanity: 3 } },
      { text: "I need a second opinion that isn't yours", effects: { board: 3 } },
    ]),
  ),

  D("joel",
    N("a", "Joel Truthful", "Head of Trust & Safety. I have a 400-slide deck on content moderation. Also my resignation letter, just in case.", [
      { text: "Form a moderation council", forbidFlags: ["day2"], next: "council" },
      { text: "Moderation is just censorship with a lanyard", forbidFlags: ["day2"], next: "quit" },
      { text: "Fake verified brands are everywhere. Help!", requireFlags: ["day2"], next: "fakes" },
      bye,
    ]),
    N("council", "Joel Truthful", "A council! Diverse viewpoints! When does it meet?", [
      { text: "Soon. Very soon. (Never.)", setFlags: ["council_promised"], effects: { board: 6, reputation: 3, sanity: -2 } },
      { text: "It already met. It's me. I'm the council.", effects: { reputation: -5, sanity: 4 } },
    ]),
    N("quit", "Joel Truthful", "...I'll just leave this letter on the desk. Next to the sink.", [
      { text: "Wait, who does Trust & Safety now?", setFlags: ["trust_quit"], effects: { reputation: -8, sanity: -4, stock: -3 } },
    ]),
    N("fakes", "Joel Truthful", "A fake pharma account just promised free insulin. The real company's stock fell 4%. A verified fake you is tweeting cat facts.", [
      { text: "Ban all impostors, add 'parody' labels", setFlags: ["impostor_banned"], effects: { reputation: 6, board: 5, sanity: -4 }, costsTime: true },
      { text: "Comedy is now legal on Chirp!", setFlags: ["comedy_mode"], effects: { reputation: -6, sanity: 5, stock: -4 }, chirp: "Comedy is now legal on Chirp" },
    ]),
  ),

  D("spiro",
    N("a", "Spiro Gyra", "Your lawyer. I bill in six-minute increments, but for you I bill in 'chirps.' What did you post this time?", [
      { text: "Can I back out of the deal?", forbidFlags: ["day2"], next: "backout" },
      { text: "Advertisers are boycotting. Can I sue them?", requireFlags: ["day2"], next: "sue" },
      { text: "Can I trademark a single letter?", requireFlags: ["day3"], next: "letter" },
      bye,
    ]),
    N("backout", "Spiro Gyra", "You already bought it. You waived due diligence. You carried in a sink. The sink is, legally, exhibit A.", [
      { text: "Fine. Then we go hardcore.", effects: { sanity: -3, board: 4 } },
      { text: "Have the sink appraised", effects: { stock: -2, sanity: 4 } },
    ]),
    N("sue", "Spiro Gyra", "You can sue anyone. Whether you win is a different, more expensive question.", [
      { text: "Threaten a 'thermonuclear' lawsuit", setFlags: ["threatened_lawsuit"], effects: { reputation: -6, board: -4, sanity: 5 }, chirp: "Filing a thermonuclear lawsuit. Fission mailed." },
      { text: "Let's maybe not", effects: { board: 6, sanity: -2 } },
    ]),
    N("letter", "Spiro Gyra", "Several giant companies already hold trademarks on your letter. One of them makes software. One makes yogurt.", [
      { text: "Negotiate with the yogurt people", setFlags: ["yogurt_deal"], effects: { stock: 3, sanity: -3 }, costsTime: true },
      { text: "Ship it anyway", effects: { board: -5, reputation: -2, sanity: 3 } },
    ]),
  ),

  D("rahul",
    N("a", "Rahul & Johnson", "We're two senior engineers who were JUST laid off! Carrying our box! Please, take photos of our box!", [
      { text: "Weird, I don't remember firing you", next: "who" },
      { text: "Hire them back on the spot", setFlags: ["pranksters_hired"], effects: { reputation: -6, sanity: 6 }, next: "hired" },
      bye,
    ]),
    N("who", "Rahul & Johnson", "Names are Rahul Ligman and Johnson Ligman. Cousins. Both in charge of... the blockchain. The Chirp blockchain.", [
      { text: "Laugh along. Respect the bit.", setFlags: ["respected_bit"], effects: { reputation: 6, sanity: 4 } },
      { text: "Have security escort the box out", effects: { board: 3, reputation: -3 } },
    ]),
    N("hired", "Narrator", "Twelve news outlets report that you rehired two fired engineers who never worked here. You call it 'a talent pipeline.'", []),
  ),

  D("impostor",
    N("a", "Not-Elon (Verified)", "Hi, I'm you! I paid $8, so it's official. I just announced free cars for everyone. Engagement is incredible.", [
      { text: "That is impersonation. Banned.", setFlags: ["impostor_banned"], effects: { reputation: 4, board: 4, sanity: -3 } },
      { text: "Honestly? You're funnier than me.", setFlags: ["impostor_joined"], effects: { reputation: 6, stock: -6, sanity: 5 }, next: "joined" },
      { text: "Who's the real me? (Existential crisis)", effects: { sanity: -8 }, costsTime: true },
    ]),
    N("joined", "Not-Elon (Verified)", "Great, I'll take the 3am shift. You get some sleep. I'll be you.", [
      { text: "Deal", effects: { sanity: 6, board: -6 } },
    ]),
  ),

  D("brandy",
    N("a", "Brandy Safety", "Head of Ad Sales. Clients want 'brand safety.' Last night our top trending topic was 'is the CEO OK.'", [
      { text: "Beg them on a Zoom call", forbidFlags: ["day3"], next: "beg" },
      { text: "Tell them to go away, on stage", forbidFlags: ["day3"], next: "away" },
      { text: "Will advertisers like 'Y'?", requireFlags: ["day3"], next: "y" },
      bye,
    ]),
    N("beg", "Brandy Safety", "The cereal mascot says he'll return if you stop replying 'concerning' to strangers at 3am.", [
      { text: "Promise. Pinky promise.", setFlags: ["advertisers_begged"], effects: { stock: 8, sanity: -6, reputation: 3 }, costsTime: true },
      { text: "Counteroffer: they pay $8", effects: { stock: -4, reputation: -4, sanity: 3 } },
    ]),
    N("away", "Narrator", "At a conference you tell advertisers to go away, more colorfully. The crowd gasps. The cereal mascot faints.", [
      { text: "No regrets", setFlags: ["advertisers_told_off"], effects: { stock: -12, reputation: -4, sanity: 8 }, chirp: "Advertisers can see themselves out. Freedom isn't cheap." },
      { text: "Some regrets", setFlags: ["advertisers_told_off"], effects: { stock: -8, sanity: -2 } },
    ]),
    N("y", "Brandy Safety", "Our biggest remaining advertiser sells survival buckets. They love it. Everyone else asked if 'Y' is a typo.", [
      { text: "Pitch 'Y' as a lifestyle", effects: { stock: 3, reputation: -3 } },
      { text: "Ask her to stay, please", setFlags: ["brandy_stayed"], effects: { board: 5, sanity: 2 } },
    ]),
  ),

  D("steve",
    N("a", "Sleepy Steve", "Senior engineer, 9 years. I chirped that your 'the app is slow' theory is wrong. Respectfully. With diagrams.", [
      { text: "Fire him. Publicly.", setFlags: ["steve_fired"], effects: { reputation: -8, sanity: 4, board: -3 }, chirp: "He's fired." },
      { text: "Ask him to explain the diagrams", next: "explain", costsTime: true },
      { text: "Make him print his code for review", setFlags: ["code_review_printed"], next: "print" },
    ]),
    N("explain", "Sleepy Steve", "The app is slow because of 1,200 microservices you call 'bloat.' Turning them off will break login.", [
      { text: "Promote him. Keep login.", setFlags: ["steve_promoted"], effects: { board: 6, stock: 4, sanity: -3 } },
      { text: "Turn off the microservices anyway", setFlags: ["microservices_off"], effects: { stock: -5, sanity: 5 } },
    ]),
    N("print", "Narrator", "Steve prints 50 pages of code. Then 500. The printer catches a mild fire. Code review: inconclusive.", []),
  ),

  D("rack",
    N("a", "Rack Daniels", "Server room lead. These racks are my children. Please stop pointing at them and saying 'expensive.'", [
      { text: "Move servers out of the old data center ourselves", forbidFlags: ["day3"], next: "move" },
      { text: "Why is it so LOUD in here?", requireFlags: ["day3"], next: "melt" },
      bye,
    ]),
    N("move", "Rack Daniels", "Ourselves? In a rented truck? With pocket knives to unscrew floor panels? That's... not a procedure.", [
      { text: "Grab a pocket knife. Let's roll.", setFlags: ["server_moved_self"], effects: { stock: 4, sanity: -8, board: -4 }, costsTime: true },
      { text: "Fine, do it properly over six months", effects: { board: 5, stock: -2 } },
    ]),
    N("melt", "Rack Daniels", "We cut 80% of the people who knew how this works. The remaining 20% is me. The racks are making whale noises.", [
      { text: "All-nighter. Order pizza. Fix it.", setFlags: ["server_saved"], effects: { stock: 8, sanity: -12, board: 4 }, costsTime: true },
      { text: "Chirp: 'Chirp is faster than ever!'", setFlags: ["server_melted"], effects: { reputation: -10, stock: -8, sanity: 4 }, chirp: "Chirp is faster than ever! Usage at all-time high." },
      { text: "Rate-limit everyone to 600 posts a day", setFlags: ["rate_limited"], effects: { reputation: -6, stock: 3 } },
    ]),
  ),

  D("pat",
    N("a", "Pixel Pat", "Brand designer. I have 72 hours to replace a beloved bird with a letter. I've had 4 coffees and a vision.", [
      { text: "Make it 'Y'. Black and white. Brutal.", forbidFlags: ["rebrand_y"], setFlags: ["rebrand_y"], effects: { reputation: -5, sanity: 4 } },
      { text: "Show me the 'Y' concepts", requireFlags: ["rebrand_y"], next: "concepts" },
      { text: "Actually... keep the bird", setFlags: ["rebrand_kept"], clearFlags: ["rebrand_y"], effects: { reputation: 8, board: 4, sanity: -3 } },
      bye,
    ]),
    N("concepts", "Pixel Pat", "Option A: a Y. Option B: a Y, but sadder. Option C: a giant flashing Y on the roof that neighbors will report.", [
      { text: "Option C, obviously", setFlags: ["sign_blinking"], effects: { reputation: -4, sanity: 6, board: -3 } },
      { text: "Option A. Tasteful.", effects: { board: 4 } },
    ]),
  ),

  // ---------- Hotspots ----------
  D("sink",
    N("a", "Narrator", "A porcelain sink. Emotionally load-bearing. It has been in more photos than most of your executives.", [
      { text: "Chirp a sink photo", effects: { reputation: 3, sanity: 3 }, chirp: "Let that sink in (again)" },
      { text: "Install it in the CEO bathroom", forbidFlags: ["day2"], setFlags: ["sink_installed"], effects: { sanity: 5 }, costsTime: true },
      { text: "Sell it as an NFT", requireFlags: ["day2"], effects: { stock: 2, reputation: -4 } },
      bye,
    ]),
  ),
  D("spreadsheet",
    N("a", "Narrator", "The Layoff Spreadsheet. 7,500 rows. One column says 'vibe.' You hover over the button marked 'DO IT.'", [
      { text: "Cut half the company tonight", forbidFlags: ["fired_half", "fired_most", "kept_staff"], setFlags: ["fired_half"], effects: { stock: 8, reputation: -8, board: 4, sanity: -4 }, costsTime: true },
      { text: "Cut 80%. Hardcore or nothing.", forbidFlags: ["fired_half", "fired_most", "kept_staff"], setFlags: ["fired_most"], effects: { stock: 12, reputation: -14, board: -4, sanity: -6 }, costsTime: true },
      { text: "Keep everyone, cut the snack budget", forbidFlags: ["fired_half", "fired_most", "kept_staff"], setFlags: ["kept_staff"], effects: { reputation: 8, stock: -10, board: -6 } },
      { text: "Close the spreadsheet", effects: { sanity: 2 } },
    ]),
  ),
  D("printer",
    N("a", "Narrator", "The office printer. It hums ominously. It has seen code reviews. It has seen things.", [
      { text: "Email everyone: 'Extremely hardcore or leave'", forbidFlags: ["hardcore_email"], setFlags: ["hardcore_email"], effects: { stock: 5, reputation: -6, sanity: -3 }, next: "hardcore" },
      { text: "Print a poll ballot for the office", effects: { sanity: 3 } },
      bye,
    ]),
    N("hardcore", "Narrator", "Employees must click 'Yes' by 5pm to stay. Hundreds click 'No.' Several click 'Reply All.' The printer weeps.", []),
  ),
  D("plug",
    N("a", "Narrator", "A big red lever labeled 'DO NOT PULL - LOAD BALANCER.' Someone has added a sticky note: 'seriously.'", [
      { text: "Pull it. What's the worst that could happen?", requireFlags: ["day3"], setFlags: ["server_melted"], effects: { stock: -10, sanity: 6, reputation: -6 } },
      { text: "Leave it. Respect the sticky note.", effects: { board: 3, sanity: 2 } },
    ]),
  ),
  D("logo",
    N("a", "Narrator", "A covered easel. Underneath: the future of the brand. Or a sketch of a very tired bird.", [
      { text: "Unveil the 'Y' live on Chirp", requireFlags: ["rebrand_y"], setFlags: ["logo_unveiled"], effects: { reputation: -3, sanity: 5 }, chirp: "Y." },
      { text: "Paint over the bird on the HQ sign yourself", requireFlags: ["day3"], setFlags: ["sign_painted"], effects: { sanity: 4, board: -5 }, costsTime: true },
      bye,
    ]),
  ),
];

export const birdApp: Scenario = {
  id: "bird-app",
  title: "Bird Is the Word",
  ceo: "Elon Mask",
  company: "Chirp",
  tagline: "You bought the bird app. Now the bird app owns you.",
  inspiredBy: "Inspired by the widely reported 2022 takeover of a social network",
  cover: { bg: "#0f1419", fg: "#1d9bf0" },
  look: L("#f1c9a8", "#4a3a2c", "#111111", "#2a2a2e", "jacket"),
  startRoom: "home",
  startX: 4,
  startZ: 4,
  startStats: { stock: 55, reputation: 55, board: 60, sanity: 58 },
  days: [
    {
      day: 1,
      title: "Day 1 · Let That Sink In",
      intro: "You own Chirp. You have a sink, a spreadsheet, and the burning conviction that you know how servers work.",
      openingDialogueId: "open1",
      feed: [
        P("b1", "Chirp News", "@chirpnews", "BREAKING: Chirp acquired for $44 billion. Bird reportedly 'nervous.'", 52000, 18000, true),
        P("b2", "Tech Pundit", "@hottakes", "Prediction: by Friday he will have run at least four polls about running polls.", 8100, 900),
        P("b3", "Doge Fan 4ever", "@muchwow", "finally a CEO who posts at 3am like the rest of us", 22000, 3100),
        P("b4", "Ex-Engineer", "@formerlychirp", "Just got an email titled 'Thank you.' It is never good when an email is titled 'Thank you.'", 41000, 9000),
        P("b5", "Sink Manufacturer", "@sinkcorp", "Whoever is carrying our product into that building: thank you for the free marketing.", 30000, 7000, true),
        P("b6", "Meme Lord", "@memeorama", "[image: a sink wearing a tiny crown]", 64000, 21000),
      ],
      compose: [
        { id: "b1c1", text: "the bird is freed", effects: { reputation: 5, board: -2 }, replies: [P("r1", "Free Speech Fan", "@speechy", "LETS GO", 900, 40)] },
        { id: "b1c2", text: "Comedy is now legal on Chirp. Also, hiring: hardcore only.", effects: { reputation: -3, sanity: 4 }, replies: [P("r2", "HR Department", "@chirphr", "please do not post HR policy as a joke", 4000, 300)] },
        { id: "b1c3", text: "Poll: should I fire the people who wrote the algorithm? Yes / Also yes", effects: { stock: 3, reputation: -5 }, setFlags: ["poll_posted"], replies: [P("r3", "The Algorithm", "@algo", "I can see this post. I'm choosing not to show it.", 12000, 2000)] },
        { id: "b1c4", text: "Let that sink in.", requireFlags: ["carried_sink"], effects: { reputation: 4, sanity: 3 }, replies: [P("r4", "Plumber Weekly", "@plumbweekly", "we have questions about the installation", 3000, 200)] },
      ],
      objectives: ["Decide the fate of the layoff spreadsheet (Engineering)", "Meet Trust & Safety before they quit", "Deal with the guy who corrected you on Chirp"],
    },
    {
      day: 2,
      title: "Day 2 · Eight Dollars of Chaos",
      intro: "Blue checks are for sale. So, apparently, is everyone's identity. Advertisers are speed-walking toward the exits.",
      openingDialogueId: "open2",
      feed: [
        P("b7", "Insulin Co (Verified)", "@insulin_co_real", "We are pleased to announce insulin is now free. (paid $8 for this check)", 120000, 50000, true),
        P("b8", "Real Insulin Co", "@insulinco", "We would like to clarify that the above account is not us. Stock -4%.", 30000, 8000, true),
        P("b9", "Not Elon", "@eIonmask", "I am the real one. Free cars for everyone. Verified. Look at the check.", 98000, 40000, true),
        P("b10", "Cereal Mascot", "@crunchyboi", "We are pausing all advertising on Chirp until we feel less like a war zone.", 15000, 2000, true),
        P("b11", "Horror Novelist", "@scaryauthor", "I said $20 was too much. I did NOT mean please negotiate with me in public.", 77000, 12000, true),
        P("b12", "Meme Lord", "@memeorama", "[image: blue check sticker on a banana, captioned '$8']", 55000, 19000),
      ],
      compose: [
        { id: "b2c1", text: "Accounts doing impersonations without 'parody' will be suspended. Comedy still legal. Mostly.", effects: { board: 5, reputation: 2 }, setFlags: ["impostor_banned"], replies: [P("r5", "Comedian", "@standupguy", "comedy has never been less legal", 6000, 800)] },
        { id: "b2c2", text: "Advertisers leaving is fine. Subscribers are the future. Buy a check. Please.", effects: { stock: -4, sanity: 3 }, replies: [P("r6", "Finance Bro", "@bullmarket", "this is either genius or a cry for help", 9000, 1000)] },
        { id: "b2c3", text: "Poll: should blue checks cost $8, $20, or one (1) heartfelt apology?", effects: { reputation: 4, stock: -2 }, replies: [P("r7", "Apology Bot", "@sorrybot", "voted apology. can I get a refund on my $8", 3000, 200)] },
        { id: "b2c4", text: "the impostor is honestly pretty good at this", requireFlags: ["impostor_joined"], effects: { reputation: 6, board: -6 }, replies: [P("r8", "Not Elon", "@eIonmask", "thank you, me", 40000, 9000, true)] },
      ],
      objectives: ["Talk to Ad Sales before the cereal mascot leaves forever", "Handle the verified impostor in the lobby", "Get legal advice you will probably ignore"],
    },
    {
      day: 3,
      title: "Day 3 · Y Not",
      intro: "A rebrand is coming, the servers are screaming, and you have posted 41 times since midnight.",
      openingDialogueId: "open3",
      feed: [
        P("b13", "Brand Expert", "@brandguru", "Replacing a globally recognized bird with one letter is a bold strategy. I'm told 'bold' is legally different from 'bad.'", 28000, 6000, true),
        P("b14", "Neighbor", "@sanfran_neighbor", "There is a giant flashing sign on the building next door and I have not slept in 2 days", 46000, 11000),
        P("b15", "Status Page", "@chirpstatus", "We are aware some users can't load posts. Or the app. Or the concept of the internet.", 60000, 15000, true),
        P("b16", "Doge Fan 4ever", "@muchwow", "Y? because. that's the tweet. the Y-eet?", 13000, 1800),
        P("b17", "Yogurt Brand", "@yogurtco", "Just a reminder that we've owned this letter since 1974.", 34000, 9000, true),
        P("b18", "Meme Lord", "@memeorama", "[image: bird packing a tiny suitcase]", 91000, 33000),
      ],
      compose: [
        { id: "b3c1", text: "Poll: should I step down as head of Chirp? I will abide by the results.", effects: { reputation: 6, board: 8, sanity: -6 }, setFlags: ["poll_resign"], replies: [P("r9", "57.5% of Voters", "@pollresults", "Yes.", 170000, 60000)] },
        { id: "b3c2", text: "Y.", requireFlags: ["rebrand_y"], effects: { reputation: -4, sanity: 6 }, replies: [P("r10", "Everyone", "@everyone", "why", 50000, 10000)] },
        { id: "b3c3", text: "Engineering is working hard. Chirp is faster than ever. (pls stop clicking things)", effects: { stock: 2, reputation: -4 }, replies: [P("r11", "Rack Daniels", "@rackd", "please stop telling people to click things", 7000, 900)] },
        { id: "b3c4", text: "Honestly, I miss the bird.", forbidFlags: ["rebrand_y"], effects: { reputation: 8, board: 3 }, replies: [P("r12", "The Bird", "@thebird", "chirp", 200000, 80000)] },
      ],
      objectives: ["Decide on the rebrand in the Brand Studio", "Save (or 'save') the server room", "Survive investors, advertisers and the yogurt company"],
    },
  ],
  rooms: [
    {
      id: "home",
      name: "Guest Room (Slept at the Office)",
      w: 10,
      d: 8,
      theme: { floor: "#2b2f36", wall: "#3a404a", accent: "#1d9bf0" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "window", x: 5, z: 0, w: 2 },
        { kind: "plant", x: 9, z: 0 },
        { kind: "lamp", x: 0, z: 1 },
        { kind: "bed", x: 0, z: 2, w: 2, d: 3 },
        { kind: "desk", x: 6, z: 1, w: 2 },
        { kind: "rug", x: 3, z: 3, w: 4, d: 3 },
        { kind: "sofa", x: 6, z: 6, w: 3 },
        { kind: "plant", x: 0, z: 7 },
        { kind: "fridge", x: 9, z: 7 },
      ],
      npcs: [
        { id: "jake", name: "Jake Cal-a-Canis", role: "Hype Friend, Unpaid Advisor", x: 4, z: 6, facing: "up", look: L("#eac3a0", "#8a8a8a", "#3b5998", "#1e1e1e", "glasses"), dialogueId: "jake", wander: 1 },
      ],
      hotspots: [
        { id: "bed", x: 2, z: 3, label: "Sleep (end day)", action: { type: "sleep" } },
        { id: "laptop", x: 5, z: 1, label: "Open Chirp", action: { type: "phone" } },
        { id: "sink", x: 1, z: 6, label: "Inspect the sink", action: { type: "dialogue", dialogueId: "sink" }, oncePerDay: true },
      ],
      doors: [{ x: 10, z: 4, to: "hq", toX: 0, toZ: 4, toFacing: "right", label: "To Chirp HQ" }],
    },
    {
      id: "hq",
      name: "Chirp HQ Lobby",
      w: 12,
      d: 9,
      theme: { floor: "#e8eef3", wall: "#1d9bf0", accent: "#0f1419" },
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
        { kind: "plant", x: 11, z: 8 },
      ],
      npcs: [
        { id: "joel", name: "Joel Truthful", role: "Head of Trust & Safety", x: 2, z: 3, facing: "down", look: L("#f0d0b0", "#2a2a2a", "#7a8a99", "#2f3a46", "glasses"), dialogueId: "joel", days: [1, 2] },
        { id: "spiro", name: "Spiro Gyra", role: "Personal Lawyer", x: 9, z: 3, facing: "down", look: L("#d9b08c", "#1a1a1a", "#1f2a44", "#1f2a44", "tie"), dialogueId: "spiro" },
        { id: "rahul", name: "Rahul & Johnson", role: "Definitely Real Laid-off Engineers", x: 5, z: 7, facing: "up", look: L("#c68e64", "#151515", "#f5f5f5", "#3a6ea5", "cap"), dialogueId: "rahul", days: [1] },
        { id: "impostor", name: "Not-Elon (Verified)", role: "Impostor With a Blue Check", x: 3, z: 7, facing: "up", look: L("#f1c9a8", "#4a3a2c", "#1d9bf0", "#2a2a2e", "jacket"), dialogueId: "impostor", days: [2] },
        { id: "brandy", name: "Brandy Safety", role: "Head of Ad Sales", x: 8, z: 7, facing: "up", look: L("#f3d5c0", "#c9a14a", "#c0392b", "#222222", "none"), dialogueId: "brandy", days: [2, 3] },
      ],
      hotspots: [
        { id: "printer", x: 10, z: 2, label: "Use the printer", action: { type: "dialogue", dialogueId: "printer" }, oncePerDay: true },
      ],
      doors: [
        { x: -1, z: 4, to: "home", toX: 9, toZ: 4, toFacing: "left", label: "To the guest room" },
        { x: 12, z: 4, to: "server", toX: 0, toZ: 4, toFacing: "right", label: "To the server room" },
        { x: 6, z: 9, to: "eng", toX: 5, toZ: 0, toFacing: "down", label: "To Engineering" },
        { x: 6, z: -1, to: "studio", toX: 4, toZ: 6, toFacing: "up", label: "To the Brand Studio" },
      ],
    },
    {
      id: "eng",
      name: "Engineering Floor (Mostly Empty)",
      w: 10,
      d: 8,
      theme: { floor: "#3b3f46", wall: "#5a6270", accent: "#1d9bf0" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "window", x: 7, z: 0, w: 2 },
        { kind: "desk", x: 1, z: 2, w: 2 },
        { kind: "desk", x: 7, z: 2, w: 2 },
        { kind: "desk", x: 1, z: 5, w: 2 },
        { kind: "desk", x: 7, z: 5, w: 2 },
        { kind: "gpu-tower", x: 0, z: 7 },
        { kind: "whiteboard", x: 3, z: 7 },
        { kind: "plant", x: 9, z: 7 },
        { kind: "rug", x: 4, z: 3, w: 3, d: 2 },
      ],
      npcs: [
        { id: "steve", name: "Sleepy Steve", role: "Senior Engineer, Corrected You", x: 3, z: 3, facing: "right", look: L("#e0b48f", "#6b4226", "#556b2f", "#2a2a2a", "hoodie"), dialogueId: "steve", days: [1, 2] },
      ],
      hotspots: [
        { id: "spreadsheet", x: 8, z: 4, label: "Open the layoff spreadsheet", action: { type: "dialogue", dialogueId: "spreadsheet" } },
      ],
      doors: [{ x: 5, z: -1, to: "hq", toX: 6, toZ: 8, toFacing: "up", label: "To the lobby" }],
    },
    {
      id: "server",
      name: "Server Room",
      w: 10,
      d: 8,
      theme: { floor: "#1b1f24", wall: "#22303c", accent: "#00e0ff" },
      props: [
        { kind: "lamp", x: 0, z: 0 },
        { kind: "server-rack", x: 2, z: 1, d: 2 },
        { kind: "server-rack", x: 4, z: 1, d: 2 },
        { kind: "server-rack", x: 6, z: 1, d: 2 },
        { kind: "server-rack", x: 8, z: 1, d: 2 },
        { kind: "server-rack", x: 2, z: 6 },
        { kind: "server-rack", x: 4, z: 6 },
        { kind: "server-rack", x: 6, z: 6 },
        { kind: "server-rack", x: 8, z: 6 },
        { kind: "screen-wall", x: 3, z: 0, w: 3 },
      ],
      npcs: [
        { id: "rack", name: "Rack Daniels", role: "Server Room Lead (Last One Left)", x: 3, z: 3, facing: "down", look: L("#8d5a3b", "#111111", "#333333", "#4a4a4a", "headset"), dialogueId: "rack" },
      ],
      hotspots: [
        { id: "plug", x: 9, z: 4, label: "Inspect the big red lever", action: { type: "dialogue", dialogueId: "plug" } },
      ],
      doors: [{ x: -1, z: 4, to: "hq", toX: 11, toZ: 4, toFacing: "left", label: "To the lobby" }],
    },
    {
      id: "studio",
      name: "Brand Studio",
      w: 9,
      d: 7,
      theme: { floor: "#f4f4f4", wall: "#111111", accent: "#ffffff" },
      props: [
        { kind: "window", x: 1, z: 0, w: 2 },
        { kind: "screen-wall", x: 3, z: 0, w: 3 },
        { kind: "window", x: 6, z: 0, w: 2 },
        { kind: "camera", x: 1, z: 4 },
        { kind: "whiteboard", x: 7, z: 2 },
        { kind: "rug", x: 3, z: 3, w: 3, d: 2 },
        { kind: "plant", x: 0, z: 6 },
        { kind: "lamp", x: 8, z: 6 },
      ],
      npcs: [
        { id: "pat", name: "Pixel Pat", role: "Brand Designer, 4 Coffees Deep", x: 6, z: 4, facing: "left", look: L("#f7d9c4", "#d94f8a", "#ffffff", "#111111", "glasses"), dialogueId: "pat", days: [3] },
      ],
      hotspots: [
        { id: "logo", x: 4, z: 1, label: "Look under the easel cover", action: { type: "dialogue", dialogueId: "logo" } },
      ],
      doors: [{ x: 4, z: 7, to: "hq", toX: 6, toZ: 0, toFacing: "down", label: "To the lobby" }],
    },
  ],
  dialogues: Object.fromEntries(dialogueList.map((d) => [d.id, d])),
  endingAxes: [
    {
      id: "stock",
      bands: [
        { stat: "stock", min: 70, label: "Valuation Rebound", line: "Somehow the company is worth more than you paid, if you squint and use your own math." },
        { stat: "stock", min: 40, label: "Underwater, Breathing", line: "Your bankers mark the deal down 'only' by half and call it a win." },
        { label: "Bird Seed", line: "The company is now valued at roughly one sink plus shipping." },
      ],
    },
    {
      id: "reputation",
      bands: [
        { stat: "reputation", min: 70, label: "Main Character (Good)", line: "Even your critics admit the memes were excellent." },
        { stat: "reputation", min: 40, label: "Ratioed but Alive", line: "You are the most-replied-to person on Earth, which is not the same as liked." },
        { label: "Community Noted", line: "Every one of your posts now ships with a helpful context box written by strangers." },
      ],
    },
    {
      id: "board",
      bands: [
        { stat: "board", min: 65, label: "Investors Still Pick Up", line: "Your co-investors still take your calls, mostly to ask about the sink." },
        { stat: "board", min: 35, label: "Group Chat Muted", line: "The investor group chat has a new name, and you were not consulted." },
        { label: "Poll Says Go", line: "Your own backers start a poll about you. It is not close." },
      ],
    },
    {
      id: "sanity",
      bands: [
        { stat: "sanity", min: 65, label: "Slept Eight Hours", line: "You discover sleep and briefly consider buying it." },
        { stat: "sanity", min: 35, label: "3am Poster", line: "You keep posting at 3am, but now with slightly fewer typos." },
        { label: "Fully Online", line: "You no longer distinguish between reality and your mentions." },
      ],
    },
    {
      id: "fate",
      bands: [
        { flag: "poll_resign", label: "Resigned by Poll", line: "You stepped down because a poll told you to, then spent months looking for a CEO foolish enough to take it." },
        { flag: "rebrand_y", label: "Y Corp", line: "The bird is gone, the letter Y glows on the roof, and nobody can explain what a 'post' is called now." },
        { label: "Still Chirping", line: "The bird survives, battered but tweeting, perched on a very expensive sink." },
      ],
    },
  ],
  signatureFlags: ["carried_sink", "fired_most", "blue_check_8", "advertisers_told_off", "server_melted", "comedy_mode", "steve_fired", "server_saved"],
};
