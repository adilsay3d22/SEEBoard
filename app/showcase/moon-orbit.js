/* Showcase: why the Moon doesn't fall down. Newton's cannon, an orbit as falling and missing, Newton's Moon test, the ISS. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, C } = Showcase.lib;
  const EX = 400, EY = 262, ER = 120, MTN = 26;
  // Newton's cannonballs: fired sideways from the mountain top, pulled toward the centre (∝ 1/r²)
  const R0 = ER + MTN, GM = 1, VC = Math.sqrt(GM / R0);
  const SHOTS = [0.45, 0.65, 0.82, 1].map(f => {
    const pts = []; let x = 0, y = -R0, vx = f * VC, vy = 0, ang = 0, prev = Math.atan2(y, x);
    const dt = 0.25 * R0 / (VC * 60);
    for (let i = 0; i < 8000; i++) {
      const r = Math.hypot(x, y), a = GM / (r * r);
      vx -= a * x / r * dt; vy -= a * y / r * dt; x += vx * dt; y += vy * dt;
      const th = Math.atan2(y, x); let d = th - prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ang += d; prev = th;
      if (i % 4 === 0) pts.push([x, y]);
      if (Math.hypot(x, y) < ER || Math.abs(ang) >= 2 * Math.PI) break;
    }
    return { f, pts };
  });
  const L = {
    q: { en: 'gravity pulls everything down… so why doesn’t the Moon fall?', bn: 'মাধ্যাকর্ষণ সব কিছু নিচে টানে… তাহলে চাঁদ পড়ে না কেন?' },
    scale: { en: 'not to scale', bn: 'মাপ অনুযায়ী নয়' },
    cannon: { en: 'faster → lands farther away', bn: 'দ্রুততর → আরও দূরে পড়ে' },
    orbit: { en: '≈ 7.9 km/s: it falls, but the ground curves away just as fast', bn: '≈ ৭.৯ কিমি/সে: এটি পড়ে, কিন্তু মাটিও ঠিক ততটা বেঁকে সরে যায়' },
    never: { en: 'it never lands: an orbit', bn: 'কখনো মাটিতে পড়ে না: কক্ষপথ' },
    straight: { en: 'without gravity: a straight line', bn: 'মাধ্যাকর্ষণ না থাকলে: সোজা পথ' },
    fall: { en: 'falls ≈ 1.4 mm every second', bn: 'প্রতি সেকেন্ডে ≈ ১.৪ মিমি পড়ে' },
    side: { en: 'moves sideways ≈ 1 km every second', bn: 'প্রতি সেকেন্ডে পাশে ≈ ১ কিমি সরে' },
    keeps: { en: 'it keeps falling, and keeps missing', bn: 'সে পড়তেই থাকে, আর মিস করতেই থাকে' },
    r60: { en: 'the Moon is ≈ 60 Earth-radii away', bn: 'চাঁদ ≈ ৬০ পৃথিবী-ব্যাসার্ধ দূরে' },
    inv: { en: 'gravity there: 1 ÷ 60² = 1/3600 as strong', bn: 'সেখানে মাধ্যাকর্ষণ: ১ ÷ ৬০² = ১/৩৬০০ গুণ' },
    match: { en: '9.8 m/s² ÷ 3600 ≈ 0.0027 m/s²: exactly the Moon’s fall', bn: '৯.৮ মি/সে² ÷ ৩৬০০ ≈ ০.০০২৭ মি/সে²: ঠিক চাঁদের পতনের সমান' },
    iss: { en: 'ISS: ≈ 400 km up, ≈ 7.7 km/s, one orbit ≈ 90 minutes', bn: 'আইএসএস: ≈ ৪০০ কিমি ওপরে, ≈ ৭.৭ কিমি/সে, এক পাক ≈ ৯০ মিনিট' },
    float: { en: 'astronauts float because they fall with the station, not because gravity is gone (≈ 90% is left)', bn: 'নভোচারীরা ভাসেন কারণ তাঁরা স্টেশনের সাথে পড়ছেন, মাধ্যাকর্ষণ নেই বলে নয় (≈ ৯০% আছে)' },
    recap: { en: 'orbit = falling + moving sideways fast enough to keep missing', bn: 'কক্ষপথ = পড়া + এত দ্রুত পাশে সরা যাতে বারবার মিস হয়' },
  };
  function build(g) {
    const S = {}, uid = 'mo' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const eg = el('radialGradient', { id: uid, cx: 0.35, cy: 0.3 }, defs); el('stop', { offset: 0, 'stop-color': '#4FA3FF' }, eg); el('stop', { offset: 1, 'stop-color': '#1A4C9C' }, eg);
    for (const n of ['stars', 'cannon', 'moon', 'test', 'iss', 'lbl']) S[n] = el('g', {}, g);
    for (let i = 0; i < 60; i++) el('circle', { cx: (i * 137) % 800, cy: (i * 71) % 450, r: (i % 3) * 0.4 + 0.5, fill: 'rgba(255,255,255,.45)' }, S.stars);
    el('circle', { cx: EX, cy: EY, r: ER, fill: `url(#${uid})`, 'data-ask': 'gravity' }, S.cannon);
    el('path', { d: `M${EX - 22} ${EY - ER + 6} L${EX} ${EY - ER - MTN} L${EX + 22} ${EY - ER + 6} Z`, fill: '#6B5B4B' }, S.cannon);
    const cols = [C.coral, C.orange, C.yellow, C.mint];
    S.paths = SHOTS.map((_, i) => el('path', { fill: 'none', stroke: cols[i], 'stroke-width': 2.5, 'data-ask': "Newton's cannonball" }, S.cannon));
    S.balls = SHOTS.map((_, i) => el('circle', { r: 5, fill: cols[i] }, S.cannon));
    el('circle', { cx: 170, cy: 330, r: 42, fill: `url(#${uid})` }, S.moon);
    el('circle', { cx: 170, cy: 330, r: 300, fill: 'none', stroke: 'rgba(255,255,255,.18)', 'stroke-dasharray': '3 6' }, S.moon);
    S.tan = el('line', { stroke: C.sky, 'stroke-width': 2, 'stroke-dasharray': '7 5' }, S.moon);
    S.drop = el('line', { stroke: C.coral, 'stroke-width': 3 }, S.moon);
    S.trail = el('path', { fill: 'none', stroke: '#D9D9DE', 'stroke-width': 2.5 }, S.moon);
    S.mn = el('circle', { r: 16, fill: '#D9D9DE', 'data-ask': 'the Moon' }, S.moon);
    el('circle', { cx: 80, cy: 225, r: 12, fill: `url(#${uid})` }, S.test);
    S.ticks = Array.from({ length: 60 }, (_, i) => el('line', { x1: 92 + i * 10.5, y1: 217, x2: 92 + i * 10.5, y2: 233, stroke: 'rgba(255,255,255,.4)' }, S.test));
    el('circle', { cx: 92 + 60 * 10.5, cy: 225, r: 5, fill: '#D9D9DE' }, S.test);
    el('circle', { cx: 400, cy: 900, r: 620, fill: `url(#${uid})` }, S.iss);
    S.station = el('g', { 'data-ask': 'the International Space Station' }, S.iss);
    el('rect', { x: -26, y: -5, width: 52, height: 10, rx: 3, fill: '#D7DCE8' }, S.station);
    for (const x of [-40, 28]) el('rect', { x, y: -16, width: 12, height: 32, fill: '#3E64C8', stroke: '#9DB4F5' }, S.station);
    S.astro = el('circle', { r: 3, fill: '#fff' }, S.station);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const pathOf = (pts, n) => pts.slice(0, Math.max(1, n)).map((p, i) => `${i ? 'L' : 'M'}${(EX + p[0]).toFixed(1)} ${(EY + p[1]).toFixed(1)}`).join('');
  function render(g, s, u, info) {
    const S = g._mo || (g._mo = build(g)), T = k => tr(L[k], info.lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    vis(S.cannon, s === 1 || s === 2 ? 1 : 0);
    if (s === 1 || s === 2) {
      SHOTS.forEach((sh, i) => {
        const show = s === 1 ? i < 3 : true, start = s === 1 ? 0.1 + i * 0.22 : 0.1;
        const p = s === 2 && i < 3 ? 1 : ease(seg(u, start, start + (i === 3 ? 0.6 : 0.2)));
        const n = Math.round(p * sh.pts.length);
        set(S.paths[i], { d: pathOf(sh.pts, n), opacity: show ? (s === 2 && i < 3 ? 0.3 : 1) : 0 });
        const q = sh.pts[Math.max(0, Math.min(sh.pts.length - 1, n - 1))];
        set(S.balls[i], { cx: EX + q[0], cy: EY + q[1], opacity: show && p > 0 ? 1 : 0 });
      });
      if (s === 1) Ls.cap.show(T('cannon'), 400, 430, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.orange });
      if (s === 2) { Ls.cap.show(T('orbit'), 400, 430, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('never'), 400, 40, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.mint }); }
    }
    const moonOn = s === 0 || s === 3 || s === 6;
    vis(S.moon, moonOn ? 1 : 0);
    if (moonOn) {
      const R = 300, a0 = -Math.PI / 2 + 0.25, a = s === 3 ? a0 + 0.35 * seg(u, 0.05, 0.9) : a0 + time * 0.12;
      set(S.mn, { cx: 170 + R * Math.cos(a), cy: 330 + R * Math.sin(a) });
      if (s === 3) {
        // the straight line it would take without gravity, and the gap it has fallen (drawn much bigger than real)
        const sx = 170 + R * Math.cos(a0), sy = 330 + R * Math.sin(a0), len = R * (a - a0), ex = sx - Math.sin(a0) * len, ey = sy + Math.cos(a0) * len;
        set(S.tan, { x1: sx, y1: sy, x2: sx - Math.sin(a0) * 260, y2: sy + Math.cos(a0) * 260, opacity: 1 });
        set(S.drop, { x1: ex, y1: ey, x2: 170 + R * Math.cos(a), y2: 330 + R * Math.sin(a), opacity: seg(u, 0.3, 0.4) });
        let d = ''; for (let k = 0; k <= 30; k++) { const b = a0 + (a - a0) * k / 30; d += `${k ? 'L' : 'M'}${(170 + R * Math.cos(b)).toFixed(1)} ${(330 + R * Math.sin(b)).toFixed(1)}`; } set(S.trail, { d, opacity: 1 });
        Ls.a.show(T('straight'), 620, 70, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.sky }); Ls.b.show(T('fall'), 620, 210, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.coral });
        Ls.c.show(T('side'), 620, 236, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.dim }); Ls.cap.show(T('keeps'), 620, 300, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.mint });
      } else { set(S.tan, { opacity: 0 }); set(S.drop, { opacity: 0 }); set(S.trail, { opacity: 0 }); }
      if (s === 0) { Ls.cap.show(T('q'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('scale'), 780, 440, 0.6, { anchor: 'end', fill: C.dim }); }
      if (s === 6) Ls.cap.show(T('recap'), 400, 40, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
    }
    vis(S.test, s === 4 ? 1 : 0);
    if (s === 4) {
      S.ticks.forEach((t, i) => set(t, { opacity: seg(u, 0.05 + i * 0.004, 0.06 + i * 0.004) }));
      Ls.a.show(T('r60'), 400, 190, seg(u, 0.1, 0.2), { anchor: 'middle' });
      Ls.b.show(T('inv'), 400, 290, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.yellow });
      Ls.cap.show(T('match'), 400, 340, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint });
    }
    vis(S.iss, s === 5 ? 1 : 0);
    if (s === 5) {
      const a = -Math.PI / 2 - 0.5 + ((time * 0.06) % 1), r = 720;
      set(S.station, { transform: `translate(${(400 + r * Math.cos(a)).toFixed(1)} ${(900 + r * Math.sin(a)).toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)}) scale(1.6)` });
      set(S.astro, { cx: (8 * Math.sin(time * 0.9)).toFixed(1), cy: (2 * Math.cos(time * 1.3)).toFixed(1) });
      Ls.a.show(T('iss'), 400, 60, seg(u, 0.1, 0.2), { anchor: 'middle' });
      Ls.cap.show(T('float'), 400, 100, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'moon-orbit',
    title: { en: "Why doesn't the Moon fall down?", bn: 'চাঁদ পৃথিবীতে পড়ে না কেন?' },
    match: [/moon.*\b(fall|crash|orbit|stay|stays)\b|\b(how|why) do (orbits|satellites|planets) (work|stay|orbit)|what is an orbit/i, /astronauts? (float|weightless)/i, /চাঁদ.*(পড়ে না|কক্ষপথ)|কক্ষপথ কী|নভোচারী.*ভাস/],
    render,
    steps: [
      { min: 10, en: 'Gravity pulls everything down: an apple, a ball, you. So why does the Moon not come crashing down onto Earth?',
        bn: 'মাধ্যাকর্ষণ সব কিছুকে নিচে টানে: আপেল, বল, তোমাকেও। তাহলে চাঁদ কেন পৃথিবীর ওপর আছড়ে পড়ে না?' },
      { min: 12, en: 'Newton imagined a cannon on a very tall mountain, firing sideways. A slow cannonball curves down and lands nearby. Fire it faster, and it lands farther away.',
        bn: 'নিউটন কল্পনা করেছিলেন, খুব উঁচু একটি পাহাড়ের চূড়া থেকে একটি কামান পাশের দিকে গোলা ছুড়ছে। ধীর গোলা বেঁকে কাছেই পড়ে। আরও জোরে ছুড়লে আরও দূরে পড়ে।' },
      { min: 13, en: 'Fire it at about seven point nine kilometres a second, ignoring air, and something amazing happens. The ball still falls, but the ground curves away beneath it just as fast. It falls all the way around and never lands. That is an orbit.',
        bn: 'বাতাসের বাধা বাদ দিয়ে, সেকেন্ডে প্রায় সাত দশমিক নয় কিলোমিটার বেগে ছুড়লে দারুণ একটা ব্যাপার ঘটে। গোলাটি তখনো পড়ে, কিন্তু নিচের মাটিও ঠিক ততটাই বেঁকে সরে যায়। এটি পুরো পৃথিবী ঘুরে পড়তে থাকে, কখনো মাটিতে নামে না। এটাই কক্ষপথ।' },
      { min: 13, en: 'The Moon is doing exactly this. Every second it moves about one kilometre sideways, and falls about one point four millimetres toward Earth. Without gravity it would fly off in a straight line. Instead it keeps falling, and keeps missing.',
        bn: 'চাঁদ ঠিক এটাই করছে। প্রতি সেকেন্ডে এটি পাশের দিকে প্রায় এক কিলোমিটার সরে, আর পৃথিবীর দিকে প্রায় এক দশমিক চার মিলিমিটার পড়ে। মাধ্যাকর্ষণ না থাকলে এটি সোজা পথে ছিটকে চলে যেত। তার বদলে সে পড়তেই থাকে, আর মিস করতেই থাকে।' },
      { min: 14, en: 'Newton checked this with a brilliant test. The Moon is about sixty Earth-radii away, and gravity weakens with the square of distance, so there it is sixty squared, three thousand six hundred times weaker. Nine point eight divided by three thousand six hundred matches the Moon’s fall exactly.',
        bn: 'নিউটন একটি চমৎকার পরীক্ষায় এটি যাচাই করেছিলেন। চাঁদ পৃথিবী থেকে প্রায় ষাট পৃথিবী-ব্যাসার্ধ দূরে, আর মাধ্যাকর্ষণ দূরত্বের বর্গ অনুযায়ী কমে, তাই সেখানে এটি ষাটের বর্গ, অর্থাৎ তিন হাজার ছয়শো গুণ দুর্বল। নয় দশমিক আট ভাগ তিন হাজার ছয়শো, চাঁদের পতনের সঙ্গে হুবহু মিলে যায়।' },
      { min: 14, en: 'The space station orbits the same way, about four hundred kilometres up at seven point seven kilometres a second, going round every ninety minutes. Astronauts float not because there is no gravity, there is about ninety percent, but because they are falling around Earth together with the station.',
        bn: 'মহাকাশ স্টেশনও একইভাবে ঘোরে, প্রায় চারশো কিলোমিটার ওপরে, সেকেন্ডে সাত দশমিক সাত কিলোমিটার বেগে, প্রতি নব্বই মিনিটে এক পাক। নভোচারীরা ভাসেন মাধ্যাকর্ষণ নেই বলে নয়, সেখানে প্রায় নব্বই শতাংশ আছে, বরং কারণ তাঁরা স্টেশনসহ পৃথিবীর চারপাশে পড়ে যাচ্ছেন।' },
      { min: 10, en: 'So an orbit is simply falling while moving sideways fast enough to keep missing the ground. The Moon around Earth, and Earth around the Sun, are all falling forever.',
        bn: 'তাহলে কক্ষপথ মানে শুধু পড়তে থাকা, আর একই সাথে এত দ্রুত পাশে সরা যাতে মাটি বারবার মিস হয়। পৃথিবীর চারপাশে চাঁদ, আর সূর্যের চারপাশে পৃথিবী, সবাই অনন্তকাল ধরে পড়ছে।' },
    ],
  });
})();
