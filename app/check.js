// Run: node app/check.js
// Checks the streaming lesson parser: steps must appear one by one as text streams in, never vanish,
// and braces/quotes inside strings must not confuse it.
const fs = require('fs'), path = require('path'), assert = require('assert');
globalThis.window = {};
new Function(fs.readFileSync(path.join(__dirname, 'ai.js'), 'utf8'))();
const { extract, SAMPLE } = window.AI;

const full = '```json\n' + JSON.stringify(SAMPLE, null, 2) + '\n```';
let seen = 0;
for (let i = 1; i <= full.length; i++) {
  const r = extract(full.slice(0, i));
  assert(r.steps.length >= seen, 'a parsed step disappeared');
  seen = r.steps.length;
  if (r.header) assert.strictEqual(r.header.title, SAMPLE.title);
}
assert.strictEqual(seen, SAMPLE.steps.length);
assert.deepStrictEqual(extract(full).steps, SAMPLE.steps);

const tricky = { title: 't', mode: 'text', view: { x: [0, 1], y: [0, 1], equal: true }, vars: [],
  steps: [{ narration: 'a "quoted} {word" \\ here', actions: [] }, { narration: 'b', actions: [] }] };
assert.deepStrictEqual(extract(JSON.stringify(tricky)).steps, tricky.steps);

console.log(`ok: parser streamed ${seen} steps`);
