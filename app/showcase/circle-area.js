/* Showcase: why the area of a circle is πr². Unroll the edge, slice the circle, lay the slices out into a rectangle. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, C } = Showcase.lib;
  const R = 110, TAU = Math.PI * 2;
  const L = {
    r: { en: 'r', bn: 'r' }, circ: { en: 'circumference = 2πr ≈ 6.28 r', bn: 'পরিধি = 2πr ≈ ৬.২৮ r' },
    slices: { en: '8 slices', bn: '৮টি টুকরো' }, more: { en: 'more slices → straighter edges', bn: 'বেশি টুকরো → সোজা কিনারা' },
    tall: { en: 'height = r', bn: 'উচ্চতা = r' }, wide: { en: 'width = half the circumference = πr', bn: 'প্রস্থ = পরিধির অর্ধেক = πr' },
    area: { en: 'area = πr × r = πr²', bn: 'ক্ষেত্রফল = πr × r = πr²' },
    ex: { en: 'r = 3 cm  →  area = π × 9 ≈ 28.3 cm²', bn: 'r = ৩ সেমি  →  ক্ষেত্রফল = π × ৯ ≈ ২৮.৩ বর্গ সেমি' },
  };
  function wedges(parent, n) {
    const a = TAU / n, sx = R * Math.sin(a / 2), sy = R * Math.cos(a / 2), w = 2 * sx, x0 = 400 - (n / 2 * w + w / 2) / 2;
    const d = `M0 0L${sx.toFixed(2)} ${sy.toFixed(2)}A${R} ${R} 0 0 1 ${(-sx).toFixed(2)} ${sy.toFixed(2)}Z`;
    const g = el('g', { 'data-ask': 'slicing the circle' }, parent);
    const list = Array.from({ length: n }, (_, i) => {
      const p = el('path', { d, 'stroke-width': 1.6, 'stroke-linejoin': 'round', fill: i % 2 ? 'rgba(111,183,255,.2)' : 'rgba(245,196,106,.2)', stroke: i % 2 ? C.sky : C.yellow }, g);
      const up = i % 2, k = up ? (i - 1) / 2 : i / 2, rc = i * a - Math.PI / 2, r0 = up ? Math.PI : 0;
      return { p, rc, rr: r0 + TAU * Math.round((rc - r0) / TAU), tx: up ? x0 + (k + 1) * w : x0 + k * w + w / 2, ty: up ? 232 + R / 2 : 232 - R / 2 };
    });
    return { g, list, x0, xe: x0 + n / 2 * w, w };
  }
  function build(g) {
    const S = {};
    for (const n of ['a', 'b', 'lbl']) S[n] = el('g', {}, g);
    // unrolling the edge
    S.circle = el('path', { fill: 'none', stroke: C.coral, 'stroke-width': 3, 'stroke-linecap': 'round', 'data-ask': 'circumference' }, S.a);
    S.radius = el('line', { stroke: C.ink, 'stroke-width': 2, 'stroke-linecap': 'round', 'data-ask': 'the radius' }, S.a);
    S.dot = el('circle', { r: 4, fill: C.ink }, S.a);
    S.sets = [8, 16, 32].map(n => wedges(S.b, n));
    S.brH = el('path', { fill: 'none', stroke: C.sky, 'stroke-width': 1.8 }, S.b);
    S.brW = el('path', { fill: 'none', stroke: C.yellow, 'stroke-width': 1.8 }, S.b);
    // the worked example: a circle on a centimetre grid
    S.grid = el('g', { 'data-ask': 'the area of a circle' }, S.a);
    for (let k = -4; k <= 4; k++) {
      el('line', { x1: 400 + k * 34, y1: 225 - 4 * 34, x2: 400 + k * 34, y2: 225 + 4 * 34, stroke: 'rgba(255,255,255,.1)' }, S.grid);
      el('line', { x1: 400 - 4 * 34, y1: 225 + k * 34, x2: 400 + 4 * 34, y2: 225 + k * 34, stroke: 'rgba(255,255,255,.1)' }, S.grid);
    }
    S.cells = [];
    for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) {
      const cx = i + 0.5, cy = j + 0.5;
      if (cx * cx + cy * cy <= 9) S.cells.push(el('rect', { x: 400 + i * 34 + 2, y: 225 + j * 34 + 2, width: 30, height: 30, rx: 4, fill: cx * cx + cy * cy > 6.6 ? 'rgba(95,227,181,.09)' : 'rgba(95,227,181,.24)' }, S.grid));   // edge squares are only partly inside
    }
    el('circle', { cx: 400, cy: 225, r: 102, fill: 'none', stroke: C.coral, 'stroke-width': 3 }, S.grid);
    S.L = {};
    for (const n of ['a', 'b', 'c', 'd']) S.L[n] = label(S.lbl, n === 'd' ? 'sc-lbl lg' : 'sc-lbl');
    return S;
  }
  const show = (e, on) => set(e, { opacity: on, display: on > 0.01 ? 'inline' : 'none' });

  function render(g, s, u, info) {
    const S = g._ca || (g._ca = build(g)), T = k => tr(L[k], info.lang), Ls = S.L;
    for (const n in Ls) Ls[n].show('', 0, 0, 0);
    // step 0: the edge unrolls into a line 2πr long
    show(S.circle, s === 0 ? 1 : 0); show(S.radius, s === 0 ? fade(u, 0.08, 0.18, 0.35, 0.42) : 0); show(S.dot, s === 0 ? 1 : 0);
    if (s === 0) {
      const r = 80, cx = 400, cy = 170, Cc = TAU * r, p = ease(seg(u, 0.42, 0.85)), draw = ease(seg(u, 0, 0.12));
      let d = '';
      for (let k = 0; k <= 120 * draw; k++) {
        const th = k / 120 * TAU, x = lerp(cx + r * Math.sin(th), cx - Cc / 2 + th / TAU * Cc, p), y = lerp(cy + r * Math.cos(th), 370, p);
        d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      set(S.circle, { d: d || 'M0 0' }); set(S.radius, { x1: cx, y1: cy, x2: cx + r, y2: cy }); set(S.dot, { cx, cy, opacity: 1 - p });
      Ls.a.show('r', cx + r / 2, cy - 8, fade(u, 0.12, 0.2, 0.35, 0.42), { anchor: 'middle', fill: C.ink });
      Ls.b.show(T('circ'), 400, 410, seg(u, 0.82, 0.92), { anchor: 'middle', fill: C.coral });
    }
    // steps 1–4: slices
    const n = s === 1 || s === 2 ? 0 : s === 3 ? (u < 0.5 ? 1 : 2) : 2;
    const swap = s === 3 ? (u < 0.5 ? seg(u, 0, 0.1) : seg(u, 0.5, 0.6)) : 1;
    S.sets.forEach((set_, k) => {
      const on = s >= 1 && s <= 4 && k === n ? swap : 0;
      show(set_.g, on);
      if (!on) return;
      const p = s === 1 ? 0 : s === 2 ? null : 1;
      set_.list.forEach((wd, i) => {
        const pp = p === null ? Math.min(ease(seg(u, 0.12 + i * 0.4 / set_.list.length, 0.55 + i * 0.4 / set_.list.length)), 1) : p;
        const rot = wd.rc + (wd.rr - wd.rc) * pp;
        set(wd.p, { transform: `translate(${(lerp(400, wd.tx, pp)).toFixed(1)} ${(lerp(215, wd.ty, pp)).toFixed(1)}) rotate(${(rot * 180 / Math.PI).toFixed(1)})`, opacity: s === 1 ? seg(u, 0.1 + i * 0.04, 0.2 + i * 0.04) : 1 });
      });
    });
    if (s === 1) Ls.a.show(T('slices'), 400, 380, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.yellow });
    if (s === 3) Ls.a.show(T('more'), 400, 380, seg(u, 0.2, 0.3), { anchor: 'middle' });
    const set32 = S.sets[2];
    show(S.brH, s === 4 ? seg(u, 0.1, 0.2) : 0); show(S.brW, s === 4 ? seg(u, 0.3, 0.4) : 0);
    if (s === 4) {
      const xs = set32.x0 - 18, yb = 232 + R / 2 + 18;
      set(S.brH, { d: `M${xs - 6} ${232 - R / 2}H${xs + 6}M${xs} ${232 - R / 2}V${232 + R / 2}M${xs - 6} ${232 + R / 2}H${xs + 6}` });
      set(S.brW, { d: `M${set32.x0} ${yb - 6}V${yb + 6}M${set32.x0} ${yb}H${set32.xe}M${set32.xe} ${yb - 6}V${yb + 6}` });
      Ls.a.show(T('tall'), xs - 12, 236, seg(u, 0.1, 0.2), { anchor: 'end', fill: C.sky });
      Ls.b.show(T('wide'), (set32.x0 + set32.xe) / 2, yb + 30, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.yellow });
      Ls.d.show(T('area'), 400, 96, seg(u, 0.6, 0.72), { anchor: 'middle', fill: C.mint });
    }
    // step 5: the worked example
    show(S.grid, s === 5 ? seg(u, 0, 0.1) : 0);
    S.cells.forEach((c, i) => set(c, { opacity: s === 5 ? seg(u, 0.25 + i * 0.012, 0.3 + i * 0.012) : 0 }));
    if (s === 5) { Ls.d.show(T('area'), 400, 52, 1, { anchor: 'middle', fill: C.mint }); Ls.b.show(T('ex'), 400, 410, seg(u, 0.5, 0.6), { anchor: 'middle' }); }
  }

  Showcase.add({
    id: 'circle-area',
    title: { en: 'Why the area of a circle is πr²', bn: 'বৃত্তের ক্ষেত্রফল কেন πr²' },
    match: [/^(?!.*\d).*(area.*circle|circle.*area|πr²|pi\s*r\s*(\^2|squared|²))/i, /^(?!.*[\d০-৯]).*(বৃত্ত.*ক্ষেত্রফল|ক্ষেত্রফল.*বৃত্ত)/],   // a circle with a given radius goes to the live tutor
    render,
    steps: [
      { min: 11, en: 'Start with a circle of radius r. If you unroll its edge into a straight line, its length is the circumference: two pi r, a little more than six radiuses. Keep that in mind.',
        bn: 'ধরা যাক একটি বৃত্তের ব্যাসার্ধ r। এর কিনারা খুলে একটি সোজা রেখা বানালে সেটির দৈর্ঘ্য হয় পরিধি: দুই পাই r, অর্থাৎ ছয়টি ব্যাসার্ধের একটু বেশি। এটা মনে রাখো।' },
      { min: 9, en: 'Now cut the circle into slices, like a pizza. Here are eight slices, in two alternating colors so we can follow them.',
        bn: 'এবার বৃত্তটিকে পিৎজার মতো টুকরো করি। এখানে আটটি টুকরো, দুই রঙে পালা করে রাঙানো, যাতে আমরা এদের অনুসরণ করতে পারি।' },
      { min: 10, en: 'Lay the slices out in a row: one pointing up, the next pointing down. The bumpy shape is already close to a parallelogram.',
        bn: 'টুকরোগুলোকে এক সারিতে সাজাই: একটি ওপরের দিকে মুখ করে, পরেরটি নিচের দিকে। এবড়োখেবড়ো আকারটি ইতিমধ্যেই প্রায় একটি সামান্তরিক।' },
      { min: 11, en: 'Use more slices and the edges get straighter. Sixteen is better, and with thirty-two it is almost a perfect rectangle. With infinitely many slices, it would be exact.',
        bn: 'আরও বেশি টুকরো নিলে কিনারাগুলো আরও সোজা হয়। ষোলোটিতে আরও ভালো, আর বত্রিশটিতে এটি প্রায় নিখুঁত আয়তক্ষেত্র। অসীম সংখ্যক টুকরো নিলে একদম ঠিক হতো।' },
      { min: 13, en: 'The rectangle is r tall. Its width is half the circumference, because half the crust runs along the bottom: half of two pi r is pi r. So the area is pi r times r, which is pi r squared.',
        bn: 'আয়তক্ষেত্রটির উচ্চতা r। এর প্রস্থ পরিধির অর্ধেক, কারণ কিনারার অর্ধেক থাকে নিচের দিকে: দুই পাই r-এর অর্ধেক হলো পাই r। তাই ক্ষেত্রফল পাই r গুণ r, অর্থাৎ পাই r বর্গ।' },
      { min: 11, en: 'Try it: a circle with a radius of three centimeters has an area of pi times nine, about twenty-eight point three square centimeters. Count the whole squares, plus the pieces around the edge, and you get about the same.',
        bn: 'চেষ্টা করে দেখো: তিন সেন্টিমিটার ব্যাসার্ধের বৃত্তের ক্ষেত্রফল পাই গুণ নয়, প্রায় আঠাশ দশমিক তিন বর্গ সেন্টিমিটার। ভেতরের পুরো বর্গগুলো আর কিনারার টুকরোগুলো মিলিয়ে গুনলেও প্রায় একই উত্তর আসে।' },
    ],
  });
})();
