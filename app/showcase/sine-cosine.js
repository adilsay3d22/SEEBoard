/* Showcase: sine and cosine from the unit circle. The height and the width of a turning point, traced out as waves. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const CX = 180, CY = 225, R = 110, GX0 = 340, GW = 420, D2R = Math.PI / 180;
  const gx = deg => GX0 + deg / 360 * GW;
  const SIN = C.coral, COS = C.sky;
  const L = {
    unit: { en: 'radius = 1: the unit circle', bn: 'ব্যাসার্ধ = ১: একক বৃত্ত' },
    hyp: { en: 'hypotenuse = 1', bn: 'অতিভুজ = ১' },
    height: { en: 'height = sin θ', bn: 'উচ্চতা = sin θ' }, width: { en: 'width = cos θ', bn: 'প্রস্থ = cos θ' },
    sinWave: { en: 'sine wave', bn: 'সাইন তরঙ্গ' }, cosWave: { en: 'cosine wave', bn: 'কোসাইন তরঙ্গ' },
    shift: { en: 'same wave, a quarter turn ahead: cos θ = sin(θ + 90°)', bn: 'একই তরঙ্গ, এক-চতুর্থাংশ ঘূর্ণন আগে: cos θ = sin(θ + 90°)' },
    pyth: { en: 'sin²θ + cos²θ = 1', bn: 'sin²θ + cos²θ = ১' },
    every: { en: 'true for every angle (Pythagoras, with hypotenuse 1)', bn: 'প্রতিটি কোণের জন্য সত্য (অতিভুজ ১ হলে পিথাগোরাস)' },
    uses: { en: 'anything that goes round and round makes this wave', bn: 'যা কিছু ঘুরে ঘুরে চলে, তা-ই এই তরঙ্গ তৈরি করে' },
    sound: { en: 'sound', bn: 'শব্দ' }, ac: { en: 'mains electricity: 50 cycles a second in Bangladesh', bn: 'বাসার বিদ্যুৎ: বাংলাদেশে প্রতি সেকেন্ডে ৫০ বার' }, tide: { en: 'tides, pendulums, light', bn: 'জোয়ার-ভাটা, দোলক, আলো' },
  };
  function build(g) {
    const S = {};
    for (const n of ['circle', 'graph', 'lbl']) S[n] = el('g', {}, g);
    // the circle and its axes
    el('line', { x1: CX - R - 30, y1: CY, x2: CX + R + 30, y2: CY, stroke: 'rgba(255,255,255,.3)' }, S.circle);
    el('line', { x1: CX, y1: CY - R - 30, x2: CX, y2: CY + R + 30, stroke: 'rgba(255,255,255,.3)' }, S.circle);
    el('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: C.iris, 'stroke-width': 2.5, 'data-ask': 'the unit circle' }, S.circle);
    S.arc = el('path', { fill: 'rgba(245,196,106,.14)', stroke: C.yellow, 'stroke-width': 1.5 }, S.circle);
    S.cos = el('line', { stroke: COS, 'stroke-width': 5, 'stroke-linecap': 'round', 'data-ask': 'cosine' }, S.circle);
    S.sin = el('line', { stroke: SIN, 'stroke-width': 5, 'stroke-linecap': 'round', 'data-ask': 'sine' }, S.circle);
    S.rad = el('line', { stroke: '#EDEDEF', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, S.circle);
    S.sq = el('path', { fill: 'none', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 1.2 }, S.circle);
    S.link = el('line', { stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }, S.circle);
    S.pt = el('circle', { r: 7, fill: '#fff' }, S.circle);
    // the graph: angle along, value up
    el('line', { x1: GX0, y1: CY, x2: GX0 + GW + 16, y2: CY, stroke: 'rgba(255,255,255,.3)' }, S.graph);
    el('line', { x1: GX0, y1: CY - R - 12, x2: GX0, y2: CY + R + 12, stroke: 'rgba(255,255,255,.3)' }, S.graph);
    for (const v of [1, -1]) el('line', { x1: GX0, y1: CY - v * R, x2: GX0 + GW, y2: CY - v * R, stroke: 'rgba(255,255,255,.08)', 'stroke-dasharray': '3 5' }, S.graph);
    S.ticks = [90, 180, 270, 360].map(d => { el('line', { x1: gx(d), y1: CY - 4, x2: gx(d), y2: CY + 4, stroke: 'rgba(255,255,255,.4)' }, S.graph); return el('text', { x: gx(d), y: CY + 20, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, S.graph); });
    S.yt = [1, -1].map(v => el('text', { x: GX0 - 8, y: CY - v * R + 4, 'text-anchor': 'end', class: 'sc-lbl sm', fill: C.dim }, S.graph));
    S.sinP = el('path', { fill: 'none', stroke: SIN, 'stroke-width': 3, 'stroke-linecap': 'round', 'data-ask': 'the sine wave' }, S.graph);
    S.cosP = el('path', { fill: 'none', stroke: COS, 'stroke-width': 3, 'stroke-linecap': 'round', 'data-ask': 'the cosine wave' }, S.graph);
    S.gpt = el('circle', { r: 5, fill: SIN }, S.graph);
    S.L = labels(S.lbl, ['th', 'a', 'b', 'c', 'd', 'e']);
    S.L.big = label(S.lbl, 'sc-lbl lg'); S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const wave = (fn, d0, d1, phase = 0) => { let d = ''; for (let a = d0; a <= d1 + 0.01; a += 3) d += `${d ? 'L' : 'M'}${gx(a - d0 + (d0 ? 0 : 0)).toFixed(1)} ${(CY - R * fn((a + phase) * D2R)).toFixed(1)}`; return d || 'M0 0'; };
  function render(g, s, u, info) {
    const S = g._sc || (g._sc = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    // the angle at this moment
    let th = 40;
    if (s === 0) th = 300 * ease(seg(u, 0.15, 0.85));
    if (s === 2 || s === 3) th = 360 * seg(u, 0.1, 0.9);
    if (s === 4) th = 40 + 30 * Math.sin(time * 0.6);
    if (s === 5) th = (time * 90) % 360;
    const px = CX + R * Math.cos(th * D2R), py = CY - R * Math.sin(th * D2R);
    set(S.pt, { cx: px, cy: py }); set(S.rad, { x1: CX, y1: CY, x2: px, y2: py });
    const ar = 26, large = th % 360 > 180 ? 1 : 0;
    set(S.arc, { d: th > 1 ? `M${CX} ${CY}L${CX + ar} ${CY}A${ar} ${ar} 0 ${large} 0 ${(CX + ar * Math.cos(th * D2R)).toFixed(1)} ${(CY - ar * Math.sin(th * D2R)).toFixed(1)}Z` : 'M0 0' });
    const legs = s >= 1;
    set(S.sin, { x1: px, y1: CY, x2: px, y2: py, opacity: legs ? (s === 1 ? seg(u, 0.3, 0.4) : s === 3 ? 0.35 : 1) : 0 });
    set(S.cos, { x1: CX, y1: CY, x2: px, y2: CY, opacity: legs ? (s === 1 ? seg(u, 0.45, 0.55) : s === 2 ? 0.35 : 1) : 0 });
    const sgx = px > CX ? -10 : 10, sgy = py < CY ? 10 : -10;
    set(S.sq, { d: legs && Math.abs(py - CY) > 14 && Math.abs(px - CX) > 14 ? `M${px + sgx} ${CY}L${px + sgx} ${CY - sgy}L${px} ${CY - sgy}` : 'M0 0' });
    Ls.th.show(`θ = ${num(Math.round(th))}°`, s === 1 ? CX + 34 : CX + 32, s === 1 ? CY - 7 : CY - 32 - (th > 60 && th < 120 ? 20 : 0), s <= 4 ? (s === 0 ? seg(u, 0.1, 0.2) : 1) : 0, { fill: C.yellow });
    // the graph
    const graphOn = s === 2 || s === 3 || s === 5;
    vis(S.graph, graphOn ? (s === 2 ? seg(u, 0, 0.1) : 1) : 0);
    S.ticks.forEach((t, i) => { const v = num([90, 180, 270, 360][i]) + '°'; if (t.textContent !== v) t.textContent = v; });
    S.yt.forEach((t, i) => { const v = i ? '−' + num(1) : num(1); if (t.textContent !== v) t.textContent = v; });
    if (s === 5) {
      // a running wave, like an oscilloscope: the newest value is at the left
      set(S.sinP, { d: (() => { let d = ''; for (let x = 0; x <= GW; x += 4) { const a = th - x / GW * 360; d += `${d ? 'L' : 'M'}${(GX0 + x).toFixed(1)} ${(CY - R * Math.sin(a * D2R)).toFixed(1)}`; } return d; })(), opacity: 1 });
      set(S.cosP, { opacity: 0 });
      set(S.gpt, { cx: GX0, cy: py, opacity: 1 });
      set(S.link, { x1: px, y1: py, x2: GX0, y2: py, opacity: 1 });
    } else if (graphOn) {
      set(S.sinP, { d: s === 2 ? wave(Math.sin, 0, th) : wave(Math.sin, 0, 360), opacity: s === 3 ? 0.35 : 1 });
      set(S.cosP, { d: s >= 3 ? wave(Math.cos, 0, s === 3 ? th : 360) : 'M0 0', opacity: s >= 3 ? 1 : 0 });
      const yv = s === 3 ? CY - R * Math.cos(th * D2R) : py;
      set(S.gpt, { cx: gx(s === 4 ? th : th), cy: yv, fill: s === 3 ? COS : SIN, opacity: s === 4 ? 0 : 1 });
      set(S.link, { x1: px, y1: py, x2: gx(th), y2: py, opacity: s === 2 ? 1 : 0 });
    } else set(S.link, { opacity: 0 });
    // words
    const v2 = x => num(x.toFixed(2).replace('-0.00', '0.00'));
    if (s === 0) Ls.cap.show(T('unit'), CX, 418, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.iris });
    if (s === 1) {
      Ls.a.show(T('hyp'), (CX + px) / 2 - 12, (CY + py) / 2 - 10, seg(u, 0.15, 0.25), { anchor: 'end' });
      Ls.b.show(`${T('height')} ≈ ${v2(Math.sin(th * D2R))}`, CX + R + 16, (CY + py) / 2 + 4, seg(u, 0.3, 0.4), { fill: SIN });
      Ls.c.show(`${T('width')} ≈ ${v2(Math.cos(th * D2R))}`, (CX + px) / 2, CY + 26, seg(u, 0.45, 0.55), { anchor: 'middle', fill: COS });
    }
    if (s === 2) { Ls.b.show(`sin θ = ${v2(Math.sin(th * D2R))}`, GX0 + GW, 70, 1, { anchor: 'end', fill: SIN }); Ls.cap.show(T('sinWave'), gx(90), CY - R - 22, seg(u, 0.35, 0.45), { anchor: 'middle', fill: SIN }); }
    if (s === 3) { Ls.b.show(`cos θ = ${v2(Math.cos(th * D2R))}`, GX0 + GW, 70, 1, { anchor: 'end', fill: COS }); Ls.cap.show(T('shift'), 400, 425, seg(u, 0.75, 0.85), { anchor: 'middle' }); Ls.c.show(T('cosWave'), gx(360) + 8, CY - R - 8, seg(u, 0.85, 0.9), { anchor: 'end', fill: COS }); }
    if (s === 4) {
      const sv = Math.sin(th * D2R), cv = Math.cos(th * D2R);
      Ls.big.show(T('pyth'), 560, 140, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
      Ls.b.show(`${v2(sv)}² + ${v2(cv)}² = ${v2(sv * sv + cv * cv)}`, 560, 190, seg(u, 0.25, 0.35), { anchor: 'middle' });
      Ls.cap.show(T('every'), 560, 300, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.dim });
    }
    if (s === 5) {
      Ls.cap.show(T('uses'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle' });
      Ls.a.show(T('sound'), 560, 380, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.dim });
      Ls.b.show(T('ac'), 560, 404, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.yellow });
      Ls.c.show(T('tide'), 560, 428, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.dim });
    }
  }
  Showcase.add({
    id: 'sine-cosine',
    title: { en: 'Sine and cosine, from a circle', bn: 'বৃত্ত থেকে সাইন আর কোসাইন' },
    match: [/^(?!.*(\d|derivative|differentiat|integra|\bof\b)).*\b(sine|cosine|sin and cos|sin\s*θ|unit circle|trigonometry)\b/i, /^(?!.*[\d০-৯]).*(সাইন|কোসাইন|ত্রিকোণমিতি|একক বৃত্ত)/],
    render,
    steps: [
      { min: 11, en: 'Here is a circle with a radius of one: the unit circle. A point travels around it, and we measure how far it has turned by the angle theta, starting from the right-hand side.',
        bn: 'এখানে একটি বৃত্ত, যার ব্যাসার্ধ এক: একক বৃত্ত। একটি বিন্দু এর চারপাশে ঘোরে, আর ডান দিক থেকে শুরু করে বিন্দুটি কতটা ঘুরেছে তা আমরা থিটা কোণ দিয়ে মাপি।' },
      { min: 13, en: 'Drop a line from the point straight down. That makes a right triangle whose longest side is one. The height of the point is called sine theta, and its distance across is called cosine theta. At forty degrees, they are about zero point six four and zero point seven seven.',
        bn: 'বিন্দু থেকে সোজা নিচে একটি রেখা টানো। এতে একটি সমকোণী ত্রিভুজ তৈরি হয়, যার সবচেয়ে লম্বা বাহু এক। বিন্দুর উচ্চতাকে বলে সাইন থিটা, আর আড়াআড়ি দূরত্বকে বলে কোসাইন থিটা। চল্লিশ ডিগ্রিতে এরা প্রায় শূন্য দশমিক ছয় চার আর শূন্য দশমিক সাত সাত।' },
      { min: 13, en: 'Now let the point go all the way round, and plot its height against the angle. It climbs to one at ninety degrees, falls back to zero at one hundred and eighty, reaches minus one at two hundred and seventy, and returns. That shape is the sine wave.',
        bn: 'এবার বিন্দুটিকে পুরো এক পাক ঘুরতে দাও, আর কোণের সাথে এর উচ্চতা আঁকো। নব্বই ডিগ্রিতে এটি একে ওঠে, একশো আশি ডিগ্রিতে আবার শূন্যে নামে, দুশো সত্তর ডিগ্রিতে মাইনাস একে পৌঁছায়, তারপর ফিরে আসে। এই আকারটাই সাইন তরঙ্গ।' },
      { min: 12, en: 'Do the same with the distance across, and you get the cosine wave. It starts at one instead of zero. It is the very same wave, just a quarter turn ahead.',
        bn: 'আড়াআড়ি দূরত্ব দিয়ে একই কাজ করলে পাওয়া যায় কোসাইন তরঙ্গ। এটি শূন্যের বদলে এক থেকে শুরু হয়। এটি হুবহু একই তরঙ্গ, শুধু এক-চতুর্থাংশ ঘূর্ণন এগিয়ে।' },
      { min: 11, en: 'Because the longest side is always one, Pythagoras gives a rule that holds for every angle: sine squared plus cosine squared equals one.',
        bn: 'যেহেতু সবচেয়ে লম্বা বাহু সবসময় এক, পিথাগোরাসের উপপাদ্য থেকে এমন একটি নিয়ম পাই যা প্রতিটি কোণের জন্য সত্য: সাইন বর্গ যোগ কোসাইন বর্গ সমান এক।' },
      { min: 12, en: 'This is why sine and cosine are everywhere. Anything that goes round and round, or back and forth, makes this wave: sound, the mains electricity in your home, which cycles fifty times a second in Bangladesh, pendulums, tides and light.',
        bn: 'এ কারণেই সাইন আর কোসাইন সব জায়গায়। যা কিছু ঘুরে ঘুরে বা আগুপিছু চলে, তা-ই এই তরঙ্গ তৈরি করে: শব্দ, তোমার বাসার বিদ্যুৎ, যা বাংলাদেশে প্রতি সেকেন্ডে পঞ্চাশ বার আবর্তিত হয়, দোলক, জোয়ার-ভাটা আর আলো।' },
    ],
  });
})();
