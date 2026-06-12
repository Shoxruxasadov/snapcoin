// Supabase Edge Function: identify-coin
// Receives a base64 coin photo, asks Gemini for a structured identification,
// returns the coin fields the app inserts into public.coins.
// Requires the GEMINI_API_KEY secret. JWT verification is enforced by the platform.

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PROMPT = `You are an expert numismatist for a coin identification app.
Identify the single most prominent coin in the photo.

Rules:
- If the image does not clearly show a coin, set identified=false and leave other fields as best-effort placeholders.
- value_text is a realistic USD market range like "$28 – $46" for the coin in average circulated condition.
- value_est is the numeric midpoint of that range in USD.
- grade is a Sheldon-scale estimate from the visible condition, like "XF-45" or "AU-55".
- rarity_pct positions the coin from 0 (extremely common) to 100 (ultra rare).
- trend is a plausible 12-month market trend like "+4.1% past year".
- coin_mark is a short denomination mark for a placeholder graphic (max 4 chars, e.g. "1¢", "$1", "5P").
- reverse_mark is a short all-caps reverse description (max 30 chars).
- sub is "<type> · <country>" e.g. "Silver Dollar · United States".
- obverse/reverse describe the designs in 1-2 sentences each; ob_letter/rev_letter are the inscriptions.
- palette is the placeholder color that best matches the metal: gold, goldBright, silver, silverDim, copper, or steel.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    identified: { type: 'BOOLEAN' },
    name: { type: 'STRING' },
    sub: { type: 'STRING' },
    year: { type: 'STRING' },
    value_text: { type: 'STRING' },
    value_est: { type: 'NUMBER' },
    grade: { type: 'STRING' },
    rarity: { type: 'STRING', enum: ['Very common', 'Common', 'Uncommon', 'Scarce', 'Rare', 'Ultra rare'] },
    rarity_pct: { type: 'INTEGER' },
    mintage: { type: 'STRING' },
    survival: { type: 'STRING' },
    diameter: { type: 'STRING' },
    weight: { type: 'STRING' },
    composition: { type: 'STRING' },
    edge: { type: 'STRING' },
    designer: { type: 'STRING' },
    trend: { type: 'STRING' },
    coin_mark: { type: 'STRING' },
    reverse_mark: { type: 'STRING' },
    obverse: { type: 'STRING' },
    ob_letter: { type: 'STRING' },
    reverse: { type: 'STRING' },
    rev_letter: { type: 'STRING' },
    palette: { type: 'STRING', enum: ['gold', 'goldBright', 'silver', 'silverDim', 'copper', 'steel'] },
  },
  required: [
    'identified', 'name', 'sub', 'year', 'value_text', 'value_est', 'grade', 'rarity',
    'rarity_pct', 'mintage', 'survival', 'diameter', 'weight', 'composition', 'edge',
    'designer', 'trend', 'coin_mark', 'reverse_mark', 'obverse', 'ob_letter', 'reverse',
    'rev_letter', 'palette',
  ],
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  try {
    const { image, mimeType = 'image/jpeg' } = await req.json();
    if (!image || typeof image !== 'string') {
      return json({ error: 'Missing base64 "image" in request body' }, 400);
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return json({ error: 'GEMINI_API_KEY secret is not configured' }, 500);
    }

    const geminiRes = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inline_data: { mime_type: mimeType, data: image } },
              { text: PROMPT },
            ],
          },
        ],
        generationConfig: {
          response_mime_type: 'application/json',
          response_schema: RESPONSE_SCHEMA,
          temperature: 0.2,
        },
      }),
    });

    if (!geminiRes.ok) {
      const detail = await geminiRes.text();
      console.error('Gemini error', geminiRes.status, detail);
      return json({ error: `Gemini request failed (${geminiRes.status})` }, 502);
    }

    const data = await geminiRes.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return json({ error: 'Gemini returned no content' }, 502);
    }

    return json(JSON.parse(text));
  } catch (e) {
    console.error('identify-coin error', e);
    return json({ error: e instanceof Error ? e.message : 'Unexpected error' }, 500);
  }
});
