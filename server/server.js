/* Whiteboard server: serves the app, signs students in with Google, keeps their lessons and files in SQLite,
   and makes the AI calls with our keys, behind per-student rate limits and the app's own fixed prompt.
   No dependencies (Node 22.13+): node:http, node:sqlite, node:crypto.
   Run:  cd server && node --env-file=.env server.js      (copy .env.example to .env first) */
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');

const ENV = process.env, PORT = +ENV.PORT || 8787, APP = path.join(__dirname, '..', 'app');
const LIMIT_MIN = +ENV.LIMIT_PER_MINUTE || 6, LIMIT_DAY = +ENV.LIMIT_PER_DAY || 80;
const KEYS = { anthropic: ENV.ANTHROPIC_API_KEY, groq: ENV.GROQ_API_KEY, google: ENV.GEMINI_API_KEY };
const UPSTREAM = { groq: 'https://api.groq.com/openai/v1/chat/completions', google: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions' };

// The prompt and model list come from the app's own ai.js, so the server enforces exactly what the app was built with.
const win = {};
new Function('window', fs.readFileSync(path.join(APP, 'ai.js'), 'utf8'))(win);
const { SYSTEM, MODELS, MATCH_MODEL, MATCH_SYSTEM, matchPrompt, matchIndex } = win.AI;

/* ---------- database ---------- */
const db = new DatabaseSync(ENV.DB_FILE || path.join(__dirname, 'whiteboard.db'));
db.exec(`PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users    (id TEXT PRIMARY KEY, email TEXT, name TEXT, picture TEXT, created_at INTEGER);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS lessons  (user_id TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (user_id, id));
  CREATE TABLE IF NOT EXISTS files    (user_id TEXT NOT NULL, id TEXT NOT NULL, type TEXT NOT NULL, data BLOB NOT NULL, PRIMARY KEY (user_id, id));
  CREATE TABLE IF NOT EXISTS usage    (user_id TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (user_id, day));
  CREATE TABLE IF NOT EXISTS ai_cache (key TEXT PRIMARY KEY, type TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL);`);
const q = sql => db.prepare(sql);
q('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());

/* ---------- http helpers ---------- */
class HttpErr extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const json = (res, status, obj, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json', ...headers }); res.end(JSON.stringify(obj)); };
const readBody = (req, max) => new Promise((ok, no) => {
  const parts = []; let n = 0;
  req.on('data', c => { n += c.length; if (n > max) { no(new HttpErr(413, 'That is too large.')); req.destroy(); } else parts.push(c); });
  req.on('end', () => ok(Buffer.concat(parts)));
  req.on('error', no);
});
async function jsonBody(req, max = 1e6) {
  const buf = await readBody(req, max);
  try { return JSON.parse(buf.toString('utf8')); } catch { throw new HttpErr(400, 'Bad JSON.'); }
}

/* ---------- sessions: a random token in an HttpOnly cookie; the database keeps only its hash ---------- */
const hash = t => crypto.createHash('sha256').update(t).digest('hex');
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(p => p[0]).map(([k, ...v]) => [k, v.join('=')]));
function userOf(req) {
  const t = cookies(req).sid;
  const s = t && q('SELECT user_id, expires_at FROM sessions WHERE token = ?').get(hash(t));
  if (!s || s.expires_at < Date.now()) return null;
  const u = q('SELECT id, email, name, picture FROM users WHERE id = ?').get(s.user_id);
  return u ? { ...u } : null;
}
function startSession(req, user) {
  q(`INSERT INTO users (id, email, name, picture, created_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET email = excluded.email, name = excluded.name, picture = excluded.picture`).run(user.id, user.email, user.name, user.picture, Date.now());
  const t = crypto.randomBytes(32).toString('base64url'), days = 30;
  q('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(hash(t), user.id, Date.now() + days * 864e5);
  const secure = ENV.COOKIE_SECURE === '1' || req.headers['x-forwarded-proto'] === 'https';
  return `sid=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${days * 86400}${secure ? '; Secure' : ''}`;
}

// Google ID tokens (from the "Sign in with Google" button): RS256, checked against Google's published keys.
let certs = { at: 0, keys: {} };
async function googleKey(kid) {
  if (!certs.keys[kid] || Date.now() - certs.at > 6 * 3600e3) {
    const j = await (await fetch('https://www.googleapis.com/oauth2/v3/certs')).json();
    certs = { at: Date.now(), keys: Object.fromEntries(j.keys.map(k => [k.kid, crypto.createPublicKey({ key: k, format: 'jwk' })])) };
  }
  return certs.keys[kid];
}
async function verifyGoogle(token) {
  try {
    const [h, p, s] = String(token).split('.');
    const head = JSON.parse(Buffer.from(h, 'base64url')), c = JSON.parse(Buffer.from(p, 'base64url'));
    const key = head.alg === 'RS256' && await googleKey(head.kid);
    const ok = key && crypto.verify('RSA-SHA256', Buffer.from(h + '.' + p), key, Buffer.from(s, 'base64url'))
      && ['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) && c.aud === ENV.GOOGLE_CLIENT_ID
      && c.exp * 1000 > Date.now() && c.email_verified;
    if (ok) return { id: 'g:' + c.sub, email: c.email, name: c.name || c.email, picture: c.picture || '' };
  } catch { /* malformed token */ }
  throw new HttpErr(401, 'Google sign-in could not be verified.');
}
// Dev sign-in, for testing without a Google client id: only with DEV_LOGIN=1, only from this machine, never behind a proxy.
const devOk = req => ENV.DEV_LOGIN === '1' && !req.headers['x-forwarded-for'] && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

/* ---------- guardrails for AI calls ---------- */
// ponytail: per-minute counts live in memory (one server process); move them to SQLite or Redis when running several
const recent = new Map();
function spend(user) {
  const now = Date.now(), list = (recent.get(user.id) || []).filter(t => now - t < 60e3);
  if (list.length >= LIMIT_MIN) throw new HttpErr(429, 'Too many questions in a minute. Take a breath and try again shortly.');
  const day = new Date().toISOString().slice(0, 10);
  const used = (q('SELECT n FROM usage WHERE user_id = ? AND day = ?').get(user.id, day) || { n: 0 }).n;
  if (used >= LIMIT_DAY) throw new HttpErr(429, `You've reached today's limit of ${LIMIT_DAY} requests. It resets tomorrow.`);
  list.push(now); recent.set(user.id, list);
  q('INSERT INTO usage (user_id, day, n) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET n = n + 1').run(user.id, day);
}
function allowModel(model, provider) {
  if (!KEYS[provider] || !MODELS.some(m => m.id === model && m.provider === provider)) throw new HttpErr(400, 'That model is not available on this server.');
}
// The student's one message: text (a question, plus lesson or document context) and at most three page images.
function checkContent(content, imageType) {
  const parts = typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : null;
  if (!parts) throw new HttpErr(400, 'Bad message.');
  let text = 0, images = 0;
  for (const p of parts) {
    if (p && p.type === 'text' && typeof p.text === 'string') { text += p.text.length; continue; }
    const isImage = p && p.type === imageType && (imageType === 'image'
      ? p.source && p.source.type === 'base64' && /^image\/(png|jpeg|webp|gif)$/.test(p.source.media_type)
      : p.image_url && /^data:image\/(png|jpeg|webp|gif);base64,/.test(p.image_url.url));
    if (!isImage) throw new HttpErr(400, 'Unsupported message part.');
    if (++images > 3 || JSON.stringify(p).length > 4e6) throw new HttpErr(413, 'Too many or too large page images.');
  }
  if (text > 60000) throw new HttpErr(413, 'That question is too long.');
}
/* ---------- answer cache: the same question (same model, prompt and context) is paid for once ----------
   Suggestion chips, Explore topics and demo questions replay instantly and free. Text-only questions, complete answers only. */
const SYSTEM_TAG = crypto.createHash('sha256').update(SYSTEM).digest('hex');   // a new prompt starts a fresh cache
const cacheKey = (provider, model, content) => typeof content === 'string' || content.every(p => p.type === 'text')
  ? crypto.createHash('sha256').update(JSON.stringify([SYSTEM_TAG, provider, model, content])).digest('hex') : null;
function replay(res, key) {
  const hit = key && q('SELECT type, body FROM ai_cache WHERE key = ?').get(key);
  if (!hit) return false;
  res.writeHead(200, { 'Content-Type': hit.type, 'Cache-Control': 'no-cache' });
  res.end(hit.body);
  return true;
}
// worth keeping: the stream ran to its end, with no error, refusal or cut-off
const complete = s => (s.includes('"type":"message_stop"') && !/"stop_reason":"(max_tokens|refusal)"/.test(s) && !s.includes('"type":"error"'))
  || (s.includes('data: [DONE]') && !s.includes('"finish_reason":"length"') && !s.includes('"error"'));
function remember(key, type, body) {
  if (body.length > 3e6 || !complete(body)) return;
  q('INSERT OR REPLACE INTO ai_cache (key, type, body, created_at) VALUES (?, ?, ?, ?)').run(key, type, body, Date.now());
  q('DELETE FROM ai_cache WHERE key NOT IN (SELECT key FROM ai_cache ORDER BY created_at DESC LIMIT 500)').run();
}
async function forward(res, url, headers, payload, key) {
  const ac = new AbortController();
  res.on('close', () => { if (!res.writableEnded) ac.abort(); });   // the student left: stop paying for the answer
  const up = await fetch(url, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(payload) });
  if (up.status === 401 || up.status === 403) {
    console.error('Upstream rejected the server key:', up.status, (await up.text()).slice(0, 300));
    throw new HttpErr(502, "The server's AI key isn't working right now. Please tell your teacher or admin.");
  }
  if (up.status === 429) {   // the provider's limit (not the student's): say so plainly, keep the details in our log
    console.warn('Upstream rate limit:', (await up.text()).slice(0, 200));
    throw new HttpErr(429, 'The AI service is at its limit right now. Try again in a minute.');
  }
  const type = up.headers.get('content-type') || 'application/json', keep = key && up.ok ? [] : null;
  res.writeHead(up.status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  try { for await (const chunk of up.body) { res.write(chunk); if (keep) keep.push(chunk); } } catch { /* aborted */ }
  res.end();
  if (keep) remember(key, type, Buffer.concat(keep).toString('utf8'));
}
// Claude, called by the Anthropic SDK in the page (baseURL = /api/ai/anthropic). Our system prompt replaces whatever came in.
async function claudeProxy(req, res, user, url) {
  const b = await jsonBody(req, 14e6);
  allowModel(b.model, 'anthropic');
  if (!Array.isArray(b.messages) || b.messages.length !== 1 || b.messages[0].role !== 'user') throw new HttpErr(400, 'One question at a time.');
  checkContent(b.messages[0].content, 'image');
  const exec = Array.isArray(b.tools) && b.tools.length === 1 && b.tools[0] && b.tools[0].type === 'code_execution_20260521' && b.tools[0].name === 'code_execution';
  if (b.tools !== undefined && !exec) throw new HttpErr(400, 'Only the maths-checking tool is allowed.');
  const key = b.stream ? cacheKey('anthropic', b.model + (exec ? '+exec' : ''), b.messages[0].content) : null;
  if (replay(res, key)) return;   // answered before: free, and not counted against the student's limit
  spend(user);
  const out = { model: b.model, max_tokens: Math.min(+b.max_tokens || 16000, 64000), messages: [{ role: 'user', content: b.messages[0].content }],
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }] };
  for (const k of ['stream', 'thinking', 'output_config', 'fallbacks']) if (b[k] !== undefined) out[k] = b[k];
  if (exec) out.tools = [{ type: 'code_execution_20260521', name: 'code_execution' }];
  const beta = String(req.headers['anthropic-beta'] || '').split(',').map(s => s.trim()).filter(s => s === 'server-side-fallback-2026-07-01');
  await forward(res, 'https://api.anthropic.com/v1/messages' + (url.searchParams.get('beta') === 'true' ? '?beta=true' : ''),
    { 'x-api-key': KEYS.anthropic, 'anthropic-version': '2023-06-01', ...(beta.length ? { 'anthropic-beta': beta.join(',') } : {}) }, out, key);
}
// Groq and Gemini (OpenAI-compatible): [system, user]; the system message is always ours.
async function oaiProxy(req, res, user, provider) {
  const b = await jsonBody(req, 14e6);
  allowModel(b.model, provider);
  if (!Array.isArray(b.messages) || b.messages.length !== 2 || !b.messages[1] || b.messages[1].role !== 'user') throw new HttpErr(400, 'One question at a time.');
  checkContent(b.messages[1].content, 'image_url');
  const key = b.stream ? cacheKey(provider, b.model, b.messages[1].content) : null;
  if (replay(res, key)) return;
  spend(user);
  const out = { model: b.model, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: b.messages[1].content }] };
  for (const k of ['stream', 'temperature', 'reasoning_effort', 'response_format']) if (b[k] !== undefined) out[k] = b[k];
  for (const k of ['max_tokens', 'max_completion_tokens']) if (b[k] !== undefined) out[k] = Math.min(+b[k] || 4000, 16000);
  await forward(res, UPSTREAM[provider], { Authorization: 'Bearer ' + KEYS[provider] }, out, key);
}

// Does one of the student's saved lessons already answer this question? Claude Haiku compares meanings with the app's own
// prompt; the reply is only a number, so this can't be used as a general chatbot. A few tokens each: not counted against
// the daily lesson limit, but capped per minute.
async function matchSaved(req, res, user) {
  const b = await jsonBody(req, 64e3);
  const question = String(b.question || '').slice(0, 500).trim(), saved = Array.isArray(b.saved) ? b.saved.slice(0, 40).map(s => String(s).slice(0, 300)) : [];
  if (!question || !saved.length || !KEYS.anthropic) return json(res, 200, { index: -1 });
  const now = Date.now(), k = user.id + ':match', list = (recent.get(k) || []).filter(t => now - t < 60e3);
  if (list.length >= 20) return json(res, 200, { index: -1 });
  list.push(now); recent.set(k, list);
  const up = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': KEYS.anthropic, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MATCH_MODEL, max_tokens: 8, thinking: { type: 'disabled' }, system: MATCH_SYSTEM, messages: [{ role: 'user', content: matchPrompt(question, saved) }] }) });
  if (!up.ok) { console.warn('match:', up.status, (await up.text()).slice(0, 200)); return json(res, 200, { index: -1 }); }
  const j = await up.json();
  json(res, 200, { index: matchIndex((j.content || []).filter(c => c.type === 'text').map(c => c.text).join(''), saved.length) });
}

/* ---------- office files to PDF (needs LibreOffice on this machine) ---------- */
const OFFICE = new Set(['docx', 'doc', 'pptx', 'ppt', 'odt', 'odp']);
const SOFFICE = ENV.SOFFICE || (process.platform === 'win32' ? 'C:\\Program Files\\LibreOffice\\program\\soffice.exe' : 'soffice');
async function convert(req, res, url) {
  const ext = (path.extname(url.searchParams.get('name') || '').slice(1) || '').toLowerCase();
  if (!OFFICE.has(ext)) throw new HttpErr(400, 'Only Word, PowerPoint and OpenDocument files can be converted.');
  const data = await readBody(req, 26e6), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wb-'));
  try {
    fs.writeFileSync(path.join(dir, 'in.' + ext), data);
    await new Promise((ok, no) => execFile(SOFFICE, ['--headless', '--convert-to', 'pdf', '--outdir', dir, path.join(dir, 'in.' + ext)], { timeout: 90e3 },
      e => e ? no(e.code === 'ENOENT' ? new HttpErr(501, 'LibreOffice is not installed on this server.') : new HttpErr(422, 'That file could not be converted.')) : ok()));
    res.writeHead(200, { 'Content-Type': 'application/pdf' });
    res.end(fs.readFileSync(path.join(dir, 'in.pdf')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/* ---------- the app's files ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
function serveStatic(res, pathname) {
  let file;
  try { file = path.join(APP, pathname === '/' ? 'index.html' : decodeURIComponent(pathname)); } catch { throw new HttpErr(400, 'Bad path.'); }
  if (!file.startsWith(APP + path.sep) || !TYPES[path.extname(file)]) { res.writeHead(404); res.end('Not found'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}
// uploaded files are only ever served back as these types, sandboxed: nothing a student uploads can run on our origin
const FILE_TYPES = /^(application\/pdf|image\/(png|jpeg|webp|gif))$/;

/* ---------- routes ---------- */
const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  try {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return serveStatic(res, url.pathname);
    // state-changing calls must come from our own page (the session cookie is SameSite=Lax as well)
    if (req.method !== 'GET' && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) throw new HttpErr(403, 'Cross-site request refused.');
    const p = url.pathname.slice(4), user = userOf(req), M = req.method;
    let m;

    if (M === 'GET' && p === '/config') {
      return json(res, 200, { googleClientId: ENV.GOOGLE_CLIENT_ID || '', providers: Object.keys(KEYS).filter(k => KEYS[k]), devLogin: devOk(req), user });
    }
    if (M === 'POST' && p === '/auth/google') {
      const u = await verifyGoogle((await jsonBody(req)).credential);
      return json(res, 200, { user: u }, { 'Set-Cookie': startSession(req, u) });
    }
    if (M === 'POST' && p === '/auth/dev') {
      if (!devOk(req)) throw new HttpErr(404, 'Not found.');
      const name = String((await jsonBody(req)).name || 'Test Student').slice(0, 40);
      const u = { id: 'dev:' + name.toLowerCase().replace(/\W+/g, '-'), email: 'dev@localhost', name, picture: '' };
      return json(res, 200, { user: u }, { 'Set-Cookie': startSession(req, u) });
    }
    if (M === 'POST' && p === '/auth/logout') {
      const t = cookies(req).sid;
      if (t) q('DELETE FROM sessions WHERE token = ?').run(hash(t));
      return json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
    }

    if (!user) throw new HttpErr(401, 'Sign in first.');
    if (M === 'GET' && p === '/lessons') {
      return json(res, 200, q('SELECT data, updated_at FROM lessons WHERE user_id = ?').all(user.id).map(r => ({ ...JSON.parse(r.data), updatedAt: r.updated_at })));
    }
    if ((m = p.match(/^\/lessons\/([\w-]{1,64})$/))) {
      if (M === 'PUT') {
        const b = await jsonBody(req, 5e6);
        if (!b || b.id !== m[1] || typeof b.title !== 'string' || !Array.isArray(b.frames)) throw new HttpErr(400, 'Bad lesson.');
        q(`INSERT INTO lessons (user_id, id, data, updated_at) VALUES (?, ?, ?, ?)
           ON CONFLICT(user_id, id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`).run(user.id, m[1], JSON.stringify(b), +b.updatedAt || Date.now());
        return json(res, 200, { ok: true });
      }
      if (M === 'DELETE') {
        q('DELETE FROM lessons WHERE user_id = ? AND id = ?').run(user.id, m[1]);
        q('DELETE FROM files WHERE user_id = ? AND id = ?').run(user.id, m[1]);
        return json(res, 200, { ok: true });
      }
    }
    if ((m = p.match(/^\/files\/([\w-]{1,64})$/))) {
      if (M === 'PUT') {
        const type = String(req.headers['content-type'] || '').split(';')[0];
        if (!FILE_TYPES.test(type)) throw new HttpErr(415, 'Only PDFs and images can be stored.');
        const data = await readBody(req, 26e6);
        q(`INSERT INTO files (user_id, id, type, data) VALUES (?, ?, ?, ?)
           ON CONFLICT(user_id, id) DO UPDATE SET type = excluded.type, data = excluded.data`).run(user.id, m[1], type, data);
        return json(res, 200, { ok: true });
      }
      if (M === 'GET') {
        const f = q('SELECT type, data FROM files WHERE user_id = ? AND id = ?').get(user.id, m[1]);
        if (!f) throw new HttpErr(404, 'No such file.');
        res.writeHead(200, { 'Content-Type': f.type, 'Content-Security-Policy': "sandbox; default-src 'none'", 'Cache-Control': 'private, no-cache' });
        return res.end(Buffer.from(f.data));
      }
    }
    if (M === 'POST' && p === '/convert') return await convert(req, res, url);
    if (M === 'POST' && p === '/match') return await matchSaved(req, res, user);
    if (M === 'POST' && p === '/ai/anthropic/v1/messages') return await claudeProxy(req, res, user, url);
    if (M === 'POST' && (m = p.match(/^\/ai\/oai\/(groq|google)\/chat\/completions$/))) return await oaiProxy(req, res, user, m[1]);
    throw new HttpErr(404, 'Not found.');
  } catch (e) {
    const status = e instanceof HttpErr ? e.status : 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) json(res, status, { error: { message: status === 500 ? 'Something went wrong on the server.' : e.message } });
    else res.end();
  }
});
server.listen(PORT, () => console.log(`Whiteboard on http://localhost:${PORT}  (AI: ${Object.keys(KEYS).filter(k => KEYS[k]).join(', ') || 'no keys set'})`));
