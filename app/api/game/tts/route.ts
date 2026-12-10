import { NextResponse } from "next/server";

export const maxDuration = 15;

// Real ElevenLabs voices mapped to speaker archetypes
const VOICES = {
  news: "IKne3meq5aSn9XLyUdCD", // Charlie — punchy news anchor
  narrator: "JBFqnCBsd6RMkjVDRZzb", // George — storyteller
  ceo: "CwhRBWXzGAHq8TQ4Fs17", // Roger — confident CEO
  spouse: "EXAVITQu4vr4xnSDxMaL", // Sarah — sharp spouse
  pr: "FGY2WhTYpPnrIDTdsKH5", // Laura — PR / journalist / quirky
  bro: "TX3LPaxmHKxFdv7VOQHJ", // Liam — podcaster / intern / gamer
  fierce: "SOYHLrjzK2X1ezoPC6cr", // Harry — angry rival / coach / senator
  board: "N2lVS1w4EtoT3dr4eOWO", // Callum — husky trickster / board / lawyer
  eng: "Xb7hH8MSUJpSbSDYk0k2", // Alice — engineer / analyst
  cfo: "XrExE9yKIg1WjnnlVkGX", // Matilda — executive / safety
  chill: "bIHbv24MWmeRgasZH58o", // Will — coworker
} as const;

const POOL = [VOICES.ceo, VOICES.pr, VOICES.bro, VOICES.board, VOICES.eng, VOICES.cfo, VOICES.fierce, VOICES.chill];

function pickVoice(speaker: string): string {
  const s = speaker.toLowerCase();
  if (s.includes("breaking news")) return VOICES.news;
  if (s.includes("incoming call") || s.includes("spouse") || s.includes("wife")) return VOICES.spouse;
  if (s.includes("narrator")) return VOICES.narrator;
  if (s === "you" || s.startsWith("you (")) return VOICES.ceo;
  if (s.includes("pr") || s.includes("tiffany") || s.includes("kara") || s.includes("dot") || s.includes("journalist") || s.includes("brandy") || s.includes("polly") || s.includes("carol") || s.includes("cheryl")) return VOICES.pr;
  if (s.includes("cfo") || s.includes("kelly") || s.includes("auntie")) return VOICES.cfo;
  if (s.includes("intern") || s.includes("kevin") || s.includes("brayden") || s.includes("podcast") || s.includes("gamer") || s.includes("chad") || s.includes("steve")) return VOICES.bro;
  if (s.includes("senator") || s.includes("coach") || s.includes("dana") || s.includes("rival") || s.includes("zhao") || s.includes("security") || s.includes("genz") || s.includes("export")) return VOICES.fierce;
  if (s.includes("engineer") || s.includes("gary") || s.includes("alice") || s.includes("q-star")) return VOICES.eng;
  if (s.includes("board") || s.includes("lawyer") || s.includes("ray") || s.includes("adam") || s.includes("ilya") || s.includes("brad")) return VOICES.board;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return POOL[h % POOL.length];
}

// Small in-memory LRU cache so repeated lines play instantly
const CACHE = new Map<string, ArrayBuffer>();
const MAX_CACHE = 80;

export async function POST(req: Request) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return NextResponse.json({ error: "missing key" }, { status: 503 });

  let body: { speaker?: string; text?: string };
  try {
    body = (await req.json()) as { speaker?: string; text?: string };
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const speaker = String(body.speaker ?? "Narrator").slice(0, 60);
  const text = String(body.text ?? "").replace(/\s+/g, " ").trim().slice(0, 260);
  if (!text) return NextResponse.json({ error: "empty" }, { status: 400 });

  const voiceId = pickVoice(speaker);
  const cacheKey = `${voiceId}:${text}`;
  const cached = CACHE.get(cacheKey);
  if (cached) {
    return new NextResponse(cached, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" },
    });
  }

  const expressive = speaker.includes("Breaking News") || speaker.includes("Incoming Call") || speaker.includes("thinking");
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_22050_32`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: "eleven_flash_v2_5",
      voice_settings: {
        stability: expressive ? 0.35 : 0.5,
        similarity_boost: 0.78,
        style: expressive ? 0.65 : 0.3,
        use_speaker_boost: true,
      },
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    return NextResponse.json({ error: `tts ${res.status}` }, { status: 502 });
  }

  const buf = await res.arrayBuffer();
  if (CACHE.size >= MAX_CACHE) {
    const first = CACHE.keys().next().value;
    if (first) CACHE.delete(first);
  }
  CACHE.set(cacheKey, buf);

  return new NextResponse(buf, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" },
  });
}
