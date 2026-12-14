/* Showcase: how electricity flows in a circuit. A closed loop, drifting electrons, voltage/current/resistance, Ohm's law,
   series vs parallel, and why a short circuit trips a fuse. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const E = C.sky, CUR = C.yellow;
  // the loop the electrons follow: out of the battery's − end (bottom), round, back into + (top)
  const LOOP = [[150, 270], [150, 350], [650, 350], [650, 110], [150, 110], [150, 190]];
  const CUM = [0]; for (let i = 1; i < LOOP.length; i++) CUM.push(CUM[i - 1] + Math.hypot(LOOP[i][0] - LOOP[i - 1][0], LOOP[i][1] - LOOP[i - 1][1]));
  const TOT = CUM[CUM.length - 1];
  const at = d => { d = ((d % TOT) + TOT) % TOT; let i = 1; while (CUM[i] < d) i++; const k = (d - CUM[i - 1]) / (CUM[i] - CUM[i - 1]); return [lerp(LOOP[i - 1][0], LOOP[i][0], k), lerp(LOOP[i - 1][1], LOOP[i][1], k)]; };
  const L = {
    open: { en: 'switch open: the loop is broken, nothing flows', bn: 'সুইচ খোলা: পথ ভাঙা, কিছুই বয় না' },
    closed: { en: 'switch closed: a complete loop, the bulb lights', bn: 'সুইচ বন্ধ: সম্পূর্ণ পথ, বাতি জ্বলে' },
    free: { en: 'a metal wire is full of free electrons', bn: 'ধাতব তারে অসংখ্য মুক্ত ইলেকট্রন' },
    drift: { en: 'each electron drifts only ≈ 0.1 mm a second…', bn: 'প্রতিটি ইলেকট্রন সেকেন্ডে মাত্র ≈ ০.১ মিমি সরে…' },
    fast: { en: '…but the push travels at nearly the speed of light', bn: '…কিন্তু ধাক্কাটি ছোটে প্রায় আলোর বেগে' },
    pump: { en: 'pump = battery (voltage: the push)', bn: 'পাম্প = ব্যাটারি (ভোল্টেজ: ধাক্কা)' }, flow: { en: 'water flow = current (amperes)', bn: 'পানির প্রবাহ = কারেন্ট (অ্যাম্পিয়ার)' }, narrow: { en: 'narrow pipe = resistance (ohms)', bn: 'সরু পাইপ = রোধ (ওহম)' },
    ohm: { en: 'I = V ÷ R', bn: 'I = V ÷ R' }, dimmer: { en: 'double the resistance → half the current → dimmer', bn: 'রোধ দ্বিগুণ → কারেন্ট অর্ধেক → আলো কম' },
    elec: { en: 'electrons really flow from − to +', bn: 'ইলেকট্রন আসলে − থেকে + দিকে যায়' }, conv: { en: 'but by an old convention, current is drawn from + to −', bn: 'কিন্তু পুরোনো প্রথায় কারেন্ট আঁকা হয় + থেকে − দিকে' },
    series: { en: 'series: one path', bn: 'শ্রেণি: একটি পথ' }, parallel: { en: 'parallel: a path for each bulb (house wiring)', bn: 'সমান্তরাল: প্রতিটি বাতির নিজস্ব পথ (বাসার তার)' },
    allOut: { en: 'one breaks → all go out', bn: 'একটি নষ্ট → সব নিভে যায়' }, stayOn: { en: 'one breaks → the other stays on', bn: 'একটি নষ্ট → অন্যটি জ্বলে থাকে' },
    short: { en: 'short circuit: almost no resistance → huge current → heat', bn: 'শর্ট সার্কিট: প্রায় শূন্য রোধ → বিশাল কারেন্ট → তাপ' },
    fuse: { en: 'the fuse melts and breaks the loop: that is its job', bn: 'ফিউজ গলে পথ ভেঙে দেয়: এটাই তার কাজ' },
  };
  function build(g) {
    const S = {}, uid = 'ck' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const rg = el('radialGradient', { id: uid }, defs); el('stop', { offset: 0, 'stop-color': '#FFE9A0', 'stop-opacity': 1 }, rg); el('stop', { offset: 1, 'stop-color': '#FFD45C', 'stop-opacity': 0 }, rg);
    for (const n of ['main', 'zoom', 'water', 'two', 'lbl']) S[n] = el('g', {}, g);
    S.wire = el('path', { d: 'M150 270 V350 H650 V110 H360 M300 110 H150 V190', fill: 'none', stroke: '#B9BCC6', 'stroke-width': 4, 'stroke-linejoin': 'round', 'data-ask': 'electric circuits' }, S.main);
    S.batt = el('g', { 'data-ask': 'how a battery pushes current' }, S.main);
    for (const [y, w, sw] of [[190, 64, 5], [214, 36, 9], [246, 64, 5], [270, 36, 9]]) el('line', { x1: 150 - w / 2, y1: y, x2: 150 + w / 2, y2: y, stroke: '#EDEDEF', 'stroke-width': sw }, S.batt);
    el('text', { x: 196, y: 195, class: 'sc-lbl', fill: C.coral }, S.batt).textContent = '+'; el('text', { x: 196, y: 276, class: 'sc-lbl', fill: E }, S.batt).textContent = '−';
    S.sw = el('line', { x1: 300, y1: 110, stroke: '#EDEDEF', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'data-ask': 'switches' }, S.main);
    el('circle', { cx: 300, cy: 110, r: 5, fill: '#EDEDEF' }, S.main); el('circle', { cx: 360, cy: 110, r: 5, fill: '#EDEDEF' }, S.main);
    S.glow = el('circle', { cx: 650, cy: 230, r: 90, fill: `url(#${uid})` }, S.main);
    S.bulb = el('circle', { cx: 650, cy: 230, r: 30, fill: '#1b1b22', stroke: '#EDEDEF', 'stroke-width': 2.5, 'data-ask': 'how a light bulb works' }, S.main);
    S.fil = el('path', { d: 'M634 236 L640 222 L646 236 L652 222 L658 236 L664 222', fill: 'none', stroke: '#9A9AA6', 'stroke-width': 2 }, S.main);
    S.resGap = el('line', { x1: 360, y1: 350, x2: 440, y2: 350, stroke: '#0d0d10', 'stroke-width': 7 }, S.main);
    S.res = el('path', { d: 'M360 350 L370 338 L385 362 L400 338 L415 362 L430 338 L440 350', fill: 'none', stroke: C.orange, 'stroke-width': 3.5, 'stroke-linejoin': 'round', 'data-ask': 'resistance' }, S.main);
    S.shortW = el('path', { d: 'M650 110 H720 V350 H650', fill: 'none', stroke: '#B9BCC6', 'stroke-width': 4 }, S.main);
    S.fuse = el('g', { 'data-ask': 'fuses and circuit breakers' }, S.main);
    el('rect', { x: 470, y: 100, width: 60, height: 20, rx: 6, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2 }, S.fuse);
    S.fuseW = el('path', { fill: 'none', stroke: C.orange, 'stroke-width': 2 }, S.fuse);
    S.elec = Array.from({ length: 40 }, () => el('circle', { r: 4, fill: E }, S.main));
    S.arrows = Array.from({ length: 8 }, () => el('path', { fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.main));
    el('rect', { x: 60, y: 150, width: 680, height: 150, rx: 75, fill: 'rgba(185,188,198,.08)', stroke: '#B9BCC6', 'stroke-width': 2 }, S.zoom);
    for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) el('text', { x: 110 + i * 48, y: 190 + j * 40, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: 'rgba(255,122,92,.6)' }, S.zoom).textContent = '+';
    S.free = Array.from({ length: 46 }, () => el('circle', { r: 4.5, fill: E }, S.zoom));
    S.wave = el('rect', { y: 152, width: 70, height: 146, fill: 'rgba(245,196,106,.18)' }, S.zoom);
    el('path', { d: 'M90 100 H330 V320 H230 M170 320 H90 V100', fill: 'none', stroke: 'rgba(111,183,255,.45)', 'stroke-width': 18, 'stroke-linejoin': 'round' }, S.water);
    el('line', { x1: 170, y1: 320, x2: 230, y2: 320, stroke: 'rgba(111,183,255,.45)', 'stroke-width': 7 }, S.water);
    el('circle', { cx: 90, cy: 210, r: 26, fill: '#16161c', stroke: C.sky, 'stroke-width': 2.5 }, S.water);
    el('path', { d: 'M80 222 L90 196 L100 222', fill: 'none', stroke: C.sky, 'stroke-width': 2.5 }, S.water);
    S.drops = Array.from({ length: 24 }, () => el('circle', { r: 4, fill: '#9CD3FF' }, S.water));
    S.panels = [0, 1].map(k => {
      const p = el('g', {}, S.two), x0 = k ? 430 : 60;
      el('path', { d: k ? `M${x0} 300 V140 H${x0 + 300} V300 Z M${x0 + 150} 140 V300` : `M${x0} 300 V140 H${x0 + 300} V300 Z`, fill: 'none', stroke: '#B9BCC6', 'stroke-width': 3 }, p);
      el('line', { x1: x0 - 16, y1: 210, x2: x0 + 16, y2: 210, stroke: '#EDEDEF', 'stroke-width': 4 }, p); el('line', { x1: x0 - 9, y1: 226, x2: x0 + 9, y2: 226, stroke: '#EDEDEF', 'stroke-width': 7 }, p);
      const spots = k ? [[x0 + 150, 220], [x0 + 300, 220]] : [[x0 + 110, 140], [x0 + 210, 140]];
      const bulbs = spots.map(([x, y]) => ({ glow: el('circle', { cx: x, cy: y, r: 42, fill: `url(#${uid})` }, p), b: el('circle', { cx: x, cy: y, r: 17, fill: '#1b1b22', stroke: '#EDEDEF', 'stroke-width': 2 }, p) }));
      const cross = el('path', { d: `M${spots[0][0] - 11} ${spots[0][1] - 11} l22 22 m0 -22 l-22 22`, stroke: C.red, 'stroke-width': 4, 'stroke-linecap': 'round' }, p);
      return { p, bulbs, cross };
    });
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 9; return `M${x1} ${y1}L${x2} ${y2}M${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)}L${x2} ${y2}L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`; };
  function render(g, s, u, info) {
    const S = g._ck || (g._ck = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    const mainOn = s === 0 || s === 3 || s === 4 || s === 6;
    vis(S.main, mainOn ? 1 : 0);
    if (mainOn) {
      const closed = s === 0 ? u > 0.45 : true;
      let R = 3, I = 2;
      if (s === 3) { R = lerp(3, 6, ease(seg(u, 0.5, 0.7))); I = 6 / R; }
      const shortOn = s === 6, fuseBroken = s === 6 && u > 0.6;
      if (shortOn) I = fuseBroken ? 0 : 6;
      if (!closed) I = 0;
      const ang = closed ? 0 : -35 * Math.PI / 180;
      set(S.sw, { x2: 300 + 60 * Math.cos(ang), y2: 110 + 60 * Math.sin(ang) });
      const bright = shortOn ? 0 : Math.min(1, (I / 2) ** 2);
      set(S.glow, { opacity: bright }); set(S.fil, { stroke: bright > 0.05 ? '#FFE9A0' : '#9A9AA6' }); set(S.bulb, { fill: bright > 0.05 ? `rgba(255,233,160,${(0.3 + 0.5 * bright).toFixed(2)})` : '#1b1b22' });
      vis(S.res, s === 3 ? 1 : 0); vis(S.resGap, s === 3 ? 1 : 0);
      vis(S.shortW, s === 6 ? seg(u, 0.1, 0.2) : 0); vis(S.fuse, s === 6 ? 1 : 0);
      const hot = shortOn && !fuseBroken ? seg(u, 0.25, 0.55) : 0;
      set(S.wire, { stroke: hot > 0 ? `rgb(${Math.round(lerp(185, 255, hot))},${Math.round(lerp(188, 110, hot))},${Math.round(lerp(198, 60, hot))})` : '#B9BCC6' });
      set(S.fuseW, { d: fuseBroken ? 'M472 110 Q485 104 492 110 M508 110 Q515 116 528 110' : 'M472 110 Q500 100 528 110', stroke: fuseBroken ? C.red : C.orange });
      const speed = I * 18;   // electrons move faster when the current is bigger
      S.elec.forEach((e, i) => { const [x, y] = at(i / S.elec.length * TOT + (closed ? time * speed : 0)); set(e, { cx: x.toFixed(1), cy: y.toFixed(1), opacity: s === 4 ? 0.5 : 0.9 }); });
      S.arrows.forEach((a, i) => {
        if (s !== 4) { set(a, { opacity: 0 }); return; }
        const conv = i >= 4, d = (i % 4 + 0.5) / 4 * TOT, [x, y] = at(d), [x2, y2] = at(d + (conv ? -40 : 40)), off = conv ? -18 : 18;
        const nx = Math.abs(x2 - x) > Math.abs(y2 - y) ? 0 : off, ny = nx ? 0 : off;
        set(a, { d: arrow(x + nx, y + ny, x2 + nx, y2 + ny), stroke: conv ? CUR : E, opacity: conv ? seg(u, 0.5, 0.6) : seg(u, 0.1, 0.2) });
      });
      if (s === 0) Ls.cap.show(T(closed ? 'closed' : 'open'), 400, 410, 1, { anchor: 'middle', fill: closed ? C.mint : C.dim });
      if (s === 3) {
        Ls.a.show(`V = ${num(6)} V`, 70, 236, 1, { anchor: 'middle', fill: C.coral });
        Ls.b.show(`R = ${num(R.toFixed(1))} Ω`, 400, 392, 1, { anchor: 'middle', fill: C.orange });
        Ls.c.show(`I = ${num(6)} ÷ ${num(R.toFixed(1))} = ${num(I.toFixed(1))} A`, 400, 70, 1, { anchor: 'middle', fill: C.yellow });
        Ls.cap.show(T('dimmer'), 400, 436, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.dim });
        Ls.d.show(T('ohm'), 400, 36, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint });
      }
      if (s === 4) { Ls.a.show(T('elec'), 400, 400, seg(u, 0.1, 0.2), { anchor: 'middle', fill: E }); Ls.b.show(T('conv'), 400, 428, seg(u, 0.5, 0.6), { anchor: 'middle', fill: CUR }); }
      if (s === 6) { Ls.a.show(T('short'), 400, 400, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.orange }); Ls.b.show(T('fuse'), 400, 428, seg(u, 0.62, 0.72), { anchor: 'middle', fill: C.mint }); }
    }
    vis(S.zoom, s === 1 ? 1 : 0);
    if (s === 1) {
      const push = seg(u, 0.35, 0.45);
      S.free.forEach((e, i) => { const bx = (i * 97) % 640, by = 170 + ((i * 53) % 110), drift = push * time * 6; set(e, { cx: (80 + ((bx + drift) % 640) + 5 * Math.sin(time * 7 + i)).toFixed(1), cy: (by + 5 * Math.cos(time * 6 + i * 2)).toFixed(1) }); });
      set(S.wave, { x: 60 + ((time * 900) % 680), opacity: u > 0.6 ? 1 : 0 });
      Ls.a.show(T('free'), 400, 110, seg(u, 0.05, 0.15), { anchor: 'middle' });
      Ls.b.show(T('drift'), 400, 345, seg(u, 0.4, 0.5), { anchor: 'middle', fill: E });
      Ls.c.show(T('fast'), 400, 375, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.yellow });
    }
    vis(S.water, s === 2 ? 1 : 0);
    if (s === 2) {
      const pts = [[90, 100], [330, 100], [330, 320], [90, 320], [90, 100]], cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      S.drops.forEach((d, i) => { const q = ((i / S.drops.length) * cum[4] + time * 60) % cum[4]; let k = 1; while (cum[k] < q) k++; const f = (q - cum[k - 1]) / (cum[k] - cum[k - 1]); set(d, { cx: lerp(pts[k - 1][0], pts[k][0], f).toFixed(1), cy: lerp(pts[k - 1][1], pts[k][1], f).toFixed(1) }); });
      Ls.a.show(T('pump'), 420, 160, seg(u, 0.1, 0.2), { fill: C.coral }); Ls.b.show(T('flow'), 420, 225, seg(u, 0.35, 0.45), { fill: C.sky }); Ls.c.show(T('narrow'), 420, 290, seg(u, 0.6, 0.7), { fill: C.orange });
    }
    vis(S.two, s === 5 ? 1 : 0);
    if (s === 5) {
      const broken = u > 0.5;
      S.panels.forEach((pn, k) => { pn.bulbs.forEach((b, j) => { const lit = !(broken && (j === 0 || k === 0)); set(b.glow, { opacity: lit ? 0.9 : 0 }); set(b.b, { fill: lit ? 'rgba(255,233,160,.6)' : '#1b1b22' }); }); set(pn.cross, { opacity: broken ? 1 : 0 }); });
      Ls.a.show(T('series'), 210, 100, 1, { anchor: 'middle' }); Ls.b.show(T('parallel'), 580, 100, 1, { anchor: 'middle' });
      Ls.c.show(T('allOut'), 210, 350, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.red }); Ls.d.show(T('stayOn'), 580, 350, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'circuit',
    title: { en: 'How electricity flows in a circuit', bn: 'সার্কিটে বিদ্যুৎ কীভাবে প্রবাহিত হয়' },
    match: [/^(?!.*\d).*(electric (current|circuit)|how (does )?electricity (flow|work|move)|how (do |does )?(a |an )?(electric )?circuits? work|ohm'?s law|series and parallel)/i, /^(?!.*[\d০-৯]).*(বিদ্যুৎ কীভাবে|তড়িৎ প্রবাহ|ওহমের সূত্র|বৈদ্যুতিক বর্তনী|সার্কিট কীভাবে)/],
    render,
    steps: [
      { min: 11, en: 'Here is a simple circuit: a battery, a switch and a bulb, joined by wires. With the switch open, the loop is broken and nothing happens. Close it, and the bulb lights. Electricity needs a complete loop.',
        bn: 'এখানে একটি সাধারণ সার্কিট: একটি ব্যাটারি, একটি সুইচ আর একটি বাতি, তার দিয়ে জোড়া। সুইচ খোলা থাকলে পথ ভাঙা, কিছুই ঘটে না। সুইচ বন্ধ করলেই বাতি জ্বলে ওঠে। বিদ্যুতের জন্য একটি সম্পূর্ণ পথ লাগে।' },
      { min: 13, en: 'Inside the wire, the metal is packed with free electrons. The battery pushes on all of them at once. Each electron only drifts about a tenth of a millimetre a second, but the push travels at nearly the speed of light, so the bulb lights instantly.',
        bn: 'তারের ভেতরের ধাতু মুক্ত ইলেকট্রনে ঠাসা। ব্যাটারি একসাথে সবগুলোকে ধাক্কা দেয়। প্রতিটি ইলেকট্রন সেকেন্ডে মাত্র এক মিলিমিটারের দশ ভাগের এক ভাগ সরে, কিন্তু ধাক্কাটি ছোটে প্রায় আলোর বেগে, তাই বাতি সঙ্গে সঙ্গে জ্বলে।' },
      { min: 13, en: 'Think of water in pipes. The battery is like a pump: its push is the voltage. The amount of water flowing is the current, measured in amperes. And a narrow pipe that slows the flow is the resistance, measured in ohms.',
        bn: 'পাইপের পানির কথা ভাবো। ব্যাটারি একটি পাম্পের মতো: এর ধাক্কা হলো ভোল্টেজ। কতটা পানি বইছে তা হলো কারেন্ট, যা মাপা হয় অ্যাম্পিয়ারে। আর প্রবাহ কমিয়ে দেওয়া সরু পাইপ হলো রোধ, যা মাপা হয় ওহমে।' },
      { min: 13, en: 'These are linked by Ohm’s law: current equals voltage divided by resistance. A six volt battery and three ohms give two amperes. Double the resistance to six ohms, and the current halves to one ampere, so the bulb glows dimmer.',
        bn: 'এরা ওহমের সূত্রে যুক্ত: কারেন্ট সমান ভোল্টেজ ভাগ রোধ। ছয় ভোল্টের ব্যাটারি আর তিন ওহম রোধে কারেন্ট দুই অ্যাম্পিয়ার। রোধ দ্বিগুণ করে ছয় ওহম করলে কারেন্ট অর্ধেক হয়ে এক অ্যাম্পিয়ার হয়, তাই বাতি কম উজ্জ্বল হয়।' },
      { min: 11, en: 'One surprise: the electrons actually flow from the negative end to the positive end. But long before electrons were discovered, current was defined from positive to negative, and we still draw it that way.',
        bn: 'একটি মজার ব্যাপার: ইলেকট্রন আসলে ঋণাত্মক প্রান্ত থেকে ধনাত্মক প্রান্তের দিকে যায়। কিন্তু ইলেকট্রন আবিষ্কারের অনেক আগেই কারেন্টের দিক ধরা হয়েছিল ধনাত্মক থেকে ঋণাত্মক, আর আমরা এখনো সেভাবেই আঁকি।' },
      { min: 12, en: 'Bulbs can be joined in series, on one path, or in parallel, each with its own path. In series, if one bulb breaks, the loop is broken and all go out. Homes are wired in parallel, so one light can be off while the others stay on.',
        bn: 'বাতিগুলো শ্রেণি সংযোগে, অর্থাৎ একই পথে, অথবা সমান্তরালে, অর্থাৎ প্রত্যেকটির নিজস্ব পথে জোড়া যায়। শ্রেণি সংযোগে একটি বাতি নষ্ট হলে পথ ভেঙে যায় আর সব নিভে যায়। বাসার তার সমান্তরালে জোড়া থাকে, তাই একটি বাতি বন্ধ থাকলেও অন্যগুলো জ্বলে।' },
      { min: 12, en: 'If a wire gives the current a shortcut with almost no resistance, the current becomes huge and the wires heat up dangerously. This is a short circuit. A fuse or circuit breaker melts or trips and breaks the loop to keep you safe.',
        bn: 'কোনো তার যদি কারেন্টকে প্রায় শূন্য রোধের একটি শর্টকাট দেয়, কারেন্ট বিশাল হয়ে যায় আর তার বিপজ্জনকভাবে গরম হয়। একে বলে শর্ট সার্কিট। ফিউজ বা সার্কিট ব্রেকার তখন গলে যায় বা ট্রিপ করে পথ ভেঙে দেয়, যাতে তুমি নিরাপদ থাকো।' },
    ],
  });
})();
