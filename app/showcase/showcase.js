/* Prebuilt showcase lessons: hand-made animations with recorded narration, opened instantly for matching questions.
   Each lesson file calls Showcase.add({...}) with its words (English and Bangla) and a render(g, step, u, info) that draws
   the scene for any moment (u = 0..1 through the step), so the player can pause, scrub and replay it.
   showcase/audio.js (made once by tools/make-showcase-audio.js) gives each recorded step its length and word timings. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const list = [], audio = {};
  function add(def) { list.push(def); Board.scenes[def.id] = { render: def.render }; }
  const setAudio = (id, data) => { audio[id] = data; };
  const match = q => list.find(d => d.match.some(r => r.test(q))) || null;
  // the lesson the player runs: one scene object, plus each step's words (and its recorded timing, when there is audio)
  function build(id, lang) {
    const d = list.find(x => x.id === id);
    if (!d) return null;
    const L = d.steps.every(s => s[lang]) ? lang : 'en', a = audio[id] && audio[id][L];
    return {
      title: d.title[L] || d.title.en, mode: 'visual', view: { x: [0, 800], y: [0, 450], equal: false }, vars: [], showcase: id, lang: L,
      steps: d.steps.map((s, i) => {
        const words = s[L].trim().split(/\s+/).length;
        const timed = a && a[i] ? { dur: a[i].dur, wt: a[i].wt } : { dur: Math.max(s.min || 6, words / (L === 'bn' ? 2.1 : 2.6) + 1.4) };
        return { narration: s[L], ...timed, actions: i === 0 ? [{ op: 'create', obj: { type: 'scene', id: 'scene', name: id }, anim: 'fade' }] : [] };
      }),
    };
  }
  const audioUrl = (id, lang, i) => audio[id] && audio[id][lang] && audio[id][lang][i] ? `showcase/audio/${id}/${lang}/${String(i + 1).padStart(2, '0')}.mp3` : null;

  /* ---------- the drawing kit the scenes share ---------- */
  const el = (tag, a, parent) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };
  // set attributes, touching the DOM only when a value really changes (scenes redraw every frame)
  const set = (e, a) => {
    for (const k in a) {
      const v = typeof a[k] === 'number' ? String(Math.round(a[k] * 100) / 100) : String(a[k]);
      if (e.getAttribute(k) !== v) e.setAttribute(k, v);
    }
  };
  const clamp = v => Math.max(0, Math.min(1, v));
  const seg = (u, a, b) => clamp((u - a) / (b - a));
  const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const lerp = (a, b, k) => a + (b - a) * k;
  // a value that changes through the lesson: keys [step, u0, u1, to]; earlier steps are finished, later ones haven't started
  function track(s, u, v0, keys, fn = ease) {
    let v = v0;
    for (const [ks, a, b, to] of keys) {
      if (ks < s) v = to;
      else if (ks === s) { if (u >= b) v = to; else if (u > a) v = lerp(v, to, fn((u - a) / (b - a))); }
    }
    return v;
  }
  // in during a..b, out during c..d of the same step
  const fade = (u, a, b, c = 2, d = 3) => Math.min(seg(u, a, b), 1 - seg(u, c, d));
  const tr = (o, lang) => typeof o === 'string' ? o : (o[lang] || o.en);
  // a label: text with an optional leader line to the thing it names
  function label(parent, cls = 'sc-lbl', color = '#EDEDEF', ask) {
    const g = el('g', ask ? { 'data-ask': ask } : {}, parent), line = el('path', { fill: 'none', stroke: color, 'stroke-width': 1.1, opacity: 0.55 }, g);
    const tx = el('text', { class: cls, fill: color }, g);
    return {
      g, tx,
      show(text, x, y, op, opts = {}) {
        if (tx.textContent !== text) tx.textContent = text;
        set(g, { opacity: op, display: op > 0.01 ? 'inline' : 'none' });
        set(tx, { x, y, 'text-anchor': opts.anchor || 'start' });
        set(line, { d: opts.to ? `M${opts.from ? opts.from[0] : x} ${opts.from ? opts.from[1] : y - 4}L${opts.to[0]} ${opts.to[1]}` : 'M0 0' , opacity: opts.to ? 0.55 : 0 });
        if (opts.fill) set(tx, { fill: opts.fill });
      },
    };
  }
  const arrowPath = (x1, y1, x2, y2, h = 8) => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${(x2 - h * Math.cos(a + d)).toFixed(1)} ${(y2 - h * Math.sin(a + d)).toFixed(1)}`;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}M${p(0.5)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${p(-0.5)}`;
  };
  // show or hide (and stop drawing) a part of the scene
  const vis = (e, op) => set(e, { opacity: op, display: op > 0.01 ? 'inline' : 'none' });
  // a set of named labels, and a reset that hides them all before a frame is drawn
  const labels = (parent, names, cls) => Object.fromEntries(names.map(n => [n, label(parent, cls)]));
  const hideAll = Ls => { for (const k in Ls) Ls[k].show('', 0, 0, 0); };
  const bnNum = s => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const C = { ink: '#EDEDEF', dim: '#8A8A93', faint: 'rgba(255,255,255,.16)', iris: '#7B8CFF', coral: '#FF7A5C', mint: '#5FE3B5', yellow: '#F5C46A',
    sky: '#6FB7FF', violet: '#B18CFF', pink: '#FF6B9A', cyan: '#3DD6F5', orange: '#FF9F43', red: '#FF5D5D' };
  window.Showcase = {
    add, audio: setAudio, match, build, audioUrl, list,
    lib: { el, set, clamp, seg, ease, easeOut, smooth, lerp, track, fade, tr, label, arrowPath, C, NS, vis, labels, hideAll, bnNum },
  };
})();
