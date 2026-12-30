// Nirvain server. Two jobs: keep your notes, features and settings in sync, and hold your AI key so no app ever has it.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const env = process.env;
const TOKEN = env.NIRVAIN_TOKEN || '';
if (TOKEN.length < 32) { console.error('Set NIRVAIN_TOKEN to at least 32 characters. Make one with: openssl rand -hex 32'); process.exit(1); }
const DATA = env.DATA_DIR || path.join(__dirname, 'data');
const FILE = path.join(DATA, 'items.json');
const LIMIT = +env.DAILY_TOKENS || 200000;
fs.mkdirSync(DATA, { recursive: true, mode: 0o700 });
let items = {};
if (fs.existsSync(FILE)) items = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const USE = path.join(DATA, 'usage.json');
let used = fs.existsSync(USE) ? JSON.parse(fs.readFileSync(USE, 'utf8')) : { day: '', n: 0 };
const save = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); };

const hash = s => crypto.createHash('sha256').update(s).digest();
const good = h => crypto.timingSafeEqual(hash(h || ''), hash('Bearer ' + TOKEN));
const hits = new Map();
setInterval(() => hits.clear(), 60000).unref();
const today = () => new Date().toISOString().slice(0, 10);

function body(req, max) {
  return new Promise((ok, no) => {
    let n = 0; const a = [];
    req.on('data', d => { n += d.length; if (n > max) { no(Object.assign(new Error('Too big'), { code: 413 })); req.destroy(); } else a.push(d); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(a))); } catch { no(Object.assign(new Error('That is not valid JSON'), { code: 400 })); } });
    req.on('error', no);
  });
}
const fail = (code, m) => { throw Object.assign(new Error(m), { code }); };

async function chat({ messages }) {
  if (!env.AI_URL || !env.AI_KEY || !env.AI_MODEL) fail(503, 'No AI is set up on the server');
  if (!Array.isArray(messages) || !messages.length || messages.length > 60) fail(400, 'Bad messages');
  const clean = messages.map(m => ({ role: ['system', 'assistant'].includes(m?.role) ? m.role : 'user', content: String(m?.content ?? '').slice(0, 60000) }));
  if (used.day !== today()) used = { day: today(), n: 0 };
  const max = +env.MAX_ANSWER || 4000, hold = Math.ceil(JSON.stringify(clean).length / 3) + max;
  if (used.n + hold > LIMIT) fail(429, 'The daily limit is used up. It starts again tomorrow.');
  used.n += hold; // counted before the call, so many calls at once cannot pass the limit
  save(USE, used);
  const day = used.day;
  const r = await fetch(env.AI_URL.replace(/\/$/, '') + '/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + env.AI_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model: env.AI_MODEL, messages: clean, max_tokens: max }), signal: AbortSignal.timeout(110000) }).catch(() => fail(502, 'The AI did not answer'));
  if (!r.ok) { console.error('AI answered', r.status); fail(502, 'The AI answered ' + r.status); }
  const j = await r.json(), i = j.usage?.prompt_tokens || 0, o = j.usage?.completion_tokens || 0;
  if (i + o && used.day === day) { used.n += i + o - hold; save(USE, used); }
  return { text: j.choices?.[0]?.message?.content || '', model: env.AI_MODEL, in: i, out: o };
}

const server = http.createServer(async (req, res) => {
  const send = (c, v) => { res.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(v)); };
  try {
    if (req.url === '/health') return send(200, { ok: true });
    const ip = req.socket.remoteAddress, n = (hits.get(ip) || 0) + 1;
    hits.set(ip, n);
    if (n > 240) return send(429, { error: 'Too many requests. Wait a minute.' });
    if (!good(req.headers.authorization)) return send(401, { error: 'Wrong token' });
    const { pathname: p } = new URL(req.url, 'http://x'), m = p.match(/^\/v1\/items\/([a-z0-9-]{1,80})$/);
    if (req.method === 'GET' && p === '/v1/status') return send(200, { ok: true, chat: !!(env.AI_URL && env.AI_KEY && env.AI_MODEL), used: used.day === today() ? used.n : 0, limit: LIMIT });
    if (req.method === 'GET' && p === '/v1/items') return send(200, { items: Object.entries(items).map(([id, value]) => ({ id, value })) });
    if (req.method === 'PUT' && m) {
      const v = await body(req, 700000);
      if (!v || typeof v !== 'object' || typeof v.t !== 'number') fail(400, 'Bad item');
      if (!Object.hasOwn(items, m[1]) && Object.keys(items).length >= 3000) fail(413, 'The server is full');
      if (!Object.hasOwn(items, m[1]) || v.t >= items[m[1]].t) { items[m[1]] = v; save(FILE, items); } // the newest change wins
      return send(200, { ok: true });
    }
    if (req.method === 'POST' && p === '/v1/chat') return send(200, await chat(await body(req, 2000000)));
    send(404, { error: 'Not found' });
  } catch (e) {
    if (typeof e.code !== 'number') console.error(e);
    if (!res.headersSent) send(typeof e.code === 'number' ? e.code : 500, { error: typeof e.code === 'number' ? e.message : 'Something went wrong' });
  }
});
server.listen(+env.PORT || 8787, () => console.log('Nirvain server is on port ' + server.address().port));
