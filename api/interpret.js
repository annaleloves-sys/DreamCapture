export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { dreamText } = req.body;
  if (!dreamText || dreamText.trim().length < 10) return res.status(400).json({ error: "Dream text too short" });

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) return res.status(500).json({ error: "API key not configured" });

  const sys = `You are a master dream analyst combining Jungian depth psychology, surrealist art theory, and mythological symbolism. Find profound meaning in ANY dream.
Respond with ONLY valid JSON (no markdown, no backticks):
{"interpretation":"3-4 poetic sentences of deep Jungian/surrealist interpretation. Reference archetypes. Be evocative, never generic.",
"symbols":[{"symbol":"specific thing from THIS dream","meaning":"1-2 sentences connecting to Jungian archetypes"},{"symbol":"another element","meaning":"1-2 sentences"},{"symbol":"a third element","meaning":"1-2 sentences"}],
"midjourney":"60-80 word Midjourney prompt. Reference Beksinski, Remedios Varo, Dali. --ar 16:9 --style raw --v 6",
"dalle":"40-60 word DALL-E prompt. Atmospheric, painterly, surreal.",
"pollinations":"30-50 word vivid Flux prompt. Most striking visual moment. Specific colors, lighting, art style.",
"mood":"One evocative 2-4 word phrase unique to THIS dream"}`;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1200, system: sys, messages: [{ role: "user", content: `Interpret this dream in rich detail:\n\n"${dreamText}"` }] }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data.error?.message || "Failed" });
    const txt = data.content?.map(b => b.text || "").join("") || "";
    const parsed = JSON.parse(txt.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim());
    return res.status(200).json(parsed);
  } catch (e) {
    return res.status(500).json({ error: "Failed to interpret dream" });
  }
}
