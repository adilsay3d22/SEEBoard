/* Showcase: what an integral is. Distance as area under a speed graph; rectangles that get thinner; the exact limit;
   the area function's slope gives back the curve (the fundamental theorem). */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  // main graph: speed v (m/s) against time t (s)
  const OX = 90, OY = 380, SX = 110, SY = 40, X = t => OX + t * SX, Y = v => OY - v * SY;
  // the area-so-far graph (step 4)
  const AX = 500, AY = 380, ASX = 80, ASY = 24, XA = t => AX + t * ASX, YA = v => AY - v * ASY;
  const leftSum = n => 9 * (n - 1) / n;   // left rectangles under v = 2t on [0, 3]
  const L = {
    const: { en: 'constant speed: distance = 4 m/s × 3 s = 12 m', bn: 'স্থির গতি: দূরত্ব = ৪ মি/সে × ৩ সে = ১২ মি' }, rect: { en: 'that is the area of the rectangle', bn: 'এটাই আয়তক্ষেত্রের ক্ষেত্রফল' },
    speeding: { en: 'speeding up: v = 2t', bn: 'গতি বাড়ছে: v = 2t' }, approx: { en: 'slice it into rectangles and add them up', bn: 'আয়তক্ষেত্রে কেটে যোগ করো' },
    n: { en: 'rectangles', bn: 'আয়তক্ষেত্র' }, sum: { en: 'total', bn: 'মোট' },
    limit: { en: 'thinner and thinner → exactly 9', bn: 'আরও সরু → ঠিক ৯' }, int: { en: '∫₀³ 2t dt = 9 m', bn: '∫₀³ 2t dt = ৯ মি' }, integral: { en: 'the integral: the exact area under the curve', bn: 'যোগজ: বক্ররেখার নিচের সঠিক ক্ষেত্রফল' },
    sofar: { en: 'area so far, A(x) = x²', bn: 'এ পর্যন্ত ক্ষেত্রফল, A(x) = x²' }, slope: { en: 'its slope is 2x: the curve we started with', bn: 'এর ঢাল 2x: যে বক্ররেখা দিয়ে শুরু করেছিলাম' },
    ftc: { en: 'integrating and differentiating undo each other', bn: 'যোগজ আর অন্তরজ একে অপরকে উল্টে দেয়' },
    arch: { en: 'any shape: the area under one arch of sin x is exactly 2', bn: 'যেকোনো আকার: sin x-এর একটি খিলানের নিচে ক্ষেত্রফল ঠিক ২' },
    uses: { en: 'distance from speed, water from flow, probability, volumes…', bn: 'গতি থেকে দূরত্ব, প্রবাহ থেকে পানি, সম্ভাবনা, আয়তন…' },
    tAxis: { en: 'time (s)', bn: 'সময় (সে)' }, vAxis: { en: 'speed (m/s)', bn: 'গতি (মি/সে)' },
  };
  function build(g) {
    const S = {};
    for (const n of ['axes', 'fill', 'rects', 'plot', 'areaG', 'lbl']) S[n] = el('g', {}, g);
    el('path', { d: `M${OX} ${Y(7)} V${OY} H${X(3.6)}`, fill: 'none', stroke: C.dim, 'stroke-width': 1.3 }, S.axes);
    for (let t = 1; t <= 3; t++) { el('line', { x1: X(t), y1: OY, x2: X(t), y2: OY + 5, stroke: C.dim }, S.axes); }
    for (let v = 2; v <= 6; v += 2) el('line', { x1: OX - 5, y1: Y(v), x2: OX, y2: Y(v), stroke: C.dim }, S.axes);
    S.tTicks = [1, 2, 3].map(t => el('text', { x: X(t), y: OY + 20, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, S.axes));
    S.vTicks = [2, 4, 6].map(v => el('text', { x: OX - 9, y: Y(v) + 4, 'text-anchor': 'end', class: 'sc-lbl sm', fill: C.dim }, S.axes));
    S.area = el('path', { fill: 'rgba(95,227,181,.25)', 'data-ask': 'the area under a curve' }, S.fill);
    S.rs = Array.from({ length: 48 }, () => el('rect', { fill: 'rgba(245,196,106,.28)', stroke: C.yellow, 'stroke-width': 1 }, S.rects));
    S.curve = el('path', { fill: 'none', stroke: C.iris, 'stroke-width': 3.2, 'stroke-linecap': 'round', 'data-ask': 'integration' }, S.plot);
    S.sweep = el('line', { stroke: C.mint, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, S.plot);
    el('path', { d: `M${AX} ${YA(9.6)} V${AY} H${XA(3.3)}`, fill: 'none', stroke: C.dim, 'stroke-width': 1.3 }, S.areaG);
    S.aCurve = el('path', { fill: 'none', stroke: C.mint, 'stroke-width': 3 }, S.areaG);
    S.aTan = el('line', { stroke: C.iris, 'stroke-width': 2 }, S.areaG);
    S.aDot = el('circle', { r: 5, fill: C.mint }, S.areaG);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.big = label(S.lbl, 'sc-lbl lg'); S.L.big.tx.setAttribute('style', 'font-size:30px;font-weight:600');
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    S.L.huge = label(S.lbl, 'sc-lbl lg'); S.L.huge.tx.setAttribute('style', 'font-size:110px;font-weight:300');
    return S;
  }
  const plotD = (fn, a, b, X_, Y_) => { let d = ''; for (let k = 0; k <= 80; k++) { const t = a + (b - a) * k / 80; d += `${k ? 'L' : 'M'}${X_(t).toFixed(1)} ${Y_(fn(t)).toFixed(1)}`; } return d; };
  const areaD = (fn, a, b) => plotD(fn, a, b, X, Y) + `L${X(b)} ${OY}L${X(a)} ${OY}Z`;
  function render(g, s, u, info) {
    const S = g._ig || (g._ig = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    // the sine arch (step 5) is just a shape: no speed scale there
    const scale = s === 5 ? 0 : 1;
    S.tTicks.forEach((t, i) => { const v = num(i + 1); if (t.textContent !== v) t.textContent = v; set(t, { opacity: scale }); });
    S.vTicks.forEach((t, i) => { const v = num((i + 1) * 2); if (t.textContent !== v) t.textContent = v; set(t, { opacity: scale }); });
    if (scale) { Ls.e.show(T('tAxis'), X(3.6), OY + 38, 0.8, { anchor: 'end', fill: C.dim }); Ls.f.show(T('vAxis'), OX - 6, Y(7) - 10, 0.8, { fill: C.dim }); }
    const fn = s === 0 ? () => 4 : s === 5 ? t => 6 * Math.sin(t * Math.PI / 3) : t => 2 * t;
    set(S.curve, { d: plotD(fn, 0, s === 5 ? 3 : 3.3, X, Y) });
    // the rectangles
    let n = 0;
    if (s === 1) n = u < 0.35 ? 0 : 3;
    if (s === 2) n = [3, 6, 12, 48][Math.min(3, Math.floor(seg(u, 0.05, 0.95) * 4))];
    S.rs.forEach((r, i) => {
      if (i >= n) { set(r, { opacity: 0 }); return; }
      const w = 3 / n, t0 = i * w, h = 2 * t0;
      set(r, { x: X(t0), y: Y(h), width: w * SX, height: h * SY, opacity: 1 });
    });
    // the exact area
    const showArea = s === 0 || s === 3 || s === 5 || (s === 4);
    let upto = 3;
    if (s === 4) upto = 3 * seg(u, 0.05, 0.85);
    set(S.area, { d: showArea ? areaD(fn, 0, Math.max(0.001, upto)) : 'M0 0', opacity: showArea ? (s === 0 ? seg(u, 0.3, 0.45) : 1) : 0 });
    set(S.sweep, { x1: X(upto), y1: OY, x2: X(upto), y2: Y(fn(upto)), opacity: s === 4 ? 1 : 0 });
    // the area-so-far graph and its slope
    vis(S.areaG, s === 4 ? 1 : 0);
    if (s === 4) {
      set(S.aCurve, { d: plotD(t => t * t, 0, Math.max(0.001, upto), XA, YA) }); set(S.aDot, { cx: XA(upto), cy: YA(upto * upto) });
      const sl = 2 * upto, dx = 0.45; set(S.aTan, { x1: XA(upto - dx), y1: YA(upto * upto - sl * dx), x2: XA(upto + dx), y2: YA(upto * upto + sl * dx), opacity: seg(u, 0.4, 0.5) });
      Ls.a.show(T('sofar'), XA(1.6), YA(9.6) - 6, 1, { anchor: 'middle', fill: C.mint });
      Ls.b.show(`x = ${num(upto.toFixed(2))}   A = ${num((upto * upto).toFixed(2))}   ${lang === 'bn' ? 'ঢাল' : 'slope'} = ${num(sl.toFixed(2))}`, 400, 40, 1, { anchor: 'middle' });
      Ls.c.show(T('slope'), XA(1.6), 420, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.iris }); Ls.cap.show(T('ftc'), 400, 440, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.mint });
    }
    if (s === 0) { Ls.cap.show(T('const'), 560, 140, seg(u, 0.1, 0.2), { anchor: 'middle' }); Ls.a.show(T('rect'), 560, 175, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.mint }); }
    if (s === 1) { Ls.cap.show(T('speeding'), 560, 120, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.iris }); Ls.a.show(T('approx'), 560, 160, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.yellow }); if (n) Ls.b.show(`${num(n)} ${T('n')}: 0 + 2 + 4 = ${num(6)}`, 560, 200, 1, { anchor: 'middle' }); }
    if (s === 2) {
      Ls.cap.show(T('limit'), 560, 120, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.mint });
      Ls.b.show(`${num(n)} ${T('n')} → ${T('sum')} ${num(leftSum(n).toFixed(2))}`, 560, 170, 1, { anchor: 'middle', fill: C.yellow });
    }
    if (s === 3) { Ls.big.show(T('int'), 560, 150, seg(u, 0.1, 0.25), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('integral'), 560, 200, seg(u, 0.4, 0.5), { anchor: 'middle' }); Ls.b.show('½ × 3 × 6 = 9', 560, 235, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.dim }); }
    if (s === 5) { Ls.cap.show(T('arch'), 560, 120, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('uses'), 560, 160, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.dim }); }
    if (s === 6) {
      Ls.huge.show('∫', 560, 200, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint });
      Ls.cap.show(lang === 'bn' ? 'যোগজ = অসংখ্য ক্ষুদ্র টুকরোর যোগফল' : 'integral = adding up infinitely many tiny pieces', 560, 240, seg(u, 0.15, 0.25), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'integration',
    title: { en: 'What is an integral?', bn: 'যোগজ (ইন্টিগ্রাল) কী?' },
    match: [/^(?!.*(\d|\^|\bof\b)).*\b(integrals?|integration)\b/i, /^(?!.*\d).*area under (a |the )?(curve|graph)/i, /^(?!.*([\d০-৯]|এর)).*(যোগজ|ইন্টিগ্রাল|ইন্টিগ্রেশন)/],
    render,
    steps: [
      { min: 12, en: 'A car drives at a steady four metres a second for three seconds. It travels twelve metres: speed times time. On a speed graph, that is exactly the area of the rectangle under the line.',
        bn: 'একটি গাড়ি তিন সেকেন্ড ধরে প্রতি সেকেন্ডে চার মিটার স্থির গতিতে চলে। এটি যায় বারো মিটার: গতি গুণ সময়। গতির লেখচিত্রে এটি ঠিক রেখার নিচের আয়তক্ষেত্রটির ক্ষেত্রফল।' },
      { min: 12, en: 'But what if the car speeds up, with speed two t? Now the shape is not a rectangle. Here is an idea: slice it into rectangles and add them up. With three slices, zero plus two plus four gives six. That is a rough guess.',
        bn: 'কিন্তু গাড়ির গতি যদি বাড়তে থাকে, গতি দুই t? এখন আকারটি আর আয়তক্ষেত্র নয়। একটি বুদ্ধি: একে আয়তক্ষেত্রে কেটে সবগুলো যোগ করো। তিনটি টুকরোয় শূন্য যোগ দুই যোগ চার দাঁড়ায় ছয়। এটি একটি মোটামুটি অনুমান।' },
      { min: 12, en: 'Use thinner rectangles and the guess improves: six slices give seven point five, twelve give eight point two five, and forty-eight give eight point eight one. The answers close in on nine.',
        bn: 'আরও সরু আয়তক্ষেত্র নিলে অনুমান ভালো হয়: ছয়টি টুকরোয় সাত দশমিক পাঁচ, বারোটিতে আট দশমিক দুই পাঁচ, আর আটচল্লিশটিতে আট দশমিক আট এক। উত্তরগুলো নয়ের দিকে এগোয়।' },
      { min: 11, en: 'Take infinitely thin slices, and the sum becomes exact. That limit is the integral: the integral from zero to three of two t is nine metres, exactly the area of the triangle, half times three times six.',
        bn: 'অসীম সরু টুকরো নিলে যোগফল একদম সঠিক হয়। সেই সীমাই যোগজ, বা ইন্টিগ্রাল: শূন্য থেকে তিন পর্যন্ত দুই t-এর যোগজ নয় মিটার, ঠিক ত্রিভুজটির ক্ষেত্রফল, অর্ধেক গুণ তিন গুণ ছয়।' },
      { min: 14, en: 'Now sweep along and record the area so far. It grows as x squared. And the slope of x squared is two x: the very curve we started with. Integrating and differentiating undo each other. This is the fundamental theorem of calculus.',
        bn: 'এবার এগোতে এগোতে এ পর্যন্ত জমা ক্ষেত্রফল লিখে রাখো। এটি বাড়ে x বর্গের মতো। আর x বর্গের ঢাল হলো দুই x: ঠিক যে বক্ররেখা দিয়ে শুরু করেছিলাম। যোগজ আর অন্তরজ একে অপরকে উল্টে দেয়। এটাই ক্যালকুলাসের মৌলিক উপপাদ্য।' },
      { min: 12, en: 'The same idea works for any shape. The area under one arch of a sine curve is exactly two. Integrals add up distance from speed, water from a flow rate, volumes, probabilities, and much more.',
        bn: 'একই ধারণা যেকোনো আকারের জন্য কাজ করে। সাইন বক্ররেখার একটি খিলানের নিচের ক্ষেত্রফল ঠিক দুই। যোগজ দিয়ে গতি থেকে দূরত্ব, প্রবাহের হার থেকে পানির পরিমাণ, আয়তন, সম্ভাবনা, আরও অনেক কিছু যোগ করা যায়।' },
      { min: 9, en: 'So an integral is simply adding up infinitely many tiny pieces, and the long S symbol stands for sum.',
        bn: 'তাহলে যোগজ মানে শুধু অসংখ্য ক্ষুদ্র টুকরো যোগ করা, আর লম্বা S চিহ্নটির মানে যোগফল।' },
    ],
  });
})();
