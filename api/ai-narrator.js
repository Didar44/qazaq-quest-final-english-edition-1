
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const state = req.body?.state || {};
  try {
    const result = await callDeepSeek(state);
    res.status(200).json(result);
  } catch (_error) {
    res.status(200).json(fallbackAI(state));
  }
}

async function callDeepSeek(state) {
  const baseUrl = process.env.DEEPSEEK_BASE_URL || 'http://167.172.161.45/v1';
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-v4-pro';
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error('No API key');

  const prompt = `You are AI game director for a Kazakh cartoon runner game about Qazaq Quest Hero.
Return ONLY JSON with event and message.
Allowed events: hint, coin-rain, shield, speed, heal, wing.
State: ${JSON.stringify(state)}
`;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: 'Output only valid JSON. No markdown.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 160
    })
  });

  if (!response.ok) throw new Error(`DeepSeek ${response.status}`);
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';
  const json = JSON.parse(content.replace(/```json|```/g, '').trim());
  return {
    event: normalizeEvent(json.event),
    message: String(json.message || 'AI gave advice!')
  };
}

function normalizeEvent(event) {
  const allowed = ['hint', 'coin-rain', 'shield', 'speed', 'heal', 'wing'];
  return allowed.includes(event) ? event : 'hint';
}

function fallbackAI(state = {}) {
  if ((state.lives || 3) <= 1) return { event: 'shield', message: 'AI: Take the shield! Stay safe!' };
  if ((state.coins || 0) < (state.targetCoins || 30) * 0.45 && (state.progress || 0) > 25) {
    return { event: 'coin-rain', message: 'AI: Coin rain has started!' };
  }
  if ((state.progress || 0) > 70) return { event: 'speed', message: 'AI: Final boost, move faster!' };
  return { event: 'hint', message: 'AI: Jump over the obstacle!' };
}
