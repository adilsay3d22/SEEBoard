/* Showcase: how the heart pumps blood. Four chambers, one-way valves, and two loops: to the lungs and to the body. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, labels, hideAll, vis, C } = Showcase.lib;
  const BLUE = '#5B8DEF', RED = '#FF5D6C', PERIOD = 0.86;   // about 70 beats a minute
  // the loop a drop of blood follows: body → right atrium → right ventricle → lungs → left atrium → left ventricle → body
  const PATH = [[400, 412], [280, 412], [130, 412], [130, 182], [200, 182], [280, 182], [280, 290], [360, 300], [385, 300], [385, 95], [385, 48], [415, 48], [415, 95],
    [415, 182], [440, 182], [520, 182], [520, 290], [600, 300], [670, 300], [670, 412], [520, 412], [400, 412]];
  const CUM = [0]; for (let i = 1; i < PATH.length; i++) CUM.push(CUM[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]));
  const TOTAL = CUM[CUM.length - 1], AT = i => CUM[i];
  const LUNG_MID = (AT(10) + AT(11)) / 2;   // blood turns red halfway through the lungs
  const pointAt = d => { d = ((d % TOTAL) + TOTAL) % TOTAL; let i = 1; while (CUM[i] < d) i++; const k = (d - CUM[i - 1]) / (CUM[i] - CUM[i - 1]); return [lerp(PATH[i - 1][0], PATH[i][0], k), lerp(PATH[i - 1][1], PATH[i][1], k)]; };
  const CH = { ra: [200, 140, 160, 85], rv: [200, 235, 160, 105], la: [440, 140, 160, 85], lv: [440, 235, 160, 105] };
  const L = {
    beats: { en: '≈ 100,000 beats a day', bn: 'দিনে ≈ ১ লাখ স্পন্দন' }, litres: { en: '≈ 7,000 litres of blood a day', bn: 'দিনে ≈ ৭,০০০ লিটার রক্ত' },
    ra: { en: 'right atrium', bn: 'ডান অলিন্দ' }, rv: { en: 'right ventricle', bn: 'ডান নিলয়' }, la: { en: 'left atrium', bn: 'বাম অলিন্দ' }, lv: { en: 'left ventricle', bn: 'বাম নিলয়' },
    facing: { en: "the person's right is on your left", bn: 'ব্যক্তির ডান দিক তোমার বাঁ দিকে' },
    lungs: { en: 'lungs', bn: 'ফুসফুস' }, body: { en: 'body', bn: 'দেহ' },
    vc: { en: 'vena cava', bn: 'মহাশিরা' }, pa: { en: 'pulmonary artery', bn: 'ফুসফুসীয় ধমনি' }, pv: { en: 'pulmonary veins', bn: 'ফুসফুসীয় শিরা' }, ao: { en: 'aorta', bn: 'মহাধমনি' },
    low: { en: 'oxygen-poor blood', bn: 'অক্সিজেন-স্বল্প রক্ত' }, rich: { en: 'oxygen-rich blood', bn: 'অক্সিজেনসমৃদ্ধ রক্ত' },
    gas: { en: 'CO₂ out, O₂ in', bn: 'CO₂ বের হয়, O₂ ঢোকে' },
    thick: { en: 'thickest wall: it pumps to the whole body', bn: 'সবচেয়ে পুরু দেয়াল: সারা দেহে পাম্প করে' },
    lub: { en: 'LUB: inlet valves shut', bn: 'লাব: প্রবেশ-কপাটিকা বন্ধ' }, dub: { en: 'DUB: outlet valves shut', bn: 'ডাব: নির্গমন-কপাটিকা বন্ধ' },
    oneway: { en: 'one-way valves: no flowing back', bn: 'একমুখী কপাটিকা: রক্ত পেছনে যায় না' },
    lungLoop: { en: 'short loop: to the lungs', bn: 'ছোট পথ: ফুসফুসে' }, bodyLoop: { en: 'long loop: to the whole body', bn: 'বড় পথ: সারা দেহে' },
    two: { en: 'two pumps, one heartbeat', bn: 'দুটি পাম্প, একটি স্পন্দন' },
  };
  function build(g) {
    const S = {};
    for (const n of ['intro', 'dia', 'lbl']) S[n] = el('g', {}, g);
    // step 0: a beating heart and its trace
    S.heart = el('g', { 'data-ask': 'the human heart' }, S.intro);
    el('path', { d: 'M383 138 C380 70 470 58 482 118', fill: 'none', stroke: '#D9424F', 'stroke-width': 22, 'stroke-linecap': 'round' }, S.heart);
    el('path', { d: 'M420 150 C418 96 360 80 330 110', fill: 'none', stroke: '#4A72C9', 'stroke-width': 18, 'stroke-linecap': 'round' }, S.heart);
    el('path', { d: 'M400 382 C300 330 222 262 238 178 C250 118 322 104 366 142 C384 120 412 108 444 110 C506 114 562 166 548 240 C534 306 466 352 400 382 Z', fill: '#B8323F', stroke: '#FF7A86', 'stroke-width': 2 }, S.heart);
    el('path', { d: 'M366 150 C392 210 404 290 400 372', fill: 'none', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 2 }, S.heart);
    S.ecg = el('path', { fill: 'none', stroke: C.mint, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, S.intro);
    // the diagram: vessels, lungs, body, four chambers, valves
    S.tubeB = el('path', { fill: 'none', stroke: 'rgba(91,141,239,.35)', 'stroke-width': 16, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'data-ask': 'veins and the pulmonary artery' }, S.dia);
    S.tubeR = el('path', { fill: 'none', stroke: 'rgba(255,93,108,.35)', 'stroke-width': 16, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'data-ask': 'the aorta and pulmonary veins' }, S.dia);
    const pts = (a, b) => PATH.slice(a, b + 1).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('');
    // tubes only where blood is in a vessel, not inside the chambers
    set(S.tubeB, { d: pts(0, 4) + pts(7, 10) + 'L400 48' }); set(S.tubeR, { d: 'M400 48' + pts(11, 14).replace(/^M/, 'L') + pts(17, 21) });
    S.lungs = el('g', { 'data-ask': 'how the lungs work' }, S.dia);
    for (const [x, d] of [[318, -1], [482, 1]]) el('ellipse', { cx: x, cy: 56, rx: 78, ry: 40, fill: 'rgba(255,150,170,.14)', stroke: 'rgba(255,150,170,.55)', 'stroke-width': 1.5 }, S.lungs);
    for (let i = 0; i < 14; i++) el('circle', { cx: 270 + (i % 7) * 18 + (i > 6 ? 150 : 0), cy: 42 + Math.floor((i % 7) / 4) * 22 + (i % 2) * 8, r: 5, fill: 'none', stroke: 'rgba(255,150,170,.4)' }, S.lungs);
    S.bodyBox = el('rect', { x: 290, y: 372, width: 220, height: 60, rx: 18, fill: 'rgba(255,255,255,.05)', stroke: 'rgba(255,255,255,.22)', 'data-ask': 'blood circulation in the body' }, S.dia);
    S.ch = {};
    for (const k in CH) {
      const [x, y, w, h] = CH[k], right = k[0] === 'r';
      S.ch[k] = el('rect', { x, y, width: w, height: h, rx: 24, fill: right ? 'rgba(91,141,239,.16)' : 'rgba(255,93,108,.16)', stroke: right ? BLUE : RED, 'stroke-width': k === 'lv' ? 7 : 2.2, 'data-ask': L[k].en }, S.dia);
    }
    S.parts = Array.from({ length: 54 }, () => el('circle', { r: 5 }, S.dia));
    // valves: inlet (between atrium and ventricle) and outlet (where the ventricle empties)
    S.valves = [[235, 230, 325, 'in'], [475, 230, 565, 'in'], [368, 300, 0, 'out'], [608, 300, 0, 'out']].map(([x0, y0, x1, kind]) => ({ kind, x0, y0, x1,
      a: el('line', { stroke: '#F4F4F6', 'stroke-width': 4, 'stroke-linecap': 'round' }, S.dia), b: el('line', { stroke: '#F4F4F6', 'stroke-width': 4, 'stroke-linecap': 'round' }, S.dia) }));
    S.bubbles = Array.from({ length: 10 }, (_, i) => el('text', { class: 'sc-lbl sm', 'text-anchor': 'middle', fill: i % 2 ? C.mint : C.dim }, S.dia));
    S.bubbles.forEach((b, i) => { b.textContent = i % 2 ? 'O₂' : 'CO₂'; });
    S.L = labels(S.lbl, ['ra', 'rv', 'la', 'lv', 'a', 'b', 'c', 'd', 'e', 'f']);
    S.L.big = label(S.lbl, 'sc-lbl lg'); S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._hr || (g._hr = build(g)), T = k => tr(L[k], info.lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    const ph = (time % PERIOD) / PERIOD;
    const kA = ph < 0.15 ? Math.sin(ph / 0.15 * Math.PI) : 0, kV = ph > 0.18 && ph < 0.5 ? Math.sin((ph - 0.18) / 0.32 * Math.PI) : 0;
    // step 0: the heart beats, the trace scrolls
    vis(S.intro, s === 0 ? 1 : 0);
    if (s === 0) {
      set(S.heart, { transform: `translate(400 245) scale(${(1 - 0.045 * kV - 0.02 * kA).toFixed(3)}) translate(-400 -245)` });
      let d = '';
      for (let x = 40; x <= 760; x += 3) {
        const p = (((x - 40) / 120 - time / PERIOD) % 1 + 1) % 1;
        const y = p > 0.1 && p < 0.14 ? -8 * Math.sin((p - 0.1) / 0.04 * Math.PI) : p > 0.2 && p < 0.23 ? 10 : p > 0.23 && p < 0.27 ? -46 : p > 0.27 && p < 0.3 ? 14 : p > 0.45 && p < 0.55 ? -12 * Math.sin((p - 0.45) / 0.1 * Math.PI) : 0;
        d += `${x === 40 ? 'M' : 'L'}${x} ${(420 + y).toFixed(1)}`;
      }
      set(S.ecg, { d, opacity: seg(u, 0.2, 0.3) });
      Ls.a.show(T('beats'), 130, 200, seg(u, 0.35, 0.45), { anchor: 'middle', fill: RED });
      Ls.b.show(T('litres'), 670, 200, seg(u, 0.55, 0.65), { anchor: 'middle', fill: RED });
    }
    // the diagram (steps 1–6)
    const dia = s >= 1;
    vis(S.dia, dia ? (s === 1 ? seg(u, 0, 0.1) : 1) : 0);
    if (!dia) return;
    for (const k in CH) {
      const [x, y, w, h] = CH[k], sq = k[1] === 'a' ? kA * 0.06 : kV * 0.08, cx = x + w / 2, cy = y + h / 2;
      set(S.ch[k], { transform: `translate(${cx} ${cy}) scale(${(1 - sq).toFixed(3)}) translate(${-cx} ${-cy})` });
    }
    // which part of the loop shows blood moving
    const win = s === 2 ? [0, AT(9)] : s === 3 ? [AT(8), AT(13)] : s === 4 ? [AT(12), TOTAL] : [0, TOTAL];
    const on = s === 1 ? 0 : 1;
    S.parts.forEach((p, i) => {
      const d = (i / S.parts.length * TOTAL + time * 60) % TOTAL, inWin = d >= win[0] && d <= win[1];
      const [x, y] = pointAt(d), red = d > LUNG_MID;
      set(p, { cx: x.toFixed(1), cy: y.toFixed(1), fill: red ? RED : BLUE, opacity: on && inWin ? 0.95 : 0 });
    });
    // valves: inlet flaps hang open into the ventricle until the ventricles squeeze; outlet flaps open while they squeeze
    const inShut = ph > 0.18 && ph < 0.52, outOpen = ph > 0.2 && ph < 0.5;
    S.valves.forEach(v => {
      if (v.kind === 'in') {
        const ang = inShut ? 0 : 65 * Math.PI / 180, len = (v.x1 - v.x0) / 2 - 2;
        set(v.a, { x1: v.x0, y1: v.y0, x2: v.x0 + len * Math.cos(ang), y2: v.y0 + len * Math.sin(ang) });
        set(v.b, { x1: v.x1, y1: v.y0, x2: v.x1 - len * Math.cos(ang), y2: v.y0 + len * Math.sin(ang) });
      } else {
        const ang = outOpen ? 70 * Math.PI / 180 : 0, len = 9;
        set(v.a, { x1: v.x0, y1: v.y0 - 8, x2: v.x0 + len * Math.sin(ang), y2: v.y0 - 8 + len * Math.cos(ang) * 0.9 });
        set(v.b, { x1: v.x0, y1: v.y0 + 8, x2: v.x0 + len * Math.sin(ang), y2: v.y0 + 8 - len * Math.cos(ang) * 0.9 });
      }
      const glow = s === 5 ? 1 : 0.75;
      set(v.a, { opacity: glow, 'stroke-width': s === 5 ? 5 : 3.5 }); set(v.b, { opacity: glow, 'stroke-width': s === 5 ? 5 : 3.5 });
    });
    // gas exchange in the lungs (step 3)
    S.bubbles.forEach((b, i) => {
      const k = ((time * 0.5 + i / 10) % 1), co2 = i % 2 === 0, x = 330 + (i % 5) * 35, y = co2 ? 60 - k * 40 : 18 + k * 40;
      set(b, { x, y, opacity: s === 3 ? Math.sin(k * Math.PI) * 0.9 : 0 });
    });
    // labels
    const chOn = s === 1 ? seg(u, 0.15, 0.3) : 0.75;
    Ls.ra.show(T('ra'), 280, 168, chOn, { anchor: 'middle', fill: '#BFD3FF' }); Ls.la.show(T('la'), 520, 168, chOn, { anchor: 'middle', fill: '#FFC2C8' });
    Ls.rv.show(T('rv'), 280, 326, chOn, { anchor: 'middle', fill: '#BFD3FF' }); Ls.lv.show(T('lv'), 520, 326, chOn, { anchor: 'middle', fill: '#FFC2C8' });
    Ls.a.show(T('lungs'), 232, 62, s >= 2 ? 0.8 : seg(u, 0.4, 0.5) * 0.8, { anchor: 'end', fill: '#FFB3C2' });
    Ls.b.show(T('body'), 400, 394, s >= 2 ? 0.8 : seg(u, 0.4, 0.5) * 0.8, { anchor: 'middle', fill: C.dim });
    if (s === 1) Ls.cap.show(T('facing'), 400, 446, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.dim });
    if (s === 2) { Ls.c.show(T('vc'), 118, 300, seg(u, 0.1, 0.2), { anchor: 'end', fill: BLUE }); Ls.d.show(T('pa'), 372, 128, seg(u, 0.55, 0.65), { anchor: 'end', fill: BLUE }); Ls.cap.show(T('low'), 130, 446, seg(u, 0.05, 0.15), { fill: BLUE }); }
    if (s === 3) Ls.cap.show(T('gas'), 572, 62, seg(u, 0.3, 0.4), { fill: C.mint });
    if (s === 4) {
      Ls.c.show(T('pv'), 428, 128, seg(u, 0.05, 0.15), { fill: RED }); Ls.d.show(T('ao'), 682, 360, seg(u, 0.5, 0.6), { fill: RED });
      Ls.e.show(T('thick'), 520, 362, seg(u, 0.6, 0.7), { anchor: 'middle', fill: '#FFC2C8' });
      Ls.cap.show(T('rich'), 670, 446, seg(u, 0.05, 0.15), { anchor: 'end', fill: RED });
    }
    if (s === 5) {
      const lub = ph > 0.18 && ph < 0.4, dub = ph > 0.5 && ph < 0.72;
      Ls.big.show(lub ? T('lub') : dub ? T('dub') : '', 400, 368, lub || dub ? 1 : 0, { anchor: 'middle', fill: '#F4F4F6' });
      Ls.cap.show(T('oneway'), 130, 446, seg(u, 0.05, 0.15), { fill: C.mint });
    }
    if (s === 6) {
      Ls.c.show(T('lungLoop'), 20, 120, seg(u, 0.15, 0.25), { fill: BLUE }); Ls.d.show(T('bodyLoop'), 780, 120, seg(u, 0.3, 0.4), { anchor: 'end', fill: RED });
      Ls.cap.show(T('two'), 400, 446, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'heart',
    title: { en: 'How the heart pumps blood', bn: 'হৃৎপিণ্ড কীভাবে রক্ত পাম্প করে' },
    match: [/\bhearts?\b.*\b(pump|work|beat|chamber|blood)/i, /\b(blood )?circulation\b|how (does )?blood (flow|circulate|move)/i, /হৃৎপিণ্ড|হৃদপিণ্ড|রক্ত সংবহন/],
    render,
    steps: [
      { min: 11, en: 'Put a hand on your chest. Your heart beats about a hundred thousand times a day and pushes around seven thousand litres of blood through your body. Let us see how this pump works.',
        bn: 'বুকে একটা হাত রাখো। তোমার হৃৎপিণ্ড দিনে প্রায় এক লাখ বার স্পন্দিত হয় আর সারা দেহে প্রায় সাত হাজার লিটার রক্ত পাঠায়। চলো দেখি এই পাম্পটি কীভাবে কাজ করে।' },
      { min: 13, en: 'The heart has four chambers. The two upper ones, the atria, receive blood. The two lower ones, the ventricles, pump it out. A wall called the septum keeps the right side and the left side apart. In this picture, the person’s right is on your left.',
        bn: 'হৃৎপিণ্ডে চারটি প্রকোষ্ঠ। ওপরের দুটি, অলিন্দ, রক্ত গ্রহণ করে। নিচের দুটি, নিলয়, রক্ত পাম্প করে বের করে দেয়। সেপ্টাম নামের একটি প্রাচীর ডান আর বাম অংশকে আলাদা রাখে। এই ছবিতে ব্যক্তির ডান দিক তোমার বাঁ দিকে।' },
      { min: 13, en: 'Blood coming back from the body is low in oxygen. It flows through the vena cava into the right atrium, drops into the right ventricle, and the right ventricle pumps it through the pulmonary artery to the lungs.',
        bn: 'দেহ থেকে ফিরে আসা রক্তে অক্সিজেন কম। এটি মহাশিরা দিয়ে ডান অলিন্দে ঢোকে, নেমে যায় ডান নিলয়ে, আর ডান নিলয় একে ফুসফুসীয় ধমনি দিয়ে ফুসফুসে পাম্প করে পাঠায়।' },
      { min: 12, en: 'In the lungs, the blood passes through tiny capillaries next to the air sacs. It gives up carbon dioxide, which you breathe out, and picks up oxygen, turning bright red.',
        bn: 'ফুসফুসে রক্ত বায়ুথলির পাশের সূক্ষ্ম কৈশিক নালির মধ্য দিয়ে যায়। এটি কার্বন ডাই-অক্সাইড ছেড়ে দেয়, যা তুমি নিঃশ্বাসে বের করো, আর অক্সিজেন নিয়ে উজ্জ্বল লাল হয়ে ওঠে।' },
      { min: 13, en: 'This oxygen-rich blood returns through the pulmonary veins into the left atrium, then down into the left ventricle. The left ventricle has the thickest, strongest wall, because it pumps blood through the aorta to the whole body.',
        bn: 'এই অক্সিজেনসমৃদ্ধ রক্ত ফুসফুসীয় শিরা দিয়ে বাম অলিন্দে ফেরে, তারপর নামে বাম নিলয়ে। বাম নিলয়ের দেয়াল সবচেয়ে পুরু আর শক্ত, কারণ এটি মহাধমনি দিয়ে সারা দেহে রক্ত পাম্প করে।' },
      { min: 13, en: 'Valves make sure blood only goes one way. When the ventricles squeeze, the inlet valves snap shut: that is the lub. When the ventricles relax, the outlet valves shut: that is the dub. Lub, dub, about seventy times a minute.',
        bn: 'কপাটিকাগুলো নিশ্চিত করে যে রক্ত শুধু এক দিকে যায়। নিলয় সংকুচিত হলে প্রবেশ-কপাটিকা ঝট করে বন্ধ হয়: এটাই লাব। নিলয় শিথিল হলে নির্গমন-কপাটিকা বন্ধ হয়: এটাই ডাব। লাব, ডাব, মিনিটে প্রায় সত্তর বার।' },
      { min: 12, en: 'So the heart is really two pumps side by side, beating together. The right side sends blood around a short loop to the lungs, and the left side sends it around a long loop to the whole body, and back again.',
        bn: 'তাহলে হৃৎপিণ্ড আসলে পাশাপাশি দুটি পাম্প, একসঙ্গে স্পন্দিত হয়। ডান অংশ রক্তকে ছোট একটি পথে ফুসফুসে পাঠায়, আর বাম অংশ বড় একটি পথে সারা দেহে পাঠায়, তারপর আবার ফিরে আসে।' },
    ],
  });
})();
