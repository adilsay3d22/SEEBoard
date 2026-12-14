/* Showcase: what a derivative is. Position t² of a car; secant slopes close in on the tangent's slope. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, arrowPath, C } = Showcase.lib;
  const OX = 130, OY = 390, SX = 160, SY = 26, X = t => OX + t * SX, Y = v => OY - v * SY;
  const f = t => t * t, hill = x => Math.max(0, 9 - 2.2 * (x - 1.9) ** 2), dhill = x => -4.4 * (x - 1.9);
  const L = {
    pos: { en: 'position = t² metres', bn: 'অবস্থান = t² মিটার' }, q: { en: 'how fast at exactly t = 2 s?', bn: 'ঠিক t = ২ সেকেন্ডে গতি কত?' },
    tAxis: { en: 'time t (s)', bn: 'সময় t (সেকেন্ড)' }, sAxis: { en: 'position (m)', bn: 'অবস্থান (মি)' },
    avg: { en: 'average speed = 8.25 m ÷ 1.5 s = 5.5 m/s', bn: 'গড় গতি = ৮.২৫ মি ÷ ১.৫ সে = ৫.৫ মি/সে' },
    tan: { en: 'tangent: speed at t = 2 is exactly 4 m/s', bn: 'স্পর্শক: t = ২-এ গতি ঠিক ৪ মি/সে' },
    def: { en: "f′(x) = lim h→0  [ f(x + h) − f(x) ] ÷ h", bn: "f′(x) = lim h→0  [ f(x + h) − f(x) ] ÷ h" },
    d2t: { en: 'slope at every moment: f′(t) = 2t', bn: 'প্রতি মুহূর্তের ঢাল: f′(t) = 2t' },
    up: { en: 'uphill: slope +', bn: 'চড়াই: ঢাল +' }, top: { en: 'top: slope 0', bn: 'চূড়া: ঢাল ০' }, down: { en: 'downhill: slope −', bn: 'উতরাই: ঢাল −' },
    recap: { en: 'derivative = instantaneous rate of change = slope of the tangent', bn: 'অন্তরজ = তাৎক্ষণিক পরিবর্তনের হার = স্পর্শকের ঢাল' },
  };
  function build(g) {
    const S = {};
    for (const n of ['axes', 'plot', 'fx', 'lbl']) S[n] = el('g', {}, g);
    el('path', { d: `M${OX} ${OY} H${X(3.85)} M${OX} ${OY} V${Y(13.4)}`, stroke: C.dim, 'stroke-width': 1.3, fill: 'none' }, S.axes);
    for (let t = 1; t <= 3; t++) { el('line', { x1: X(t), y1: OY, x2: X(t), y2: OY + 6, stroke: C.dim }, S.axes); el('text', { x: X(t), y: OY + 22, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, S.axes).textContent = t; }
    for (let v = 4; v <= 12; v += 4) { el('line', { x1: OX - 6, y1: Y(v), x2: OX, y2: Y(v), stroke: C.dim }, S.axes); el('text', { x: OX - 10, y: Y(v) + 4, 'text-anchor': 'end', class: 'sc-lbl sm', fill: C.dim }, S.axes).textContent = v; }
    S.curve = el('path', { fill: 'none', stroke: C.iris, 'stroke-width': 3.2, 'stroke-linecap': 'round', 'data-ask': 'the position graph' }, S.plot);
    S.dcurve = el('path', { fill: 'none', stroke: C.yellow, 'stroke-width': 3, 'stroke-linecap': 'round', 'data-ask': 'the derivative graph' }, S.plot);
    S.hillC = el('path', { fill: 'none', stroke: C.iris, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, S.plot);
    S.sec = el('line', { stroke: C.coral, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'data-ask': 'secant lines and average rate of change' }, S.fx);
    S.tri = el('path', { fill: 'rgba(255,122,92,.08)', stroke: 'rgba(255,122,92,.6)', 'stroke-dasharray': '4 4' }, S.fx);
    S.P = el('circle', { r: 6, fill: C.ink }, S.fx); S.Q = el('circle', { r: 6, fill: C.coral }, S.fx);
    S.car = el('g', { 'data-ask': 'speed and position' }, S.fx);
    el('path', { d: 'M-20 -8 Q-18 -18 -6 -18 L8 -18 Q16 -18 20 -8 L22 0 L-22 0 Z', fill: C.coral }, S.car);
    el('circle', { cx: -12, cy: 2, r: 5, fill: '#1b1b22', stroke: C.ink, 'stroke-width': 1.5 }, S.car); el('circle', { cx: 12, cy: 2, r: 5, fill: '#1b1b22', stroke: C.ink, 'stroke-width': 1.5 }, S.car);
    S.road = el('line', { x1: OX + 20, y1: 34, x2: X(3.85), y2: 34, stroke: 'rgba(255,255,255,.18)', 'stroke-width': 2, 'stroke-dasharray': '10 8' }, S.fx);
    S.table = Array.from({ length: 5 }, () => el('text', { class: 'sc-mono', fill: '#D7D7DE', style: 'font-size:14px' }, S.fx));
    S.L = {};
    for (const n of ['a', 'b', 'c', 'd', 'e', 'f']) S.L[n] = label(S.lbl, n === 'f' ? 'sc-lbl lg' : 'sc-lbl');
    return S;
  }
  const show = (e, on) => set(e, { opacity: on, display: on > 0.01 ? 'inline' : 'none' });
  const plot = (fn, a, b) => { let d = ''; for (let k = 0; k <= 80; k++) { const t = a + (b - a) * k / 80; d += `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(fn(t)).toFixed(1)}`; } return d; };

  function render(g, s, u, info) {
    const S = g._dv || (g._dv = build(g)), T = k => tr(L[k], info.lang), Ls = S.L;
    for (const n in Ls) Ls[n].show('', 0, 0, 0);
    const hillMode = s === 5;
    // the curve: traced while the car drives (step 0), then always there
    const tMax = s === 0 ? 3.6 * ease(seg(u, 0.1, 0.85)) : 3.6;
    show(S.curve, hillMode ? 0.15 : 1); set(S.curve, { d: tMax > 0.01 ? plot(f, 0, tMax) : 'M0 0' });
    show(S.car, s === 0 ? 1 : 0); show(S.road, s === 0 ? 1 : 0);
    if (s === 0) set(S.car, { transform: `translate(${(OX + 40 + f(tMax) / 13 * (X(3.85) - OX - 60)).toFixed(1)} 27)` });
    // secant / tangent through P = (2, 4)
    let h = s === 1 ? 1.5 : s === 2 ? lerp(1.5, 0.01, ease(seg(u, 0.08, 0.9))) : s >= 3 && s <= 4 ? 0 : null;
    let px = 2;
    if (s === 4) px = lerp(0.25, 3.45, ease(seg(u, 0.08, 0.92)));
    if (hillMode) px = lerp(0.35, 3.45, seg(u, 0.05, 0.95));
    const fn = hillMode ? hill : f, slope = hillMode ? dhill(px) : h > 0.0001 ? (f(px + h) - f(px)) / h : 2 * px;
    const showSec = h !== null || hillMode;
    show(S.sec, showSec ? (s === 1 ? seg(u, 0.15, 0.3) : 1) : 0); show(S.P, showSec ? 1 : 0); show(S.Q, h > 0.03 && !hillMode ? 1 : 0);
    if (showSec) {
      // keep the line inside the plot: clip its ends to 0.05 ≤ t ≤ 3.85 and −0.3 ≤ y ≤ 13.4
      const L2 = 1.1, y0 = fn(px), lim = y => slope ? px + (y - y0) / slope : null;
      let x1 = px - L2, x2 = px + (h > 0 ? Math.max(h, 0) + 0.6 : L2);
      for (const yy of [-0.3, 13.4]) { const xx = lim(yy); if (xx !== null) { if (xx < px) x1 = Math.max(x1, xx); else x2 = Math.min(x2, xx); } }
      x1 = Math.max(x1, 0.05); x2 = Math.min(x2, 3.85);
      const col = hillMode ? (Math.abs(slope) < 0.6 ? C.yellow : slope > 0 ? C.mint : C.coral) : h > 0.05 ? C.coral : C.mint;
      set(S.sec, { x1: X(x1), y1: Y(fn(px) + slope * (x1 - px)), x2: X(x2), y2: Y(fn(px) + slope * (x2 - px)), stroke: col });
      set(S.P, { cx: X(px), cy: Y(fn(px)) });
      if (h > 0) set(S.Q, { cx: X(px + h), cy: Y(f(px + h)) });
    }
    show(S.tri, s === 1 ? seg(u, 0.35, 0.5) : 0);
    if (s === 1) set(S.tri, { d: `M${X(2)} ${Y(4)} H${X(3.5)} V${Y(12.25)} Z` });
    // the table of shrinking gaps
    const rows = [['h', 'slope'], ['1.5', '5.5'], ['0.5', '4.5'], ['0.1', '4.1'], ['0.01', '4.01']];
    S.table.forEach((t, k) => {
      const txt = `${rows[k][0].padEnd(6)} ${rows[k][1]}`;
      if (t.textContent !== txt) t.textContent = txt;
      set(t, { x: 560, y: 250 + k * 24, opacity: s === 2 ? seg(u, 0.08 + k * 0.16, 0.14 + k * 0.16) : 0, fill: k === 0 ? C.dim : k === 4 ? C.mint : '#D7D7DE' });
    });
    // f′ traced as the tangent slides (step 4)
    show(S.dcurve, s === 4 ? 1 : s === 6 ? 0.8 : 0);
    if (s === 4 || s === 6) { const e = s === 6 ? 3.45 : px; set(S.dcurve, { d: plot(t => 2 * t, 0.25, Math.max(0.26, e)) }); }
    show(S.hillC, hillMode ? 1 : 0); if (hillMode) set(S.hillC, { d: plot(hill, 0.1, 3.7) });
    // labels
    if (s === 0) { Ls.a.show(T('pos'), X(3.6) - 10, Y(13) + 4, seg(u, 0.5, 0.6), { anchor: 'end', fill: C.iris }); Ls.b.show(T('q'), 400, 120, seg(u, 0.75, 0.85), { anchor: 'middle' }); }
    if ((s >= 1 && s <= 4) || s === 6) { Ls.c.show(T('tAxis'), X(3.85), OY + 40, 0.8, { anchor: 'end', fill: C.dim }); Ls.d.show(T('sAxis'), OX - 6, Y(13.6) - 8, 0.8, { fill: C.dim }); }
    if (s === 1) Ls.a.show(T('avg'), OX + 24, 120, seg(u, 0.5, 0.62), { anchor: 'middle', fill: C.coral });
    if (s === 2) Ls.a.show(`h = ${h.toFixed(h < 0.1 ? 2 : 1)}    slope = ${slope.toFixed(2)}`, OX + 24, 120, 1, { fill: C.coral });
    if (s === 3) { Ls.f.show(T('def'), OX + 24, 84, seg(u, 0.05, 0.2), {}); Ls.a.show(T('tan'), OX + 24, 124, seg(u, 0.45, 0.58), { fill: C.mint }); }
    if (s === 4) { Ls.a.show(`t = ${px.toFixed(2)}   slope = ${(2 * px).toFixed(2)}`, OX + 24, 100, 1, { fill: C.mint }); Ls.b.show(T('d2t'), OX + 24, 130, seg(u, 0.55, 0.68), { fill: C.yellow }); }
    if (hillMode) {
      const k = Math.abs(slope) < 0.6 ? 'top' : slope > 0 ? 'up' : 'down';
      Ls.a.show(T(k), X(px), Y(hill(px)) - 22, 1, { anchor: 'middle', fill: k === 'top' ? C.yellow : k === 'up' ? C.mint : C.coral });
    }
    if (s === 6) { Ls.f.show(T('recap'), OX + 24, 84, seg(u, 0.05, 0.18), {}); Ls.b.show(T('d2t'), OX + 24, 120, seg(u, 0.2, 0.3), { fill: C.yellow }); }
  }

  Showcase.add({
    id: 'derivative',
    title: { en: 'What is a derivative, really?', bn: 'অন্তরজ (ডেরিভেটিভ) আসলে কী?' },
    // only the big question ("what is a derivative?"), not "find the derivative of x³", which the live tutor should work out
    match: [/^(?!.*(\d|\^|\bof\b|\bsin|\bcos|\btan|\blog|\bln\b)).*\bderivatives?\b/i, /^(?!.*([\d০-৯]|sin|cos|এর)).*(অন্তরজ|ডেরিভেটিভ)/],
    render,
    steps: [
      { min: 12, en: 'A car pulls away from a stop sign. After t seconds its position is t squared meters, so the graph curves upward. Here is the question: how fast is it going at exactly two seconds?',
        bn: 'একটি গাড়ি থেমে থাকা অবস্থা থেকে চলতে শুরু করল। t সেকেন্ড পরে এর অবস্থান t বর্গ মিটার, তাই লেখটি ওপরের দিকে বেঁকে যায়। প্রশ্নটা হলো: ঠিক দুই সেকেন্ডে এর গতি কত?' },
      { min: 13, en: 'We can find an average speed. Between two seconds and three and a half, the car goes from four meters to twelve and a quarter: eight and a quarter meters in one and a half seconds, or five and a half meters per second. That is the slope of this line.',
        bn: 'আমরা গড় গতি বের করতে পারি। দুই থেকে সাড়ে তিন সেকেন্ডের মধ্যে গাড়িটি চার মিটার থেকে সোয়া বারো মিটারে যায়: দেড় সেকেন্ডে সোয়া আট মিটার, অর্থাৎ প্রতি সেকেন্ডে সাড়ে পাঁচ মিটার। এটাই এই রেখার ঢাল।' },
      { min: 13, en: 'But that is an average over a stretch of time. So shrink the gap. With half a second it is four point five, with a tenth it is four point one, and with a hundredth, four point oh one. The slopes close in on four.',
        bn: 'কিন্তু এটি একটি সময়ের ব্যবধানের গড়। তাই ব্যবধানটা ছোট করি। আধা সেকেন্ডে এটি চার দশমিক পাঁচ, এক-দশমাংশে চার দশমিক এক, আর এক-শতাংশে চার দশমিক শূন্য এক। ঢালগুলো চারের দিকে এগোয়।' },
      { min: 12, en: 'That limit is the derivative: the slope as the gap h shrinks to zero. The line now just touches the curve; it is the tangent. At two seconds, the car is going exactly four meters per second.',
        bn: 'এই সীমাই হলো অন্তরজ, বা ডেরিভেটিভ: ব্যবধান h শূন্যের দিকে গেলে ঢাল যা হয়। রেখাটি এখন বক্ররেখাকে শুধু ছুঁয়ে যায়; এটি স্পর্শক। দুই সেকেন্ডে গাড়ির গতি ঠিক চার মিটার প্রতি সেকেন্ড।' },
      { min: 12, en: 'Slide the tangent along the curve and record its slope at every moment. The slopes form a new graph, a straight line, two t. So the derivative of t squared is two t.',
        bn: 'স্পর্শকটিকে বক্ররেখা বরাবর সরাও আর প্রতিটি মুহূর্তে এর ঢাল লিখে রাখো। ঢালগুলো মিলে তৈরি হয় একটি নতুন লেখ, একটি সরলরেখা, দুই t। তাই t বর্গের অন্তরজ হলো দুই t।' },
      { min: 11, en: 'The sign of the derivative tells you the direction. Going uphill the slope is positive, at the very top it is zero, and going downhill it is negative. That is how we find the highest and lowest points.',
        bn: 'অন্তরজের চিহ্ন দিক বলে দেয়। চড়াইয়ে ঢাল ধনাত্মক, একদম চূড়ায় শূন্য, আর উতরাইয়ে ঋণাত্মক। এভাবেই আমরা সর্বোচ্চ আর সর্বনিম্ন বিন্দু খুঁজি।' },
      { min: 11, en: 'So a derivative is the instantaneous rate of change: the slope of the tangent. Speed is the derivative of position, and the same idea measures how anything changes, from populations to prices.',
        bn: 'তাহলে অন্তরজ হলো তাৎক্ষণিক পরিবর্তনের হার: স্পর্শকের ঢাল। গতি হলো অবস্থানের অন্তরজ, আর একই ধারণা দিয়ে মাপা যায় যেকোনো কিছুর পরিবর্তন, জনসংখ্যা থেকে দাম পর্যন্ত।' },
    ],
  });
})();
