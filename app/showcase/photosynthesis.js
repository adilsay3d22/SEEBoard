/* Showcase: photosynthesis. Ingredients in (CO₂, water, light), chlorophyll's colours, light reactions split water (the O₂),
   the Calvin cycle builds sugar, the balanced equation, and why all life depends on it. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, C } = Showcase.lib;
  const LEAF = '#3FA36B', CO2 = '#A9AFBC', H2O = '#6FB7FF', O2 = C.cyan, SUG = C.yellow;
  const L = {
    intro: { en: 'plants make their own food from light, water and air', bn: 'উদ্ভিদ আলো, পানি আর বাতাস থেকে নিজের খাবার তৈরি করে' },
    co2: { en: 'CO₂ in through tiny pores (stomata)', bn: 'ক্ষুদ্র ছিদ্র (পত্ররন্ধ্র) দিয়ে CO₂ ঢোকে' }, water: { en: 'water up from the roots', bn: 'মূল থেকে পানি ওপরে ওঠে' }, light: { en: 'sunlight', bn: 'সূর্যালোক' }, o2out: { en: 'O₂ out', bn: 'O₂ বের হয়' },
    chloro: { en: 'chloroplast, full of chlorophyll', bn: 'ক্লোরোপ্লাস্ট, ক্লোরোফিলে ভরা' }, absorb: { en: 'red and blue light absorbed', bn: 'লাল আর নীল আলো শোষিত' }, green: { en: 'green bounces off: leaves look green', bn: 'সবুজ ফিরে আসে: পাতা সবুজ দেখায়' },
    split: { en: 'light energy splits water', bn: 'আলোর শক্তি পানিকে ভাঙে' }, oxy: { en: 'the oxygen we breathe comes from water', bn: 'আমাদের শ্বাসের অক্সিজেন আসে পানি থেকে' }, atp: { en: 'energy carriers (ATP, NADPH)', bn: 'শক্তির বাহক (ATP, NADPH)' },
    calvin: { en: 'Calvin cycle: CO₂ is built into sugar', bn: 'ক্যালভিন চক্র: CO₂ দিয়ে চিনি তৈরি' }, glucose: { en: 'glucose, C₆H₁₂O₆', bn: 'গ্লুকোজ, C₆H₁₂O₆' },
    eq: { en: '6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂', bn: '৬CO₂ + ৬H₂O + আলো → C₆H₁₂O₆ + ৬O₂' }, bal: { en: 'every atom is accounted for', bn: 'প্রতিটি পরমাণুর হিসাব মেলে' },
    food: { en: 'almost every food chain starts here', bn: 'প্রায় প্রতিটি খাদ্যশৃঙ্খল এখান থেকে শুরু' }, ocean: { en: 'ocean plankton make about half of Earth’s oxygen', bn: 'সমুদ্রের প্ল্যাংকটন পৃথিবীর প্রায় অর্ধেক অক্সিজেন তৈরি করে' },
  };
  const molecule = (parent, kind) => {
    const g = el('g', {}, parent), O = '#FF6B6B';
    if (kind === 'co2') { el('circle', { cx: -14, r: 7, fill: O }, g); el('circle', { cx: 14, r: 7, fill: O }, g); el('circle', { r: 8, fill: '#3A3A44', stroke: CO2 }, g); }
    if (kind === 'h2o') { el('circle', { cx: -9, cy: 7, r: 5, fill: '#E8EEF5' }, g); el('circle', { cx: 9, cy: 7, r: 5, fill: '#E8EEF5' }, g); el('circle', { r: 8, fill: O }, g); }
    if (kind === 'o2') { el('circle', { cx: -6, r: 7, fill: O2 }, g); el('circle', { cx: 6, r: 7, fill: O2 }, g); }
    return g;
  };
  function build(g) {
    const S = {}, uid = 'ps' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const rg = el('radialGradient', { id: uid }, defs); el('stop', { offset: 0, 'stop-color': '#FFE07A', 'stop-opacity': 0.9 }, rg); el('stop', { offset: 1, 'stop-color': '#FFE07A', 'stop-opacity': 0 }, rg);
    for (const n of ['plant', 'chl', 'split', 'cycle', 'eq', 'life', 'lbl']) S[n] = el('g', {}, g);
    // the plant
    el('circle', { cx: 90, cy: 80, r: 80, fill: `url(#${uid})` }, S.plant); el('circle', { cx: 90, cy: 80, r: 30, fill: '#FFE07A' }, S.plant);
    S.rays = Array.from({ length: 5 }, (_, i) => el('line', { x1: 120, y1: 100 + i * 8, stroke: '#FFE07A', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, S.plant));
    el('rect', { x: 0, y: 360, width: 800, height: 90, fill: '#2A2118' }, S.plant);
    S.stem = el('path', { d: 'M400 360 C398 300 404 240 400 160', fill: 'none', stroke: '#4E8A3E', 'stroke-width': 8, 'stroke-linecap': 'round' }, S.plant);
    S.roots = el('path', { d: 'M400 360 C390 390 360 400 340 430 M400 360 C410 395 440 400 470 428 M400 360 V440', fill: 'none', stroke: '#8A6A4A', 'stroke-width': 4 }, S.plant);
    S.leaves = [[400, 250, -35, 1], [400, 200, 30, -1], [400, 160, -20, 1]].map(([x, y, r, side]) => el('path', { d: `M${x} ${y} C${x + side * 40} ${y - 50} ${x + side * 120} ${y - 30} ${x + side * 150} ${y - 10} C${x + side * 110} ${y + 20} ${x + side * 50} ${y + 20} ${x} ${y} Z`, fill: LEAF, stroke: '#7FD49A', 'stroke-width': 1.5, 'data-ask': 'leaves' }, S.plant));
    S.inCO2 = Array.from({ length: 4 }, () => molecule(S.plant, 'co2')); S.outO2 = Array.from({ length: 4 }, () => molecule(S.plant, 'o2'));
    S.drops = Array.from({ length: 8 }, () => el('circle', { r: 4, fill: H2O }, S.plant));
    // a chloroplast in white light
    S.chl = Object.assign(S.chl, {});
    S.chlBody = el('ellipse', { cx: 470, cy: 230, rx: 150, ry: 90, fill: 'rgba(63,163,107,.25)', stroke: '#7FD49A', 'stroke-width': 2.5, 'data-ask': 'chloroplasts and chlorophyll' }, S.chl);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) el('rect', { x: 380 + k * 50, y: 195 + j * 15 - (k % 2) * 8, width: 36, height: 10, rx: 5, fill: '#3FA36B', stroke: '#9BE0B4', 'stroke-width': 1 }, S.chl);
    S.beams = ['#FF5D5D', '#FF9F43', '#F5D76E', '#5FE3B5', '#4C9BFF', '#6F6BFF'].map(c => el('line', { stroke: c, 'stroke-width': 4, 'stroke-linecap': 'round' }, S.chl));
    // splitting water
    S.waters = Array.from({ length: 4 }, () => molecule(S.split, 'h2o'));
    S.o2s = Array.from({ length: 2 }, () => molecule(S.split, 'o2'));
    S.sparks = Array.from({ length: 10 }, () => el('circle', { r: 4, fill: C.yellow }, S.split));
    S.Hs = Array.from({ length: 8 }, () => el('circle', { r: 4, fill: '#E8EEF5' }, S.split));
    // the Calvin cycle
    S.wheel = el('circle', { cx: 400, cy: 230, r: 110, fill: 'none', stroke: 'rgba(245,196,106,.45)', 'stroke-width': 3, 'stroke-dasharray': '10 8', 'data-ask': 'the Calvin cycle' }, S.cycle);
    S.cyc = Array.from({ length: 6 }, () => molecule(S.cycle, 'co2'));
    S.hex = el('path', { d: Array.from({ length: 6 }, (_, k) => `${k ? 'L' : 'M'}${(400 + 40 * Math.cos(k * Math.PI / 3)).toFixed(1)} ${(230 + 40 * Math.sin(k * Math.PI / 3)).toFixed(1)}`).join('') + 'Z', fill: 'rgba(245,196,106,.2)', stroke: SUG, 'stroke-width': 3, 'data-ask': 'glucose' }, S.cycle);
    // the equation, as molecules
    S.eqL = [...Array.from({ length: 6 }, () => molecule(S.eq, 'co2')), ...Array.from({ length: 6 }, () => molecule(S.eq, 'h2o'))];
    S.eqR = [el('path', { d: Array.from({ length: 6 }, (_, k) => `${k ? 'L' : 'M'}${(560 + 26 * Math.cos(k * Math.PI / 3)).toFixed(1)} ${(170 + 26 * Math.sin(k * Math.PI / 3)).toFixed(1)}`).join('') + 'Z', fill: 'rgba(245,196,106,.25)', stroke: SUG, 'stroke-width': 2.5 }, S.eq), ...Array.from({ length: 6 }, () => molecule(S.eq, 'o2'))];
    S.eqArrow = el('path', { d: 'M370 185 H440 M426 172 L442 185 L426 198', fill: 'none', stroke: '#FFE07A', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.eq);
    // food chain
    S.chain = ['☀', '🌾', '🐄', '🧑'].map((c, i) => { const t = el('text', { x: 130 + i * 180, y: 250, 'text-anchor': 'middle', style: 'font-size:54px' }, S.life); t.textContent = c; return t; });
    S.chainA = [0, 1, 2].map(i => el('path', { d: `M${180 + i * 180} 232 H${260 + i * 180} M${250 + i * 180} 224 L${262 + i * 180} 232 L${250 + i * 180} 240`, fill: 'none', stroke: C.mint, 'stroke-width': 3 }, S.life));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._ps || (g._ps = build(g)), T = k => tr(L[k], info.lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // steps 0–1: the whole plant
    vis(S.plant, s <= 1 ? 1 : 0);
    if (s <= 1) {
      S.rays.forEach((r, i) => set(r, { x2: 320 + i * 15, y2: 190 + i * 12, 'stroke-dashoffset': -(time * 30) % 12 }));
      const on = s === 1 ? 1 : 0;
      S.inCO2.forEach((m, i) => { const k = (time * 0.25 + i / 4) % 1; set(m, { transform: `translate(${lerp(720, 540, k).toFixed(1)} ${(150 + i * 22).toFixed(1)})`, opacity: on * Math.sin(k * Math.PI) }); });
      S.outO2.forEach((m, i) => { const k = (time * 0.25 + i / 4 + 0.5) % 1; set(m, { transform: `translate(${lerp(260, 120, k).toFixed(1)} ${(210 + i * 18 - k * 60).toFixed(1)})`, opacity: on * Math.sin(k * Math.PI) }); });
      S.drops.forEach((d, i) => { const k = (time * 0.35 + i / 8) % 1; set(d, { cx: 400 + Math.sin(k * 8) * 2, cy: lerp(430, 180, k), opacity: on }); });
      if (s === 0) Ls.cap.show(T('intro'), 400, 40, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
      if (s === 1) {
        Ls.a.show(T('co2'), 760, 120, seg(u, 0.1, 0.2), { anchor: 'end', fill: CO2 }); Ls.b.show(T('water'), 420, 400, seg(u, 0.3, 0.4), { fill: H2O });
        Ls.c.show(T('light'), 90, 180, seg(u, 0.5, 0.6), { anchor: 'middle', fill: '#FFE07A' }); Ls.d.show(T('o2out'), 140, 280, seg(u, 0.7, 0.8), { anchor: 'middle', fill: O2 });
      }
    }
    // step 2: colours
    vis(S.chl, s === 2 ? 1 : 0);
    if (s === 2) {
      S.beams.forEach((b, i) => {
        const green = i === 3, y0 = 140 + i * 18, p = ease(seg(u, 0.1 + i * 0.04, 0.3 + i * 0.04)), hitX = 340, back = green ? ease(seg(u, 0.45, 0.65)) : 0;
        set(b, { x1: 40, y1: y0, x2: lerp(40, hitX, p) - (green ? back * 260 : 0), y2: lerp(y0, y0 + 20, p) - (green ? back * 120 : 0), opacity: green ? 1 : 1 - seg(u, 0.4, 0.6) * 0.85 });
      });
      Ls.a.show(T('chloro'), 470, 350, seg(u, 0.05, 0.15), { anchor: 'middle', fill: '#9BE0B4' });
      Ls.b.show(T('absorb'), 200, 300, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.coral }); Ls.cap.show(T('green'), 400, 400, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint });
    }
    // step 3: light splits water
    vis(S.split, s === 3 ? 1 : 0);
    if (s === 3) {
      const p = ease(seg(u, 0.2, 0.5));
      S.waters.forEach((w, i) => set(w, { transform: `translate(${250 + i * 100} 230)`, opacity: 1 - p }));
      S.Hs.forEach((h, i) => set(h, { cx: 240 + Math.floor(i / 2) * 100 + (i % 2) * 20 + p * 30, cy: 237 + p * 60, opacity: p }));
      S.o2s.forEach((o, i) => set(o, { transform: `translate(${300 + i * 200} ${(230 - p * 120 - seg(u, 0.5, 1) * 40).toFixed(1)})`, opacity: p }));
      S.sparks.forEach((sp, i) => set(sp, { cx: 200 + i * 45, cy: 318 + 8 * Math.sin(time * 6 + i), opacity: p * (0.5 + 0.5 * Math.sin(time * 9 + i)) }));
      Ls.cap.show(T('split'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle', fill: '#FFE07A' });
      Ls.a.show(T('oxy'), 400, 150, seg(u, 0.55, 0.65), { anchor: 'middle', fill: O2 }); Ls.b.show(T('atp'), 400, 370, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.yellow });
    }
    // step 4: the Calvin cycle
    vis(S.cycle, s === 4 ? 1 : 0);
    if (s === 4) {
      const p = ease(seg(u, 0.3, 0.75));
      set(S.wheel, { transform: `rotate(${(time * 30) % 360} 400 230)` });
      S.cyc.forEach((m, i) => { const a = i / 6 * Math.PI * 2 + time * 0.5, r = lerp(110, 40, p); set(m, { transform: `translate(${(400 + r * Math.cos(a)).toFixed(1)} ${(230 + r * Math.sin(a)).toFixed(1)})`, opacity: 1 - seg(u, 0.75, 0.85) }); });
      set(S.hex, { opacity: seg(u, 0.7, 0.85) });
      Ls.cap.show(T('calvin'), 400, 50, seg(u, 0.05, 0.15), { anchor: 'middle', fill: SUG }); Ls.a.show(T('glucose'), 400, 395, seg(u, 0.8, 0.9), { anchor: 'middle', fill: SUG });
    }
    // step 5: the balanced equation
    vis(S.eq, s === 5 ? 1 : 0);
    if (s === 5) {
      set(S.eqArrow, { opacity: seg(u, 0.3, 0.4) });
      S.eqL.forEach((m, i) => set(m, { transform: `translate(${90 + (i % 6) * 48} ${i < 6 ? 150 : 210})`, opacity: seg(u, 0.05 + i * 0.02, 0.1 + i * 0.02) }));
      S.eqR.forEach((m, i) => { if (i === 0) set(m, { opacity: seg(u, 0.4, 0.5) }); else set(m, { transform: `translate(${500 + ((i - 1) % 6) * 32} 240)`, opacity: seg(u, 0.45 + i * 0.02, 0.5 + i * 0.02) }); });

      Ls.cap.show(T('eq'), 400, 330, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.mint }); Ls.b.show(T('bal'), 400, 362, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.dim });
    }
    // step 6: life depends on it
    vis(S.life, s === 6 ? 1 : 0);
    if (s === 6) {
      S.chain.forEach((c, i) => set(c, { opacity: seg(u, 0.05 + i * 0.12, 0.12 + i * 0.12) })); S.chainA.forEach((a, i) => set(a, { opacity: seg(u, 0.12 + i * 0.12, 0.18 + i * 0.12) }));
      Ls.cap.show(T('food'), 400, 340, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('ocean'), 400, 372, seg(u, 0.7, 0.8), { anchor: 'middle', fill: O2 });
    }
  }
  Showcase.add({
    id: 'photosynthesis',
    title: { en: 'How photosynthesis works', bn: 'সালোকসংশ্লেষণ কীভাবে হয়' },
    match: [/photosynthesis|how (do )?plants (make|get) (their )?(food|energy)|why are (leaves|plants) green/i, /সালোকসংশ্লেষণ|উদ্ভিদ.*খাদ্য তৈরি|পাতা সবুজ কেন/],
    render,
    steps: [
      { min: 10, en: 'Plants do something no animal can: they make their own food, using just sunlight, water and air. This is called photosynthesis.',
        bn: 'উদ্ভিদ এমন একটি কাজ করে যা কোনো প্রাণী পারে না: শুধু সূর্যালোক, পানি আর বাতাস দিয়ে তারা নিজেদের খাবার তৈরি করে। একে বলে সালোকসংশ্লেষণ।' },
      { min: 12, en: 'The ingredients arrive from three directions. Carbon dioxide enters the leaves through tiny pores called stomata. Water travels up from the roots. And sunlight falls on the leaves. Oxygen leaves through the same pores.',
        bn: 'উপাদানগুলো আসে তিন দিক থেকে। কার্বন ডাই-অক্সাইড পাতার পত্ররন্ধ্র নামের ক্ষুদ্র ছিদ্র দিয়ে ঢোকে। পানি মূল থেকে ওপরে ওঠে। আর সূর্যালোক পড়ে পাতার ওপর। অক্সিজেন বের হয় সেই একই ছিদ্র দিয়ে।' },
      { min: 12, en: 'Inside the leaf cells are chloroplasts, packed with a pigment called chlorophyll. It absorbs red and blue light strongly, but reflects green. That is why leaves look green.',
        bn: 'পাতার কোষের ভেতরে আছে ক্লোরোপ্লাস্ট, যা ক্লোরোফিল নামের রঞ্জকে ভরা। এটি লাল আর নীল আলো খুব বেশি শোষণ করে, কিন্তু সবুজ আলো ফিরিয়ে দেয়। এ কারণেই পাতা সবুজ দেখায়।' },
      { min: 12, en: 'The captured light energy is used to split water molecules. This releases oxygen gas, so the oxygen you breathe actually comes from water. The energy is stored in carrier molecules called ATP and NADPH.',
        bn: 'ধরে রাখা আলোর শক্তি দিয়ে পানির অণু ভাঙা হয়। এতে অক্সিজেন গ্যাস বের হয়, তাই তুমি যে অক্সিজেন নিঃশ্বাসে নাও, তা আসলে পানি থেকেই আসে। শক্তি জমা থাকে ATP আর NADPH নামের বাহক অণুতে।' },
      { min: 12, en: 'Then, in the Calvin cycle, those energy carriers are used to join carbon dioxide molecules together, step by step, into sugar: glucose.',
        bn: 'তারপর ক্যালভিন চক্রে, সেই শক্তির বাহকগুলো দিয়ে কার্বন ডাই-অক্সাইড অণুগুলোকে ধাপে ধাপে জুড়ে তৈরি হয় চিনি: গ্লুকোজ।' },
      { min: 12, en: 'Put together: six carbon dioxide plus six water, with light, make one glucose and six oxygen. Count the atoms on both sides, and every one is accounted for.',
        bn: 'সব মিলিয়ে: ছয়টি কার্বন ডাই-অক্সাইড আর ছয়টি পানি, আলোর সাহায্যে, তৈরি করে একটি গ্লুকোজ আর ছয়টি অক্সিজেন। দুই পাশের পরমাণু গুনে দেখো, প্রতিটির হিসাব মিলে যায়।' },
      { min: 12, en: 'Plants use the sugar for energy and to build their bodies, and almost every food chain on Earth begins here. Together with tiny ocean plankton, which make about half of Earth’s oxygen, photosynthesis keeps our air breathable.',
        bn: 'উদ্ভিদ এই চিনি শক্তির জন্য আর নিজের দেহ গড়তে ব্যবহার করে, আর পৃথিবীর প্রায় প্রতিটি খাদ্যশৃঙ্খল এখান থেকেই শুরু। সমুদ্রের ক্ষুদ্র প্ল্যাংকটন, যারা পৃথিবীর প্রায় অর্ধেক অক্সিজেন তৈরি করে, তাদের সাথে মিলে সালোকসংশ্লেষণ আমাদের বাতাসকে শ্বাস নেওয়ার উপযোগী রাখে।' },
    ],
  });
})();
