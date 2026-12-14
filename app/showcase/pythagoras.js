/* Showcase: Pythagoras' theorem. Squares on the sides of a 3-4-5 triangle, a proof by rearranging four triangles,
   and where it is used. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const A = C.sky, B = C.coral, CC = C.mint;
  // the 3-4-5 triangle: right angle at R, leg a up, leg b right (32 px per unit)
  const R = [330, 250], U = 32, PA = [330, 250 - 3 * U], PB = [330 + 4 * U, 250];
  const SQC = [PA, PB, [PB[0] + 3 * U, PB[1] - 4 * U], [PA[0] + 3 * U, PA[1] - 4 * U]];
  // the proof: a square of side a+b (36 px per unit) holding four triangles two ways
  const X0 = 274, Y0 = 100, X1 = 526, Y1 = 352, a = 108;
  const ARR1 = [[[X0, Y0], [X0 + a, Y0], [X0, Y1 - a]], [[X1, Y0], [X1, Y0 + a], [X0 + a, Y0]], [[X1, Y1], [X1 - a, Y1], [X1, Y0 + a]], [[X0, Y1], [X0, Y1 - a], [X1 - a, Y1]]];
  const ARR2 = [[[X0, Y0 + a], [X0 + a, Y0 + a], [X0, Y1]], [[X1, Y0], [X1, Y0 + a], [X0 + a, Y0]], [[X0 + a, Y0 + a], [X0 + a, Y0], [X1, Y0 + a]], [[X0 + a, Y1], [X0, Y1], [X0 + a, Y0 + a]]];
  const L = {
    tri: { en: 'a right-angled triangle', bn: 'একটি সমকোণী ত্রিভুজ' }, hyp: { en: 'c: the hypotenuse, opposite the right angle', bn: 'c: অতিভুজ, সমকোণের বিপরীতে' },
    rule: { en: 'a² + b² = c²', bn: 'a² + b² = c²' }, count: { en: '9 + 16 = 25 small squares', bn: '৯ + ১৬ = ২৫টি ছোট বর্গ' },
    same: { en: 'the same big square, the same four triangles…', bn: 'একই বড় বর্গ, একই চারটি ত্রিভুজ…' }, left1: { en: 'what is left over: c²', bn: 'বাকি থাকে: c²' }, left2: { en: 'now what is left over: a² + b²', bn: 'এবার বাকি থাকে: a² + b²' },
    proof: { en: 'so a² + b² must equal c²', bn: 'তাই a² + b² অবশ্যই c²-এর সমান' },
    walk: { en: '3 blocks east, 4 blocks north: straight across is 5', bn: '৩ ব্লক পূর্বে, ৪ ব্লক উত্তরে: সোজা দূরত্ব ৫' },
    rope: { en: 'builders’ trick: a 3-4-5 loop makes a perfect right angle', bn: 'নির্মাতাদের কৌশল: ৩-৪-৫ দড়ি নিখুঁত সমকোণ তৈরি করে' },
    old: { en: 'known in Babylon about 3,800 years ago, long before Pythagoras', bn: 'প্রায় ৩,৮০০ বছর আগে ব্যাবিলনে জানা ছিল, পিথাগোরাসের অনেক আগে' },
    d3: { en: 'in 3D too: d = √(x² + y² + z²)', bn: 'ত্রিমাত্রায়ও: d = √(x² + y² + z²)' }, uses: { en: 'screens, maps, GPS, games: anywhere distance is measured', bn: 'স্ক্রিন, মানচিত্র, জিপিএস, গেম: যেখানেই দূরত্ব মাপা হয়' },
    right: { en: 'only for right-angled triangles', bn: 'শুধু সমকোণী ত্রিভুজের জন্য' },
  };
  const poly = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('') + 'Z';
  function build(g) {
    const S = {};
    for (const n of ['sq', 'tri', 'proof', 'map', 'rope', 'box', 'lbl']) S[n] = el('g', {}, g);
    // squares on the sides, with unit grids to count
    const grid = (pts, n, col) => {
      const gg = el('g', {}, S.sq); el('path', { d: poly(pts), fill: col.replace(')', ',.16)').replace('rgb', 'rgba'), stroke: col, 'stroke-width': 2 }, gg);
      const [p0, p1, , p3] = pts;
      for (let k = 1; k < n; k++) { const f = k / n; el('line', { x1: lerp(p0[0], p1[0], f), y1: lerp(p0[1], p1[1], f), x2: lerp(p3[0], pts[2][0], f), y2: lerp(p3[1], pts[2][1], f), stroke: col, 'stroke-opacity': 0.35 }, gg); el('line', { x1: lerp(p0[0], p3[0], f), y1: lerp(p0[1], p3[1], f), x2: lerp(p1[0], pts[2][0], f), y2: lerp(p1[1], pts[2][1], f), stroke: col, 'stroke-opacity': 0.35 }, gg); }
      return gg;
    };
    S.sqA = grid([[R[0] - 3 * U, PA[1]], PA, R, [R[0] - 3 * U, R[1]]], 3, 'rgb(111,183,255)');
    S.sqB = grid([R, PB, [PB[0], PB[1] + 4 * U], [R[0], R[1] + 4 * U]], 4, 'rgb(255,122,92)');
    S.sqC = grid(SQC, 5, 'rgb(95,227,181)');
    S.triangle = el('path', { d: poly([R, PA, PB]), fill: 'rgba(245,196,106,.18)', stroke: C.yellow, 'stroke-width': 3, 'stroke-linejoin': 'round', 'data-ask': 'right-angled triangles' }, S.tri);
    el('path', { d: `M${R[0] + 14} ${R[1]} V${R[1] - 14} H${R[0]}`, fill: 'none', stroke: C.yellow, 'stroke-width': 1.5 }, S.tri);
    // the proof square
    S.big = el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', stroke: '#EDEDEF', 'stroke-width': 2.5, 'data-ask': 'proof of the Pythagorean theorem' }, S.proof);
    S.holeC = el('path', { d: poly([ARR1[0][1], ARR1[1][1], ARR1[2][1], ARR1[3][1]]), fill: 'rgba(95,227,181,.3)' }, S.proof);
    S.holeA = el('rect', { x: X0, y: Y0, width: a, height: a, fill: 'rgba(111,183,255,.3)' }, S.proof);
    S.holeB = el('rect', { x: X0 + a, y: Y0 + a, width: X1 - X0 - a, height: Y1 - Y0 - a, fill: 'rgba(255,122,92,.3)' }, S.proof);
    S.tris = [0, 1, 2, 3].map(() => el('path', { fill: 'rgba(245,196,106,.85)', stroke: '#0d0d10', 'stroke-width': 2, 'stroke-linejoin': 'round' }, S.proof));
    // a city map
    for (let i = 0; i <= 8; i++) { el('line', { x1: 160 + i * 60, y1: 70, x2: 160 + i * 60, y2: 370, stroke: 'rgba(255,255,255,.1)' }, S.map); }
    for (let j = 0; j <= 5; j++) el('line', { x1: 160, y1: 70 + j * 60, x2: 640, y2: 70 + j * 60, stroke: 'rgba(255,255,255,.1)' }, S.map);
    S.walk = el('path', { d: 'M220 370 H400 V130', fill: 'none', stroke: C.coral, 'stroke-width': 4, 'stroke-dasharray': '1 0' }, S.map);
    S.fly = el('line', { x1: 220, y1: 370, x2: 400, y2: 130, stroke: C.mint, 'stroke-width': 4, 'stroke-dasharray': '8 6' }, S.map);
    // the knotted rope
    S.knots = Array.from({ length: 12 }, () => el('circle', { r: 6, fill: '#C9A26B' }, S.rope));
    S.ropeLine = el('path', { fill: 'none', stroke: '#C9A26B', 'stroke-width': 3 }, S.rope);
    // a box with its space diagonal
    S.boxP = el('path', { d: 'M300 320 H500 V200 H300 Z M300 200 L370 150 H570 L500 200 M570 150 V270 L500 320', fill: 'rgba(111,183,255,.08)', stroke: '#9CC8FF', 'stroke-width': 2 }, S.box);
    S.diag = el('line', { x1: 300, y1: 320, x2: 570, y2: 150, stroke: C.mint, 'stroke-width': 3, 'stroke-dasharray': '7 5' }, S.box);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.big = label(S.lbl, 'sc-lbl lg'); S.L.big.tx.setAttribute('style', 'font-size:34px;font-weight:600');
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._py || (g._py = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    vis(S.tri, s <= 1 ? 1 : 0); vis(S.sq, s === 1 ? 1 : 0);
    if (s === 0) {
      Ls.a.show('a', R[0] - 16, (R[1] + PA[1]) / 2 + 5, seg(u, 0.1, 0.2), { anchor: 'end', fill: A }); Ls.b.show('b', (R[0] + PB[0]) / 2, R[1] + 26, seg(u, 0.15, 0.25), { anchor: 'middle', fill: B });
      Ls.c.show('c', (PA[0] + PB[0]) / 2 + 14, (PA[1] + PB[1]) / 2 - 8, seg(u, 0.3, 0.4), { fill: CC });
      Ls.cap.show(T('tri'), 400, 50, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.d.show(T('hyp'), 400, 380, seg(u, 0.4, 0.5), { anchor: 'middle', fill: CC });
    }
    if (s === 1) {
      set(S.sqA, { opacity: seg(u, 0.05, 0.2) }); set(S.sqB, { opacity: seg(u, 0.2, 0.35) }); set(S.sqC, { opacity: seg(u, 0.35, 0.5) });
      Ls.a.show('a² = 9', R[0] - 1.5 * U, R[1] - 1.5 * U + 6, seg(u, 0.1, 0.2), { anchor: 'middle', fill: A }); Ls.b.show('b² = 16', R[0] + 2 * U, R[1] + 2 * U + 6, seg(u, 0.25, 0.35), { anchor: 'middle', fill: B });
      Ls.c.show('c² = 25', (SQC[0][0] + SQC[2][0]) / 2, (SQC[0][1] + SQC[2][1]) / 2 + 6, seg(u, 0.4, 0.5), { anchor: 'middle', fill: CC });
      Ls.big.show(T('rule'), 650, 300, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.ink }); Ls.d.show(T('count'), 650, 340, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.dim });
    }
    // steps 2–3: the proof
    vis(S.proof, s === 2 || s === 3 ? 1 : 0);
    if (s === 2 || s === 3) {
      S.tris.forEach((t, i) => { const k = s === 2 ? 0 : ease(seg(u, 0.1 + i * 0.12, 0.3 + i * 0.12)); set(t, { d: poly(ARR1[i].map((p, j) => [lerp(p[0], ARR2[i][j][0], k), lerp(p[1], ARR2[i][j][1], k)])), opacity: s === 2 ? seg(u, 0.1 + i * 0.08, 0.18 + i * 0.08) : 1 }); });
      set(S.holeC, { opacity: s === 2 ? seg(u, 0.5, 0.6) : 1 - seg(u, 0.05, 0.12) });
      set(S.holeA, { opacity: s === 3 ? seg(u, 0.65, 0.75) : 0 }); set(S.holeB, { opacity: s === 3 ? seg(u, 0.65, 0.75) : 0 });
      Ls.e.show('a + b', 400, Y0 - 12, 1, { anchor: 'middle', fill: C.dim });
      if (s === 2) { Ls.cap.show(T('same'), 400, 50, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show('c²', 400, 232, seg(u, 0.55, 0.65), { anchor: 'middle', fill: CC }); Ls.d.show(T('left1'), 400, 400, seg(u, 0.6, 0.7), { anchor: 'middle', fill: CC }); }
      if (s === 3) {
        Ls.a.show('a²', X0 + a / 2, Y0 + a / 2 + 6, seg(u, 0.7, 0.8), { anchor: 'middle', fill: A }); Ls.b.show('b²', (X0 + a + X1) / 2, (Y0 + a + Y1) / 2 + 6, seg(u, 0.7, 0.8), { anchor: 'middle', fill: B });
        Ls.d.show(T('left2'), 400, 400, seg(u, 0.72, 0.8), { anchor: 'middle', fill: C.ink }); Ls.cap.show(T('proof'), 400, 50, seg(u, 0.85, 0.92), { anchor: 'middle', fill: C.mint });
      }
    }
    // step 4: walking a city grid
    vis(S.map, s === 4 ? 1 : 0);
    if (s === 4) {
      set(S.walk, { 'stroke-dasharray': `${(420 * ease(seg(u, 0.1, 0.5))).toFixed(0)} 999` }); set(S.fly, { opacity: seg(u, 0.55, 0.65) });
      Ls.a.show(lang === 'bn' ? '৩' : '3', 310, 396, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.coral }); Ls.b.show(lang === 'bn' ? '৪' : '4', 420, 255, seg(u, 0.4, 0.5), { fill: C.coral });
      Ls.c.show(lang === 'bn' ? '৫' : '5', 292, 240, seg(u, 0.6, 0.7), { anchor: 'end', fill: C.mint }); Ls.cap.show(T('walk'), 400, 40, seg(u, 0.65, 0.75), { anchor: 'middle', fill: C.mint });
    }
    // step 5: the rope
    vis(S.rope, s === 5 ? 1 : 0);
    if (s === 5) {
      const k = ease(seg(u, 0.1, 0.6)), P = [[260, 340], [260, 340 - 3 * 50], [260 + 4 * 50, 340]];
      // 12 equal segments: 3 up the side, 4 along the bottom, 5 along the slope
      const pt = i => { if (i <= 3) return [260, 340 - i * 50]; if (i <= 8) { const f = (i - 3) / 5; return [lerp(260, 460, f), lerp(190, 340, f)]; } return [460 - (i - 8) * 50, 340]; };
      const line = j => { const [x, y] = pt(j); return [lerp(150 + j * 45, x, k), lerp(380, y, k)]; };
      S.knots.forEach((n, j) => { const [x, y] = line(j); set(n, { cx: x, cy: y }); });
      let d = ''; for (let j = 0; j <= 12; j++) { const [x, y] = line(j % 12 === 0 && j ? 0 : j); d += `${j ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } set(S.ropeLine, { d });
      Ls.cap.show(T('rope'), 400, 50, seg(u, 0.55, 0.65), { anchor: 'middle', fill: '#E2C08D' }); Ls.a.show(T('old'), 400, 420, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.dim });
    }
    // step 6: 3D, and uses
    vis(S.box, s === 6 ? 1 : 0);
    if (s === 6) {
      set(S.diag, { 'stroke-dashoffset': -(time * 20) % 12 });
      Ls.cap.show(T('d3'), 400, 80, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('uses'), 400, 390, seg(u, 0.4, 0.5), { anchor: 'middle' }); Ls.b.show(T('right'), 400, 420, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.dim });
    }
  }
  Showcase.add({
    id: 'pythagoras',
    title: { en: "Pythagoras' theorem, seen", bn: 'পিথাগোরাসের উপপাদ্য, চোখে দেখে' },
    match: [/^(?!.*\d).*pythagor/i, /^(?!.*\d).*a\s*(\^2|²)\s*\+\s*b\s*(\^2|²)/i, /^(?!.*[\d০-৯]).*পিথাগোরাস/],
    render,
    steps: [
      { min: 10, en: 'Take a right-angled triangle, with short sides a and b. The longest side, opposite the right angle, is called the hypotenuse, c.',
        bn: 'একটি সমকোণী ত্রিভুজ নাও, যার ছোট দুই বাহু a আর b। সমকোণের বিপরীতে সবচেয়ে লম্বা বাহুটিকে বলে অতিভুজ, c।' },
      { min: 12, en: 'Build a square on each side. With sides three, four and five, the squares hold nine, sixteen and twenty-five small squares. And nine plus sixteen is exactly twenty-five. That is Pythagoras’ theorem: a squared plus b squared equals c squared.',
        bn: 'প্রতিটি বাহুর ওপর একটি করে বর্গ আঁকো। বাহু তিন, চার আর পাঁচ হলে বর্গগুলোতে থাকে নয়, ষোলো আর পঁচিশটি ছোট বর্গ। আর নয় যোগ ষোলো ঠিক পঁচিশ। এটাই পিথাগোরাসের উপপাদ্য: a-এর বর্গ যোগ b-এর বর্গ সমান c-এর বর্গ।' },
      { min: 12, en: 'Why is it always true? Draw a big square with side a plus b, and place four copies of the triangle inside it, one in each corner. The space left over in the middle is a tilted square: c squared.',
        bn: 'এটা সবসময় সত্য কেন? a যোগ b বাহুর একটি বড় বর্গ আঁকো, আর এর ভেতরে প্রতিটি কোণে ত্রিভুজটির একটি করে কপি বসাও। মাঝখানে বাকি থাকা জায়গাটি একটি হেলানো বর্গ: c-এর বর্গ।' },
      { min: 13, en: 'Now slide the same four triangles into a different arrangement. The big square has not changed, and neither have the triangles, but now the space left over is two squares: a squared and b squared. So a squared plus b squared must equal c squared.',
        bn: 'এবার সেই একই চারটি ত্রিভুজকে অন্যভাবে সাজাও। বড় বর্গ বদলায়নি, ত্রিভুজগুলোও না, কিন্তু এবার বাকি জায়গাটি দুটি বর্গ: a-এর বর্গ আর b-এর বর্গ। তাই a-এর বর্গ যোগ b-এর বর্গ অবশ্যই c-এর বর্গের সমান।' },
      { min: 11, en: 'It measures straight-line distances. Walk three blocks east and four blocks north: the distance straight across is the square root of nine plus sixteen, which is five blocks.',
        bn: 'এটি দিয়ে সোজা দূরত্ব মাপা যায়। তিন ব্লক পূর্বে আর চার ব্লক উত্তরে হাঁটো: সোজা দূরত্ব হলো নয় যোগ ষোলোর বর্গমূল, অর্থাৎ পাঁচ ব্লক।' },
      { min: 12, en: 'Builders use it too. A loop of rope with twelve equal sections, pulled into a three-four-five triangle, makes a perfect right angle for a corner. The rule was known in Babylon about three thousand eight hundred years ago, long before Pythagoras.',
        bn: 'নির্মাতারাও এটি ব্যবহার করেন। বারোটি সমান ভাগের একটি দড়ির ফাঁস টেনে তিন-চার-পাঁচ ত্রিভুজ বানালে কোণের জন্য নিখুঁত সমকোণ তৈরি হয়। এই নিয়ম প্রায় তিন হাজার আটশো বছর আগে ব্যাবিলনে জানা ছিল, পিথাগোরাসের অনেক আগে।' },
      { min: 11, en: 'It even works in three dimensions: the diagonal of a box is the square root of x squared plus y squared plus z squared. Screens, maps, GPS and video games use it all the time. Just remember: it only works for right-angled triangles.',
        bn: 'ত্রিমাত্রাতেও এটি কাজ করে: একটি বাক্সের কর্ণ হলো x-এর বর্গ যোগ y-এর বর্গ যোগ z-এর বর্গের বর্গমূল। স্ক্রিন, মানচিত্র, জিপিএস আর ভিডিও গেম সারাক্ষণ এটি ব্যবহার করে। শুধু মনে রেখো: এটি কেবল সমকোণী ত্রিভুজের জন্য।' },
    ],
  });
})();
