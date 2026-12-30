export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || JSON.stringify(messages).length > 80000) return res.status(400).end();
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      messages: messages.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content) })),
      max_completion_tokens: 2000
    })
  });
  if (!r.ok) return res.status(r.status).end();
  const data = await r.json();
  res.status(200).json({ text: data.choices[0].message.content });
}
