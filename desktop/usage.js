// Counts tokens from the records your AI tools keep on this computer. It reads numbers only, never the chats.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), readline = require('node:readline');
const YEAR = 370 * 864e5;
const num = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
const day = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; };

function* files(dir, end) {
  let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of list) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* files(p, end);
    else if (e.isFile() && e.name.endsWith(end)) { try { if (Date.now() - fs.statSync(p).mtimeMs < YEAR) yield p; } catch {} }
  }
}
async function* lines(dirs, has) {
  for (const d of dirs) for (const f of files(d, '.jsonl')) {
    try { for await (const l of readline.createInterface({ input: fs.createReadStream(f), crlfDelay: Infinity })) if (has.some(h => l.includes(h))) { try { yield [JSON.parse(l), f]; } catch {} } } catch {}
  }
}
async function count(home = os.homedir()) {
  const h = (...p) => path.join(home, ...p), all = new Map();
  const add = (a, when, m, i, o, r, w, c) => {
    const t = new Date(when).getTime(); [i, o, r, w] = [i, o, r, w].map(num);
    if (!t || !(i + o + r + w)) return;
    const d = day(t), k = [a, d, m].join('\t'), x = all.get(k) || all.set(k, { a, d, m: m || 'unknown', i: 0, o: 0, r: 0, w: 0, c: 0, t: 0 }).get(k);
    x.i += i; x.o += o; x.r += r; x.w += w; x.c += +c || 0; x.t = Math.max(x.t, Math.floor(t / 1000));
  };
  // Claude Code repeats a message while it is being written, so keep the fullest copy
  const seen = new Map(); let n = 0;
  for await (const [j] of lines([h('.claude', 'projects'), h('.config', 'claude', 'projects')], ['"usage"'])) {
    const m = j.message, u = m?.usage; if (j.type !== 'assistant' || !u || !m.model || m.model === '<synthetic>') continue;
    const k = m.id ? m.id + (j.requestId || '') : 'x' + n++;
    if (!seen.has(k) || num(u.output_tokens) > num(seen.get(k)[1].output_tokens)) seen.set(k, [j.timestamp, u, m.model]);
  }
  for (const [t, u, m] of seen.values()) add('claude', t, m, u.input_tokens, u.output_tokens, u.cache_read_input_tokens, u.cache_creation_input_tokens);
  let file, model, prev, old;
  for await (const [j, f] of lines([h('.codex', 'sessions'), h('.codex', 'archived_sessions')], ['"turn_context"', '"token_count"'])) {
    if (f !== file) { file = f; model = 'gpt-5'; prev = ''; old = {}; }
    if (j.type === 'turn_context') { model = j.payload?.model || model; continue; }
    const q = j.payload?.type === 'token_count' && j.payload.info; if (!q) continue;
    const T = q.total_token_usage, key = JSON.stringify(T); if (T && key === prev) continue; prev = key;
    const u = q.last_token_usage || (T && Object.fromEntries(Object.keys(T).map(k => [k, Math.max(0, T[k] - (old[k] || 0))]))); if (T) old = T; if (!u) continue;
    const c = Math.min(num(u.cached_input_tokens), num(u.input_tokens));
    add('codex', j.timestamp, model, num(u.input_tokens) - c, u.output_tokens, c, 0);
  }
  for await (const [j] of lines([h('.qwen', 'projects')], ['"usageMetadata"'])) {
    const u = j.usageMetadata; if (j.type !== 'assistant' || !u) continue;
    const p = num(u.promptTokenCount), c = Math.min(p, num(u.cachedContentTokenCount));
    add('qwen', j.timestamp, j.model, p - c, Math.max(num(u.candidatesTokenCount), num(u.totalTokenCount) - p), c, 0);
  }
  const got = new Set(), gem = x => { const t = x?.tokens; if (!t || (x.type || 'gemini') !== 'gemini' || (x.id && got.has(x.id))) return; got.add(x.id); const c = num(t.cached); add('gemini', x.timestamp, x.model, num(t.input) - c, num(t.output) + num(t.thoughts), c, 0); };
  for (const f of files(h('.gemini', 'tmp'), '.json')) if (f.includes('chats')) { try { JSON.parse(fs.readFileSync(f, 'utf8')).messages?.forEach(gem); } catch {} }
  for await (const [j, f] of lines([h('.gemini', 'tmp')], ['"tokens"'])) if (f.includes('chats')) gem(j);
  const sql = (f, q, use) => { if (!fs.existsSync(f)) return; try { const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(f, { readOnly: true }); try { for (const r of db.prepare(q).iterate()) use(r); } finally { db.close(); } } catch {} };
  sql(h('.hermes', 'state.db'), 'SELECT * FROM sessions', r => add('hermes', r.started_at * 1000, r.model, r.input_tokens, r.output_tokens, r.cache_read_tokens, r.cache_write_tokens, r.actual_cost_usd ?? r.estimated_cost_usd));
  const oc = d => { const t = d?.tokens; if (t) add('opencode', d.time?.created, d.modelID || d.model?.modelID || d.model?.id, t.input, num(t.output) + num(t.reasoning), t.cache?.read, t.cache?.write, d.cost); };
  const od = h('.local', 'share', 'opencode');
  if (fs.existsSync(path.join(od, 'opencode.db'))) for (const t of ['message', 'session_message']) sql(path.join(od, 'opencode.db'), `SELECT data FROM ${t}`, r => { try { oc(JSON.parse(r.data)); } catch {} });
  else for (const f of files(path.join(od, 'storage', 'message'), '.json')) { try { oc(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch {} }
  return [...all.values()];
}
// A public price list, fetched once a day. Nothing about you is sent.
async function price(rows, dir) {
  const f = path.join(dir, 'prices.json'); let P = {};
  try { if (!fs.existsSync(f) || Date.now() - fs.statSync(f).mtimeMs > 864e5) { const r = await fetch('https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json', { signal: AbortSignal.timeout(40000) }); if (r.ok) fs.writeFileSync(f, await r.text()); } } catch {}
  try { P = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  for (const x of rows) {
    const a = x.m.replace(/\[.*?\]$/, ''), b = a.split('/').pop(), p = P[a] || P[b] || P[b.replace(/-\d{8}$/, '')], c = k => p[k] || p.input_cost_per_token;
    x.p = !!p?.input_cost_per_token || x.c > 0;
    if (!x.c && p?.input_cost_per_token) x.c = x.i * p.input_cost_per_token + x.o * (p.output_cost_per_token || 0) + x.r * c('cache_read_input_token_cost') + x.w * c('cache_creation_input_token_cost');
  }
  return rows;
}
module.exports = { count, price };
