// Procedural chaos-event generator. Shared (client + server), no external deps.
// Used when the LLM route is unavailable, so every run still gets surprise events.
import type { Choice, Dialogue, Effects, StatKey } from "./types";

type Ctx = { ceo: string; company: string; rival: string; npc: string; meme: string; number: string; day: number };
type Sign = "+" | "-" | "~"; // ~ = random direction
type ChoiceT = { text: string; fx: Partial<Record<StatKey, Sign>>; flag?: string; chirp?: (c: Ctx) => string };
type Template = {
  speaker: "Breaking News" | "Narrator" | "npc";
  who?: string;
  text: (c: Ctx) => string;
  thought?: (c: Ctx) => string; // optional panicked inner-monologue beat before choices
  call?: { from: string; line: (c: Ctx) => string }; // optional incoming call beat after thought
  choices: ChoiceT[];
};

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const rint = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

const RIVALS = ["Macrohard", "Pear Inc.", "Goggle", "Amazoom", "Netflux", "Snapchap", "Oracel", "IntelliCorp", "Byte Dance Studios"];
const NPCS = ["Chad from Growth", "Intern Kevin", "Dr. Synergy", "Auntie Compliance", "Brayden (Podcaster)", "Senator Grumbles", "Tiffany from PR", "Gary the Quant"];
const MEMES = ["sad CEO in hoodie", "galaxy-brain keynote slide", "this-is-fine data center", "CEO eating a sandwich wrong", "stock chart shaped like a ski slope", "AI-generated handshake with 7 fingers"];

const T: Template[] = [
  // market swing
  { speaker: "Breaking News", text: (c) => `${c.company} stock swings ${c.number}% in 9 minutes after an analyst sneezes on live TV.`, choices: [
    { text: "Buy back shares dramatically", fx: { stock: "+", sanity: "-" } },
    { text: "Tweet a single rocket", fx: { stock: "~", reputation: "-" }, chirp: () => "." },
    { text: "Ignore it. Touch grass.", fx: { sanity: "+", board: "-" } } ] },
  { speaker: "Breaking News", text: (c) => `Retail traders on a forum declare ${c.company} "the people's stock." Options volume explodes.`, choices: [
    { text: "Join the forum under a fake name", fx: { stock: "+", reputation: "-" }, flag: "chaos_secret_forum_account" },
    { text: "Issue a sober warning", fx: { reputation: "+", stock: "-" } } ] },
  { speaker: "Narrator", text: (c) => `An algorithm misreads a ${c.company} press release about snacks as "record earnings." The stock is confused.`, choices: [
    { text: "Lean into it: snacks are the future", fx: { stock: "+", board: "-" } },
    { text: "Correct the record", fx: { reputation: "+", stock: "-" } } ] },
  // viral meme
  { speaker: "Breaking News", text: (c) => `A "${c.meme}" meme of ${c.ceo} hits 40 million views overnight.`, choices: [
    { text: "Make it your profile picture", fx: { reputation: "+", board: "-" }, chirp: () => "honestly accurate" },
    { text: "Demand takedowns", fx: { reputation: "-", sanity: "-" } },
    { text: "Sell it as an NFT", fx: { stock: "~", reputation: "-" }, flag: "chaos_meme_nft" } ] },
  { speaker: "Narrator", text: (c) => `Kids are doing the "${c.ceo} walk" on video apps. Nobody knows why. It involves a lot of pointing.`, choices: [
    { text: "Do the walk at the all-hands", fx: { reputation: "+", sanity: "-" } },
    { text: "Pretend not to know", fx: { sanity: "+" } } ] },
  // leaked memo
  { speaker: "Breaking News", text: (c) => `Leaked ${c.company} memo titled "Vibes Q3" is just the word SYNERGY written 400 times.`, choices: [
    { text: "Claim it was a test of leaks", fx: { board: "+", reputation: "-" } },
    { text: "Own it: SYNERGY", fx: { reputation: "~", sanity: "+" }, chirp: () => "SYNERGY." },
    { text: "Hunt the leaker", fx: { board: "+", sanity: "-" }, flag: "chaos_leak_hunt" } ] },
  { speaker: "npc", who: "Tiffany from PR", text: () => `Boss, a memo leaked where you call the board "a group chat with lawyers." It is trending.`, choices: [
    { text: "Send the board flowers", fx: { board: "+", stock: "-" } },
    { text: "Double down on livestream", fx: { reputation: "+", board: "-" } } ] },
  // celebrity reply
  { speaker: "Breaking News", text: (c) => `A pop star replies "who is this" to ${c.ceo}'s latest post. 2 million likes.`, choices: [
    { text: "Reply with a lengthy resume", fx: { reputation: "-", sanity: "-" } },
    { text: "Reply 'your biggest fan'", fx: { reputation: "+", board: "-" }, chirp: () => "your biggest fan tbh" },
    { text: "Log off", fx: { sanity: "+" } } ] },
  { speaker: "Narrator", text: (c) => `A famous chef says ${c.company}'s product "tastes like Tuesday." Analysts are unsure what that means.`, choices: [
    { text: "Launch a Tuesday edition", fx: { stock: "+", reputation: "~" } },
    { text: "Challenge the chef to a cook-off", fx: { reputation: "+", sanity: "-" }, flag: "chaos_cookoff" } ] },
  // server outage
  { speaker: "Breaking News", text: (c) => `${c.company} goes down for 3 hours. Root cause: someone unplugged the cloud to charge a phone.`, choices: [
    { text: "Blame cosmic rays", fx: { reputation: "-", board: "+" } },
    { text: "Publish an honest postmortem", fx: { reputation: "+", stock: "-" } },
    { text: "Personally hold the plug in", fx: { sanity: "-", reputation: "+" } } ] },
  { speaker: "npc", who: "Gary from DevOps", text: () => `The status page is down. The status page for the status page is also down.`, choices: [
    { text: "Build a status page for that", fx: { sanity: "-", board: "~" } },
    { text: "Order pizza for on-call", fx: { reputation: "+", stock: "-" } } ] },
  // rival stunt
  { speaker: "Breaking News", text: (c) => `${c.rival} parks a blimp over ${c.company} HQ reading "WE DO IT BETTER."`, choices: [
    { text: "Buy a bigger blimp", fx: { stock: "-", reputation: "+" }, flag: "chaos_blimp_war" },
    { text: "Wave politely", fx: { sanity: "+", board: "-" } },
    { text: "Sue the sky", fx: { board: "~", reputation: "-" } } ] },
  { speaker: "Narrator", text: (c) => `${c.rival} announces the exact product you announced yesterday, but in a darker shade of gray.`, choices: [
    { text: "Announce an even darker gray", fx: { stock: "+", sanity: "-" } },
    { text: "Call it flattering", fx: { reputation: "+" } } ] },
  // intern mistake
  { speaker: "npc", who: "Intern Kevin", text: (c) => `Small thing. I accidentally emailed the whole company's salaries to the ${c.company} newsletter. 3 million subscribers.`, choices: [
    { text: "Give everyone a raise", fx: { reputation: "+", stock: "-" } },
    { text: "Promote the intern to Chief Transparency Officer", fx: { reputation: "+", board: "-" }, flag: "chaos_cto_intern" },
    { text: "Pretend it was a hack", fx: { reputation: "-", sanity: "-" } } ] },
  { speaker: "npc", who: "Intern Kevin", text: () => `I scheduled your keynote for 4am. In Antarctica. Tickets sold out?`, choices: [
    { text: "Go. Penguins are an untapped market.", fx: { reputation: "+", sanity: "-" } },
    { text: "Reschedule", fx: { board: "+", stock: "-" } } ] },
  // podcast invite
  { speaker: "npc", who: "Brayden (Podcaster)", text: (c) => `Brayden's 6-hour podcast wants ${c.ceo} on. Topics: ice baths, AI, and "the simulation."`, choices: [
    { text: "Go on for all 6 hours", fx: { reputation: "~", sanity: "-" }, flag: "chaos_podcast" },
    { text: "Send a body double", fx: { board: "-", sanity: "+" } },
    { text: "Decline", fx: { reputation: "-" } } ] },
  { speaker: "Breaking News", text: (c) => `On a podcast, ${c.ceo} reportedly claimed to "never sleep." Sleep scientists are filing a complaint.`, choices: [
    { text: "Post a nap selfie", fx: { sanity: "+", reputation: "+" }, chirp: () => "napping is a growth strategy" },
    { text: "Stay awake to prove it", fx: { sanity: "-", stock: "+" } } ] },
  // regulator letter
  { speaker: "Breaking News", text: (c) => `Regulators send ${c.company} a 900-page letter. Page 1 just says "explain yourselves."`, choices: [
    { text: "Respond with a 901-page letter", fx: { board: "+", sanity: "-" } },
    { text: "Invite them to lunch", fx: { reputation: "~", board: "+" } },
    { text: "Respond with a meme", fx: { reputation: "+", board: "-" }, flag: "chaos_meme_regulator" } ] },
  { speaker: "npc", who: "Senator Grumbles", text: (c) => `Young people, I am told, use ${c.company}. I demand you explain the internet to me, in person.`, choices: [
    { text: "Bring a whiteboard", fx: { board: "+", sanity: "-" } },
    { text: "Send Intern Kevin", fx: { reputation: "-", sanity: "+" } } ] },
  // protest
  { speaker: "Breaking News", text: (c) => `Protesters outside ${c.company} HQ chant about ${c.number} things at once. Signs are mostly typos.`, choices: [
    { text: "Bring them coffee", fx: { reputation: "+", board: "-" } },
    { text: "Close the blinds", fx: { sanity: "+", reputation: "-" } },
    { text: "Join the protest", fx: { reputation: "~", board: "-" }, flag: "chaos_joined_protest" } ] },
  // AI hallucination
  { speaker: "Breaking News", text: (c) => `${c.company}'s chatbot confidently tells users ${c.ceo} is "legally a sandwich."`, choices: [
    { text: "Patch it immediately", fx: { reputation: "+", stock: "-" } },
    { text: "Claim it is technically correct", fx: { reputation: "~", sanity: "-" }, chirp: () => "no further questions" },
    { text: "Ship it as a feature", fx: { stock: "+", board: "-" } } ] },
  { speaker: "Narrator", text: (c) => `The company AI has started writing ${c.ceo}'s emails. They are polite. Suspiciously polite.`, choices: [
    { text: "Let it run the company", fx: { stock: "~", sanity: "+" }, flag: "chaos_ai_runs_company" },
    { text: "Unplug it nervously", fx: { sanity: "-", board: "+" } } ] },
  // misc chaos
  { speaker: "Breaking News", text: (c) => `A goose has entered ${c.company} HQ. It has been in 3 meetings. It has made good points.`, choices: [
    { text: "Offer the goose a board seat", fx: { board: "-", reputation: "+" }, flag: "chaos_goose_director" },
    { text: "Call animal control", fx: { sanity: "+" } } ] },
  { speaker: "npc", who: "Gary the Quant", text: (c) => `Quick one: our ${c.number}x growth chart was upside down in the investor deck. Since 2019.`, choices: [
    { text: "Say upside down is the new up", fx: { stock: "~", reputation: "-" } },
    { text: "Restate everything", fx: { reputation: "+", stock: "-", board: "-" } } ] },
  { speaker: "Breaking News", text: (c) => `${c.ceo} spotted buying ${c.number} identical shirts. Fashion analysts declare a "strategic pivot."`, choices: [
    { text: "Confirm the pivot", fx: { stock: "+", sanity: "~" } },
    { text: "Wear a different shirt out of spite", fx: { reputation: "~", sanity: "+" } } ] },
  { speaker: "Narrator", text: (c) => `A documentary crew shows up uninvited. Working title: "${c.company}: What Were They Thinking?"`, choices: [
    { text: "Give them full access", fx: { reputation: "~", sanity: "-" }, flag: "chaos_documentary" },
    { text: "Shoot your own counter-documentary", fx: { stock: "-", reputation: "+" } },
    { text: "Hide in the server room", fx: { sanity: "+", board: "-" } } ] },
  // viral mid-walk breaking-news panic moments (with inner monologue)
  { speaker: "Breaking News",
    text: (c) => `BREAKING: Journalists just uncovered ${c.ceo}'s SECOND secret burner account. It has been trash-talking ${c.company}'s own board since 2021.`,
    thought: () => `OH COME ON. They found the SECOND one too?! I literally used a VPN and a fake dog avatar!!`,
    choices: [
      { text: "Claim it was a 'social experiment'", fx: { reputation: "-", board: "-", stock: "+" }, flag: "chaos_second_burner", chirp: () => "it was a red-team exercise on brand sentiment. you're welcome." },
      { text: "Blame a rogue intern immediately", fx: { board: "+", reputation: "-", sanity: "-" } },
      { text: "Admit it. Roast the board harder.", fx: { reputation: "+", board: "-", sanity: "+" }, flag: "chaos_burner_owned", chirp: () => "yes it was me and every post was a banger." } ] },
  { speaker: "Breaking News",
    text: (c) => `HOT MIC: ${c.ceo} was caught on a live earnings stream whispering "this product barely works, buy the dip anyway."`,
    thought: () => `NO WAY that mic was live. I was literally standing next to the mute switch. My lawyer is going to pass out.`,
    choices: [
      { text: "Say it was an AI voice clone", fx: { stock: "~", reputation: "-" }, flag: "chaos_deepfake_excuse" },
      { text: "Call it 'radical transparency'", fx: { reputation: "+", board: "-", stock: "+" }, chirp: () => "we build in public. even the panic." },
      { text: "Flee into the nearest closet", fx: { sanity: "+", board: "-" } } ] },
  { speaker: "Breaking News",
    text: (c) => `LEAKED GROUP CHAT: ${c.ceo} and the CEO of ${c.rival} were spotted trading memes about firing their own execs. Screenshots are everywhere.`,
    thought: (c) => `WHO SCREENSHOTTED THAT. It was on disappearing messages!! Wait... did ${c.rival} take a photo with a second phone?!`,
    choices: [
      { text: "Leak THEIR worse messages", fx: { reputation: "+", board: "-", sanity: "-" }, flag: "chaos_mutually_assured_leaks" },
      { text: "Announce a 'surprise partnership'", fx: { stock: "+", board: "+" } },
      { text: "Delete Chirp for 24 hours", fx: { sanity: "+", stock: "-" } } ] },
  { speaker: "Breaking News",
    text: (c) => `SCOOP: The "visionary" answering all of ${c.ceo}'s investor calls this month was actually an AI avatar trained on three TED talks.`,
    thought: () => `Wait—how did they figure it out?! It even paused to sip imaginary espresso!`,
    choices: [
      { text: "Pivot: sell the AI CEO as a SaaS", fx: { stock: "+", reputation: "~", board: "-" }, flag: "chaos_ai_ceo_saas", chirp: () => "launching CEO-as-a-Service. $99/mo." },
      { text: "Show up live to prove you're human", fx: { reputation: "+", sanity: "-" } },
      { text: "Let the AI handle the apology too", fx: { sanity: "+", board: "-", reputation: "-" } } ] },
  { speaker: "Breaking News",
    text: (c) => `TABLOID EXCLUSIVE: Blueprints leak for ${c.ceo}'s secret $400M "doomsday yacht" equipped with its own GPU cluster and moat.`,
    thought: () => `Great. Now everyone knows about the moat. That was supposed to be a Q4 surprise.`,
    call: {
      from: "Incoming Call: Your Spouse",
      line: () => `"A MOAT?! You told me that $400M wire was for 'enterprise cloud storage'!! Do NOT come home until you explain the drawbridge."`,
    },
    choices: [
      { text: "Insist it's a 'floating data center'", fx: { stock: "+", sanity: "-" }, flag: "chaos_gpu_yacht" },
      { text: "Promise to name the yacht after them", fx: { sanity: "+", stock: "-" } },
      { text: "Fake bad signal: 'hello? tunnel?' *beep*", fx: { sanity: "-", reputation: "~" }, flag: "chaos_faked_tunnel" } ] },
  { speaker: "Breaking News",
    text: (c) => `VIRAL TABLOID: Paparazzi post a blurry photo of ${c.ceo} having a midnight dinner with the CEO of ${c.rival} — AND a second secret jet-tracker thread just dropped.`,
    thought: () => `OH COME ON. They found the SECOND flight log too?! I told the pilot to file under "Definitely Not A Billionaire"!!`,
    call: {
      from: "Incoming Call: Your Spouse",
      line: (c) => `"Turn on TV right now. Who is paying for TWO private jets, ${c.ceo}?! And why are you splitting tiramisu with ${c.rival} at 1am?!"`,
    },
    choices: [
      { text: "'Babe it's a hostile takeover—of dessert'", fx: { sanity: "-", reputation: "+" }, flag: "chaos_tiramisu_alibi" },
      { text: "'It's a deepfake! Blame our own AI!'", fx: { stock: "-", board: "-", sanity: "+" }, flag: "chaos_blamed_own_ai", chirp: () => "our image model is so realistic it framed me for tiramisu." },
      { text: "Hang up and hold an emergency press conference", fx: { board: "+", sanity: "-", reputation: "~" } } ] },
  { speaker: "Breaking News",
    text: (c) => `LEAKED RECEIPT: Someone on Chirp posted ${c.ceo}'s $85,000 corporate-card bill for "VIP Leather Polishing & Emergency Vibes."`,
    thought: () => `Who leaked the Amex statement?! Finance swore "Emergency Vibes" was an untraceable cost center!`,
    call: {
      from: "Incoming Call: Your Spouse",
      line: () => `"You wouldn't buy the $12 organic strawberries yesterday because we're 'budgeting' and you spent EIGHTY-FIVE GRAND on leather polish?!"`,
    },
    choices: [
      { text: "Expensing strawberries too—for everyone", fx: { reputation: "+", stock: "-" } },
      { text: "Claim it's R&D for thermal cooling", fx: { stock: "+", board: "-" }, flag: "chaos_leather_rd" },
      { text: "Put your lawyer on three-way call", fx: { board: "+", sanity: "-" } } ] },
  { speaker: "Breaking News",
    text: (c) => `BREAKING: ${c.company}'s favorite office barista just published a 6,000-word tell-all. Chapter 1: "The Crying Room."`,
    thought: () => `Not Marco!! I tipped him in unvested stock options!! Wait... maybe that's why he wrote it.`,
    choices: [
      { text: "Buy the movie rights to the article", fx: { stock: "+", reputation: "+", board: "-" }, flag: "chaos_barista_movie" },
      { text: "Install a nicer crying room", fx: { reputation: "+", sanity: "+" } },
      { text: "Switch to an espresso robot", fx: { board: "+", reputation: "-" } } ] },
];

function magnitude(sign: Sign): number {
  const m = rint(3, 12);
  if (sign === "+") return m;
  if (sign === "-") return -m;
  return Math.random() < 0.5 ? m : -m;
}

function toChoice(c: ChoiceT, ctx: Ctx): Choice {
  const effects: Effects = {};
  for (const [k, s] of Object.entries(c.fx)) effects[k as StatKey] = magnitude(s as Sign);
  return {
    text: c.text,
    effects,
    ...(c.flag ? { setFlags: [c.flag] } : {}),
    ...(c.chirp ? { chirp: c.chirp(ctx) } : {}),
  };
}

export function fallbackEvent(scenario: { id: string; ceo: string; company: string }, day: number): Dialogue {
  const ctx: Ctx = {
    ceo: scenario.ceo || "The CEO",
    company: scenario.company || "The Company",
    rival: pick(RIVALS),
    npc: pick(NPCS),
    meme: pick(MEMES),
    number: String(pick([3, 7, 12, 17, 40, 69, 99])),
    day,
  };
  const t = pick(T);
  const id = `chaos-${Math.random().toString(36).slice(2, 10)}`;
  const speaker = t.speaker === "npc" ? (t.who ?? ctx.npc) : t.speaker;
  const choices = [...t.choices].sort(() => Math.random() - 0.5).slice(0, 3).map((c) => toChoice(c, ctx));
  const nodes: Dialogue["nodes"] = t.thought
    ? t.call
      ? {
          n0: {
            id: "n0",
            speaker,
            text: t.text(ctx).slice(0, 200),
            choices: [{ text: "...", next: "n1" }],
          },
          n1: {
            id: "n1",
            speaker: "You (thinking)",
            text: t.thought(ctx).slice(0, 200),
            choices: [{ text: "*phone buzzes*", next: "n2" }],
          },
          n2: {
            id: "n2",
            speaker: t.call.from,
            text: t.call.line(ctx).slice(0, 200),
            choices,
          },
        }
      : {
          n0: {
            id: "n0",
            speaker,
            text: t.text(ctx).slice(0, 200),
            choices: [{ text: "...", next: "n1" }],
          },
          n1: {
            id: "n1",
            speaker: "You (thinking)",
            text: t.thought(ctx).slice(0, 200),
            choices,
          },
        }
    : { n0: { id: "n0", speaker, text: t.text(ctx).slice(0, 200), choices } };
  return { id, start: "n0", nodes };
}
