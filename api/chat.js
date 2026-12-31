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
      max_completion_tokens: 2000,
      stream: true
    })
  });
  if (!r.ok) return res.status(r.status).end();
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of r.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data: ') || line.includes('[DONE]')) continue;
      try { res.write(JSON.parse(line.slice(6)).choices[0]?.delta?.content || ''); } catch {}
    }
  }
  res.end();
}
