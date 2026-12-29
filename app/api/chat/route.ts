import { getKnowledge } from "@/lib/knowledge";

// API key sirf server par rehti hai, browser ko kabhi nahi jati
// Google Gemini ka free tier (key: https://aistudio.google.com)
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// spam se bachao: aik IP se 5 minute mai 15 sawal
const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 5 * 60_000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > 15;
}

const reply = (text: string, status = 200) => Response.json({ reply: text }, { status });

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return reply("Chat is not set up yet. Please use the Contact page.", 503);
  if (tooMany(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local"))
    return reply("Too many messages. Please try again in a few minutes.", 429);

  const body = await req.json().catch(() => null);
  const messages = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-9)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  while (messages[0]?.role === "assistant") messages.shift();
  if (messages.at(-1)?.role !== "user") return reply("Please type a question.", 400);

  const system = `You are the website assistant of Golden Anvil Co.
Answer only from the WEBSITE INFORMATION below. If the answer is not there, say you don't know and point the visitor to the Contact page or sales email.
Never invent prices, lead times, certifications or promises. Lead times are estimates that sales must confirm.
For questions unrelated to the company, politely say you can only help with Golden Anvil.
Reply in the visitor's language (including Roman Urdu). Keep answers short, in plain text without markdown.

WEBSITE INFORMATION:
${await getKnowledge()}`;

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m: any) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 1000 },
      }),
      signal: AbortSignal.timeout(30_000),
    });
    const data = await res.json();
    // free limit khatam
    if (res.status === 429) return reply("The chat is busy right now. Please try again later or use the Contact page.", 429);
    if (!res.ok) throw new Error(data?.error?.message ?? res.statusText);
    const text = (data.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? "").join("").trim();
    if (!text) throw new Error("empty reply");
    return reply(text);
  } catch (e) {
    console.error("chat error:", e);
    return reply("Sorry, I can't answer right now. Please use the Contact page.", 502);
  }
}
