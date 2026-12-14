/* Showcase: how World War One started. The great powers, the long causes (MAIN), the two alliances, the spark in
   Sarajevo, the week of declarations, the trenches, the cost, and how it ended. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, arrowPath, C } = Showcase.lib;
  const N = {
    gb: { x: 175, y: 120, r: 30, en: 'Britain', bn: 'ব্রিটেন', side: 'E' },
    fr: { x: 215, y: 240, r: 34, en: 'France', bn: 'ফ্রান্স', side: 'E' },
    be: { x: 285, y: 170, r: 14, en: 'Belgium', bn: 'বেলজিয়াম' },
    de: { x: 360, y: 160, r: 36, en: 'Germany', bn: 'জার্মানি', side: 'A' },
    ah: { x: 455, y: 240, r: 34, en: 'Austria-Hungary', bn: 'অস্ট্রিয়া-হাঙ্গেরি', side: 'A' },
    it: { x: 365, y: 330, r: 26, en: 'Italy', bn: 'ইতালি', side: 'A' },
    rs: { x: 520, y: 315, r: 14, en: 'Serbia', bn: 'সার্বিয়া' },
    ru: { x: 620, y: 140, r: 42, en: 'Russia', bn: 'রাশিয়া', side: 'E' },
    ot: { x: 640, y: 350, r: 30, en: 'Ottoman Empire', bn: 'অটোমান সাম্রাজ্য' },
    us: { x: 80, y: 330, r: 28, en: 'USA', bn: 'যুক্তরাষ্ট্র', side: 'E' },
  };
  const SJ = [488, 304];   // Sarajevo
  const FILL = { E: 'rgba(111,183,255,.15)', A: 'rgba(255,122,92,.15)' }, STROKE = { E: C.sky, A: C.coral };
  // the week of declarations: [from, to, when in the step, colour, nodes that join, day after 28 July, caption]
  const EV = [
    ['ah', 'rs', 0.12, C.coral, ['ah', 'rs'], 0, { en: '28 July: Austria-Hungary declares war on Serbia', bn: '২৮ জুলাই: অস্ট্রিয়া-হাঙ্গেরি সার্বিয়ার বিরুদ্ধে যুদ্ধ ঘোষণা করে' }],
    ['ru', 'rs', 0.27, C.sky, ['ru'], 2, { en: '30 July: Russia mobilises to protect Serbia', bn: '৩০ জুলাই: সার্বিয়াকে রক্ষায় রাশিয়া সেনা সমাবেশ করে' }],
    ['de', 'ru', 0.42, C.coral, ['de'], 4, { en: '1 August: Germany declares war on Russia', bn: '১ আগস্ট: জার্মানি রাশিয়ার বিরুদ্ধে যুদ্ধ ঘোষণা করে' }],
    ['de', 'fr', 0.55, C.coral, ['fr'], 6, { en: '3 August: Germany declares war on France', bn: '৩ আগস্ট: জার্মানি ফ্রান্সের বিরুদ্ধে যুদ্ধ ঘোষণা করে' }],
    ['de', 'be', 0.66, C.coral, ['be'], 7, { en: '4 August: Germany invades Belgium', bn: '৪ আগস্ট: জার্মানি বেলজিয়াম আক্রমণ করে' }],
    ['gb', 'de', 0.76, C.sky, ['gb'], 7, { en: '4 August: Britain declares war on Germany', bn: '৪ আগস্ট: ব্রিটেন জার্মানির বিরুদ্ধে যুদ্ধ ঘোষণা করে' }],
  ];
  const DAYS = [[0, { en: '28 Jul', bn: '২৮ জুলাই' }], [2, { en: '30 Jul', bn: '৩০ জুলাই' }], [4, { en: '1 Aug', bn: '১ আগস্ট' }], [6, { en: '3 Aug', bn: '৩ আগস্ট' }], [7, { en: '4 Aug', bn: '৪ আগস্ট' }]];
  const END = [   // the last step's captions: [when, caption, year on the timeline]
    [0.05, { en: '1917: the United States joins the Allies', bn: '১৯১৭: যুক্তরাষ্ট্র মিত্রপক্ষে যোগ দেয়' }, 1917.3],
    [0.22, { en: '1917–18: after its revolution, Russia leaves the war', bn: '১৯১৭–১৮: বিপ্লবের পর রাশিয়া যুদ্ধ ছেড়ে দেয়' }, 1917.9],
    [0.38, { en: '11 November 1918: the armistice, the guns fall silent', bn: '১১ নভেম্বর ১৯১৮: যুদ্ধবিরতি, কামান থেমে যায়' }, 1918.86],
    [0.52, { en: '1919: the Treaty of Versailles punishes Germany', bn: '১৯১৯: ভার্সাই চুক্তি জার্মানিকে শাস্তি দেয়' }, 1919.5],
    [0.66, { en: 'Four empires collapse: German, Austro-Hungarian, Russian, Ottoman', bn: 'চারটি সাম্রাজ্য ভেঙে পড়ে: জার্মান, অস্ট্রো-হাঙ্গেরীয়, রুশ, অটোমান' }, null],
    [0.82, { en: '…and the anger it leaves helps lead to World War II', bn: '…আর রেখে যাওয়া ক্ষোভ দ্বিতীয় বিশ্বযুদ্ধের পথ তৈরি করে' }, null],
  ];
  const CARDS = [
    ['M', C.coral, { en: 'Militarism', bn: 'সামরিকবাদ' }, { en: ['bigger armies', 'and navies'], bn: ['বড় সেনা আর', 'নৌবাহিনী গড়া'] }],
    ['A', C.sky, { en: 'Alliances', bn: 'জোট' }, { en: ['promises to fight', 'for each other'], bn: ['একে অপরের হয়ে', 'লড়ার প্রতিশ্রুতি'] }],
    ['I', C.yellow, { en: 'Imperialism', bn: 'সাম্রাজ্যবাদ' }, { en: ['rivalry over', 'empires and colonies'], bn: ['সাম্রাজ্য আর', 'উপনিবেশের লড়াই'] }],
    ['N', C.violet, { en: 'Nationalism', bn: 'জাতীয়তাবাদ' }, { en: ['fierce pride in', 'your own nation'], bn: ['নিজের জাতি নিয়ে', 'তীব্র গর্ব'] }],
  ];
  const WEAPONS = [{ en: 'machine guns', bn: 'মেশিনগান' }, { en: 'heavy artillery', bn: 'ভারী কামান' }, { en: 'poison gas', bn: 'বিষাক্ত গ্যাস' }, { en: 'tanks', bn: 'ট্যাংক' }, { en: 'aircraft', bn: 'বিমান' }];
  const L = {
    europe: { en: 'Europe, 1914', bn: 'ইউরোপ, ১৯১৪' }, rivals: { en: 'rivalries and distrust', bn: 'প্রতিদ্বন্দ্বিতা আর অবিশ্বাস' },
    ent: { en: '● Triple Entente: France, Russia, Britain', bn: '● ত্রিশক্তি আঁতাত: ফ্রান্স, রাশিয়া, ব্রিটেন' },
    all: { en: '● Triple Alliance: Germany, Austria-Hungary, Italy', bn: '● ত্রিশক্তি মৈত্রী: জার্মানি, অস্ট্রিয়া-হাঙ্গেরি, ইতালি' },
    sj: { en: 'Sarajevo, 28 June 1914', bn: 'সারায়েভো, ২৮ জুন ১৯১৪' },
    shot: { en: 'Archduke Franz Ferdinand, heir to Austria-Hungary, is assassinated', bn: 'অস্ট্রিয়া-হাঙ্গেরির উত্তরাধিকারী আর্চডিউক ফ্রানৎস ফার্দিনান্দ নিহত' },
    blame: { en: 'Austria-Hungary blames Serbia', bn: 'অস্ট্রিয়া-হাঙ্গেরি সার্বিয়াকে দায়ী করে' },
    week: { en: 'Within a week, Europe is at war', bn: 'এক সপ্তাহের মধ্যেই ইউরোপ যুদ্ধে' },
    plan: { en: 'Schlieffen Plan', bn: 'শ্লিফেন পরিকল্পনা' }, marne: { en: 'Battle of the Marne, Sept 1914', bn: 'মার্নের যুদ্ধ, সেপ্টেম্বর ১৯১৪' },
    front: { en: 'Western Front: trenches from the North Sea to Switzerland', bn: 'পশ্চিম রণাঙ্গন: উত্তর সাগর থেকে সুইজারল্যান্ড পর্যন্ত পরিখা' },
    dead: { en: '≈ 9 million soldiers killed', bn: '≈ ৯০ লাখ সৈন্য নিহত' }, dot: { en: 'each dot = 100,000 soldiers', bn: 'প্রতিটি বিন্দু = ১ লাখ সৈন্য' },
    newwar: { en: 'industrial war', bn: 'যান্ত্রিক যুদ্ধ' },
  };

  function build(g) {
    const S = {}, uid = 'ww' + Math.random().toString(36).slice(2, 7);
    const defs = el('defs', {}, g), pat = el('pattern', { id: uid, width: 24, height: 24, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 12, cy: 12, r: 1, fill: 'rgba(255,255,255,.08)' }, pat);
    el('rect', { x: 0, y: 0, width: 800, height: 450 }, el('clipPath', { id: uid + 'c' }, defs));
    S.map = el('g', {}, el('g', { 'clip-path': `url(#${uid}c)` }, g));   // the zoom must not spill outside the frame
    el('rect', { x: -400, y: -300, width: 1600, height: 1050, fill: `url(#${uid})` }, S.map);
    S.riv = [['gb', 'de'], ['fr', 'de'], ['ru', 'ah']].map(() => el('line', { stroke: C.orange, 'stroke-width': 1.6, 'stroke-dasharray': '5 6' }, S.map));
    S.ally = [['gb', 'fr'], ['fr', 'ru'], ['ru', 'gb'], ['de', 'ah'], ['ah', 'it'], ['it', 'de']].map(([a]) => el('path', { fill: 'none', stroke: STROKE[N[a].side], 'stroke-width': 2.5, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.map));
    S.arrows = EV.map(e => el('path', { fill: 'none', stroke: e[3], 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': e[0] === 'ru' ? '7 5' : 'none' }, S.map));
    S.blame = el('path', { fill: 'none', stroke: C.coral, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round' }, S.map);
    S.nodes = {};
    for (const k in N) {
      const n = N[k], ng = el('g', { 'data-ask': `${n.en} in World War One` }, S.map);
      const glow = el('circle', { cx: n.x, cy: n.y, fill: 'none', stroke: C.orange, 'stroke-width': 2 }, ng);
      const c = el('circle', { cx: n.x, cy: n.y, r: n.r, 'stroke-width': 2 }, ng);
      const t = el('text', { x: n.x, y: n.y + n.r + 16, 'text-anchor': 'middle', class: 'sc-lbl sm' }, ng);
      S.nodes[k] = { g: ng, glow, c, t };
    }
    S.sj = el('g', { 'data-ask': 'the assassination in Sarajevo' }, S.map);
    S.flash = el('circle', { cx: SJ[0], cy: SJ[1], fill: 'none', stroke: C.yellow, 'stroke-width': 2 }, S.sj);
    el('circle', { cx: SJ[0], cy: SJ[1], r: 4, fill: C.yellow }, S.sj);
    // the Schlieffen sweep, the halt at the Marne, the line of trenches
    S.schl = el('path', { d: 'M332 150 Q292 152 278 186 Q266 208 248 210', fill: 'none', stroke: C.coral, 'stroke-width': 6, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'data-ask': 'the Schlieffen Plan' }, S.map);
    S.halt = el('path', { d: 'M236 192 L252 222', stroke: C.mint, 'stroke-width': 6, 'stroke-linecap': 'round' }, S.map);
    let tp = '';
    const P = [[262, 112], [274, 168], [292, 214], [302, 258], [318, 292]];
    for (let i = 0; i < P.length - 1; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
      for (let k = 0; k < 8; k++) { const f = k / 8, z = k % 2 ? 4 : -4; tp += `${tp ? 'L' : 'M'}${(x1 + dx * f + nx * z).toFixed(1)} ${(y1 + dy * f + ny * z).toFixed(1)}`; }
    }
    tp += `L${P[P.length - 1].join(' ')}`;
    S.trench = el('path', { d: tp, fill: 'none', stroke: '#C9A26B', 'stroke-width': 3, 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1', 'data-ask': 'trench warfare' }, S.map);
    // the four long causes
    S.cards = CARDS.map(([ch, col], k) => {
      const cg = el('g', { 'data-ask': 'the MAIN causes of World War One' }, g), x = 52 + k * 178;
      el('rect', { x, y: 110, width: 160, height: 200, rx: 16, fill: '#121216', stroke: col, 'stroke-opacity': 0.5, 'stroke-width': 1.5 }, cg);
      el('text', { x: x + 80, y: 186, 'text-anchor': 'middle', class: 'sc-serif', fill: col, style: 'font-size:64px' }, cg).textContent = ch;
      const w = el('text', { x: x + 80, y: 232, 'text-anchor': 'middle', class: 'sc-lbl lg', fill: C.ink }, cg);
      const d1 = el('text', { x: x + 80, y: 262, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, cg);
      const d2 = el('text', { x: x + 80, y: 280, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, cg);
      return { cg, w, d1, d2 };
    });
    // the cost: weapons and the dots
    S.chips = WEAPONS.map((_, k) => {
      const cg = el('g', {}, g);
      el('rect', { x: 56, y: 104 + k * 46, width: 196, height: 34, rx: 17, fill: 'rgba(255,93,93,.08)', stroke: 'rgba(255,93,93,.45)' }, cg);
      const t = el('text', { x: 154, y: 126 + k * 46, 'text-anchor': 'middle', class: 'sc-lbl', fill: C.ink }, cg);
      return { cg, t };
    });
    S.dots = el('g', { 'data-ask': 'the human cost of World War One' }, g);
    S.dotList = Array.from({ length: 90 }, (_, i) => el('circle', { cx: 330 + (i % 15) * 27, cy: 118 + Math.floor(i / 15) * 27, r: 9 }, S.dots));
    // a timeline along the top
    S.tl = el('g', {}, g);
    S.tlLine = el('line', { y1: 46, y2: 46, stroke: 'rgba(255,255,255,.25)', 'stroke-width': 1.5 }, S.tl);
    S.tlDots = Array.from({ length: 8 }, () => el('circle', { cy: 46, r: 5 }, S.tl));
    S.tlTxt = Array.from({ length: 8 }, () => el('text', { y: 30, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, S.tl));
    S.lbl = el('g', {}, g);
    S.L = {};
    for (const n of ['a', 'b', 'c', 'd']) S.L[n] = label(S.lbl);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const show = (e, on) => set(e, { opacity: on, display: on > 0.01 ? 'inline' : 'none' });
  const edge = (a, b, ga = 4, gb = 8) => {
    const A = N[a], B = N[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
    return [A.x + dx / d * (A.r + ga), A.y + dy / d * (A.r + ga), B.x - dx / d * (B.r + gb), B.y - dy / d * (B.r + gb)];
  };
  const arrowTo = (a, b, p) => { const [x1, y1, x2, y2] = edge(a, b); return p > 0.01 ? arrowPath(x1, y1, lerp(x1, x2, p), lerp(y1, y2, p), 10) : 'M0 0'; };

  function render(g, s, u, info) {
    const S = g._ww || (g._ww = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    for (const n in Ls) Ls[n].show('', 0, 0, 0);
    // the map: dimmed behind the cards (1) and the dots (6), zoomed into Sarajevo (3)
    show(S.map, s === 1 ? 0.18 : s === 6 ? 0.12 : 1);
    const z = s === 3 ? ease(seg(u, 0.04, 0.28)) * (1 - ease(seg(u, 0.86, 1))) : 0, k = 1 + 0.7 * z;
    set(S.map, { transform: `translate(${lerp(SJ[0], 400, z).toFixed(1)} ${lerp(SJ[1], 225, z).toFixed(1)}) scale(${k.toFixed(3)}) translate(${-SJ[0]} ${-SJ[1]})` });
    // who is at war, and when
    const warAt = {};
    if (s === 4) EV.forEach(e => { if (u > e[2]) e[4].forEach(n => { warAt[n] = seg(u, e[2], e[2] + 0.06); }); });
    if (s === 5 || s === 6 || (s === 7 && u < 0.38)) for (const n of ['ah', 'rs', 'ru', 'de', 'fr', 'be', 'gb']) warAt[n] = s === 7 ? 1 - seg(u, 0.3, 0.38) : 1;
    const collapse = s === 7 ? seg(u, 0.66, 0.74) : 0;
    let i = 0;
    for (const key in N) {
      const n = N[key], o = S.nodes[key];
      let on = 1;
      if (s === 0) on = seg(u, 0.03 + i * 0.05, 0.12 + i * 0.05);
      if (s === 5 && !['gb', 'fr', 'be', 'de'].includes(key)) on = 0.3;
      if (s === 4 && key === 'it') on = 0.35;   // Italy stayed out in 1914
      if (key === 'us') on = s === 7 ? seg(u, 0.05, 0.14) : 0;
      const camp = n.side && s >= 2 && !(s >= 4 && key === 'it') ? (s === 2 ? seg(u, 0.12, 0.3) : 1) : 0;
      let stroke = camp > 0.5 ? STROKE[n.side] : 'rgba(255,255,255,.35)', fill = camp > 0.5 ? FILL[n.side] : 'rgba(255,255,255,.04)', dash = 'none';
      if (s === 7 && key === 'ru' && u > 0.22) { stroke = C.dim; fill = 'rgba(255,255,255,.03)'; dash = '3 5'; }
      if (collapse > 0 && ['de', 'ah', 'ru', 'ot'].includes(key)) { dash = '3 6'; on = Math.min(on, 1 - 0.45 * collapse); }
      show(o.g, on);
      set(o.c, { stroke, fill, 'stroke-dasharray': dash });
      const nm = n[lang] || n.en; if (o.t.textContent !== nm) o.t.textContent = nm;
      set(o.t, { fill: camp > 0.5 ? STROKE[n.side] : '#C9C9D1' });
      const w = warAt[key] || 0;
      set(o.glow, { r: (n.r + 7 + 2 * Math.sin(time * 5 + i)).toFixed(1), opacity: 0.75 * w });
      i++;
    }
    // step 0: rivalries
    [['gb', 'de'], ['fr', 'de'], ['ru', 'ah']].forEach(([a, b], j) => {
      const [x1, y1, x2, y2] = edge(a, b, 4, 4);
      set(S.riv[j], { x1, y1, x2, y2, 'stroke-dashoffset': (-time * 12) % 11 }); show(S.riv[j], s === 0 ? seg(u, 0.55 + j * 0.06, 0.65 + j * 0.06) * 0.8 : 0);
    });
    if (s === 0) { Ls.a.show(T('europe'), 40, 50, seg(u, 0.02, 0.12), {}); Ls.cap.show(T('rivals'), 400, 432, seg(u, 0.62, 0.74), { anchor: 'middle', fill: C.orange }); }
    // step 1: MAIN
    S.cards.forEach((c, j) => {
      show(c.cg, s === 1 ? seg(u, 0.14 + j * 0.18, 0.22 + j * 0.18) : 0);
      set(c.cg, { transform: `translate(0 ${s === 1 ? (1 - ease(seg(u, 0.14 + j * 0.18, 0.24 + j * 0.18))) * 16 : 0})` });
      const [, , w, d] = CARDS[j], dd = d[lang] || d.en;
      if (c.w.textContent !== tr(w, lang)) { c.w.textContent = tr(w, lang); c.d1.textContent = dd[0]; c.d2.textContent = dd[1]; }
    });
    // step 2: two camps
    [['gb', 'fr'], ['fr', 'ru'], ['ru', 'gb'], ['de', 'ah'], ['ah', 'it'], ['it', 'de']].forEach(([a, b], j) => {
      const [x1, y1, x2, y2] = edge(a, b, 3, 3);
      const on = s === 2 || s === 3 ? 1 : 0, p = s === 2 ? ease(seg(u, j < 3 ? 0.45 : 0.25, j < 3 ? 0.65 : 0.45)) : 1;
      set(S.ally[j], { d: j === 2 ? `M${x2} ${y2 - 10}Q400 30 ${x1} ${y1 - 10}` : `M${x1} ${y1}L${x2} ${y2}`, 'stroke-dashoffset': 1 - p }); show(S.ally[j], on * (s === 3 ? 0.35 : 0.85));   // Russia–Britain arcs over Germany
    });
    if (s === 2) { Ls.b.show(T('all'), 40, 410, seg(u, 0.25, 0.35), { fill: C.coral }); Ls.c.show(T('ent'), 40, 434, seg(u, 0.45, 0.55), { fill: C.sky }); }
    // step 3: Sarajevo
    show(S.sj, s === 3 ? seg(u, 0.12, 0.2) : 0);
    if (s === 3) {
      const ph = (time * 0.9) % 1; set(S.flash, { r: 4 + ph * 26, opacity: (1 - ph) * seg(u, 0.25, 0.3) });
      Ls.a.show(T('sj'), lerp(SJ[0], 400, z) - 14, lerp(SJ[1], 225, z) + 34, seg(u, 0.15, 0.24) * (1 - seg(u, 0.84, 0.9)), { fill: C.yellow, anchor: 'end' });
      Ls.cap.show(T(u < 0.62 ? 'shot' : 'blame'), 400, 432, u < 0.62 ? seg(u, 0.3, 0.38) : seg(u, 0.62, 0.68), { anchor: 'middle', fill: u < 0.62 ? C.ink : C.coral });
    }
    set(S.blame, { d: s === 3 ? arrowTo('ah', 'rs', ease(seg(u, 0.64, 0.78))) : 'M0 0' }); show(S.blame, s === 3 ? 1 : 0);
    // step 4: the week of declarations
    EV.forEach((e, j) => { const p = s === 4 ? ease(seg(u, e[2], e[2] + 0.07)) : s === 5 ? 0 : 0; set(S.arrows[j], { d: arrowTo(e[0], e[1], p) }); show(S.arrows[j], s === 4 ? 1 : 0); });
    // the timeline
    const tlOn = s === 4 ? seg(u, 0.03, 0.1) : s === 7 ? seg(u, 0, 0.06) : 0;
    show(S.tl, tlOn);
    if (s === 4) {
      const X = d => 150 + d * 500 / 7;
      set(S.tlLine, { x1: 140, x2: 660 });
      S.tlTxt.forEach((t, j) => { const d = DAYS[j]; if (!d) { set(t, { opacity: 0 }); return; } const txt = tr(d[1], lang); if (t.textContent !== txt) t.textContent = txt; set(t, { x: X(d[0]), opacity: 1, fill: C.dim }); });
      S.tlDots.forEach((c, j) => { const d = DAYS[j]; if (!d) { set(c, { opacity: 0 }); return; } const lit = EV.some(e => e[5] === d[0] && u > e[2]); set(c, { cx: X(d[0]), opacity: 1, fill: lit ? C.orange : 'rgba(255,255,255,.25)' }); });
      let cap = null, at = 0; EV.forEach(e => { if (u > e[2]) { cap = e[6]; at = e[2]; } });
      if (u > 0.88) Ls.cap.show(T('week'), 400, 432, seg(u, 0.88, 0.92), { anchor: 'middle', fill: C.orange });
      else if (cap) Ls.cap.show(tr(cap, lang), 400, 432, seg(u, at, at + 0.03), { anchor: 'middle' });
    }
    if (s === 7) {
      const X = y => 140 + (y - 1914) * 100;
      set(S.tlLine, { x1: 130, x2: 700 });
      S.tlTxt.forEach((t, j) => { if (j > 5) { set(t, { opacity: 0 }); return; } const txt = lang === 'bn' ? String(1914 + j).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(1914 + j); if (t.textContent !== txt) t.textContent = txt; set(t, { x: X(1914 + j), opacity: 1 }); });
      const evs = END.filter(e => e[2]);
      S.tlDots.forEach((c, j) => { const e = evs[j]; if (!e) { set(c, { opacity: 0 }); return; } set(c, { cx: X(e[2]), opacity: 1, fill: u > e[0] ? (j < 1 ? C.sky : j < 2 ? C.dim : j < 3 ? C.mint : C.coral) : 'rgba(255,255,255,.25)' }); });
      let cap = null, at = 0; END.forEach(e => { if (u > e[0]) { cap = e[1]; at = e[0]; } });
      if (cap) Ls.cap.show(tr(cap, lang), 400, 432, seg(u, at, at + 0.03), { anchor: 'middle', fill: at > 0.8 ? C.coral : C.ink });
    }
    // step 5: the Schlieffen Plan and the trenches
    show(S.schl, s === 5 ? 1 : 0); set(S.schl, { 'stroke-dashoffset': s === 5 ? 1 - ease(seg(u, 0.08, 0.32)) : 1 });
    show(S.halt, s === 5 ? seg(u, 0.4, 0.46) : 0);
    show(S.trench, s >= 5 && s <= 6 ? 1 : 0); set(S.trench, { 'stroke-dashoffset': s === 5 ? 1 - ease(seg(u, 0.55, 0.85)) : 0 });
    if (s === 5) {
      Ls.a.show(T('plan'), 396, 104, seg(u, 0.1, 0.2), { fill: C.coral });
      Ls.b.show(T('marne'), 215, 316, seg(u, 0.42, 0.5), { anchor: 'middle', fill: C.mint });
      Ls.cap.show(T('front'), 400, 432, seg(u, 0.7, 0.8), { anchor: 'middle', fill: '#E2C08D' });
    }
    // step 6: the cost
    S.chips.forEach((c, j) => { show(c.cg, s === 6 ? seg(u, 0.05 + j * 0.06, 0.1 + j * 0.06) : 0); const txt = tr(WEAPONS[j], lang); if (c.t.textContent !== txt) c.t.textContent = txt; });
    show(S.dots, s === 6 ? 1 : 0);
    const nd = s === 6 ? Math.round(90 * ease(seg(u, 0.4, 0.85))) : 0;
    S.dotList.forEach((d, j) => set(d, { fill: j < nd ? C.red : 'rgba(255,255,255,.07)', opacity: j < nd ? 0.9 : 1 }));
    if (s === 6) {
      Ls.a.show(T('newwar'), 154, 84, seg(u, 0.05, 0.12), { anchor: 'middle', fill: C.dim });
      Ls.cap.show(T('dead'), 519, 316, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.red });
      Ls.b.show(T('dot'), 519, 342, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.dim });
    }
  }

  Showcase.add({
    id: 'world-war-one',
    title: { en: 'How World War One began', bn: 'প্রথম বিশ্বযুদ্ধ কীভাবে শুরু হলো' },
    match: [/world\s*war\s*(i|1|one)\b(?!i)/i, /\bww\s*(1|i)\b(?!i)/i, /first world war|great war/i, /প্রথম বিশ্বযুদ্ধ/],
    render,
    steps: [
      { min: 12, en: 'In 1914, Europe was dominated by a few great powers: Britain, France, Germany, Austria-Hungary and Russia, with Italy and the Ottoman Empire on the edges. They competed for colonies, trade and prestige, and they did not trust one another.',
        bn: 'উনিশশো চোদ্দ সালে ইউরোপে আধিপত্য ছিল কয়েকটি বড় শক্তির: ব্রিটেন, ফ্রান্স, জার্মানি, অস্ট্রিয়া-হাঙ্গেরি আর রাশিয়া, সঙ্গে প্রান্তে ইতালি আর অটোমান সাম্রাজ্য। তারা উপনিবেশ, বাণিজ্য আর মর্যাদা নিয়ে প্রতিযোগিতা করত, আর কেউ কাউকে বিশ্বাস করত না।' },
      { min: 14, en: 'Historians often sum up the deeper causes with four letters, M A I N. Militarism: the race to build bigger armies and navies. Alliances: promises to fight for each other. Imperialism: rivalry over empires. And Nationalism: fierce pride in your own nation.',
        bn: 'ইতিহাসবিদরা প্রায়ই গভীর কারণগুলোকে চারটি অক্ষরে প্রকাশ করেন: এম, এ, আই, এন। সামরিকবাদ: বড় সেনাবাহিনী আর নৌবাহিনী গড়ার প্রতিযোগিতা। জোট: একে অপরের হয়ে যুদ্ধ করার প্রতিশ্রুতি। সাম্রাজ্যবাদ: সাম্রাজ্য নিয়ে প্রতিদ্বন্দ্বিতা। আর জাতীয়তাবাদ: নিজের জাতি নিয়ে তীব্র গর্ব।' },
      { min: 12, en: 'By 1914, Europe had split into two armed camps. Germany, Austria-Hungary and Italy formed the Triple Alliance. France, Russia and Britain drew together in the Triple Entente. A war between any two could pull in all the others.',
        bn: 'উনিশশো চোদ্দ সালের মধ্যে ইউরোপ দুটি সশস্ত্র শিবিরে ভাগ হয়ে গিয়েছিল। জার্মানি, অস্ট্রিয়া-হাঙ্গেরি আর ইতালি মিলে গড়েছিল ত্রিশক্তি মৈত্রী। ফ্রান্স, রাশিয়া আর ব্রিটেন কাছাকাছি এসে গড়েছিল ত্রিশক্তি আঁতাত। যেকোনো দুই দেশের যুদ্ধ বাকি সবাইকে টেনে আনতে পারত।' },
      { min: 13, en: 'The spark came on the twenty-eighth of June, 1914, in Sarajevo. Archduke Franz Ferdinand, heir to the throne of Austria-Hungary, was shot dead by Gavrilo Princip, a young Bosnian Serb nationalist. Austria-Hungary blamed Serbia.',
        bn: 'স্ফুলিঙ্গটি জ্বলে উঠল উনিশশো চোদ্দ সালের আঠাশে জুন, সারায়েভোতে। অস্ট্রিয়া-হাঙ্গেরির সিংহাসনের উত্তরাধিকারী আর্চডিউক ফ্রানৎস ফার্দিনান্দকে গুলি করে হত্যা করেন গাভরিলো প্রিন্সিপ, এক তরুণ বসনীয় সার্ব জাতীয়তাবাদী। অস্ট্রিয়া-হাঙ্গেরি এর জন্য সার্বিয়াকে দায়ী করল।' },
      { min: 18, en: 'Then the alliances fell like dominoes. Austria-Hungary declared war on Serbia on the twenty-eighth of July. Russia mobilised to protect Serbia. Germany declared war on Russia on the first of August, and on France two days later. When Germany invaded Belgium, Britain declared war on the fourth of August. Within a week, Europe was at war.',
        bn: 'এরপর জোটগুলো ডমিনোর মতো একে একে পড়তে লাগল। আঠাশে জুলাই অস্ট্রিয়া-হাঙ্গেরি সার্বিয়ার বিরুদ্ধে যুদ্ধ ঘোষণা করল। সার্বিয়াকে রক্ষা করতে রাশিয়া সেনা সমাবেশ শুরু করল। পয়লা আগস্ট জার্মানি রাশিয়ার বিরুদ্ধে যুদ্ধ ঘোষণা করল, আর দুদিন পরে ফ্রান্সের বিরুদ্ধে। জার্মানি বেলজিয়াম আক্রমণ করলে চৌঠা আগস্ট ব্রিটেন যুদ্ধ ঘোষণা করল। এক সপ্তাহের মধ্যেই গোটা ইউরোপ যুদ্ধে জড়িয়ে পড়ল।' },
      { min: 14, en: 'Germany’s Schlieffen Plan was to knock out France quickly by sweeping through Belgium, then turn to face Russia. But the advance was stopped at the Battle of the Marne in September 1914. Both sides dug in, and a line of trenches soon stretched from the North Sea to Switzerland.',
        bn: 'জার্মানির শ্লিফেন পরিকল্পনা ছিল বেলজিয়ামের ভেতর দিয়ে এগিয়ে দ্রুত ফ্রান্সকে হারানো, তারপর রাশিয়ার দিকে ফেরা। কিন্তু উনিশশো চোদ্দ সালের সেপ্টেম্বরে মার্নের যুদ্ধে সেই অগ্রযাত্রা থেমে গেল। দুই পক্ষই পরিখা খুঁড়ে বসল, আর শিগগিরই পরিখার সারি উত্তর সাগর থেকে সুইজারল্যান্ড পর্যন্ত ছড়িয়ে পড়ল।' },
      { min: 13, en: 'This was a new kind of war. Machine guns, heavy artillery, poison gas, tanks and aircraft made it industrial and deadly. Each dot here stands for one hundred thousand soldiers: around nine million were killed, and many more were wounded.',
        bn: 'এটি ছিল এক নতুন ধরনের যুদ্ধ। মেশিনগান, ভারী কামান, বিষাক্ত গ্যাস, ট্যাংক আর বিমান একে করে তুলেছিল যান্ত্রিক আর ভয়ংকর প্রাণঘাতী। এখানে প্রতিটি বিন্দু এক লাখ সৈন্যের সমান: প্রায় নব্বই লাখ সৈন্য নিহত হয়েছিল, আর আহত হয়েছিল আরও অনেক বেশি।' },
      { min: 17, en: 'In 1917 the United States joined the Allies, and after its revolution, Russia left the war. Worn out, Germany agreed to an armistice on the eleventh of November, 1918. The Treaty of Versailles punished Germany harshly, four empires collapsed, and the anger left behind helped lead to the Second World War.',
        bn: 'উনিশশো সতেরো সালে যুক্তরাষ্ট্র মিত্রপক্ষে যোগ দিল, আর বিপ্লবের পর রাশিয়া যুদ্ধ থেকে সরে গেল। ক্লান্ত জার্মানি উনিশশো আঠারো সালের এগারোই নভেম্বর যুদ্ধবিরতিতে রাজি হলো। ভার্সাই চুক্তি জার্মানিকে কঠোর শাস্তি দিল, চারটি সাম্রাজ্য ভেঙে পড়ল, আর রেখে যাওয়া ক্ষোভ দ্বিতীয় বিশ্বযুদ্ধের পথ তৈরি করতে সাহায্য করল।' },
    ],
  });
})();
