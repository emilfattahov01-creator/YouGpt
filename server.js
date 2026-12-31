import http from 'node:http';
import { readFileSync } from 'node:fs';
import handler from './api/chat.js';

http.createServer(async (req, res) => {
  if (req.url !== '/api/chat') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(readFileSync('index.html'));
  }
  res.status = c => { res.statusCode = c; return res; };
  res.json = d => res.end(JSON.stringify(d));
  try {
    let body = '';
    for await (const part of req.setEncoding('utf8')) {
      body += part;
      if (body.length > 3000000) return res.status(413).end();
    }
    req.body = JSON.parse(body || '{}');
    await handler(req, res);
  } catch { res.status(500).end(); }
}).listen(process.env.PORT || 3000);
