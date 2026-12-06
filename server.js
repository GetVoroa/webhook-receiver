// A minimal Voroa webhook receiver: verifies each request and logs the event.
// Start here, then replace handleEvent() with what you want to happen.
import http from 'node:http';
import { verifyVoroaWebhook } from './verify.js';

const PORT = process.env.PORT || 3000;
const SECRET = process.env.VOROA_WEBHOOK_SECRET;
const seen = new Set(); // webhook-id values already handled (a retry keeps the same id)

function handleEvent(event) {
  console.log(`[${event.type}] ${event.data?.service_name ?? ''}`, JSON.stringify(event.data));
}

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') { res.writeHead(200); return res.end('ok'); }
  if (req.method !== 'POST' || req.url !== '/webhook') { res.writeHead(404); return res.end(); }

  let raw = '';
  req.setEncoding('utf8');
  req.on('data', (chunk) => { raw += chunk; if (raw.length > 1e6) req.destroy(); });
  req.on('end', () => {
    const check = verifyVoroaWebhook(SECRET, req.headers, raw);
    if (!check.ok) { console.warn('rejected:', check.reason); res.writeHead(401); return res.end(); }
    // Answer within 15 seconds, then do the work.
    res.writeHead(200); res.end();
    if (seen.has(check.id)) return;
    seen.add(check.id);
    if (seen.size > 10000) seen.delete(seen.values().next().value);
    try { handleEvent(JSON.parse(raw)); } catch (e) { console.error('could not handle event:', e.message); }
  });
}).listen(PORT, () => console.log(`listening on ${PORT}`));
