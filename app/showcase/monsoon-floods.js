/* Showcase: why Bangladesh floods in the monsoon. Three great rivers, the monsoon winds, rain and snowmelt from upstream,
   low flat land, good floods and bad floods, and how people live with them. The map is a sketch, not to scale. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const WATER = '#4C9BFF';
  const BD = 'M300 70 L380 58 L430 86 L480 74 L540 98 L556 140 L522 166 L542 202 L560 244 L546 300 L572 360 L590 420 L562 424 L532 344 L500 334 L470 362 L420 348 L380 358 L340 332 L312 292 L300 244 L272 204 L266 154 L286 112 Z';
  const RIV = { jamuna: 'M392 -10 C395 60 388 140 404 236', padma: 'M120 222 C220 232 320 236 404 238 C424 252 432 262 440 272', meghna: 'M560 110 C520 150 500 200 470 250 C455 270 445 300 444 350 C442 390 440 420 440 455' };
  const L = {
    intro: { en: 'Bangladesh: in a normal year, about a fifth of the land floods', bn: 'বাংলাদেশ: সাধারণ বছরেও প্রায় পাঁচ ভাগের এক ভাগ জমি প্লাবিত হয়' }, sketch: { en: 'sketch, not to scale', bn: 'নকশা, মাপ অনুযায়ী নয়' },
    jamuna: { en: 'Brahmaputra (Jamuna)', bn: 'ব্রহ্মপুত্র (যমুনা)' }, padma: { en: 'Ganges (Padma)', bn: 'গঙ্গা (পদ্মা)' }, meghna: { en: 'Meghna', bn: 'মেঘনা' }, bay: { en: 'Bay of Bengal', bn: 'বঙ্গোপসাগর' },
    delta: { en: 'the world’s largest delta', bn: 'পৃথিবীর বৃহত্তম ব-দ্বীপ' }, basin: { en: 'their rivers drain an area more than 10× the size of Bangladesh', bn: 'এদের অববাহিকা বাংলাদেশের আয়তনের ১০ গুণেরও বেশি' },
    monsoon: { en: 'June–September: moist monsoon winds from the sea', bn: 'জুন–সেপ্টেম্বর: সমুদ্র থেকে আর্দ্র মৌসুমি বায়ু' }, most: { en: 'most of the year’s rain falls in these months', bn: 'বছরের বেশিরভাগ বৃষ্টি এই মাসগুলোতে' },
    hima: { en: 'Himalayan snowmelt', bn: 'হিমালয়ের বরফগলা পানি' }, megh: { en: 'Meghalaya’s hills, by Sylhet: among the wettest places on Earth', bn: 'সিলেটের পাশে মেঘালয়ের পাহাড়: পৃথিবীর সবচেয়ে বৃষ্টিবহুল স্থানগুলোর একটি' }, up: { en: 'most of the water falls outside Bangladesh, then flows in', bn: 'বেশিরভাগ পানি পড়ে বাংলাদেশের বাইরে, তারপর ভেতরে আসে' },
    flat: { en: 'most of the land is less than 10 m above the sea', bn: 'বেশিরভাগ জমি সমুদ্রপৃষ্ঠ থেকে ১০ মিটারেরও কম উঁচু' }, slow: { en: 'flat land drains slowly; high tides push water back', bn: 'সমতল জমি থেকে পানি ধীরে নামে; জোয়ার পানিকে পিছনে ঠেলে' },
    good: { en: 'normal floods: fresh silt for fields, fish in the paddies', bn: 'স্বাভাবিক বন্যা: জমিতে নতুন পলি, ধানক্ষেতে মাছ' }, bad: { en: '1998: about two-thirds of the country under water', bn: '১৯৯৮: দেশের প্রায় দুই-তৃতীয়াংশ পানির নিচে' },
    plinth: { en: 'raised homes', bn: 'উঁচু ভিটার বাড়ি' }, shelter: { en: 'flood shelters', bn: 'বন্যা আশ্রয়কেন্দ্র' }, warn: { en: 'early warnings', bn: 'আগাম সতর্কবার্তা' }, float: { en: 'floating gardens', bn: 'ভাসমান বাগান' },
    climate: { en: 'heavier rain and rising seas make planning ever more important', bn: 'ভারী বৃষ্টি আর সমুদ্রের উচ্চতা বৃদ্ধি পরিকল্পনাকে আরও জরুরি করছে' },
  };
  function build(g) {
    const S = {};
    for (const n of ['map', 'sky', 'xs', 'life', 'lbl']) S[n] = el('g', {}, g);
    S.sea = el('path', { d: 'M0 380 C200 360 300 400 420 410 C520 420 640 380 800 400 V450 H0 Z', fill: 'rgba(76,155,255,.22)' }, S.map);
    S.land = el('path', { d: BD, fill: 'rgba(63,163,107,.22)', stroke: '#5FA37A', 'stroke-width': 2, 'data-ask': 'floods in Bangladesh' }, S.map);
    S.flood = el('path', { d: BD, fill: WATER }, S.map);
    S.rivers = Object.entries(RIV).map(([k, d]) => ({ k, e: el('path', { d, fill: 'none', stroke: WATER, 'stroke-width': 6, 'stroke-linecap': 'round', 'data-ask': 'the rivers of Bangladesh' }, S.map) }));
    S.flowDots = Array.from({ length: 18 }, () => el('circle', { r: 3.5, fill: '#CFE6FF' }, S.map));
    S.mtns = el('path', { d: 'M150 70 L200 20 L240 60 L290 8 L340 58 L390 14 L440 62 L480 30 L520 70 Z', fill: '#5A5F6E' }, S.map);
    S.snow = el('path', { d: 'M193 27 L200 20 L207 27 Z M283 15 L290 8 L297 15 Z M383 21 L390 14 L397 21 Z M474 36 L480 30 L486 36 Z', fill: '#F4F4F6' }, S.map);
    S.hills = el('path', { d: 'M470 100 Q510 60 560 90 Q600 70 640 100 L640 120 L470 120 Z', fill: '#3F6B4E' }, S.map);
    S.clouds = Array.from({ length: 6 }, () => { const cg = el('g', {}, S.sky); for (const [dx, r] of [[-22, 18], [0, 26], [24, 19]]) el('circle', { cx: dx, cy: 0, r, fill: '#C9D3E6' }, cg); return cg; });
    S.rain = Array.from({ length: 50 }, () => el('line', { stroke: '#9CC8FF', 'stroke-width': 1.5 }, S.sky));
    S.winds = Array.from({ length: 5 }, () => el('path', { fill: 'none', stroke: C.cyan, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, S.sky));
    // cross-section: low land, a river channel, the sea
    S.ground = el('path', { d: 'M0 300 L140 292 L260 296 L330 300 L345 345 L405 345 L420 300 L560 296 L700 302 L800 312 V450 H0 Z', fill: '#4A3A2A' }, S.xs);
    S.water = el('path', { fill: 'rgba(76,155,255,.55)' }, S.xs);
    S.houseX = el('path', { d: 'M150 292 V262 L172 246 L194 262 V292 Z', fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2 }, S.xs);
    // living with floods
    const icon = (x, draw) => { const ig = el('g', {}, S.life); draw(ig, x); return ig; };
    S.icons = [
      icon(130, (ig, x) => { el('rect', { x: x - 50, y: 250, width: 100, height: 40, fill: '#6B5B4B' }, ig); el('path', { d: `M${x - 34} 250 V215 L${x} 190 L${x + 34} 215 V250 Z`, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2 }, ig); }),
      icon(310, (ig, x) => { for (const dx of [-40, -10, 20, 40]) el('rect', { x: x + dx - 4, y: 240, width: 8, height: 50, fill: '#9A9AA6' }, ig); el('rect', { x: x - 50, y: 180, width: 100, height: 60, rx: 6, fill: '#16161c', stroke: C.mint, 'stroke-width': 2 }, ig); }),
      icon(490, (ig, x) => { el('rect', { x: x - 24, y: 180, width: 48, height: 84, rx: 8, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2 }, ig); el('path', { d: `M${x} 200 L${x + 14} 230 H${x - 14} Z`, fill: C.yellow }, ig); }),
      icon(670, (ig, x) => { el('rect', { x: x - 55, y: 262, width: 110, height: 16, rx: 6, fill: '#8A6A4A' }, ig); for (const dx of [-35, -10, 15, 38]) el('path', { d: `M${x + dx} 262 C${x + dx - 10} 236 ${x + dx + 10} 230 ${x + dx} 214`, fill: 'none', stroke: '#5FE3B5', 'stroke-width': 3 }, ig); }),
    ];
    S.lifeWater = el('path', { d: 'M0 290 C200 282 400 298 800 286 V450 H0 Z', fill: 'rgba(76,155,255,.35)' }, S.life);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._mf || (g._mf = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    const mapOn = s <= 3 || s === 5;
    vis(S.map, mapOn ? 1 : 0);
    if (mapOn) {
      const swell = s === 0 ? 0.2 : s === 1 ? 0.2 : s === 2 ? 0.5 : s === 3 ? 0.8 : 1;
      S.rivers.forEach(r => set(r.e, { 'stroke-width': (5 + swell * 7).toFixed(1), opacity: s === 1 ? seg(u, 0.05, 0.25) : 1 }));
      set(S.flood, { opacity: s === 0 ? 0.25 * seg(u, 0.3, 0.5) : s === 5 && u > 0.5 ? 0.6 * seg(u, 0.55, 0.7) : s === 3 ? 0.15 * seg(u, 0.5, 0.9) : 0 });
      vis(S.mtns, s === 3 ? seg(u, 0.05, 0.15) : 0); vis(S.snow, s === 3 ? seg(u, 0.1, 0.2) : 0); vis(S.hills, s === 3 ? seg(u, 0.35, 0.45) : 0);
      S.flowDots.forEach((d, i) => { const r = S.rivers[i % 3].e; let pt = { x: -20, y: -20 }; try { const len = r.getTotalLength(); pt = r.getPointAtLength(((time * 60 + i * 47) % len)); } catch { } set(d, { cx: pt.x.toFixed(1), cy: pt.y.toFixed(1), opacity: s >= 1 && s <= 3 ? 0.9 : 0 }); });
      if (s === 0) { Ls.cap.show(T('intro'), 400, 30, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('sketch'), 790, 444, 0.6, { anchor: 'end', fill: C.dim }); Ls.b.show(T('bay'), 220, 420, 0.7, { anchor: 'middle', fill: '#9CC8FF' }); }
      if (s === 1) {
        Ls.a.show(T('jamuna'), 384, 40, seg(u, 0.1, 0.2), { anchor: 'end', fill: '#9CC8FF' }); Ls.b.show(T('padma'), 150, 212, seg(u, 0.2, 0.3), { fill: '#9CC8FF' }); Ls.c.show(T('meghna'), 560, 100, seg(u, 0.3, 0.4), { fill: '#9CC8FF' });
        Ls.cap.show(T('delta'), 620, 300, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.mint }); Ls.d.show(T('basin'), 400, 440, seg(u, 0.65, 0.75), { anchor: 'middle', fill: C.dim });
      }
      if (s === 3) { Ls.a.show(T('hima'), 335, 100, seg(u, 0.1, 0.2), { anchor: 'middle', fill: '#F4F4F6' }); Ls.b.show(T('megh'), 790, 160, seg(u, 0.4, 0.5), { anchor: 'end', fill: C.mint }); Ls.cap.show(T('up'), 400, 440, seg(u, 0.65, 0.75), { anchor: 'middle' }); }
      if (s === 5) { Ls.cap.show(T('good'), 400, 30, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('bad'), 400, 440, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.coral }); }
    }
    // step 2: the monsoon
    vis(S.sky, s === 2 ? 1 : 0);
    if (s === 2) {
      S.clouds.forEach((c, i) => set(c, { transform: `translate(${(280 + i * 60 + (s === 2 ? -120 + 120 * seg(u, 0, 0.5) : 0) + 8 * Math.sin(time + i)).toFixed(1)} ${(120 + (i % 3) * 40).toFixed(1)})`, opacity: s === 2 ? seg(u, 0.2, 0.4) : 0.6 }));
      S.rain.forEach((r, i) => { const x = 260 + (i * 37) % 320, y = 150 + ((time * 160 + i * 23) % 200); set(r, { x1: x, y1: y, x2: x - 4, y2: y + 12, opacity: s === 2 ? seg(u, 0.4, 0.5) * 0.8 : 0.6 }); });
      S.winds.forEach((w, i) => { const k = (time * 0.3 + i / 5) % 1, x = lerp(120, 380, k), y = lerp(440, 250, k) + i * 8; set(w, { d: `M${x} ${y} q20 -18 40 -14 q20 4 36 -14`, opacity: s === 2 ? Math.sin(k * Math.PI) * seg(u, 0.05, 0.15) : 0 }); });
      if (s === 2) { Ls.cap.show(T('monsoon'), 400, 30, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.cyan }); Ls.a.show(T('most'), 400, 440, seg(u, 0.5, 0.6), { anchor: 'middle' }); }
    }
    // step 4: flat and low
    vis(S.xs, s === 4 ? 1 : 0);
    if (s === 4) {
      const lvl = lerp(330, 282, ease(seg(u, 0.15, 0.8)));
      set(S.water, { d: `M0 ${Math.min(lvl, 300).toFixed(1)} H800 V450 H0 Z M0 ${lvl.toFixed(1)}` });
      set(S.water, { d: `M330 ${lvl.toFixed(1)} H420 V345 H345 Z M0 ${Math.max(lvl, 0).toFixed(1)} H${lvl < 300 ? 800 : 330} V${lvl < 300 ? 320 : lvl} H0 Z` });
      Ls.cap.show(T('flat'), 400, 60, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('slow'), 400, 400, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.dim });
    }
    // step 6: living with floods
    vis(S.life, s === 6 ? 1 : 0);
    if (s === 6) {
      S.icons.forEach((ic, i) => set(ic, { opacity: seg(u, 0.05 + i * 0.12, 0.15 + i * 0.12), transform: i === 3 ? `translate(0 ${(3 * Math.sin(time * 1.6)).toFixed(1)})` : '' }));
      [['plinth', 130], ['shelter', 310], ['warn', 490], ['float', 670]].forEach(([k, x], i) => Ls['abcd'[i]].show(T(k), x, 330, seg(u, 0.1 + i * 0.12, 0.2 + i * 0.12), { anchor: 'middle', fill: C.mint }));
      Ls.cap.show(T('climate'), 400, 80, seg(u, 0.65, 0.75), { anchor: 'middle' });
    }
  }
  Showcase.add({
    id: 'monsoon-floods',
    title: { en: 'Why Bangladesh floods in the monsoon', bn: 'বর্ষায় বাংলাদেশে বন্যা কেন হয়' },
    match: [/bangladesh.*flood|flood.*bangladesh|monsoon|why (does|do) .*flood/i, /বন্যা|বর্ষা.*(বন্যা|বৃষ্টি)|মৌসুমি বায়ু/],
    render,
    steps: [
      { min: 11, en: 'Bangladesh is one of the most flood-prone countries in the world. Even in a normal year, about a fifth of the land goes under water during the monsoon. Why?',
        bn: 'বাংলাদেশ পৃথিবীর সবচেয়ে বন্যাপ্রবণ দেশগুলোর একটি। সাধারণ বছরেও বর্ষায় প্রায় পাঁচ ভাগের এক ভাগ জমি পানির নিচে চলে যায়। কেন?' },
      { min: 13, en: 'Three great rivers meet here: the Ganges, called the Padma, the Brahmaputra, called the Jamuna, and the Meghna. Together they form the world’s largest delta, and they drain an area more than ten times the size of Bangladesh.',
        bn: 'তিনটি বিশাল নদী এখানে মিলেছে: গঙ্গা, যাকে বলে পদ্মা, ব্রহ্মপুত্র, যাকে বলে যমুনা, আর মেঘনা। মিলে তারা গড়েছে পৃথিবীর বৃহত্তম ব-দ্বীপ, আর তাদের অববাহিকা বাংলাদেশের আয়তনের দশ গুণেরও বেশি।' },
      { min: 12, en: 'From June to September, the monsoon winds blow in from the Bay of Bengal, loaded with moisture. They bring heavy rain, and most of the year’s rainfall arrives in these few months.',
        bn: 'জুন থেকে সেপ্টেম্বর পর্যন্ত মৌসুমি বায়ু বঙ্গোপসাগর থেকে আর্দ্রতা নিয়ে বয়ে আসে। এটি ভারী বৃষ্টি আনে, আর বছরের বেশিরভাগ বৃষ্টিই পড়ে এই কয়েক মাসে।' },
      { min: 13, en: 'But most of the water falls outside the country. Rain in the hills of India and Nepal, and snowmelt from the Himalayas, all flow down into Bangladesh. The hills of Meghalaya, next to Sylhet, are among the wettest places on Earth.',
        bn: 'কিন্তু বেশিরভাগ পানি পড়ে দেশের বাইরে। ভারত আর নেপালের পাহাড়ের বৃষ্টি, আর হিমালয়ের বরফগলা পানি, সব নেমে আসে বাংলাদেশে। সিলেটের পাশে মেঘালয়ের পাহাড় পৃথিবীর সবচেয়ে বৃষ্টিবহুল স্থানগুলোর একটি।' },
      { min: 12, en: 'And the land is low and flat. Most of the country is less than ten metres above the sea, so when the rivers overflow, the water spreads out widely and drains away slowly, while high tides push it back.',
        bn: 'আর জমি নিচু ও সমতল। দেশের বেশিরভাগ অংশ সমুদ্রপৃষ্ঠ থেকে দশ মিটারেরও কম উঁচু, তাই নদী উপচে পড়লে পানি অনেক দূর ছড়িয়ে যায় আর ধীরে ধীরে নামে, আর জোয়ার তাকে পেছনে ঠেলে দেয়।' },
      { min: 12, en: 'Not all floods are bad. Normal floods spread fresh, fertile silt over the fields and bring fish into the paddies. But extreme floods are disasters: in 1998, about two thirds of the country was under water.',
        bn: 'সব বন্যা খারাপ নয়। স্বাভাবিক বন্যা জমিতে নতুন উর্বর পলি ছড়িয়ে দেয় আর ধানক্ষেতে মাছ নিয়ে আসে। কিন্তু চরম বন্যা দুর্যোগ: উনিশশো আটানব্বই সালে দেশের প্রায় দুই-তৃতীয়াংশ পানির নিচে ছিল।' },
      { min: 12, en: 'People in Bangladesh have learned to live with floods: homes built on raised ground, flood shelters, early warnings by phone, and even floating gardens. With heavier rain and rising seas, this planning matters more than ever.',
        bn: 'বাংলাদেশের মানুষ বন্যার সাথে বাঁচতে শিখেছে: উঁচু ভিটায় তৈরি বাড়ি, বন্যা আশ্রয়কেন্দ্র, ফোনে আগাম সতর্কবার্তা, এমনকি ভাসমান বাগান। ভারী বৃষ্টি আর সমুদ্রের উচ্চতা বাড়ায় এই পরিকল্পনা এখন আগের চেয়ে বেশি জরুরি।' },
    ],
  });
})();
