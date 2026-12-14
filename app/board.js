/* Whiteboard engine.
   A lesson is DATA (JSON written by Claude), never code. This file validates it, replays it at any
   (step, time), and renders SVG. Every expression runs through a locked-down math.js. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const FW = 800, FH = 450;      // every frame is a 16:9 "slide" on the infinite board
  const WPS = 2.6;               // narration pace (words per second) used for timing and cues
  const COLORS = { ink: '#EDEDEF', blue: '#7B8CFF', red: '#FF7A5C', green: '#5FE3B5', yellow: '#F5C46A', dim: '#8A8A93' };
  const PAPER = { ink: '#1F2430', blue: '#2350D8', red: '#D6402B', green: '#13845A', yellow: '#B26F00', dim: '#5F6673' };   // pen colours on a white page
  const DEF_COLOR = { axes: 'dim', plot: 'blue', point: 'ink', segment: 'ink', circle: 'blue', polygon: 'blue', text: 'ink', tangent: 'red', area: 'blue',
    arrow: 'dim', code: 'ink', cells: 'blue', curve: 'blue', angle: 'yellow', table: 'ink', callout: 'ink', bars: 'blue', quiz: 'ink' };
  // x = plot variable, k = repeat index, u = curve parameter; plus the functions lessons call.
  // Any other name (sum, count, i…) may shadow math.js, since lesson vars win.
  const RESERVED = new Set(['x', 'k', 'u', 'e', 'pi', 'E', 'PI', 'true', 'false', 'Infinity', 'NaN', 'sin', 'cos', 'tan', 'asin', 'acos',
    'atan', 'atan2', 'exp', 'log', 'sqrt', 'abs', 'round', 'floor', 'ceil', 'min', 'max', 'mod', 'sign', 'pow']);

  /* ---------- safe math: keep compile, disable the dangerous functions (math.js security guide) ---------- */
  const M = math.create(math.all);
  const compile = M.compile;
  const disabled = n => function () { throw new Error(n + ' is disabled'); };
  M.import(Object.fromEntries(['import', 'createUnit', 'reviver', 'evaluate', 'parse', 'simplify', 'derivative', 'resolve']
    .map(n => [n, disabled(n)])), { override: true });

  const compiled = new Map();
  function getC(src) {
    if (compiled.has(src)) return compiled.get(src);
    let c = null;
    if (src.length <= 200) { try { c = compile(src); } catch { c = null; } }
    compiled.set(src, c);
    return c;
  }
  const num = r => typeof r === 'number' ? r : (r && typeof r.re === 'number' && !r.im ? r.re : NaN);
  function ev(v, scope) {
    if (typeof v === 'number') return v;
    if (typeof v !== 'string') return NaN;
    const c = getC(v);
    if (!c) return NaN;
    try { return num(c.evaluate(scope)); } catch { return NaN; }
  }

  /* ---------- validation ---------- */
  const isNum = v => typeof v === 'number' && isFinite(v);
  // no assignments: an expression can read vars but never change them
  const okExpr = v => typeof v === 'string' && v.length <= 200 && !/(^|[^=<>!])=(?!=)/.test(v) && !!getC(v);
  const okVal = v => isNum(v) || okExpr(v);
  const okPair = v => Array.isArray(v) && v.length === 2 && okVal(v[0]) && okVal(v[1]);
  const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  const CHECK = {
    s: v => typeof v === 'string', b: v => typeof v === 'boolean', e: okExpr, v: okVal, p: okPair,
    P: v => Array.isArray(v) && v.length >= 2 && v.length <= 60 && v.every(okPair),
    c: v => typeof v === 'string' && v in COLORS,
    L: v => Array.isArray(v) && v.length >= 1 && v.length <= 30 && v.every(s => typeof s === 'string'),         // code lines
    A: v => Array.isArray(v) && v.length >= 1 && v.length <= 20 && v.every(s => typeof s === 'string' || isNum(s)), // cell values
    T: v => Array.isArray(v) && v.length >= 1 && v.length <= 12 && v.every(r => Array.isArray(r) && r.length >= 1 && r.length <= 6 &&
      r.every(s => typeof s === 'string' || isNum(s))),                                                            // table rows
    V: v => Array.isArray(v) && v.length >= 1 && v.length <= 20 && v.every(okVal),                                  // bar values
    S: v => Array.isArray(v) && v.length <= 20 && v.every(s => typeof s === 'string'),                              // bar labels
    Q: v => Array.isArray(v) && v.length >= 2 && v.length <= 5 && v.every(s => typeof s === 'string'),             // quiz options
    i: v => Number.isInteger(v) && v >= 0 && v <= 4,                                                               // quiz answer index
  };
  // required / optional fields per object type ('r' = an existing plot's id, 'o' = any existing object's id)
  const SPEC = {
    axes:    { req: {},                               opt: { xLabel: 's', yLabel: 's', grid: 'b' } },
    plot:    { req: { fn: 'e' },                      opt: { domain: 'p', color: 'c', label: 's' } },
    point:   { req: { at: 'p' },                      opt: { color: 'c', label: 's' } },
    segment: { req: { from: 'p', to: 'p' },           opt: { color: 'c', style: 's', arrow: 'b', label: 's' } },
    circle:  { req: { center: 'p', r: 'v' },          opt: { color: 'c', fill: 'b' } },
    polygon: { req: { points: 'P' },                  opt: { color: 'c', fill: 'b', label: 's' } },
    text:    { req: { at: 'p', text: 's' },           opt: { color: 'c', size: 's', box: 'b', width: 'v' } },
    tangent: { req: { plot: 'r', x: 'v' },            opt: { color: 'c', showSlope: 'b' } },
    area:    { req: { plot: 'r', from: 'v', to: 'v' }, opt: { color: 'c' } },
    arrow:   { req: { from: 'o', to: 'o' },           opt: { color: 'c', label: 's', style: 's' } },
    code:    { req: { at: 'p', lines: 'L' },          opt: { highlight: 'v', size: 's', color: 'c' } },
    cells:   { req: { at: 'p', values: 'A' },         opt: { highlight: 'v', label: 's', color: 'c' } },
    curve:   { req: { x: 'e', y: 'e' },               opt: { range: 'p', color: 'c', fill: 'b', label: 's', style: 's' } },
    angle:   { req: { at: 'p', from: 'p', to: 'p' },  opt: { color: 'c', label: 's', right: 'b' } },
    table:   { req: { at: 'p', rows: 'T' },           opt: { header: 'b', highlight: 'v', size: 's', color: 'c' } },
    callout: { req: { at: 'p', to: 'p', text: 's' },  opt: { color: 'c' } },
    bars:    { req: { values: 'V' },                  opt: { labels: 'S', x0: 'v', dx: 'v', highlight: 'v', color: 'c' } },
    quiz:    { req: { at: 'p', q: 's', options: 'Q', answer: 'i' }, opt: { explain: 's' } },
    scene:   { req: { name: 's' },                    opt: {} },   // a hand-built showcase animation (Board.scenes), drawn by its own code
  };
  const SCENES = {};   // name → { render(g, step, u, info) }: prebuilt lessons register here

  function cleanObj(o, ctx, problems) {
    if (!o || typeof o !== 'object' || !SPEC[o.type] || typeof o.id !== 'string' || !o.id) { problems.push('bad object'); return null; }
    const spec = SPEC[o.type], out = { type: o.type, id: o.id.slice(0, 40) };
    for (const [k, t] of Object.entries(spec.req)) {
      if (t === 'r' || t === 'o') {
        if (!(t === 'r' ? ctx.plots : ctx.ids).has(o[k])) { problems.push(`${o.id}: unknown ${t === 'r' ? 'plot' : 'object'} "${o[k]}"`); return null; }
        out[k] = o[k];
      } else if (!CHECK[t](o[k])) { problems.push(`${o.id}: bad ${k}`); return null; }
      else out[k] = t === 's' ? o[k].slice(0, 600) : t === 'L' ? o[k].map(s => s.slice(0, 80)) : t === 'Q' ? o[k].map(s => s.slice(0, 160)) : o[k];
    }
    for (const [k, t] of Object.entries(spec.opt)) {
      if (o[k] !== undefined && o[k] !== null && CHECK[t](o[k])) out[k] = t === 's' ? o[k].slice(0, k === 'explain' ? 400 : 120) : o[k];
    }
    if (out.type === 'quiz' && out.answer >= out.options.length) { problems.push(`${o.id}: answer is not an option`); return null; }
    // any object can be drawn n times; its values may use k = 0..n-1 (rungs, grids, particles…)
    if (Number.isInteger(o.repeat) && o.repeat > 1) out.repeat = Math.min(60, o.repeat);
    return out;
  }

  function validateHeader(h) {
    h = h && typeof h === 'object' ? h : {};
    const rng = (r, d) => Array.isArray(r) && r.length === 2 && isNum(r[0]) && isNum(r[1]) && r[1] > r[0] ? r : d;
    const view = h.view && typeof h.view === 'object' ? h.view : {};
    const vars = (Array.isArray(h.vars) ? h.vars : [])
      .filter(v => v && typeof v.name === 'string' && /^[A-Za-z_]\w{0,15}$/.test(v.name) && !RESERVED.has(v.name) && isNum(v.value))
      .slice(0, 8)
      .map(v => {
        const min = isNum(v.min) ? Math.min(v.min, v.value) : Math.min(0, v.value);
        const max = isNum(v.max) && v.max > min ? Math.max(v.max, v.value) : Math.max(min + 1, v.value);
        return { name: v.name, value: v.value, min, max, label: str(v.label, 30) || v.name, slider: v.slider === true };
      });
    return {
      title: str(h.title, 90) || 'Untitled lesson',
      mode: ['visual', 'diagram', 'text'].includes(h.mode) ? h.mode : 'visual',
      view: { x: rng(view.x, [-5, 5]), y: rng(view.y, [-3, 3]), equal: view.equal === true },
      vars,
      ...(typeof h.showcase === 'string' && SCENES[h.showcase] ? { showcase: h.showcase, lang: h.lang === 'bn' ? 'bn' : 'en' } : {}),
    };
  }

  const makeCtx = header => ({ ids: new Set(), plots: new Set(), types: new Map(), vars: new Set(header.vars.map(v => v.name)) });
  const clampDur = (d, def) => isNum(d) ? Math.min(12, Math.max(0.2, d)) : def;

  // Drops anything invalid instead of failing: a bad action must never crash the lesson.
  function validateStep(s, ctx) {
    const problems = [];
    if (!s || typeof s !== 'object' || typeof s.narration !== 'string') return { step: null, problems: ['bad step'] };
    const acts = [];
    for (const a of Array.isArray(s.actions) ? s.actions.slice(0, 30) : []) {
      if (!a || typeof a !== 'object') continue;
      const cue = typeof a.cue === 'string' && a.cue ? a.cue.slice(0, 24) : undefined;
      if (a.op === 'create') {
        const o = cleanObj(a.obj, ctx, problems);
        if (!o) continue;
        if (ctx.ids.has(o.id) || ctx.types.has(o.id)) { problems.push(`duplicate id ${o.id}`); continue; }
        ctx.ids.add(o.id); ctx.types.set(o.id, o.type);
        if (o.type === 'plot') ctx.plots.add(o.id);
        acts.push({ op: 'create', obj: o, anim: ['draw', 'fade', 'grow'].includes(a.anim) ? a.anim : undefined, cue });
      } else if (a.op === 'morph') {
        const o = cleanObj(a.obj, ctx, problems);
        if (!o || !ctx.ids.has(o.id) || ctx.types.get(o.id) !== o.type) { problems.push('bad morph'); continue; }
        acts.push({ op: 'morph', obj: o, dur: clampDur(a.dur, 1), cue });
      } else if (a.op === 'animate') {
        if (!ctx.vars.has(a.var) || !isNum(a.to)) { problems.push(`bad animate ${a.var}`); continue; }
        acts.push({ op: 'animate', var: a.var, to: a.to, dur: clampDur(a.dur, 2), cue });
      } else if (a.op === 'highlight' || a.op === 'remove') {
        if (!ctx.ids.has(a.target)) { problems.push(`unknown target ${a.target}`); continue; }
        if (a.op === 'remove') { ctx.ids.delete(a.target); ctx.plots.delete(a.target); }
        acts.push({ op: a.op, target: a.target, cue });
      } else if (a.op === 'clear') {   // a new scene: everything on the board fades away, ids can be reused
        ctx.ids.clear(); ctx.plots.clear(); ctx.types.clear();
        acts.push({ op: 'clear', cue });
      } else problems.push(`unknown op ${a.op}`);
    }
    // a prebuilt step can carry its recorded length and when each word is spoken (from the narration audio)
    const timed = isNum(s.dur) ? { dur: Math.min(90, Math.max(1, s.dur)) } : {};
    if (timed.dur && Array.isArray(s.wt) && s.wt.length <= 400 && s.wt.every(isNum)) timed.wt = s.wt;
    return { step: { narration: s.narration.slice(0, 900), actions: acts, ...timed }, problems };
  }

  function validateLesson(raw) {
    const header = validateHeader(raw), ctx = makeCtx(header), steps = [];
    for (const s of raw && Array.isArray(raw.steps) ? raw.steps : []) {
      const r = validateStep(s, ctx);
      if (r.step) steps.push(r.step);
    }
    return { ...header, steps };
  }

  /* ---------- timing: narration pace + {cue} markers decide when each action starts ---------- */
  const CUE = /(?<!\{)\{([A-Za-z0-9_]+)\}(?!\})/g;   // {t} is a cue; {{expr}} is a live value, not a cue
  const cleanNarration = n => n.replace(CUE, '').replace(/\s+/g, ' ').trim();
  const defAnim = type => ['plot', 'segment', 'circle', 'polygon', 'axes', 'tangent', 'arrow', 'curve', 'angle', 'bars'].includes(type) ? 'draw' : type === 'point' ? 'grow' : 'fade';  function actDur(a) {
    if (a.op === 'create') {
      const an = a.anim || defAnim(a.obj.type);
      const base = an === 'draw' ? (['plot', 'area', 'polygon', 'circle'].includes(a.obj.type) ? 1.5 : 0.9) : an === 'grow' ? 0.5 : 0.6;
      return base + (a.obj.repeat ? 0.08 * a.obj.repeat : 0);   // repeated copies appear one after another
    }
    if (a.op === 'highlight') return 1;
    if (a.op === 'remove' || a.op === 'clear') return 0.5;
    return a.dur;
  }
  function timeline(step) {
    const cues = {};
    let words = 0;
    for (const m of step.narration.matchAll(/(?<!\{)\{([A-Za-z0-9_]+)\}(?!\})|[^\s{}]+/g)) {
      if (m[1]) { if (!(m[1] in cues)) cues[m[1]] = 0.25 + words / WPS; } else words++;
    }
    // actions without a matching {cue} are spread over the narration instead of firing in a burst
    const matched = a => a.cue && a.cue in cues, un = step.actions.filter(a => !matched(a)).length;
    const span = Math.max(0, words / WPS * 0.7 - 0.25);
    let j = 0, end = 0;
    const acts = step.actions.map((a, i) => {
      let start;
      if (matched(a)) start = cues[a.cue];
      else { start = 0.25 + (un > 1 ? span * j / (un - 1) : 0); j++; }
      const dur = actDur(a);
      end = Math.max(end, start + dur);
      return { ...a, start, dur, i };
    }).sort((p, q) => p.start - q.start || p.i - q.i);
    return { text: cleanNarration(step.narration), acts, dur: step.dur || Math.max(2.2, words / WPS + 0.9, end + 0.7), wt: step.wt };
  }

  /* ---------- replay: the scene at (step, t) is a pure function of the lesson ---------- */
  const clamp01 = t => Math.max(0, Math.min(1, t));
  const ease = t => { t = clamp01(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeBack = t => { t = clamp01(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const lerp = (a, b, p) => a + (b - a) * p;
  function lerpObj(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, p);
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return b.map((v, i) => lerpObj(a[i], v, p));
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(b)) {
      const o = {};
      for (const k in b) o[k] = lerpObj(a[k], b[k], p);
      return o;
    }
    return p < 0.5 && a !== undefined ? a : b;
  }

  function stateAt(lesson, tls, stepIdx, t, overrides) {
    const vars = {};
    for (const v of lesson.vars) vars[v.name] = v.value;
    const objs = new Map();
    const last = Math.min(stepIdx, tls.length - 1);
    for (let k = 0; k <= last; k++) {
      const tk = k < stepIdx ? Infinity : t;
      for (const a of tls[k].acts) {
        if (tk < a.start) continue;
        const p = Math.min(1, (tk - a.start) / a.dur);
        if (a.op === 'create') objs.set(a.obj.id, { obj: a.obj, p, anim: a.anim || defAnim(a.obj.type), hl: 0, fade: 1 });
        else if (a.op === 'morph') { const o = objs.get(a.obj.id); if (o) o.obj = p >= 1 ? a.obj : lerpObj(o.obj, a.obj, ease(p)); }
        else if (a.op === 'animate') vars[a.var] = lerp(vars[a.var], a.to, ease(p));
        else if (a.op === 'highlight') { const o = objs.get(a.target); if (o && k === stepIdx) o.hl = Math.min(1, p * 4); }
        else if (a.op === 'remove' || a.op === 'clear') {
          // remove takes the target and any arrow attached to it; clear takes everything
          const gone = (id, q) => a.op === 'clear' || id === a.target || (q.obj.type === 'arrow' && (q.obj.from === a.target || q.obj.to === a.target));
          for (const [id, q] of objs) if (gone(id, q)) { if (p >= 1) objs.delete(id); else q.fade = Math.min(q.fade, 1 - p); }
        }
      }
    }
    if (overrides) Object.assign(vars, overrides);
    return { vars, objs, step: last, t };
  }

  /* ---------- rendering ---------- */
  function mapper(view, H = FH) {   // frames are FW wide and H tall (FH on the board, a page's height on paper)
    let [x0, x1] = view.x, [y0, y1] = view.y;
    if (view.equal) {
      const ax = (x1 - x0) / FW, ay = (y1 - y0) / H;
      if (ax > ay) { const c = (y0 + y1) / 2, h = ax * H / 2; y0 = c - h; y1 = c + h; }
      else { const c = (x0 + x1) / 2, w = ay * FW / 2; x0 = c - w; x1 = c + w; }
    }
    const sx = FW / (x1 - x0), sy = H / (y1 - y0);
    return { X: x => (x - x0) * sx, Y: y => H - (y - y0) * sy, sx, sy, x0, x1, y0, y1, H };
  }
  const f1 = n => Math.round(n * 10) / 10;
  const fmt = v => (v < -0.005 ? '−' : '') + Math.abs(v).toFixed(2);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stroke = (color, w, dp) => `stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` +
    (dp < 1 ? ` pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - dp).toFixed(3)}"` : '');
  const label = (x, y, text, color, op, anchor = 'start') =>
    text ? `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="blbl" fill="${color}" opacity="${op.toFixed(2)}">${esc(text.replace(/\$/g, ''))}</text>` : '';

  // text cards: plain text, **bold**, $inline$ / $$display$$ LaTeX (KaTeX, trust off), "# " headings, "- " and "1. " lists
  const tex = (t, display) => {
    try { return katex.renderToString(t, { throwOnError: false, displayMode: display, trust: false }); } catch { return esc(t); }
  };
  const inline = s => String(s).split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g).map(part =>
    part.startsWith('$$') && part.length > 4 ? tex(part.slice(2, -2), true)
      : part.startsWith('$') && part.length > 2 ? tex(part.slice(1, -1), false)
        : esc(part).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('');
  const inlineCache = new Map();
  const inl = s => {   // cached: table cells re-render every frame
    let h = inlineCache.get(s);
    if (h === undefined) { if (inlineCache.size > 800) inlineCache.clear(); h = inline(s); inlineCache.set(s, h); }
    return h;
  };
  const richCache = new Map();
  function rich(src) {
    if (richCache.has(src)) return richCache.get(src);
    let html = '', list = '';
    const close = () => { if (list) { html += `</${list}>`; list = ''; } };
    for (const ln of src.split('\n')) {
      const ul = ln.match(/^\s*[-•]\s+(.*)/), ol = ln.match(/^\s*\d+[.)]\s+(.*)/), h = ln.match(/^\s*#{1,3}\s+(.*)/);
      const item = ul || ol, kind = ul ? 'ul' : 'ol';
      if (item) { if (list !== kind) { close(); html += `<${kind}>`; list = kind; } html += `<li>${inline(item[1])}</li>`; }
      else { close(); if (h) html += `<p class="h">${inline(h[1])}</p>`; else if (ln.trim()) html += `<p>${inline(ln)}</p>`; }
    }
    close();
    if (richCache.size > 400) richCache.clear();   // live {{values}} make new strings every frame
    richCache.set(src, html);
    return html;
  }

  // live values: "i = {{round(i)}}" shows the var's current value as it animates
  const fmtVal = v => !isFinite(v) ? '–' : Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : String(+v.toFixed(2));
  const live = (s, vars) => typeof s === 'string' && s.includes('{{') ? s.replace(/\{\{([^{}]{1,120})\}\}/g, (_, e) => fmtVal(ev(e.trim(), vars))) : s;

  // minimal syntax colouring for code blocks (keywords, strings, numbers, comments)
  const KW = new Set(['for', 'while', 'if', 'elif', 'else', 'def', 'return', 'in', 'range', 'print', 'let', 'const', 'var', 'function',
    'int', 'break', 'continue', 'True', 'False', 'None', 'true', 'false', 'null', 'and', 'or', 'not', 'do', 'of', 'class', 'import', 'from']);
  const codeHtml = ln => ln.split(/("[^"]*"|'[^']*'|#.*$|\/\/.*$|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g).map(t =>
    !t ? '' : /^["']/.test(t) ? `<span class="cs">${esc(t)}</span>` : /^(#|\/\/)/.test(t) ? `<span class="cc">${esc(t)}</span>`
      : /^\d/.test(t) ? `<span class="cn">${esc(t)}</span>` : KW.has(t) ? `<span class="ck">${t}</span>` : esc(t)).join('');
  const CODE_SIZE = { sm: 13, md: 15, lg: 18 };
  const codeBox = o => {
    const size = CODE_SIZE[o.size] || 15;
    return { size, w: Math.min(FW - 20, Math.max(...o.lines.map(l => l.length)) * size * 0.62 + 64), h: o.lines.length * size * 1.6 + 26 };
  };

  function sample(fn, vars, a, b, m) {
    const scope = Object.assign({}, vars), N = 240, yr = m.y1 - m.y0, mid = (m.y0 + m.y1) / 2;
    let d = '', pen = false, prev = 0, end = null;
    for (let i = 0; i <= N; i++) {
      const x = a + (b - a) * i / N;
      scope.x = x;
      let y;
      try { y = num(fn.evaluate(scope)); } catch { y = NaN; }
      if (!isFinite(y) || Math.abs(y - mid) > 40 * yr) { pen = false; continue; }
      if (pen && Math.abs(y - prev) > 2 * yr) pen = false;   // asymptote: lift the pen
      const X = m.X(x), Y = m.Y(y);
      d += (pen ? 'L' : 'M') + f1(X) + ' ' + f1(Y);
      pen = true; prev = y; end = [X, Y];
    }
    return { d, end };
  }
  function niceStep(r) {
    const raw = r / 8, pow = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / pow;
    return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * pow;
  }

  // a line with optional arrowhead + label, shared by segments and arrows
  function line(x1, y1, x2, y2, c, dp, fp, dashed, arrow, text) {
    let s = `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" ${dashed ? `stroke="${c}" stroke-width="1.8" stroke-dasharray="6 6"` : stroke(c, 2.2, dp)}/>` +
            `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" class="hit"/>`;
    if (arrow && Math.hypot(x2 - x1, y2 - y1) > 6) {
      const an = Math.atan2(y2 - y1, x2 - x1), k = 11, tip = [x1 + (x2 - x1) * dp, y1 + (y2 - y1) * dp];
      s += `<polygon points="${f1(tip[0])},${f1(tip[1])} ${f1(tip[0] - k * Math.cos(an - .42))},${f1(tip[1] - k * Math.sin(an - .42))} ${f1(tip[0] - k * Math.cos(an + .42))},${f1(tip[1] - k * Math.sin(an + .42))}" fill="${c}"/>`;
    }
    if (text) {
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
      s += label((x1 + x2) / 2 + nx * 16, (y1 + y2) / 2 + ny * 16 + 5, text, c, fp, 'middle');
    }
    return s;
  }

  // --- arrow routing: straight when the way is clear, otherwise the gentlest curve around every card in the way ---
  function segHitsRect(x1, y1, x2, y2, r) {   // Liang–Barsky clip test
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    for (const [p, q] of [[-dx, x1 - r.x0], [dx, r.x1 - x1], [-dy, y1 - r.y0], [dy, r.y1 - y1]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const t = q / p;
      if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return true;
  }
  const quadAt = (s, c, e, t) => ({ x: (1 - t) * (1 - t) * s.x + 2 * (1 - t) * t * c.x + t * t * e.x, y: (1 - t) * (1 - t) * s.y + 2 * (1 - t) * t * c.y + t * t * e.y });
  function trimEnd(P, toward) {   // where a line from P's center toward a point leaves P's edge
    const dx = toward.x - P.x, dy = toward.y - P.y, d = Math.hypot(dx, dy);
    if (d < 1) return null;
    const t = exitDist(P, dx / d, dy / d) + 8;
    return t < d ? { x: P.x + dx / d * t, y: P.y + dy / d * t } : null;
  }
  function routeArrow(A, B, obstacles) {
    const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy);
    if (len < 1) return null;
    const nx = -dy / len, ny = dx / len, mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    let fallback = null;
    for (const off of [0, 45, -45, 80, -80, 120, -120, 170, -170, 230, -230]) {
      const c = { x: mid.x + nx * off, y: mid.y + ny * off }, s = trimEnd(A, c), e = trimEnd(B, c);
      if (!s || !e) continue;
      const pts = Array.from({ length: 25 }, (_, i) => quadAt(s, c, e, i / 24));
      const route = { s, c, e, curved: off !== 0 };
      if (!obstacles.some(r => pts.some((p, i) => i && segHitsRect(pts[i - 1].x, pts[i - 1].y, p.x, p.y, r)))) return route;
      if (!fallback) fallback = route;
    }
    return fallback;   // nothing clear: draw the straightest option rather than nothing
  }
  function arrowPath({ s, c, e, curved }, col, dp, fp, dashed, text) {
    if (!curved) return line(s.x, s.y, e.x, e.y, col, dp, fp, dashed, true, text);
    const d = `M${f1(s.x)} ${f1(s.y)}Q${f1(c.x)} ${f1(c.y)} ${f1(e.x)} ${f1(e.y)}`;
    const tip = quadAt(s, c, e, dp), back = quadAt(s, c, e, Math.max(0, dp - 0.04)), an = Math.atan2(tip.y - back.y, tip.x - back.x), k = 11;
    let out = `<path d="${d}" fill="none" ${dashed ? `stroke="${col}" stroke-width="1.8" stroke-dasharray="6 6"` : stroke(col, 2.2, dp)}/><path d="${d}" class="hit"/>` +
      `<polygon points="${f1(tip.x)},${f1(tip.y)} ${f1(tip.x - k * Math.cos(an - .42))},${f1(tip.y - k * Math.sin(an - .42))} ${f1(tip.x - k * Math.cos(an + .42))},${f1(tip.y - k * Math.sin(an + .42))}" fill="${col}"/>`;
    if (text) { const mp = quadAt(s, c, e, 0.5); out += label(mp.x, mp.y - 10, text, col, fp, 'middle'); }
    return out;
  }

  // where an object sits on screen and how far its edge is from its center (so arrows stop at the edge)
  function anchor(obj, m, vars, view) {
    const a = baseAnchor(obj, m, vars, view.sizes), nd = a && view.nudge.get(obj.id);
    if (nd) { a.x += nd.dx; a.y += nd.dy; }
    return a;
  }

  // Models can't know how big a card renders, so cards (text, code, cells) are kept inside the frame and off
  // each other here: each one, in creation order, takes the smallest move that frees it.
  const CARD = new Set(['text', 'code', 'cells', 'table', 'callout', 'quiz']);
  const HTML_CARD = new Set(['text', 'code', 'table', 'callout', 'quiz']);   // drawn as HTML on the top layer, measured after render
  function layoutCards(view, st) {
    view.nudge.clear(); view.covered.clear();
    const placed = [...view.obstacles], gap = 10, H = view.H;   // on a page: its printed lines count as taken
    const shift = (r, d) => ({ x0: r.x0 + d[0], x1: r.x1 + d[0], y0: r.y0 + d[1], y1: r.y1 + d[1] });
    const hits = r => placed.some(q => r.x0 < q.x1 + gap && r.x1 > q.x0 - gap && r.y0 < q.y1 + gap && r.y1 > q.y0 - gap);
    const inside = r => r.x0 >= 4 && r.x1 <= FW - 4 && r.y0 >= 4 && r.y1 <= H - 4;
    for (const [id, o] of st.objs) {
      if (!CARD.has(o.obj.type) || o.obj.repeat) continue;
      const a = baseAnchor(o.obj, view.m, st.vars, view.sizes);
      if (!a || !isFinite(a.x) || !isFinite(a.y)) continue;
      const r = { x0: a.x - a.hw, x1: a.x + a.hw, y0: a.y - a.hh, y1: a.y + a.hh };
      const cx = Math.max(4 - r.x0, Math.min(0, FW - 4 - r.x1)), cy = Math.max(4 - r.y0, Math.min(0, H - 4 - r.y1));
      const cands = [[cx, cy]];
      for (const q of placed) cands.push([cx, q.y1 + gap - r.y0], [cx, q.y0 - gap - r.y1], [q.x1 + gap - r.x0, cy], [q.x0 - gap - r.x1, cy]);
      cands.sort((u, v) => Math.hypot(u[0], u[1]) - Math.hypot(v[0], v[1]));
      // no free spot (a crowded board): take the in-frame spot that covers the least of what's already there
      const cover = s => placed.reduce((a, q) => a + Math.max(0, Math.min(s.x1, q.x1) - Math.max(s.x0, q.x0)) * Math.max(0, Math.min(s.y1, q.y1) - Math.max(s.y0, q.y0)), 0);
      const best = cands.find(d => { const s = shift(r, d); return inside(s) && !hits(s); })
        || cands.filter(d => inside(shift(r, d))).sort((u, v) => cover(shift(r, u)) - cover(shift(r, v)))[0] || [cx, cy];
      if (best[0] || best[1]) view.nudge.set(id, { dx: best[0], dy: best[1] });
      const s = shift(r, best);
      // still overlapping: the newest card stays readable, older cards it covers fade back
      for (const q of placed) if (q.id && s.x0 < q.x1 && s.x1 > q.x0 && s.y0 < q.y1 && s.y1 > q.y0) view.covered.add(q.id);
      placed.push({ ...s, id });
    }
  }

  function baseAnchor(obj, m, vars, sizes) {
    const P = pair => [m.X(ev(pair[0], vars)), m.Y(ev(pair[1], vars))];
    switch (obj.type) {
      case 'text': {
        const [x, y] = P(obj.at), s = sizes.get(obj.id);
        if (s && s.text === obj.text) return { x, y, hw: s.w / 2, hh: s.h / 2 };
        const size = { sm: 15, md: 19, lg: 26 }[obj.size] || 19, maxW = textW(obj, m, vars);
        const tw = obj.text.replace(/\$[^$]*\$/g, 'xxxxx').length * size * 0.52;   // estimate until measured
        const lines = Math.max(1, Math.ceil(tw / (maxW - 30)));
        return { x, y, hw: Math.min(maxW, tw + (obj.box ? 30 : 0)) / 2, hh: (lines * size * 1.35 + (obj.box ? 22 : 0)) / 2 };
      }
      case 'point': { const [x, y] = P(obj.at); return { x, y, hw: 8, hh: 8 }; }
      case 'circle': { const [x, y] = P(obj.center), r = ev(obj.r, vars); return { x, y, rx: r * m.sx, ry: r * m.sy }; }
      case 'polygon': {
        const pts = obj.points.map(P), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, hw: (x1 - x0) / 2, hh: (y1 - y0) / 2 };
      }
      case 'segment': { const a = P(obj.from), b = P(obj.to); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, hw: 0, hh: 0 }; }
      case 'code': {
        const [x, y] = P(obj.at), s = sizes.get(obj.id);
        if (s && s.text === sizeKey(obj)) return { x, y, hw: s.w / 2, hh: s.h / 2 };
        const b = codeBox(obj);
        return { x, y, hw: b.w / 2, hh: b.h / 2 };
      }
      case 'cells': { const [x, y] = P(obj.at); return { x, y: y + 12, hw: obj.values.length * 24 + 2, hh: 54 }; }   // boxes + index row + pointer + label
      case 'table': case 'callout': {
        const [x, y] = P(obj.at), s = sizes.get(obj.id);
        if (s && s.text === sizeKey(obj)) return { x, y, hw: s.w / 2, hh: s.h / 2 };
        if (obj.type === 'callout') { const w = Math.min(230, obj.text.length * 7.5 + 26); return { x, y, hw: w / 2, hh: 11 * Math.ceil(obj.text.length * 7.5 / 200) + 8 }; }
        const cols = Math.max(...obj.rows.map(r => r.length));
        return { x, y, hw: Math.min(FW - 20, cols * 130) / 2, hh: (obj.rows.length * 34 + 8) / 2 };
      }
      case 'angle': { const [x, y] = P(obj.at); return { x, y, hw: 10, hh: 10 }; }
      case 'quiz': {
        const [x, y] = P(obj.at), s = sizes.get(obj.id);
        if (s && s.text === sizeKey(obj)) return { x, y, hw: s.w / 2, hh: s.h / 2 };
        const grid = obj.options.every(t => t.length <= 24);
        return { x, y, hw: grid ? 190 : 210, hh: 30 + Math.ceil(obj.options.length / (grid ? 2 : 1)) * 21 };
      }
      case 'curve': {
        const r = obj.range || [0, 2 * Math.PI], a = ev(r[0], vars), b = ev(r[1], vars), sc = Object.assign({}, vars);
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i <= 40; i++) {
          sc.u = a + (b - a) * i / 40;
          const X = m.X(ev(obj.x, sc)), Y = m.Y(ev(obj.y, sc));
          if (isFinite(X) && isFinite(Y)) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
        }
        return isFinite(x0) ? { x: (x0 + x1) / 2, y: (y0 + y1) / 2, hw: (x1 - x0) / 2, hh: (y1 - y0) / 2 } : null;
      }
      case 'bars': {
        const n = obj.values.length, s0 = ev(obj.x0, vars), sd = ev(obj.dx, vars), b0 = isFinite(s0) ? s0 : 1, d = isFinite(sd) ? sd : 1;
        const top = Math.max(0, ...obj.values.map(v => ev(v, vars)).filter(isFinite));
        const xa = m.X(b0 - d / 2), xb = m.X(b0 + (n - 0.5) * d), ya = m.Y(0), yb = m.Y(top);
        return { x: (xa + xb) / 2, y: (ya + yb) / 2, hw: Math.abs(xb - xa) / 2, hh: Math.abs(ya - yb) / 2 };
      }
    }
    return null;
  }
  // text card width in px: "width" is in view units; otherwise a narrow card or a wide plain line
  const textW = (o, m, vars) => {
    const w = ev(o.width, vars) * m.sx;
    return Math.min(FW - 20, isFinite(w) ? Math.max(120, w) : o.box ? 270 : 560);
  };
  const sizeKey = o => o.type === 'code' ? o.lines.join('\n') : o.type === 'table' ? JSON.stringify(o.rows) : o.type === 'quiz' ? o.q + o.options.join('|') : o.text;
  function exitDist(A, ux, uy) {
    if (A.rx !== undefined) return 1 / Math.sqrt((ux / A.rx) ** 2 + (uy / A.ry) ** 2);
    return Math.min(Math.abs(ux) > 1e-9 ? A.hw / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-9 ? A.hh / Math.abs(uy) : Infinity);
  }

  // draw one object; with "repeat", draw n copies (k = 0..n-1) that appear one after another
  function draw(o, m, st, p, anim, clipId, view) {
    const n = o.repeat || 1;
    if (n === 1) return drawOne(o, m, st, p, anim, clipId, view);
    let s = '';
    for (let k = 0; k < n; k++) {
      const pk = clamp01((p - 0.6 * k / n) / 0.4);
      if (pk <= 0) continue;
      const one = drawOne(o, m, { vars: Object.assign({}, st.vars, { k }), objs: st.objs }, pk, anim, clipId, view);
      s += anim === 'draw' ? one : `<g opacity="${ease(pk).toFixed(3)}">${one}</g>`;
    }
    return s;
  }

  function drawOne(o, m, st, p, anim, clipId, view) {
    const draws = anim === 'draw';
    const dp = draws ? ease(p) : 1;                              // stroke reveal
    const fp = draws ? clamp01((p - 0.55) / 0.45) : 1;           // fills + labels after the stroke
    const gs = anim === 'grow' ? 0.3 + 0.7 * easeBack(p) : 1;    // points pop in
    const PAL = view.paper ? PAPER : COLORS, c = PAL[o.color] || PAL[DEF_COLOR[o.type]];
    const P = pair => [m.X(ev(pair[0], st.vars)), m.Y(ev(pair[1], st.vars))];
    const nd = view.nudge.get(o.id) || { dx: 0, dy: 0 };
    const PC = pair => { const [x, y] = P(pair); return [x + nd.dx, y + nd.dy]; };   // card position after layout
    const L = s => live(s, st.vars);
    const ok = (...n) => n.every(v => isFinite(v));
    const num0 = (v, d) => { const r = ev(v, st.vars); return isFinite(r) ? r : d; };
    switch (o.type) {
      case 'curve': {   // parametric: x(u), y(u) for u in range — orbits, ellipses, outlines of any shape
        const fx = getC(o.x), fy = getC(o.y), r = o.range || [0, 2 * Math.PI], a = ev(r[0], st.vars), b = ev(r[1], st.vars);
        if (!fx || !fy || !ok(a, b) || a === b) return '';
        const sc = Object.assign({}, st.vars), N = 200;
        let d = '', pen = false, end = null;
        for (let i = 0; i <= N; i++) {
          sc.u = a + (b - a) * i / N;
          let X, Y;
          try { X = m.X(num(fx.evaluate(sc))); Y = m.Y(num(fy.evaluate(sc))); } catch { X = NaN; }
          if (!ok(X, Y) || Math.abs(X) > 20 * FW || Math.abs(Y) > 20 * FH) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + f1(X) + ' ' + f1(Y);
          pen = true; end = [X, Y];
        }
        if (!d) return '';
        const lineAttrs = o.style === 'dashed' ? `stroke="${c}" stroke-width="2" stroke-dasharray="6 6"` : stroke(c, 2.4, dp);
        let s = `<path d="${d}${o.fill ? 'Z' : ''}" fill="${o.fill ? c : 'none'}" fill-opacity="${o.fill ? (0.13 * fp).toFixed(3) : 0}" ${lineAttrs} clip-path="url(#${clipId})"/><path d="${d}" class="hit"/>`;
        if (o.label && end) s += label(end[0] + 8, end[1] - 10, L(o.label), c, fp);
        return s;
      }
      case 'angle': {   // arc (or right-angle square) at vertex "at" between rays to "from" and "to"
        const [vx, vy] = P(o.at), [ax, ay] = P(o.from), [bx, by] = P(o.to);
        if (!ok(vx, vy, ax, ay, bx, by)) return '';
        const n1 = Math.hypot(ax - vx, ay - vy), n2 = Math.hypot(bx - vx, by - vy);
        if (n1 < 1 || n2 < 1) return '';
        const d1 = [(ax - vx) / n1, (ay - vy) / n1], d2 = [(bx - vx) / n2, (by - vy) / n2], r = Math.min(30, n1 * 0.45, n2 * 0.45);
        let s;
        if (o.right) {
          const q = Math.min(14, r);
          s = `<path d="M${f1(vx + q * d1[0])} ${f1(vy + q * d1[1])}L${f1(vx + q * (d1[0] + d2[0]))} ${f1(vy + q * (d1[1] + d2[1]))}L${f1(vx + q * d2[0])} ${f1(vy + q * d2[1])}" fill="none" ${stroke(c, 1.8, dp)}/>`;
        } else {
          const sweep = d1[0] * d2[1] - d1[1] * d2[0] > 0 ? 1 : 0;   // screen y points down: positive cross = clockwise
          s = `<path d="M${f1(vx + r * d1[0])} ${f1(vy + r * d1[1])}A${f1(r)} ${f1(r)} 0 0 ${sweep} ${f1(vx + r * d2[0])} ${f1(vy + r * d2[1])}" fill="none" ${stroke(c, 2, dp)}/>`;
        }
        const bx2 = d1[0] + d2[0], by2 = d1[1] + d2[1], bn = Math.hypot(bx2, by2) || 1;
        if (o.label) s += label(vx + (r + 16) * bx2 / bn, vy + (r + 16) * by2 / bn + 5, L(o.label), c, fp, 'middle');
        return s;
      }
      case 'table': {   // rows of cells; first row is a header when header is true; highlight = row index
        const [X, Y] = PC(o.at);
        if (!ok(X, Y)) return '';
        const size = { sm: 14, md: 16, lg: 19 }[o.size] || 16, hl = Math.round(ev(o.highlight, st.vars)), w = FW - 20, h = FH - 20;
        const rows = o.rows.map((r, i) => `<tr${i === hl ? ' class="on"' : ''}>${r.map(cell => {
          const t = o.header && i === 0 ? 'th' : 'td';
          return `<${t}>${inl(L(String(cell)))}</${t}>`;
        }).join('')}</tr>`).join('');
        return `<foreignObject x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="btable" style="font-size:${size}px;color:${c}"><table class="in">${rows}</table></div></foreignObject>`;
      }
      case 'quiz': {   // multiple choice: the app stores the student's pick in view.quiz, and playback waits for it
        const [X, Y] = PC(o.at);
        if (!ok(X, Y)) return '';
        const pick = view.quiz.get(o.id), grid = o.options.every(t => t.length <= 24), w = grid ? 380 : 420, h = FH - 20;
        const opts = o.options.map((t, i) => {
          const cls = pick === undefined ? '' : i === o.answer ? ' right' : i === pick ? ' wrong' : ' off';
          return `<button type="button" class="opt${cls}" data-quiz="${esc(o.id)}" data-opt="${i}"><span class="k">${'ABCDE'[i]}</span><span>${inl(L(t))}</span></button>`;
        }).join('');
        return `<foreignObject x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="bquiz"><div class="in"><p class="qq">${inl(L(o.q))}</p><div class="opts${grid ? ' grid' : ''}">${opts}</div></div></div></foreignObject>`;
      }
      case 'callout': {   // a short label with a leader line pointing at a spot on the drawing
        const A = anchor(o, m, st.vars, view), [tx, ty] = P(o.to);
        if (!A || !ok(A.x, A.y, tx, ty)) return '';
        let s = '';
        const dx = tx - A.x, dy = ty - A.y, len = Math.hypot(dx, dy);
        if (len > 4) {
          const ux = dx / len, uy = dy / len, t0 = exitDist(A, ux, uy) + 4;
          if (t0 < len - 4) s += `<line x1="${f1(A.x + ux * t0)}" y1="${f1(A.y + uy * t0)}" x2="${f1(tx)}" y2="${f1(ty)}" ${stroke(c, 1.4, dp)} opacity=".8"/>`;
        }
        s += `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="3.5" fill="${c}"/>`;
        return s + `<foreignObject x="${f1(A.x - 120)}" y="${f1(A.y - 80)}" width="240" height="160"><div xmlns="http://www.w3.org/1999/xhtml" class="btext callout" style="color:${c};font-size:14px"><div class="in">${rich(L(o.text))}</div></div></foreignObject>`;
      }
      case 'bars': {   // bar chart in view coordinates: bar i centered at x0 + i*dx, from 0 to its value
        const x0 = num0(o.x0, 1), dx = num0(o.dx, 1), hl = Math.round(ev(o.highlight, st.vars));
        const Y0 = m.Y(Math.max(m.y0, Math.min(m.y1, 0))), bw = Math.abs(0.7 * dx * m.sx);
        let s = '';
        o.values.forEach((val, i) => {
          const v = ev(val, st.vars), X = m.X(x0 + i * dx);
          if (!ok(v, X)) return;
          const Y1 = m.Y(v * dp), top = Math.min(Y0, Y1), on = i === hl;
          s += `<rect x="${f1(X - bw / 2)}" y="${f1(top)}" width="${f1(bw)}" height="${f1(Math.abs(Y1 - Y0))}" rx="3" fill="${on ? COLORS.red : c}" fill-opacity="${on ? 0.85 : 0.65}"/>` +
               `<text x="${f1(X)}" y="${f1(top - 6)}" text-anchor="middle" class="bnum" fill="${COLORS.ink}" opacity="${fp.toFixed(2)}">${fmtVal(v)}</text>`;
          if (o.labels && o.labels[i]) s += `<text x="${f1(X)}" y="${f1(Y0 + 16)}" text-anchor="middle" class="btick">${esc(L(o.labels[i]))}</text>`;
        });
        return s;
      }
      case 'axes': {
        const ay = m.y0 <= 0 && m.y1 >= 0 ? m.Y(0) : m.H, ax = m.x0 <= 0 && m.x1 >= 0 ? m.X(0) : 0;
        let s = `<line x1="0" y1="${f1(ay)}" x2="${FW}" y2="${f1(ay)}" ${stroke('rgba(255,255,255,.22)', 1.2, dp)}/>` +
                `<line x1="${f1(ax)}" y1="${m.H}" x2="${f1(ax)}" y2="0" ${stroke('rgba(255,255,255,.22)', 1.2, dp)}/>`;
        let ticks = '';
        const sxp = niceStep(m.x1 - m.x0), syp = niceStep(m.y1 - m.y0);
        for (let x = Math.ceil(m.x0 / sxp) * sxp; x <= m.x1; x += sxp) {
          if (Math.abs(x) < sxp / 2) continue;
          const X = m.X(x);
          if (o.grid) ticks += `<line x1="${f1(X)}" y1="0" x2="${f1(X)}" y2="${FH}" stroke="rgba(255,255,255,.05)"/>`;
          ticks += `<line x1="${f1(X)}" y1="${f1(ay - 4)}" x2="${f1(X)}" y2="${f1(ay + 4)}" stroke="rgba(255,255,255,.25)"/><text x="${f1(X)}" y="${f1(ay + 18)}" text-anchor="middle" class="btick">${+x.toFixed(6)}</text>`;
        }
        for (let y = Math.ceil(m.y0 / syp) * syp; y <= m.y1; y += syp) {
          if (Math.abs(y) < syp / 2) continue;
          const Y = m.Y(y);
          if (o.grid) ticks += `<line x1="0" y1="${f1(Y)}" x2="${FW}" y2="${f1(Y)}" stroke="rgba(255,255,255,.05)"/>`;
          ticks += `<line x1="${f1(ax - 4)}" y1="${f1(Y)}" x2="${f1(ax + 4)}" y2="${f1(Y)}" stroke="rgba(255,255,255,.25)"/><text x="${f1(ax - 8)}" y="${f1(Y + 4)}" text-anchor="end" class="btick">${+y.toFixed(6)}</text>`;
        }
        s += `<g opacity="${fp.toFixed(2)}">${ticks}</g>`;
        s += label(FW - 10, ay - 10, o.xLabel, COLORS.dim, fp, 'end') + label(ax + 10, 18, o.yLabel, COLORS.dim, fp);
        return s;
      }
      case 'plot': {
        const fn = getC(o.fn);
        if (!fn) return '';
        let a = o.domain ? ev(o.domain[0], st.vars) : m.x0, b = o.domain ? ev(o.domain[1], st.vars) : m.x1;
        if (!ok(a, b)) return '';
        a = Math.max(a, m.x0); b = Math.min(b, m.x1);
        if (b - a < 1e-9) return '';
        const { d, end } = sample(fn, st.vars, a, b, m);
        if (!d) return '';
        let s = `<path d="${d}" fill="none" ${stroke(c, 2.4, dp)} clip-path="url(#${clipId})"/><path d="${d}" class="hit"/>`;
        if (o.label && end) s += end[0] > FW - 70 ? label(end[0] - 6, end[1] - 12, L(o.label), c, fp, 'end') : label(end[0] + 8, end[1] - 10, L(o.label), c, fp);
        return s;
      }
      case 'point': {
        const [X, Y] = P(o.at);
        if (!ok(X, Y)) return '';
        return `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${(5.5 * gs).toFixed(2)}" fill="${c}" filter="url(#glow)"/>` + label(X + 10, Y - 10, L(o.label), c, fp);
      }
      case 'segment': {
        const [x1, y1] = P(o.from), [x2, y2] = P(o.to);
        if (!ok(x1, y1, x2, y2)) return '';
        return line(x1, y1, x2, y2, c, dp, fp, o.style === 'dashed', o.arrow, L(o.label));
      }
      case 'arrow': {
        const a = st.objs.get(o.from), b = st.objs.get(o.to);
        const A = a && anchor(a.obj, m, st.vars, view), B = b && anchor(b.obj, m, st.vars, view);
        if (!A || !B || !ok(A.x, A.y, B.x, B.y)) return '';
        const obstacles = [];   // every other card on the board, with breathing room
        for (const [id, q] of st.objs) {
          if (id === o.from || id === o.to || !CARD.has(q.obj.type)) continue;
          const r = anchor(q.obj, m, st.vars, view);
          if (r && ok(r.x, r.y, r.hw, r.hh)) obstacles.push({ x0: r.x - r.hw - 8, x1: r.x + r.hw + 8, y0: r.y - r.hh - 8, y1: r.y + r.hh + 8 });
        }
        const route = routeArrow(A, B, obstacles);
        return route ? arrowPath(route, c, dp, fp, o.style === 'dashed', L(o.label)) : '';
      }
      case 'circle': {
        const [X, Y] = P(o.center), r = ev(o.r, st.vars);
        if (!ok(X, Y, r) || r <= 0) return '';
        return `<ellipse cx="${f1(X)}" cy="${f1(Y)}" rx="${f1(r * m.sx)}" ry="${f1(r * m.sy)}" fill="${o.fill ? c : 'none'}" fill-opacity="${o.fill ? (0.13 * fp).toFixed(3) : 0}" ${stroke(c, 2, dp)}/>`;
      }
      case 'polygon': {
        const pts = o.points.map(P);
        if (!pts.every(p => ok(p[0], p[1]))) return '';
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        return `<polygon points="${pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${o.fill ? c : 'none'}" fill-opacity="${o.fill ? (0.13 * fp).toFixed(3) : 0}" ${stroke(c, 2, dp)}/>` +
               label(cx, cy + 5, L(o.label), c, fp, 'middle');
      }
      case 'text': {
        const [X, Y] = PC(o.at);
        if (!ok(X, Y)) return '';
        const size = { sm: 15, md: 19, lg: 26 }[o.size] || 19, w = textW(o, m, st.vars), h = 320;
        return `<foreignObject x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="btext${o.box ? ' box' : ''}" style="color:${c};font-size:${size}px"><div class="in">${rich(L(o.text))}</div></div></foreignObject>`;
      }
      case 'code': {   // a code block; "highlight" is the 1-based line running now
        const [X, Y] = PC(o.at);
        if (!ok(X, Y)) return '';
        const { size, w, h } = codeBox(o), hl = Math.round(ev(o.highlight, st.vars));
        const rows = o.lines.map((ln, i) => `<div class="cl${i + 1 === hl ? ' on' : ''}">${codeHtml(ln) || ' '}</div>`).join('');
        return `<foreignObject x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${f1(w)}" height="${f1(h)}"><div xmlns="http://www.w3.org/1999/xhtml" class="bcode" style="font-size:${size}px"><div class="in">${rows}</div></div></foreignObject>`;
      }
      case 'cells': {  // a row of boxes (an array); "highlight" is the 0-based index under the pointer
        const [X, Y] = PC(o.at);
        if (!ok(X, Y)) return '';
        const n = o.values.length, cw = 48, x0 = X - n * cw / 2, h = ev(o.highlight, st.vars), hi = Math.round(h);
        let s = '';
        o.values.forEach((v, i) => {
          const x = x0 + i * cw, on = i === hi;
          s += `<rect x="${f1(x + 2)}" y="${f1(Y - 22)}" width="${cw - 4}" height="44" rx="8" fill="${on ? c : 'rgba(255,255,255,.03)'}" fill-opacity="${on ? 0.2 : 1}" stroke="${on ? c : 'rgba(255,255,255,.28)'}" stroke-width="${on ? 2 : 1.2}"/>` +
               `<text x="${f1(x + cw / 2)}" y="${f1(Y + 6)}" text-anchor="middle" class="bcell" fill="${on ? COLORS.ink : '#C9C9D1'}">${esc(L(String(v)))}</text>` +
               `<text x="${f1(x + cw / 2)}" y="${f1(Y - 30)}" text-anchor="middle" class="btick">${i}</text>`;
        });
        if (isFinite(h) && h > -0.5 && h < n - 0.5) {   // the pointer slides smoothly while highlight animates
          const px = x0 + (h + 0.5) * cw;
          s += `<polygon points="${f1(px)},${f1(Y + 30)} ${f1(px - 7)},${f1(Y + 42)} ${f1(px + 7)},${f1(Y + 42)}" fill="${c}"/>` + label(px, Y + 62, L(o.label), c, fp, 'middle');
        }
        return s;
      }
      case 'tangent': {
        const plot = st.objs.get(o.plot);
        const fn = plot && getC(plot.obj.fn), x = ev(o.x, st.vars);
        if (!fn || !ok(x)) return '';
        const scope = Object.assign({}, st.vars);
        const f = xx => { scope.x = xx; try { return num(fn.evaluate(scope)); } catch { return NaN; } };
        const h = (m.x1 - m.x0) * 1e-4, y = f(x), k = (f(x + h) - f(x - h)) / (2 * h);
        if (!ok(y, k)) return '';
        const X = m.X(x), Y = m.Y(y), dx = m.sx, dy = -k * m.sy, n = Math.hypot(dx, dy), half = 95;
        const pts = `x1="${f1(X - half * dx / n)}" y1="${f1(Y - half * dy / n)}" x2="${f1(X + half * dx / n)}" y2="${f1(Y + half * dy / n)}"`;
        let s = `<line ${pts} ${stroke(c, 2.2, dp)}/><line ${pts} class="hit"/><circle cx="${f1(X)}" cy="${f1(Y)}" r="4.5" fill="${COLORS.ink}" filter="url(#glow)" opacity="${fp.toFixed(2)}"/>`;
        if (o.showSlope) {   // keep the number on the side the line isn't
          const right = X < FW - 140, below = (k > 0) === right;
          s += `<text x="${f1(X + (right ? 14 : -14))}" y="${f1(Y + (below ? 24 : -14))}" text-anchor="${right ? 'start' : 'end'}" class="bnum" fill="${c}" opacity="${fp.toFixed(2)}">slope ${fmt(k)}</text>`;
        }
        return s;
      }
      case 'area': {
        const plot = st.objs.get(o.plot);
        const fn = plot && getC(plot.obj.fn);
        let a = ev(o.from, st.vars), b = ev(o.to, st.vars);
        if (!fn || !ok(a, b)) return '';
        if (a > b) [a, b] = [b, a];
        a = Math.max(a, m.x0); b = Math.min(b, m.x1);
        if (b - a < 1e-9) return '';
        const scope = Object.assign({}, st.vars), N = 120, y0 = m.Y(Math.max(m.y0, Math.min(m.y1, 0)));
        let d = `M${f1(m.X(a))} ${f1(y0)}`;
        for (let i = 0; i <= N; i++) {
          const x = a + (b - a) * i / N;
          scope.x = x;
          let y; try { y = num(fn.evaluate(scope)); } catch { y = NaN; }
          if (isFinite(y)) d += `L${f1(m.X(x))} ${f1(m.Y(Math.max(m.y0, Math.min(m.y1, y))))}`;
        }
        d += `L${f1(m.X(b))} ${f1(y0)}Z`;
        return `<path d="${d}" fill="${c}" fill-opacity=".2" stroke="none" clip-path="url(#${clipId})"/>`;
      }
    }
    return '';
  }

  let seq = 0;
  // opts.paper: drawn over a document page (frame FW wide, opts.H tall, dark ink, fixed view: lesson units = page units);
  // opts.obstacles: rects (frame px) that cards keep off, e.g. the page's printed lines
  function createView(parent, lesson, x, y, opts = {}) {
    const H = opts.H || FH, g = document.createElementNS(NS, 'g'), clipId = 'clip' + (++seq);
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.classList.add('frame');
    if (opts.paper) g.classList.add('paper');
    // drawings are clipped to the frame card; text cards are not
    g.innerHTML = `<clipPath id="${clipId}"><rect width="${FW}" height="${H}"/></clipPath><clipPath id="${clipId}c"><rect x="-22" y="-22" width="${FW + 44}" height="${H + 44}" rx="22"/></clipPath>` +
      `<rect class="frame-bg" x="-20" y="-20" width="${FW + 40}" height="${H + 40}" rx="22"/>` +
      `<rect class="skeleton" x="60" y="60" width="${FW - 120}" height="${H - 120}" rx="16"/><g class="objs"><g class="layer" clip-path="url(#${clipId}c)"></g><g class="layer"></g></g>`;
    parent.appendChild(g);
    const [base, top] = g.querySelectorAll('.layer');   // text sits on top so lines pass behind cards
    const view = { g, objsG: g.querySelector('.objs'), base, top, clipId, H, paper: !!opts.paper, obstacles: opts.obstacles || [],
      cache: new Map(), sizes: new Map(), nudge: new Map(), covered: new Set(), quiz: new Map(), lesson: null, tls: [], m: null };
    setLesson(view, lesson);
    return view;
  }
  // Auto-fit: models miscalculate positions, and an off-screen point the narration talks about is worse than
  // a slightly zoomed-out board. Replay every step (its end, and the start of each animation, where moving
  // things begin) and widen the view just enough to show every drawn object. Cards are excluded: layout keeps
  // them inside, and plots are excluded: curves run off the edge by design.
  function extent(o, vars, add) {
    for (let k = 0, n = o.repeat || 1; k < n; k++) {
      const sc = n > 1 ? Object.assign({}, vars, { k }) : vars, E = v => ev(v, sc), P = p => add(E(p[0]), E(p[1]));
      if (o.type === 'point' || o.type === 'angle') P(o.at);
      else if (o.type === 'segment') { P(o.from); P(o.to); }
      else if (o.type === 'polygon') o.points.forEach(P);
      else if (o.type === 'circle') { const x = E(o.center[0]), y = E(o.center[1]), r = E(o.r); add(x - r, y - r); add(x + r, y + r); }
      else if (o.type === 'curve') {
        const r = o.range || [0, 2 * Math.PI], a = E(r[0]), b = E(r[1]), s2 = Object.assign({}, sc);
        for (let i = 0; i <= 24; i++) { s2.u = a + (b - a) * i / 24; add(ev(o.x, s2), ev(o.y, s2)); }
      }
    }
  }
  function fitView(lesson, tls) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const add = (x, y) => { if (isFinite(x) && isFinite(y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } };
    tls.forEach((tl, k) => {
      for (const t of [Infinity, ...tl.acts.filter(a => a.op === 'animate').map(a => a.start + 1e-3)]) {
        const st = stateAt(lesson, tls, k, t, null);
        for (const { obj } of st.objs.values()) extent(obj, st.vars, add);
      }
    });
    const v = lesson.view, [vx0, vx1] = v.x, [vy0, vy1] = v.y;
    if (!isFinite(x0) || (x0 >= vx0 && x1 <= vx1 && y0 >= vy0 && y1 <= vy1)) return v;
    const px = (Math.max(vx1, x1) - Math.min(vx0, x0)) * 0.05, py = (Math.max(vy1, y1) - Math.min(vy0, y0)) * 0.05;
    return { ...v, x: [Math.min(vx0, x0 - px), Math.max(vx1, x1 + px)], y: [Math.min(vy0, y0 - py), Math.max(vy1, y1 + py)] };
  }

  // on paper the view is the page itself: never widened, or the drawing would slide off what it points at
  const frameMapper = view => mapper(view.paper ? view.lesson.view : fitView(view.lesson, view.tls), view.H);
  function setLesson(view, lesson) {
    view.lesson = lesson;
    view.tls = lesson.steps.map(timeline);
    view.m = frameMapper(view);
    for (const c of view.cache.values()) c.g.remove();
    view.cache.clear();
    view.sizes.clear();
  }
  function addStep(view, step) {
    view.lesson.steps.push(step);
    view.tls.push(timeline(step));
    view.m = frameMapper(view);   // a new step may place things further out
  }

  function renderFrame(view, st) {
    layoutCards(view, st);
    const seen = new Set();
    for (const [id, o] of st.objs) {
      seen.add(id);
      if (o.obj.type === 'scene') {   // a showcase scene draws itself into its own group, every frame
        let c = view.cache.get(id);
        if (!c) { const g = document.createElementNS(NS, 'g'); g.classList.add('scene'); view.base.appendChild(g); c = { g, html: '' }; view.cache.set(id, c); }
        const sc = SCENES[o.obj.name], tl = view.tls[st.step];
        if (sc && tl) {
          const dur = tl.dur, t = Math.min(st.t, dur);
          try { sc.render(c.g, st.step, Math.max(0, Math.min(1, t / dur)), { t, dur, steps: view.tls.length, lang: view.lesson.lang || 'en' }); } catch (e) { console.warn('scene', e); }
        }
        continue;
      }
      const card = HTML_CARD.has(o.obj.type);
      // repeated objects fade each copy in themselves; others fade as a whole
      const op = (o.anim === 'draw' || o.obj.repeat ? 1 : ease(o.p)) * o.fade * (view.covered.has(id) ? 0.05 : 1);
      const html = draw(o.obj, view.m, st, o.p, o.anim, view.clipId, view);
      let c = view.cache.get(id);
      if (!c) {
        const g = document.createElementNS(NS, 'g');
        g.classList.add('obj');
        g.dataset.id = id;
        (card ? view.top : view.base).appendChild(g);
        c = { g, html: null };
        view.cache.set(id, c);
      }
      if (c.html !== html) { c.g.innerHTML = html; c.html = html; }
      if (card) {   // measure the real card size once, so arrows stop exactly at its edge
        const key = sizeKey(o.obj), s = view.sizes.get(id);
        if (!s || s.text !== key) {
          const inEl = c.g.querySelector('.in'), ctm = view.g.getScreenCTM();
          if (inEl && ctm && ctm.a) {
            const r = inEl.getBoundingClientRect();
            if (r.width) view.sizes.set(id, { w: r.width / ctm.a, h: r.height / ctm.d, text: key });
          }
        }
      }
      c.g.setAttribute('opacity', op.toFixed(3));
      c.g.classList.toggle('hl', o.hl > 0);
    }
    for (const [id, c] of view.cache) if (!seen.has(id)) { c.g.remove(); view.cache.delete(id); }
  }

  window.Board = {
    FW, FH, COLORS, validateHeader, validateStep, validateLesson, makeCtx, timeline, stateAt,
    createView, setLesson, addStep, renderFrame, cleanNarration, ease, esc, live, scenes: SCENES,
  };
})();
