// Runs on Vercel's server, so the OpenRouter key never reaches the browser.
export default async function handler(req, res) {
  const fail = (code, msg) => res.status(code).json({ error: msg });
  if (req.method !== 'POST') return fail(405, 'POST only');
  const { OPENROUTER_API_KEY, APP_CODE, MODEL } = process.env;
  if (!OPENROUTER_API_KEY || !APP_CODE) return fail(500, 'server is missing env vars');
  if (req.headers['x-app-code'] !== APP_CODE) return fail(401, 'wrong app code');

  const { text = '', image } = req.body || {};
  if (typeof text !== 'string' || text.length > 500) return fail(400, 'description too long');
  if (image && !(typeof image === 'string' && image.startsWith('data:image/jpeg;base64,') && image.length < 3e6))
    return fail(400, 'bad image');
  if (!text && !image) return fail(400, 'nothing to estimate');

  const content = [{ type: 'text', text:
    `Estimate the nutrition of this meal for a food log. ${text ? 'User description: ' + text : ''}
Reply with only JSON: {"name":"short name","kcal":number,"p":grams protein,"c":grams carbs,"f":grams fat,"note":"one short line on the portion you assumed","food":true or false}. Set food to false if there is no food or drink.` }];
  if (image) content.push({ type: 'image_url', image_url: { url: image } });

  // free models are hit or miss, so try up to 3 times
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL || 'google/gemini-3.5-flash-lite', max_tokens: 4000, messages: [{ role: 'user', content }] })
      });
      if (!r.ok) {
        console.error(r.status, await r.text());
        if (r.status === 429) return fail(429, 'free limit hit, try later');
        continue;
      }
      const reply = (await r.json()).choices[0].message.content;
      const out = JSON.parse(reply.match(/\{[\s\S]*\}/)[0]);
      if (typeof out.kcal === 'number' || out.food === false) return res.status(200).json(out);
    } catch (e) {
      console.error(e);
    }
  }
  return fail(502, 'AI gave a weird reply 3 times, try again');
}
