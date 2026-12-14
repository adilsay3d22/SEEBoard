/* Records the narration for the prebuilt showcase lessons, once, with ElevenLabs.
   usage:  XI=<elevenlabs key> node tools/make-showcase-audio.js [--count] [id:lang ...]
   Each lesson+language is recorded whole or not at all (a half-voiced lesson would switch voices midway).
   Writes app/showcase/audio/<id>/<lang>/NN.mp3 + timing.json, then rebuilds app/showcase/audio.js from every timing.json.
   Already-recorded lessons are skipped unless their words changed. When credits run out it stops; a lesson cut short keeps its
   finished steps in partial.json and carries on from there next time, so no credit is spent twice. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const APP = path.join(__dirname, '..', 'app'), SC = path.join(APP, 'showcase'), OUT = path.join(SC, 'audio');
const VOICE = 'XrExE9yKIg1WjnnlVkGX', MODEL = 'eleven_v3';

// load the lesson files with just enough of a browser to register them
const ctx = { Board: { scenes: {} }, console };
ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="(showcase\/[^"]+)"/g)) if (!m[1].endsWith('audio.js')) vm.runInContext(fs.readFileSync(path.join(APP, m[1]), 'utf8'), ctx, { filename: m[1] });
const lessons = ctx.Showcase.list;
const words = t => t.trim().split(/\s+/);
const clean = t => t.replace(/\s+/g, ' ').trim();
const hash = steps => crypto.createHash('sha1').update(JSON.stringify(steps)).digest('hex').slice(0, 12);

// what to record, in priority order: the DNA lesson in both languages, then every other lesson in English, then Bangla
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
let jobs = args.length ? args.map(a => a.split(':')) : [['dna-replication', 'en'], ['dna-replication', 'bn'],
  ...lessons.filter(l => l.id !== 'dna-replication').map(l => [l.id, 'en']), ...lessons.filter(l => l.id !== 'dna-replication').map(l => [l.id, 'bn'])];
jobs = jobs.map(([id, lang]) => { const l = lessons.find(x => x.id === id); if (!l) throw new Error('no lesson ' + id); const steps = l.steps.map(s => clean(s[lang])); return { id, lang, steps, chars: steps.join('').length, h: hash(steps) }; });
const done = j => { try { return JSON.parse(fs.readFileSync(path.join(OUT, j.id, j.lang, 'timing.json'), 'utf8')).hash === j.h; } catch { return false; } };

if (process.argv.includes('--count')) {
  for (const j of jobs) console.log(`${j.id}:${j.lang}`.padEnd(22), String(j.chars).padStart(5), 'chars', done(j) ? '(recorded)' : '');
  console.log('total still to record:', jobs.filter(j => !done(j)).reduce((a, j) => a + j.chars, 0));
  process.exit(0);
}
const KEY = process.env.XI;
if (!KEY) { console.error('set XI to the ElevenLabs key'); process.exit(1); }

async function tts(text) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify({ text, model_id: MODEL }),
  });
  const body = await r.text();
  if (!r.ok) { const e = new Error(`${r.status} ${body.slice(0, 300)}`); e.quota = /quota|credits|limit/i.test(body); e.left = +(body.match(/(\d+) credits? remaining/i) || [])[1]; throw e; }
  return JSON.parse(body);
}
// the start time of each word, from the per-character alignment
function wordTimes(text, al) {
  const starts = [];
  let i = 0;
  for (const w of words(text)) { i = text.indexOf(w, i); starts.push(i); i += w.length; }
  const ch = al.character_start_times_seconds, n = al.characters.length;
  return starts.map(c => +(n === text.length ? ch[c] : ch[Math.min(n - 1, Math.round(c / text.length * n))]).toFixed(2));
}

(async () => {
  let left = Infinity;
  for (const j of jobs) {
    if (done(j)) { console.log('have', j.id, j.lang); continue; }
    const dir = path.join(OUT, j.id, j.lang), part = path.join(dir, 'partial.json');
    let timing = [];
    try { const p = JSON.parse(fs.readFileSync(part, 'utf8')); if (p.hash === j.h) timing = p.steps; } catch {}
    const need = j.steps.slice(timing.length).join('').length;
    if (need > left) { console.log('skip', j.id, j.lang, `(needs ${need}, ${left} left)`); continue; }
    fs.mkdirSync(dir, { recursive: true });
    try {
      for (let i = timing.length; i < j.steps.length; i++) {
        const res = await tts(j.steps[i]), al = res.alignment, ends = al.character_end_times_seconds;
        fs.writeFileSync(path.join(dir, String(i + 1).padStart(2, '0') + '.mp3'), Buffer.from(res.audio_base64, 'base64'));
        timing.push({ dur: +(ends[ends.length - 1] + 0.7).toFixed(2), wt: wordTimes(j.steps[i], al) });
        fs.writeFileSync(part, JSON.stringify({ hash: j.h, steps: timing }));
        process.stdout.write(`${j.id}:${j.lang} ${i + 1}/${j.steps.length}\r`);
      }
      fs.writeFileSync(path.join(dir, 'timing.json'), JSON.stringify({ hash: j.h, steps: timing }));
      fs.rmSync(part, { force: true });
      console.log('recorded', j.id, j.lang, j.chars, 'chars        ');
    } catch (e) {
      console.log('failed', j.id, j.lang, e.message);
      if (!e.quota) continue;
      left = Number.isFinite(e.left) ? e.left : 0;
      if (!left) break;
    }
  }
  // rebuild audio.js from everything recorded
  const out = ['/* Made by tools/make-showcase-audio.js: each recorded step\'s length (s) and word start times. */'];
  for (const l of lessons) {
    const per = {};
    for (const lang of ['en', 'bn']) { try { per[lang] = JSON.parse(fs.readFileSync(path.join(OUT, l.id, lang, 'timing.json'), 'utf8')).steps; } catch {} }
    if (Object.keys(per).length) out.push(`Showcase.audio(${JSON.stringify(l.id)}, ${JSON.stringify(per)});`);
  }
  fs.writeFileSync(path.join(SC, 'audio.js'), out.join('\n') + '\n');
  console.log('audio.js written:', out.length - 1, 'lessons with voice');
})();
