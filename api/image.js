export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  const HF_TOKEN = process.env.HF_TOKEN || "";

  // 1. HuggingFace
  if (HF_TOKEN) {
    const models = ["black-forest-labs/FLUX.1-schnell", "stabilityai/stable-diffusion-xl-base-1.0"];
    for (const model of models) {
      try {
        const r = await fetch(`https://router.huggingface.co/hf-inference/models/${model}`, {
          method: "POST",
          headers: { "Authorization": `Bearer ${HF_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({ inputs: prompt }),
        });
        if (!r.ok) continue;
        const ct = r.headers.get("content-type") || "";
        if (!ct.startsWith("image/")) continue;
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.byteLength < 5000) continue;
        res.setHeader("Content-Type", ct);
        res.setHeader("Cache-Control", "public, max-age=3600");
        return res.send(buf);
      } catch (e) { continue; }
    }
  }

  // 2. Pollinations
  const urls = [
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=896&height=512&nologo=true`,
    `https://pollinations.ai/p/${encodeURIComponent(prompt)}?width=896&height=512&nologo=true`,
  ];
  for (const url of urls) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, redirect: "follow" });
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.byteLength < 10000) continue;
      res.setHeader("Content-Type", "image/jpeg");
      return res.send(buf);
    } catch (e) { continue; }
  }

  // 3. SVG placeholder
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="896" height="512"><defs><radialGradient id="g" cx="50%" cy="40%"><stop offset="0%" stop-color="#1a1040"/><stop offset="100%" stop-color="#080812"/></radialGradient></defs><rect fill="url(#g)" width="896" height="512"/><text x="448" y="240" text-anchor="middle" font-family="Georgia" font-size="22" fill="#9b6bff">Image Generation Unavailable</text><text x="448" y="275" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#504870">Try clicking Regen or try again later</text></svg>`;
  res.setHeader("Content-Type", "image/svg+xml");
  res.send(svg);
}
