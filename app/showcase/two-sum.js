/* Showcase: Two Sum, the classic array problem. Brute force (every pair) vs one pass with a hash map. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, C } = Showcase.lib;
  const NUMS = [3, 8, 11, 4, 7, 2, 9], TARGET = 13, N = NUMS.length;
  const CW = 64, GAP = 10, AX = 400 - (N * (CW + GAP) - GAP) / 2, AY = 118, cx = i => AX + i * (CW + GAP) + CW / 2;
  // every pair the brute force tries, in order, until it finds 11 + 2
  const PAIRS = [];
  outer: for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { PAIRS.push([i, j]); if (NUMS[i] + NUMS[j] === TARGET) break outer; }
  const BRUTE = ['for i in range(n):', '    for j in range(i + 1, n):', '        if nums[i] + nums[j] == target:', '            return [i, j]'];
  const HASH = ['seen = {}', 'for i, x in enumerate(nums):', '    need = target - x', '    if need in seen:', '        return [seen[need], i]', '    seen[x] = i'];
  const L = {
    goal: { en: 'find two numbers that add up to 13', bn: 'এমন দুটি সংখ্যা খোঁজো যাদের যোগফল ১৩' },
    brute: { en: 'brute force: try every pair', bn: 'সরল পদ্ধতি: প্রতিটি জোড়া পরীক্ষা' },
    checks: { en: 'checks', bn: 'পরীক্ষা' }, found: { en: 'found!', bn: 'পাওয়া গেছে!' },
    pairs: { en: 'n numbers → n(n−1)/2 pairs', bn: 'n টি সংখ্যা → n(n−1)/2 জোড়া' },
    big: { en: '1,000 numbers → 499,500 checks', bn: '১,০০০ সংখ্যা → ৪,৯৯,৫০০ পরীক্ষা' },
    need: { en: 'what we need = target − x', bn: 'যা দরকার = target − x' },
    seen: { en: 'seen  (number → position)', bn: 'seen  (সংখ্যা → অবস্থান)' },
    look: { en: 'look it up instantly', bn: 'এক নিমেষে খুঁজে দেখা' },
    one: { en: 'one pass: 6 steps', bn: 'একবারেই: ৬ ধাপ' },
    trade: { en: 'trade a little memory for a lot of speed', bn: 'সামান্য মেমরির বিনিময়ে অনেক গতি' },
  };

  function build(g) {
    const S = {};
    for (const n of ['panel', 'arr', 'ptr', 'side', 'lbl']) S[n] = el('g', {}, g);
    S.cells = NUMS.map((v, i) => {
      const cg = el('g', { 'data-ask': 'arrays and indexes' }, S.arr);
      const r = el('rect', { x: AX + i * (CW + GAP), y: AY, width: CW, height: CW, rx: 12, 'stroke-width': 2 }, cg);
      const t = el('text', { x: cx(i), y: AY + 41, 'text-anchor': 'middle', class: 'sc-big', fill: C.ink, style: 'font-size:26px' }, cg); t.textContent = v;
      const ix = el('text', { x: cx(i), y: AY + CW + 22, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, cg); ix.textContent = i;
      return { cg, r, t };
    });
    S.numsLbl = el('text', { x: AX - 14, y: AY + 40, 'text-anchor': 'end', class: 'sc-mono', fill: C.dim }, S.arr); S.numsLbl.textContent = 'nums';
    S.target = el('g', { 'data-ask': 'the target sum' }, S.arr);
    el('rect', { x: 600, y: 40, width: 150, height: 40, rx: 20, fill: 'rgba(245,196,106,.12)', stroke: C.yellow, 'stroke-width': 1.5 }, S.target);
    el('text', { x: 675, y: 66, 'text-anchor': 'middle', class: 'sc-mono', fill: C.yellow }, S.target).textContent = `target = ${TARGET}`;
    const ptr = (color, name, up) => {
      const p = el('g', {}, S.ptr);
      el('path', { d: up ? 'M-9 0 L9 0 L0 13 Z' : 'M-9 13 L9 13 L0 0 Z', fill: color }, p);
      el('text', { x: 0, y: up ? -6 : 31, 'text-anchor': 'middle', class: 'sc-mono', fill: color }, p).textContent = name;
      return p;
    };
    S.pi = ptr(C.coral, 'i', true); S.pj = ptr(C.iris, 'j', false);
    S.sum = el('text', { x: 400, y: 70, 'text-anchor': 'middle', class: 'sc-mono', style: 'font-size:20px' }, S.ptr);
    // code panel
    S.code = el('g', { 'data-ask': 'the code' }, S.panel);
    el('rect', { x: 28, y: 248, width: 372, height: 176, rx: 14, fill: '#121216', stroke: 'rgba(255,255,255,.1)' }, S.code);
    S.hl = el('rect', { x: 34, width: 360, height: 22, rx: 5, fill: 'rgba(123,140,255,.2)' }, S.code);
    S.lines = Array.from({ length: 6 }, (_, k) => el('text', { x: 46, y: 282 + k * 24, class: 'sc-mono', fill: '#D7D7DE', style: 'font-size:13.5px;white-space:pre' }, S.code));
    // the right-hand side: pair triangle, hash table, chart
    S.tri = Array.from({ length: N * (N - 1) / 2 }, () => el('circle', { r: 7 }, S.side));
    S.table = el('g', { 'data-ask': 'hash maps (dictionaries)' }, S.side);
    el('rect', { x: 430, y: 248, width: 340, height: 176, rx: 14, fill: '#121216', stroke: 'rgba(95,227,181,.35)' }, S.table);
    S.rows = NUMS.map((_, k) => {
      const rg = el('g', {}, S.table);
      const bg = el('rect', { x: 444, y: 286 + k * 19.5, width: 312, height: 18, rx: 4, fill: 'rgba(255,255,255,.03)' }, rg);
      const t = el('text', { x: 456, y: 300 + k * 19.5, class: 'sc-mono', fill: '#D7D7DE', style: 'font-size:13px;white-space:pre' }, rg);
      return { rg, bg, t };
    });
    S.chart = el('g', { 'data-ask': 'big O notation' }, S.side);
    el('path', { d: 'M460 420 H770 M460 420 V250', stroke: C.dim, 'stroke-width': 1.2, fill: 'none' }, S.chart);
    S.cSq = el('path', { fill: 'none', stroke: C.coral, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.chart);
    S.cLin = el('path', { fill: 'none', stroke: C.mint, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.chart);
    S.L = {};
    for (const n of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) S.L[n] = label(S.lbl);
    return S;
  }

  function render(g, s, u, info) {
    const S = g._ts || (g._ts = build(g)), T = k => tr(L[k], info.lang), time = info.t;
    // the array always shows; cells drop in at the start
    let hi = -1, hj = -1, found = false, need = -1, cut = -1;
    S.cells.forEach((c, i) => { set(c.cg, { opacity: s === 0 ? seg(u, i * 0.05, i * 0.05 + 0.2) : 1, transform: `translate(0 ${s === 0 ? (1 - ease(seg(u, i * 0.05, i * 0.05 + 0.2))) * -20 : 0})` }); });
    set(S.target, { opacity: s === 0 ? seg(u, 0.4, 0.55) : 1 });
    // brute force: steps 1–2 walk the pairs
    let k = -1;
    if (s === 1) k = Math.min(4, Math.floor(seg(u, 0.1, 1) * 5.2));
    if (s === 2) k = Math.min(PAIRS.length - 1, 5 + Math.floor(seg(u, 0, 0.72) * (PAIRS.length - 5)));
    if (k >= 0) { [hi, hj] = PAIRS[k]; found = NUMS[hi] + NUMS[hj] === TARGET && s === 2; }
    if (s === 3) found = true;   // the winning pair stays lit; no pointers over the pair triangle
    // hash map: steps 4–6
    let hx = -1, rowsShown = 0, hitRow = -1;
    if (s === 4) { hx = 2; need = TARGET - NUMS[2]; }
    if (s === 5) { const it = Math.min(4, Math.floor(seg(u, 0.05, 0.98) * 5)); hx = it; need = TARGET - NUMS[it]; rowsShown = it + (seg(u, 0.05, 0.98) * 5 - it > 0.6 ? 1 : 0); }
    if (s === 6) { hx = 5; need = TARGET - NUMS[5]; rowsShown = 5; hitRow = u > 0.3 ? 2 : -1; found = u > 0.45; }
    if (s >= 7) { rowsShown = 5; }
    S.cells.forEach((c, i) => {
      const isI = i === hi || i === hx, isJ = i === hj, win = found && (i === 2 || i === 5) && (s <= 3 || s === 6);
      const isNeed = s === 6 && hitRow === 2 && i === 2;
      set(c.r, { fill: win ? 'rgba(95,227,181,.2)' : isI ? 'rgba(255,122,92,.14)' : isJ ? 'rgba(123,140,255,.14)' : 'rgba(255,255,255,.03)',
        stroke: win ? C.mint : isI ? C.coral : isJ ? C.iris : 'rgba(255,255,255,.14)' });
      set(c.t, { fill: win ? C.mint : C.ink });
      if (isNeed) set(c.r, { stroke: C.mint });
    });
    const showI = hi >= 0 || hx >= 0, ix = hx >= 0 ? hx : hi;
    set(S.pi, { opacity: showI ? 1 : 0, transform: `translate(${showI ? cx(ix) : -50} ${AY - 18})` });
    set(S.pj, { opacity: hj >= 0 && s <= 3 ? 1 : 0, transform: `translate(${hj >= 0 ? cx(hj) : -50} ${AY + CW + 32})` });
    if (s >= 1 && s <= 3 && hi >= 0) { const sum = NUMS[hi] + NUMS[hj]; S.sum.textContent = `${NUMS[hi]} + ${NUMS[hj]} = ${sum}  ${sum === TARGET ? '✓' : '✗'}`; set(S.sum, { fill: sum === TARGET ? C.mint : C.dim, opacity: 1 }); }
    else if (s >= 4 && s <= 6 && hx >= 0) { S.sum.textContent = `x = ${NUMS[hx]}   need = ${TARGET} − ${NUMS[hx]} = ${need}`; set(S.sum, { fill: s === 6 && found ? C.mint : C.yellow, opacity: 1 }); }
    else set(S.sum, { opacity: 0 });
    // code
    const code = s >= 4 ? HASH : s >= 1 ? BRUTE : ['def two_sum(nums, target):', '    # return the positions of', '    # two numbers that add to target'];
    S.lines.forEach((t, j) => { const txt = code[j] || ''; if (t.textContent !== txt) t.textContent = txt; });
    let hl = -1;
    if (s === 1 || s === 2) hl = found ? 3 : 1 + Math.floor((time * 3) % 2);
    if (s === 5) hl = [1, 2, 3, 5][Math.floor((seg(u, 0.05, 0.98) * 5 % 1) * 4)];
    if (s === 6) hl = u < 0.3 ? 2 : u < 0.45 ? 3 : 4;
    set(S.hl, { y: 266 + hl * 24, opacity: hl >= 0 ? 1 : 0 });
    set(S.code, { opacity: s === 0 ? seg(u, 0.5, 0.7) : s === 3 || s === 7 ? 0.35 : 1 });
    // right side: the pair triangle (step 3), the hash table (4–6), the chart (7)
    const triOn = s === 3 ? 1 : 0;
    let t = 0;
    for (let a = 1; a < N; a++) for (let b = 0; b < a; b++) {
      const c = S.tri[t++], lit = (t - 1) < PAIRS.length && triOn ? seg(u, 0.1 + (t - 1) * 0.02, 0.14 + (t - 1) * 0.02) : 0;
      set(c, { cx: 470 + b * 34, cy: 262 + a * 24, fill: lit ? C.coral : 'rgba(255,255,255,.12)', opacity: triOn });
    }
    set(S.table, { opacity: s >= 4 && s <= 6 ? (s === 4 ? seg(u, 0.5, 0.7) : 1) : 0 });
    S.rows.forEach((r, j) => {
      const txt = j === 0 ? T('seen') : j - 1 < rowsShown ? `${String(NUMS[j - 1]).padStart(4)}  →  ${j - 1}` : '';
      if (r.t.textContent !== txt) r.t.textContent = txt;
      const hit = hitRow >= 0 && j - 1 === hitRow;
      set(r.bg, { fill: hit ? 'rgba(95,227,181,.22)' : j === 0 ? 'transparent' : 'rgba(255,255,255,.03)', opacity: j === 0 || j - 1 < rowsShown ? 1 : 0 });
      set(r.t, { fill: j === 0 ? C.mint : hit ? C.mint : '#D7D7DE' });
    });
    set(S.chart, { opacity: s === 7 ? seg(u, 0.05, 0.15) : 0 });
    if (s === 7) {
      let dq = '', dl = '';
      for (let n = 0; n <= 30; n++) { const x = 460 + n * 10, q = Math.min(170, (n * n) / 900 * 170 * 1.2), l = n / 30 * 22; dq += `${n ? 'L' : 'M'}${x} ${(420 - q).toFixed(1)}`; dl += `${n ? 'L' : 'M'}${x} ${(420 - l).toFixed(1)}`; }
      set(S.cSq, { d: dq, 'stroke-dashoffset': 1 - ease(seg(u, 0.15, 0.55)) });
      set(S.cLin, { d: dl, 'stroke-dashoffset': 1 - ease(seg(u, 0.35, 0.7)) });
    }
    // labels
    const Ls = S.L;
    for (const n in Ls) Ls[n].show('', 0, 0, 0);
    if (s === 0) Ls.a.show(T('goal'), 400, 236, seg(u, 0.55, 0.7), { anchor: 'middle' });
    if (s === 1) Ls.a.show(T('brute'), 600, 290, seg(u, 0, 0.12), { anchor: 'middle', fill: C.coral });
    if (s === 1 || s === 2) Ls.b.show(`${T('checks')}: ${k + 1}`, 600, 330, 1, { anchor: 'middle', fill: found ? C.mint : C.ink });
    if (s === 2 && found) Ls.c.show(`${T('found')}  return [2, 5]`, 600, 366, seg(u, 0.74, 0.82), { anchor: 'middle', fill: C.mint });
    if (s === 3) { Ls.a.show(T('pairs'), 600, 252, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.coral }); Ls.b.show(T('big'), 600, 440, seg(u, 0.55, 0.68), { anchor: 'middle' }); Ls.c.show('O(n²)', 740, 340, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.coral }); }
    if (s === 4) Ls.a.show(T('need'), 600, 236, seg(u, 0.15, 0.3), { anchor: 'middle', fill: C.yellow });
    if (s === 5) Ls.a.show(T('look'), 600, 236, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
    if (s === 6 && found) { Ls.a.show(`${T('found')}  return [2, 5]`, 600, 236, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.mint }); Ls.b.show(T('one'), 600, 262, seg(u, 0.6, 0.72), { anchor: 'middle', fill: C.mint }); }
    if (s === 7) {
      Ls.a.show('O(n²)', 700, 268, seg(u, 0.4, 0.5), { fill: C.coral }); Ls.b.show('O(n)', 740, 392, seg(u, 0.6, 0.7), { fill: C.mint });
      Ls.c.show(T('trade'), 214, 236, seg(u, 0.72, 0.84), { anchor: 'middle', fill: C.mint });
    }
  }

  Showcase.add({
    id: 'two-sum',
    title: { en: 'Two Sum: an array problem, two ways', bn: 'টু সাম: একটি অ্যারে সমস্যা, দুই পদ্ধতিতে' },
    // "two sum", a pair adding to a target, or a bare "simple array problem"; a specific array problem goes to the live tutor
    match: [/two[\s-]?sum/i, /\b(pair|two numbers)\b.*\b(sum|add up|adds up|target)\b/i, /^\W*((solve|show|teach|give)( me)? )?(a |an |one )?(simple |easy |basic |classic )?(coding )?array (problem|question)s?\W*$/i, /টু সাম|^\s*(একটি |একটা )?(সহজ )?অ্যারে (সমস্যা|প্রশ্ন)\s*[?।]?\s*$/],
    render,
    steps: [
      { min: 10, en: 'Here is a classic coding problem. You get a list of numbers and a target, here thirteen. Find two numbers in the list that add up to the target, and return their positions.',
        bn: 'এটি একটি বিখ্যাত কোডিং সমস্যা। তোমাকে একটি সংখ্যার তালিকা আর একটি লক্ষ্য দেওয়া হলো, এখানে তেরো। তালিকা থেকে এমন দুটি সংখ্যা খুঁজে বের করো যাদের যোগফল লক্ষ্যের সমান, আর তাদের অবস্থান ফেরত দাও।' },
      { min: 12, en: 'The obvious way is brute force: try every pair. Pointer i picks one number, pointer j tries every number after it, and we check if the two add up to thirteen.',
        bn: 'সবচেয়ে সহজ পথ হলো সরল পদ্ধতি: প্রতিটি জোড়া পরীক্ষা করা। পয়েন্টার i একটি সংখ্যা ধরে, পয়েন্টার j তার পরের প্রতিটি সংখ্যা পরীক্ষা করে, আর আমরা দেখি দুটির যোগফল তেরো হয় কি না।' },
      { min: 12, en: 'We keep going, pair after pair, until eleven plus two makes thirteen. Found it, at positions two and five. But it took fourteen checks for just seven numbers.',
        bn: 'আমরা এগিয়ে যাই, একের পর এক জোড়া, যতক্ষণ না এগারো আর দুই মিলে তেরো হয়। পাওয়া গেছে, অবস্থান দুই আর পাঁচে। কিন্তু মাত্র সাতটি সংখ্যার জন্য লাগলো চোদ্দটি পরীক্ষা।' },
      { min: 12, en: 'With n numbers there are about n squared over two pairs. For a thousand numbers, that is nearly half a million checks. We call this O of n squared, and it gets slow fast.',
        bn: 'n টি সংখ্যা থাকলে জোড়া হয় প্রায় n বর্গের অর্ধেক। এক হাজার সংখ্যার জন্য তা প্রায় পাঁচ লাখ পরীক্ষা। একে বলে O n বর্গ, আর এটি খুব দ্রুত ধীর হয়ে যায়।' },
      { min: 11, en: 'Here is the key idea. For each number x, we already know the partner we need: target minus x. For eleven, we need two. So the question becomes: have we already seen a two?',
        bn: 'এখানেই আসল কৌশল। প্রতিটি সংখ্যা x-এর জন্য আমরা আগেই জানি কোন সঙ্গী দরকার: লক্ষ্য বিয়োগ x। এগারোর জন্য দরকার দুই। তাই প্রশ্ন দাঁড়ায়: আমরা কি আগে কোনো দুই দেখেছি?' },
      { min: 14, en: 'To answer that instantly, we keep a hash map called seen, from each number to its position. We walk the list once: compute what we need, look it up, and if it is not there, store the current number.',
        bn: 'এক নিমেষে উত্তর পেতে আমরা একটি হ্যাশ ম্যাপ রাখি, নাম seen, যেখানে প্রতিটি সংখ্যার পাশে তার অবস্থান থাকে। আমরা তালিকা একবারই পার হই: কী দরকার তা হিসাব করি, খুঁজে দেখি, আর না পেলে বর্তমান সংখ্যাটি রেখে দিই।' },
      { min: 11, en: 'At two, we need eleven, and eleven is already in seen, at position two. So the answer is two and five, found in a single pass of six steps.',
        bn: 'দুইয়ে পৌঁছে আমাদের দরকার এগারো, আর এগারো আগেই seen-এ আছে, অবস্থান দুইয়ে। তাই উত্তর হলো দুই আর পাঁচ, মাত্র একবার পার হয়ে, ছয় ধাপে।' },
      { min: 12, en: 'Brute force grows like n squared; the hash map grows like n. We traded a little memory for a huge amount of speed, and that trade is one of the most useful ideas in programming.',
        bn: 'সরল পদ্ধতির খরচ বাড়ে n বর্গের মতো; হ্যাশ ম্যাপের বাড়ে n-এর মতো। আমরা সামান্য মেমরির বিনিময়ে বিশাল গতি পেলাম, আর এই বিনিময় প্রোগ্রামিংয়ের সবচেয়ে কাজের ধারণাগুলোর একটি।' },
    ],
  });
})();
