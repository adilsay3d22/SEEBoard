/* Showcase: how recursion works. Factorial on a real call stack: frames pile up, the base case answers, the stack unwinds. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const CODE = ['def fact(n):', '    if n == 1:', '        return 1', '    return n * fact(n - 1)'];
  const BAD = ['def fact(n):', '    return n * fact(n - 1)', '', ''];
  const SX = 430, SW = 320, SB = 404, FH = 54, GAP = 8, fy = i => SB - (i + 1) * (FH + GAP) + GAP;
  const L = {
    dolls: { en: 'a smaller copy inside, until the smallest', bn: 'ভেতরে ছোট রূপ, সবচেয়ে ছোটটি পর্যন্ত' },
    fact4: { en: '4! = 4 × 3 × 2 × 1 = 24', bn: '৪! = ৪ × ৩ × ২ × ১ = ২৪' }, smaller: { en: '4! = 4 × 3!', bn: '৪! = ৪ × ৩!' },
    copy: { en: 'the problem contains a smaller copy of itself', bn: 'সমস্যার ভেতরেই তার ছোট রূপ' },
    base: { en: 'base case: stops the calls', bn: 'বেস কেস: কল থামায়' }, rec: { en: 'recursive case: a smaller problem', bn: 'রিকার্সিভ কেস: ছোট সমস্যা' },
    stack: { en: 'call stack', bn: 'কল স্ট্যাক' }, waiting: { en: 'waiting for', bn: 'অপেক্ষা' },
    unwind: { en: 'the stack unwinds', bn: 'স্ট্যাক গুটিয়ে আসে' },
    noBase: { en: 'no base case…', bn: 'বেস কেস নেই…' }, crash: { en: 'RecursionError: maximum recursion depth exceeded', bn: 'RecursionError: সর্বোচ্চ রিকার্শন গভীরতা পার' },
    overflow: { en: 'stack overflow', bn: 'স্ট্যাক ওভারফ্লো' },
    tree: { en: 'every branch is a smaller tree', bn: 'প্রতিটি শাখা নিজেই একটি ছোট গাছ' },
    uses: { en: 'folders in folders · family trees · merge sort', bn: 'ফোল্ডারের ভেতর ফোল্ডার · বংশলতিকা · মার্জ সর্ট' },
  };
  // a recursive tree: each branch ends in two smaller branches
  const BR = [];
  (function grow(x, y, ang, len, depth) {
    if (depth > 9) return;
    const x2 = x + len * Math.cos(ang), y2 = y - len * Math.sin(ang);
    BR.push({ x, y, x2, y2, depth });
    grow(x2, y2, ang + 0.42, len * 0.74, depth + 1); grow(x2, y2, ang - 0.36, len * 0.7, depth + 1);
  })(400, 440, Math.PI / 2, 92, 0);
  function build(g) {
    const S = {};
    for (const n of ['dolls', 'code', 'stack', 'tree', 'lbl']) S[n] = el('g', {}, g);
    S.dollList = [[150, 1, C.coral], [330, 0.78, C.yellow], [470, 0.58, C.mint], [575, 0.4, C.sky], [650, 0.25, C.violet]].map(([x, k, col]) => {
      const d = el('g', { 'data-ask': 'recursion' }, S.dolls);
      el('ellipse', { cx: 0, cy: 0, rx: 62 * k, ry: 80 * k, fill: col, opacity: 0.9 }, d);
      el('circle', { cx: 0, cy: -95 * k, r: 40 * k, fill: col }, d);
      el('circle', { cx: 0, cy: -95 * k, r: 26 * k, fill: '#F7E3CF' }, d);
      el('ellipse', { cx: 0, cy: 10 * k, rx: 34 * k, ry: 40 * k, fill: 'rgba(255,255,255,.22)' }, d);
      return { d, x, k };
    });
    // the code
    S.panel = el('rect', { x: 36, y: 118, width: 360, height: 150, rx: 14, fill: '#121216', stroke: 'rgba(255,255,255,.1)', 'data-ask': 'the factorial function' }, S.code);
    S.hl = el('rect', { x: 42, width: 348, height: 26, rx: 6, fill: 'rgba(123,140,255,.22)' }, S.code);
    S.lines = CODE.map((_, i) => el('text', { x: 54, y: 152 + i * 30, class: 'sc-mono', fill: '#D7D7DE', style: 'font-size:15px;white-space:pre' }, S.code));
    S.strike = el('line', { x1: 50, x2: 250, stroke: C.red, 'stroke-width': 2.5 }, S.code);
    // the call stack
    S.stackBox = el('rect', { x: SX - 12, y: 18, width: SW + 24, height: SB - 10, rx: 16, fill: 'none', stroke: 'rgba(255,255,255,.12)', 'stroke-dasharray': '5 6' }, S.stack);
    S.frames = Array.from({ length: 7 }, (_, i) => {
      const fg = el('g', { 'data-ask': 'the call stack' }, S.stack);
      const r = el('rect', { x: SX, width: SW, height: FH, rx: 12, 'stroke-width': 1.8 }, fg);
      const t = el('text', { x: SX + 18, class: 'sc-mono', style: 'font-size:15px;white-space:pre' }, fg);
      return { fg, r, t };
    });
    S.ret = el('text', { class: 'sc-mono', 'text-anchor': 'middle', fill: C.mint, style: 'font-size:18px;font-weight:600' }, S.stack);
    S.flash = el('rect', { x: 0, y: 0, width: 800, height: 450, fill: C.red }, S.stack);
    S.branches = BR.map(b => el('line', { x1: b.x, y1: b.y, x2: b.x2, y2: b.y2, 'stroke-linecap': 'round', 'stroke-width': Math.max(1, 9 - b.depth * 0.9), stroke: b.depth < 3 ? '#9C7A54' : b.depth < 6 ? '#7FB069' : '#5FE3B5', 'data-ask': 'fractal trees' }, S.tree));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd']);
    S.L.big = label(S.lbl, 'sc-lbl lg'); S.L.cap = label(S.lbl, 'sc-lbl lg');
    S.L.huge = label(S.lbl, 'sc-lbl lg'); S.L.huge.tx.setAttribute('style', 'font-size:40px;font-weight:600');
    S.L.mid = label(S.lbl, 'sc-lbl lg'); S.L.mid.tx.setAttribute('style', 'font-size:28px;font-weight:600');
    return S;
  }
  function frameText(n, state, val, lang) {
    if (state === 'done') return `fact(${n}) = ${n === 1 ? '1' : `${n} × ${val / n} = ${val}`}`;
    if (n === 1) return 'fact(1) → base case: 1';
    return `fact(${n})   ${lang === 'bn' ? 'অপেক্ষা' : 'waiting for'} fact(${n - 1})`;
  }
  function render(g, s, u, info) {
    const S = g._rc || (g._rc = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // step 0: nesting dolls
    vis(S.dolls, s === 0 ? 1 : 0);
    if (s === 0) S.dollList.forEach((o, i) => { const p = ease(seg(u, 0.1 + i * 0.13, 0.25 + i * 0.13)); set(o.d, { transform: `translate(${lerp(i ? S.dollList[i - 1].x : o.x, o.x, p)} ${300 - (1 - o.k) * 10})`, opacity: p }); });
    if (s === 0) Ls.cap.show(T('dolls'), 400, 420, seg(u, 0.75, 0.85), { anchor: 'middle' });
    if (s === 1) {
      Ls.huge.show(T('fact4'), 400, 175, seg(u, 0.05, 0.2), { anchor: 'middle', fill: C.ink });
      Ls.mid.show(T('smaller'), 400, 250, seg(u, 0.45, 0.6), { anchor: 'middle', fill: C.mint });
      Ls.cap.show(T('copy'), 400, 320, seg(u, 0.65, 0.75), { anchor: 'middle', fill: C.dim });
    }
    // the code (steps 2–5)
    vis(S.code, s >= 2 && s <= 5 ? 1 : 0);
    const code = s === 5 ? BAD : CODE;
    S.lines.forEach((t, i) => { if (t.textContent !== code[i]) t.textContent = code[i]; set(t, { fill: s === 5 && i === 1 ? C.red : '#D7D7DE' }); });
    let hl = -1;
    if (s === 2) hl = u < 0.5 ? (u > 0.15 ? 1.5 : -1) : 3;
    // stack (steps 3–5)
    vis(S.stack, s >= 3 && s <= 5 ? 1 : 0);
    let pushed = 0, popped = 0;
    if (s === 3) pushed = Math.min(4, Math.floor(seg(u, 0.05, 0.85) * 4.4) + 1);
    if (s === 4) { pushed = 4; popped = Math.min(4, Math.floor(seg(u, 0.1, 0.9) * 4.4)); }
    if (s === 3) hl = pushed < 4 ? 3 : 1;
    if (s === 4) hl = popped < 1 ? 2 : 3;
    if (s === 5) hl = 1;
    set(S.hl, { y: hl >= 0 ? 152 + hl * 30 - 19 : 0, height: hl === 1.5 ? 56 : 26, opacity: hl >= 0 ? 1 : 0 });
    set(S.strike, { opacity: 0 });
    if (s === 3 || s === 4) {
      const vals = { 1: 1, 2: 2, 3: 6, 4: 24 };
      S.frames.forEach((f, i) => {
        const n = 4 - i, on = i < pushed, done = s === 4 && i < 4 && i >= 4 - popped, gone = s === 4 && i > 4 - popped;
        const appear = s === 3 ? seg(u, 0.05 + i * 0.2, 0.12 + i * 0.2) : 1;
        vis(f.fg, on && !gone && i < 4 ? appear : 0);
        set(f.fg, { transform: `translate(0 ${s === 3 ? (1 - ease(appear)) * -30 : 0})` });
        set(f.r, { y: fy(i), fill: done ? 'rgba(95,227,181,.14)' : n === 1 ? 'rgba(245,196,106,.14)' : 'rgba(123,140,255,.12)', stroke: done ? C.mint : n === 1 ? C.yellow : C.iris });
        set(f.t, { y: fy(i) + 33, fill: done ? C.mint : '#E6E6EA' });
        const txt = frameText(n, done ? 'done' : 'wait', vals[n], lang); if (f.t.textContent !== txt) f.t.textContent = txt;
      });
      // the value being handed down
      if (s === 4 && popped > 0 && popped <= 4) {
        const i = 4 - popped, v = vals[4 - i] || 24, k = (seg(u, 0.1, 0.9) * 4.4) % 1;
        S.ret.textContent = '↓ ' + v; set(S.ret, { x: SX - 16, y: fy(i) + 30 + k * 40, opacity: popped < 4 ? 1 - k : 0 });
      } else set(S.ret, { opacity: 0 });
      set(S.flash, { opacity: 0 });
      Ls.a.show(T('stack'), SX + SW / 2, 44, 0.8, { anchor: 'middle', fill: C.dim });
      if (s === 4) {
        Ls.cap.show(T('unwind'), 216, 320, seg(u, 0.15, 0.25), { anchor: 'middle', fill: C.mint });
        if (popped >= 4) Ls.big.show('fact(4) = 24', 216, 370, seg(u, 0.85, 0.95), { anchor: 'middle', fill: C.mint });
      }
    }
    if (s === 5) {
      // no base case: frames pile up past the top, then the crash
      const n = Math.floor(seg(u, 0.05, 0.7) * 40);
      S.frames.forEach((f, i) => {
        const depth = Math.max(0, n - 6) + i, y = SB - (i + 1) * (FH + GAP) + GAP - Math.max(0, n - 6) * 0;
        vis(f.fg, i <= n ? 1 : 0);
        set(f.fg, { transform: '' });
        set(f.r, { y: fy(i), fill: 'rgba(255,93,93,.1)', stroke: u > 0.72 ? C.red : C.iris });
        set(f.t, { y: fy(i) + 33, fill: '#E6E6EA' });
        const txt = `fact(${4 - depth})   ${lang === 'bn' ? 'অপেক্ষা' : 'waiting for'} fact(${3 - depth})`; if (f.t.textContent !== txt) f.t.textContent = txt;
      });
      set(S.ret, { opacity: 0 });
      set(S.flash, { opacity: u > 0.72 ? 0.1 * (1 - seg(u, 0.72, 0.85)) + 0.04 : 0 });
      Ls.a.show(T('noBase'), 216, 300, seg(u, 0.02, 0.1), { anchor: 'middle', fill: C.red });
      Ls.b.show(`${lang === 'bn' ? 'গভীরতা' : 'depth'} ${lang === 'bn' ? bnNum(Math.min(1000, Math.round(Math.pow(seg(u, 0.05, 0.7), 2) * 1000))) : Math.min(1000, Math.round(Math.pow(seg(u, 0.05, 0.7), 2) * 1000))}`, 216, 340, 1, { anchor: 'middle', fill: C.dim });
      Ls.cap.show(T('overflow'), 216, 384, seg(u, 0.72, 0.8), { anchor: 'middle', fill: C.red });
      Ls.c.show(T('crash'), 400, 440, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.red });
    }
    if (s === 2) {
      Ls.a.show('← ' + T('base'), 410, 200, seg(u, 0.15, 0.25), { fill: C.yellow });
      Ls.b.show('← ' + T('rec'), 410, 247, seg(u, 0.5, 0.6), { fill: C.iris });
    }
    // step 6: a recursive tree grows
    vis(S.tree, s === 6 ? 1 : 0);
    if (s === 6) {
      const depth = seg(u, 0.05, 0.75) * 10.5;
      S.branches.forEach((b, i) => { const k = Math.max(0, Math.min(1, depth - BR[i].depth)); set(b, { x2: lerp(BR[i].x, BR[i].x2, k).toFixed(1), y2: lerp(BR[i].y, BR[i].y2, k).toFixed(1), opacity: k > 0 ? 1 : 0 }); });
      Ls.cap.show(T('tree'), 400, 30, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint });
      Ls.a.show(T('uses'), 400, 56, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.dim });
    }
  }
  Showcase.add({
    id: 'recursion',
    title: { en: 'How recursion works', bn: 'রিকার্শন কীভাবে কাজ করে' },
    match: [/recursion|recursive/i, /call stack/i, /রিকার্শন|রিকার্সিভ|পুনরাবৃত্ত ফাংশন/],
    render,
    steps: [
      { min: 12, en: 'Recursion is when a function solves a problem by calling itself on a smaller version of the same problem. It is like a set of nesting dolls: inside each one is a smaller one, until you reach the tiniest doll, which does not open.',
        bn: 'রিকার্শন হলো যখন একটি ফাংশন একই সমস্যার ছোট একটি রূপের ওপর নিজেকেই ডেকে সমস্যার সমাধান করে। এটা পুতুলের ভেতরে পুতুলের মতো: প্রতিটির ভেতরে আরেকটি ছোট পুতুল, যতক্ষণ না সবচেয়ে ছোটটিতে পৌঁছাও, যেটা আর খোলে না।' },
      { min: 11, en: 'Take factorial. Four factorial is four times three times two times one, which is twenty-four. But notice: four factorial is just four times three factorial. The problem contains a smaller copy of itself.',
        bn: 'ফ্যাক্টোরিয়ালের কথা ধরো। চার ফ্যাক্টোরিয়াল মানে চার গুণ তিন গুণ দুই গুণ এক, অর্থাৎ চব্বিশ। কিন্তু খেয়াল করো: চার ফ্যাক্টোরিয়াল আসলে চার গুণ তিন ফ্যাক্টোরিয়াল। সমস্যাটির ভেতরেই আছে এর একটি ছোট রূপ।' },
      { min: 12, en: 'Every recursive function needs two parts. A base case that stops it: the factorial of one is one. And a recursive case that calls itself on something smaller: n times the factorial of n minus one.',
        bn: 'প্রতিটি রিকার্সিভ ফাংশনের দুটি অংশ লাগে। একটি বেস কেস, যা একে থামায়: একের ফ্যাক্টোরিয়াল এক। আর একটি রিকার্সিভ কেস, যা ছোট কিছুর ওপর নিজেকে ডাকে: n গুণ n বিয়োগ একের ফ্যাক্টোরিয়াল।' },
      { min: 13, en: 'Let us call fact of four. It cannot finish yet, so it waits and calls fact of three, which calls fact of two, which calls fact of one. Each waiting call gets its own frame on the call stack.',
        bn: 'চলো fact চার ডাকি। এটি এখনই শেষ করতে পারে না, তাই অপেক্ষা করে আর fact তিন ডাকে, যা ডাকে fact দুই, যা ডাকে fact এক। প্রতিটি অপেক্ষমাণ কল কল স্ট্যাকে নিজের একটি ফ্রেম পায়।' },
      { min: 14, en: 'Fact of one hits the base case and returns one. Now the stack unwinds: fact of two returns two times one, which is two; fact of three returns three times two, six; and fact of four returns four times six: twenty-four.',
        bn: 'fact এক বেস কেসে পৌঁছে এক ফেরত দেয়। এবার স্ট্যাক গুটিয়ে আসে: fact দুই ফেরত দেয় দুই গুণ এক, মানে দুই; fact তিন ফেরত দেয় তিন গুণ দুই, ছয়; আর fact চার ফেরত দেয় চার গুণ ছয়: চব্বিশ।' },
      { min: 11, en: 'Forget the base case, and the calls never stop. The stack keeps growing until the program runs out of room and crashes. This is called a stack overflow.',
        bn: 'বেস কেস ভুলে গেলে কলগুলো কখনো থামে না। স্ট্যাক বাড়তেই থাকে, যতক্ষণ না প্রোগ্রামের জায়গা ফুরিয়ে যায় আর এটি ক্র্যাশ করে। একে বলে স্ট্যাক ওভারফ্লো।' },
      { min: 12, en: 'Recursion shines whenever a problem contains smaller copies of itself: folders inside folders, family trees, sorting algorithms, and even this tree, where every branch is a smaller tree.',
        bn: 'যখনই কোনো সমস্যার ভেতরে তার ছোট রূপ থাকে, তখনই রিকার্শন দারুণ কাজে আসে: ফোল্ডারের ভেতরে ফোল্ডার, বংশলতিকা, সর্টিং অ্যালগরিদম, এমনকি এই গাছটিও, যার প্রতিটি শাখা নিজেই একটি ছোট গাছ।' },
    ],
  });
})();
