/* Showcase: the 1952 Language Movement (ভাষা আন্দোলন): why Bangla needed defending, 21 February, and Mother Language Day. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const RED = '#E5484D', GREEN = '#1F9D6A';
  const L = {
    west: { en: 'West Pakistan', bn: 'পশ্চিম পাকিস্তান' }, east: { en: 'East Pakistan (today Bangladesh)', bn: 'পূর্ব পাকিস্তান (আজকের বাংলাদেশ)' }, india: { en: 'India', bn: 'ভারত' },
    km: { en: '≈ 1,600 km apart', bn: '≈ ১,৬০০ কিমি দূরে' }, y47: { en: '1947', bn: '১৯৪৭' },
    bangla: { en: 'Bangla: mother tongue of more than half (≈ 54%)', bn: 'বাংলা: অর্ধেকের বেশি মানুষের মাতৃভাষা (≈ ৫৪%)' }, urdu: { en: 'Urdu: ≈ 7%', bn: 'উর্দু: ≈ ৭%' },
    quote: { en: '“The State Language of Pakistan is going to be Urdu and no other language.”', bn: '“পাকিস্তানের রাষ্ট্রভাষা হবে উর্দু, অন্য কোনো ভাষা নয়।”' },
    who: { en: 'Muhammad Ali Jinnah, Dhaka, March 1948', bn: 'মুহম্মদ আলী জিন্নাহ, ঢাকা, মার্চ ১৯৪৮' },
    slogan: { en: 'রাষ্ট্রভাষা বাংলা চাই', bn: 'রাষ্ট্রভাষা বাংলা চাই' }, sloganT: { en: '“We want Bangla as a state language”', bn: 'ছাত্রদের দাবি' },
    t1: { en: 'Mar 1948: “only Urdu”', bn: 'মার্চ ১৯৪৮: “শুধু উর্দু”' }, t2: { en: 'Jan 1952: said again', bn: 'জানু ১৯৫২: আবার ঘোষণা' }, t3: { en: '20 Feb: gatherings banned (Section 144)', bn: '২০ ফেব্রু: সমাবেশ নিষিদ্ধ (১৪৪ ধারা)' }, t4: { en: '21 Feb: strike day', bn: '২১ ফেব্রু: হরতাল' },
    du: { en: 'Dhaka University', bn: 'ঢাকা বিশ্ববিদ্যালয়' }, dmc: { en: 'Dhaka Medical College', bn: 'ঢাকা মেডিকেল কলেজ' }, ban: { en: 'Section 144: no gatherings', bn: '১৪৪ ধারা: সমাবেশ নিষেধ' },
    broke: { en: 'students break the ban in small groups', bn: 'ছাত্ররা ছোট ছোট দলে ১৪৪ ধারা ভাঙে' }, fire: { en: 'police open fire', bn: 'পুলিশের গুলি' },
    day: { en: '21 February 1952', bn: '২১ ফেব্রুয়ারি ১৯৫২' },
    names: { en: ['Abul Barkat', 'Rafiquddin Ahmed', 'Abdul Jabbar', 'Abdus Salam', 'Shafiur Rahman'], bn: ['আবুল বরকত', 'রফিকউদ্দিন আহমদ', 'আবদুল জব্বার', 'আবদুস সালাম', 'শফিউর রহমান'] },
    minar: { en: 'Shaheed Minar: the Martyrs’ Monument', bn: 'শহীদ মিনার' }, feri: { en: 'Prabhat Feri: barefoot at dawn, with flowers', bn: 'প্রভাতফেরি: ভোরে খালি পায়ে, ফুল হাতে' },
    y56: { en: '1956: Bangla becomes a state language', bn: '১৯৫৬: বাংলা রাষ্ট্রভাষার স্বীকৃতি পায়' }, y71: { en: '1971: Bangladesh becomes independent', bn: '১৯৭১: বাংলাদেশ স্বাধীন হয়' }, y52: { en: '1952', bn: '১৯৫২' },
    unesco: { en: '1999: UNESCO declares 21 February International Mother Language Day', bn: '১৯৯৯: ইউনেস্কো ২১ ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস ঘোষণা করে' },
  };
  const WORDS = ['language', 'langue', 'Sprache', 'lengua', '語言', '言語', 'भाषा', 'لغة', 'язык', 'bahasa', 'lugha', 'γλώσσα', 'dil', 'idioma'];
  function build(g) {
    const S = {};
    for (const n of ['map', 'quote', 'line', 'dhaka', 'minar', 'world', 'lbl']) S[n] = el('g', {}, g);
    // a simple map (shapes are only a sketch)
    S.india = el('path', { d: 'M215 150 L330 118 L470 158 L560 196 L572 262 L520 300 L432 330 L362 418 L322 398 L292 318 L232 232 Z', fill: 'rgba(255,255,255,.06)', stroke: 'rgba(255,255,255,.2)' }, S.map);
    S.wp = el('path', { d: 'M70 142 L150 108 L215 150 L232 232 L192 300 L122 312 L88 252 Z', fill: 'rgba(255,255,255,.12)', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 1.5, 'data-ask': 'West Pakistan' }, S.map);
    S.ep = el('path', { d: 'M560 196 L622 192 L652 240 L642 300 L600 322 L572 262 Z', fill: 'rgba(31,157,106,.45)', stroke: '#5FE3B5', 'stroke-width': 1.5, 'data-ask': 'East Pakistan' }, S.map);
    S.gap = el('path', { fill: 'none', stroke: C.yellow, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, S.map);
    S.bars = [0, 1].map(k => el('rect', { x: 60, y: 372 + k * 34, height: 20, rx: 5, fill: k ? 'rgba(255,255,255,.35)' : GREEN }, S.map));
    // the 1948 declaration and the students' answer
    S.bubble = el('rect', { x: 70, y: 60, width: 660, height: 96, rx: 18, fill: '#16161c', stroke: 'rgba(255,255,255,.2)' }, S.quote);
    S.crowd = Array.from({ length: 70 }, (_, i) => el('circle', { cx: 120 + (i % 14) * 41 + (Math.floor(i / 14) % 2) * 20, cy: 292 + Math.floor(i / 14) * 21, r: 7, fill: i % 9 === 0 ? '#F4F4F6' : '#7C8AA5' }, S.quote));
    S.banners = [0, 1, 2].map(k => { const b = el('g', {}, S.quote); el('rect', { x: 140 + k * 190, y: 248, width: 150, height: 28, rx: 4, fill: RED, opacity: 0.92 }, b); el('text', { x: 215 + k * 190, y: 267, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: '#fff' }, b).textContent = 'রাষ্ট্রভাষা বাংলা চাই'; return b; });
    // timeline
    S.tl = el('line', { x1: 60, y1: 225, x2: 740, y2: 225, stroke: 'rgba(255,255,255,.3)', 'stroke-width': 2 }, S.line);
    S.tdots = Array.from({ length: 4 }, () => el('circle', { cy: 225, r: 8 }, S.line));
    // Dhaka, 21 February: the campus, the road, the ban
    S.duB = el('rect', { x: 70, y: 150, width: 200, height: 110, rx: 10, fill: 'rgba(123,140,255,.12)', stroke: C.iris, 'data-ask': 'Dhaka University in 1952' }, S.dhaka);
    S.dmcB = el('rect', { x: 540, y: 150, width: 200, height: 110, rx: 10, fill: 'rgba(255,255,255,.06)', stroke: 'rgba(255,255,255,.4)' }, S.dhaka);
    S.road = el('path', { d: 'M270 205 H540', stroke: 'rgba(255,255,255,.18)', 'stroke-width': 30 }, S.dhaka);
    S.banLine = el('line', { x1: 330, y1: 120, x2: 330, y2: 300, stroke: C.yellow, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, S.dhaka);
    S.marchers = Array.from({ length: 36 }, () => el('circle', { r: 5.5, fill: '#D7DCE8' }, S.dhaka));
    S.shots = Array.from({ length: 6 }, () => el('line', { stroke: '#FFD08A', 'stroke-width': 2 }, S.dhaka));
    S.fallen = Array.from({ length: 5 }, (_, i) => el('circle', { cx: 455 + i * 14, cy: 196 + (i % 2) * 18, r: 6, fill: RED }, S.dhaka));
    // the Shaheed Minar
    S.sun = el('circle', { cx: 400, cy: 205, r: 92, fill: RED, opacity: 0.95, 'data-ask': 'the Shaheed Minar' }, S.minar);
    el('rect', { x: 210, y: 345, width: 380, height: 14, fill: '#E9E9EC' }, S.minar); el('rect', { x: 180, y: 359, width: 440, height: 12, fill: '#CFCFD4' }, S.minar);
    const pillar = (x, w, h, bend) => {
      const p = el('g', {}, S.minar), top = 345 - h;
      el('path', { d: bend ? `M${x} 345 V${top + 40} L${x + 22} ${top} H${x + w + 22} L${x + w} ${top + 40} V345` : `M${x} 345 V${top} H${x + w} V345`, fill: 'none', stroke: '#F4F4F6', 'stroke-width': 5, 'stroke-linejoin': 'round' }, p);
      for (let k = 1; k < 4; k++) el('line', { x1: x + k * w / 4, y1: 345, x2: x + k * w / 4, y2: top + (bend ? 40 : 0), stroke: '#F4F4F6', 'stroke-width': 2 }, p);
      return p;
    };
    S.pillars = [pillar(232, 48, 150, 0), pillar(300, 52, 185, 0), pillar(372, 56, 225, 1), pillar(448, 52, 185, 0), pillar(520, 48, 150, 0)];
    S.flowers = Array.from({ length: 24 }, (_, i) => el('circle', { cx: 230 + i * 15 + (i % 3) * 3, cy: 340 - (i % 4) * 2, r: 4.5, fill: ['#FF6B9A', '#F5C46A', '#FF7A5C', '#F4F4F6'][i % 4] }, S.minar));
    // the world's languages
    S.globe = el('circle', { cx: 400, cy: 240, r: 120, fill: 'rgba(111,183,255,.1)', stroke: 'rgba(111,183,255,.45)', 'stroke-width': 1.5 }, S.world);
    for (const ry of [40, 80]) el('ellipse', { cx: 400, cy: 240, rx: 120, ry, fill: 'none', stroke: 'rgba(111,183,255,.2)' }, S.world);
    el('ellipse', { cx: 400, cy: 240, rx: 50, ry: 120, fill: 'none', stroke: 'rgba(111,183,255,.2)' }, S.world);
    S.center = el('text', { x: 400, y: 256, 'text-anchor': 'middle', class: 'sc-lbl', fill: C.mint, style: 'font-size:44px;font-weight:700', 'data-ask': 'International Mother Language Day' }, S.world); S.center.textContent = 'ভাষা';
    S.words = WORDS.map(w => { const t = el('text', { 'text-anchor': 'middle', class: 'sc-lbl', fill: '#D7DCE8', style: 'font-size:17px' }, S.world); t.textContent = w; return t; });
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    S.L.big = label(S.lbl, 'sc-lbl lg'); S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._lm || (g._lm = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // step 0: the two wings
    vis(S.map, s === 0 ? 1 : 0);
    if (s === 0) {
      set(S.wp, { opacity: seg(u, 0.05, 0.15) }); set(S.ep, { opacity: seg(u, 0.12, 0.22) }); set(S.india, { opacity: seg(u, 0.05, 0.15) });
      const p = ease(seg(u, 0.25, 0.4)); set(S.gap, { d: `M215 268 Q400 ${268 - 60 * p} ${lerp(215, 570, p)} 268` });
      set(S.bars[0], { width: 300 * 0.54 * ease(seg(u, 0.55, 0.7)) }); set(S.bars[1], { width: 300 * 0.07 * ease(seg(u, 0.65, 0.75)) });
      Ls.big.show(T('y47'), 40, 50, seg(u, 0, 0.1), { fill: C.yellow });
      Ls.a.show(T('west'), 150, 98, seg(u, 0.1, 0.2), { anchor: 'middle', fill: '#EDEDEF' }); Ls.b.show(T('east'), 640, 176, seg(u, 0.15, 0.25), { anchor: 'middle', fill: C.mint });
      Ls.c.show(T('india'), 420, 290, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.dim }); Ls.d.show(T('km'), 395, 226, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.yellow });
      Ls.e.show(T('bangla'), 60 + 300 * 0.54 + 12, 387, seg(u, 0.6, 0.7), { fill: C.mint }); Ls.f.show(T('urdu'), 60 + 300 * 0.07 + 12, 421, seg(u, 0.7, 0.8), { fill: C.dim });
    }
    // step 1: the declaration, the protest
    vis(S.quote, s === 1 ? 1 : 0);
    if (s === 1) {
      set(S.bubble, { opacity: seg(u, 0.03, 0.12) });
      S.crowd.forEach((c, i) => set(c, { opacity: seg(u, 0.4 + (i % 14) * 0.01, 0.5 + (i % 14) * 0.01), transform: `translate(0 ${u > 0.55 ? -3 * Math.abs(Math.sin(time * 5 + i)) : 0})` }));
      S.banners.forEach((b, k) => set(b, { opacity: seg(u, 0.55 + k * 0.04, 0.6 + k * 0.04) }));
      Ls.a.show(T('quote'), 400, 102, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.b.show(T('who'), 400, 136, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.dim });
      Ls.big.show(T('slogan'), 400, 228, seg(u, 0.6, 0.7), { anchor: 'middle', fill: RED });
      Ls.c.show(T('sloganT'), 400, 418, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.dim });
    }
    // timelines: the road to 21 February (step 2) and what came after (step 5)
    vis(S.line, s === 2 || s === 5 ? 1 : 0);
    if (s === 2 || s === 5) {
      const items = s === 2 ? [[100, 't1'], [330, 't2'], [530, 't3'], [690, 't4']] : [[120, 'y52'], [400, 'y56'], [680, 'y71']];
      S.tdots.forEach((d, i) => { const it = items[i]; set(d, { cx: it ? it[0] : -50, fill: s === 2 && i === 3 ? RED : C.yellow, opacity: it ? seg(u, 0.1 + i * 0.2, 0.18 + i * 0.2) : 0 }); });
      items.forEach(([x, k], i) => Ls['abcd'[i]].show(T(k), x, i % 2 ? 268 : 196, seg(u, 0.1 + i * 0.2, 0.18 + i * 0.2), { anchor: 'middle', fill: s === 2 && i === 3 ? RED : C.ink }));
      if (s === 5) Ls.cap.show(T('y52') + ' → ' + (lang === 'bn' ? 'স্বাধীনতার বীজ' : 'the seed of independence'), 400, 120, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.mint });
    }
    // step 3: 21 February in Dhaka
    vis(S.dhaka, s === 3 ? 1 : 0);
    if (s === 3) {
      const fire = u > 0.62;
      S.marchers.forEach((m, i) => {
        const grp = Math.floor(i / 6), start = 0.12 + grp * 0.07, p = seg(u, start, start + 0.3), stop = fire ? Math.min(p, 0.78) : p;
        const x = lerp(120 + (i % 3) * 16, 470 - (i % 3) * 16, Math.min(stop, 1)), y = 178 + (i % 6 >= 3 ? 22 : 0) + (grp % 2) * 4;
        set(m, { cx: x.toFixed(1), cy: y, opacity: seg(u, 0.05, 0.1) });
      });
      S.shots.forEach((sh, k) => { const on = fire && u < 0.8 && Math.sin(time * 20 + k * 2) > 0.3; set(sh, { x1: 545, y1: 185 + k * 6, x2: 505, y2: 190 + k * 5, opacity: on ? 1 : 0 }); });
      S.fallen.forEach((f, k) => set(f, { opacity: seg(u, 0.72 + k * 0.03, 0.76 + k * 0.03) }));
      Ls.big.show(T('day'), 400, 50, seg(u, 0, 0.08), { anchor: 'middle', fill: RED });
      Ls.a.show(T('du'), 170, 290, 1, { anchor: 'middle', fill: C.iris }); Ls.b.show(T('dmc'), 640, 290, 1, { anchor: 'middle', fill: C.dim });
      Ls.c.show(T('ban'), 330, 110, seg(u, 0.05, 0.12), { anchor: 'middle', fill: C.yellow });
      Ls.d.show(T('broke'), 400, 360, seg(u, 0.3, 0.4), { anchor: 'middle' });
      Ls.e.show(T('fire'), 640, 130, seg(u, 0.62, 0.7), { anchor: 'middle', fill: RED });
    }
    // step 4: the martyrs and the Shaheed Minar
    vis(S.minar, s === 4 ? 1 : 0);
    if (s === 4) {
      set(S.sun, { opacity: seg(u, 0.05, 0.2) * 0.95 });
      S.pillars.forEach((p, i) => set(p, { opacity: seg(u, 0.1 + i * 0.04, 0.2 + i * 0.04) }));
      S.flowers.forEach((f, i) => set(f, { opacity: seg(u, 0.7 + i * 0.008, 0.74 + i * 0.008) }));
      const names = L.names[lang] || L.names.en;
      names.forEach((n, i) => Ls['abcde'[i]].show(n, i < 3 ? 160 : 640, 120 + (i % 3) * 40 + (i >= 3 ? 20 : 0), seg(u, 0.2 + i * 0.07, 0.27 + i * 0.07), { anchor: 'middle', fill: '#F4F4F6' }));
      Ls.cap.show(T('minar'), 400, 404, seg(u, 0.55, 0.65), { anchor: 'middle', fill: RED });
      Ls.f.show(T('feri'), 400, 432, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.dim });
    }

    // step 6: the world celebrates
    vis(S.world, s === 6 ? 1 : 0);
    if (s === 6) {
      set(S.center, { opacity: seg(u, 0.05, 0.15) });
      S.words.forEach((w, i) => {
        const a = i / WORDS.length * Math.PI * 2 + time * 0.15, rx = 250 + (i % 2) * 40, ry = 150 + (i % 3) * 18;
        set(w, { x: (400 + rx * Math.cos(a)).toFixed(1), y: (240 + ry * Math.sin(a)).toFixed(1), opacity: seg(u, 0.25 + i * 0.03, 0.32 + i * 0.03) });
      });
      Ls.cap.show(T('unesco'), 400, 436, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'language-movement',
    title: { en: 'The 1952 Language Movement', bn: 'বায়ান্নর ভাষা আন্দোলন' },
    match: [/language movement|bhasha andolon|bhasha andolan|ekushe|ekushey/i, /\b21(st)? february\b|mother language day|shaheed minar|shahid minar/i, /ভাষা আন্দোলন|একুশে ফেব্রুয়ারি|২১ ?শে ফেব্রুয়ারি|মাতৃভাষা দিবস|শহীদ মিনার/],
    render,
    steps: [
      { min: 13, en: 'In 1947, Pakistan was created in two parts, West and East, separated by about sixteen hundred kilometres of India. In the eastern part, today’s Bangladesh, people spoke Bangla, and Bangla was the mother tongue of more than half of all Pakistanis.',
        bn: 'উনিশশো সাতচল্লিশ সালে পাকিস্তান তৈরি হয় দুটি অংশে, পশ্চিম আর পূর্ব, যাদের মাঝখানে প্রায় ষোলোশো কিলোমিটার ভারত। পূর্ব অংশের, অর্থাৎ আজকের বাংলাদেশের মানুষ বাংলায় কথা বলত, আর পুরো পাকিস্তানের অর্ধেকেরও বেশি মানুষের মাতৃভাষা ছিল বাংলা।' },
      { min: 14, en: 'In March 1948, Pakistan’s leader Muhammad Ali Jinnah came to Dhaka and declared that the state language would be Urdu and no other language. Students protested at once. Their slogan was Rashtrabhasha Bangla chai: we want Bangla as a state language.',
        bn: 'উনিশশো আটচল্লিশ সালের মার্চে পাকিস্তানের নেতা মুহম্মদ আলী জিন্নাহ ঢাকায় এসে ঘোষণা দেন, রাষ্ট্রভাষা হবে উর্দু, অন্য কোনো ভাষা নয়। ছাত্ররা সঙ্গে সঙ্গে প্রতিবাদ করে। তাদের স্লোগান ছিল, রাষ্ট্রভাষা বাংলা চাই।' },
      { min: 13, en: 'In January 1952, Prime Minister Khawaja Nazimuddin repeated that Urdu alone would be the state language. Protests grew, and a strike was called for the twenty-first of February. The government banned all gatherings in Dhaka under Section 144.',
        bn: 'উনিশশো বায়ান্ন সালের জানুয়ারিতে প্রধানমন্ত্রী খাজা নাজিমুদ্দিন আবার বলেন, শুধু উর্দুই হবে রাষ্ট্রভাষা। আন্দোলন আরও জোরালো হয়, আর একুশে ফেব্রুয়ারি হরতাল ডাকা হয়। সরকার ঢাকায় একশো চুয়াল্লিশ ধারা জারি করে সব সমাবেশ নিষিদ্ধ করে।' },
      { min: 12, en: 'On the twenty-first of February 1952, students of Dhaka University broke the ban, marching out in small groups. Near Dhaka Medical College, the police opened fire on them.',
        bn: 'উনিশশো বায়ান্ন সালের একুশে ফেব্রুয়ারি ঢাকা বিশ্ববিদ্যালয়ের ছাত্ররা ছোট ছোট দলে বেরিয়ে একশো চুয়াল্লিশ ধারা ভাঙে। ঢাকা মেডিকেল কলেজের কাছে পুলিশ তাদের ওপর গুলি চালায়।' },
      { min: 14, en: 'Abul Barkat, Rafiquddin Ahmed, Abdul Jabbar, Abdus Salam, Shafiur Rahman and others gave their lives for their mother tongue. The Shaheed Minar was built to remember them, and every year people walk to it barefoot at dawn to lay flowers.',
        bn: 'আবুল বরকত, রফিকউদ্দিন আহমদ, আবদুল জব্বার, আবদুস সালাম, শফিউর রহমানসহ আরও অনেকে মাতৃভাষার জন্য প্রাণ দেন। তাঁদের স্মরণে গড়ে ওঠে শহীদ মিনার, আর প্রতি বছর ভোরে মানুষ খালি পায়ে প্রভাতফেরি করে সেখানে ফুল দেয়।' },
      { min: 12, en: 'Their sacrifice was not in vain. In 1956, Bangla was recognised as a state language of Pakistan. The movement also awakened a Bengali national identity that led, in 1971, to the independence of Bangladesh.',
        bn: 'তাঁদের আত্মত্যাগ বৃথা যায়নি। উনিশশো ছাপ্পান্ন সালে বাংলা পাকিস্তানের অন্যতম রাষ্ট্রভাষার স্বীকৃতি পায়। এই আন্দোলন বাঙালির জাতীয় চেতনাও জাগিয়ে তোলে, যা উনিশশো একাত্তর সালে বাংলাদেশের স্বাধীনতার পথ দেখায়।' },
      { min: 12, en: 'In 1999, UNESCO declared the twenty-first of February International Mother Language Day. Now, every year, the whole world celebrates its languages on the day these students died for theirs.',
        bn: 'উনিশশো নিরানব্বই সালে ইউনেস্কো একুশে ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস ঘোষণা করে। এখন প্রতি বছর, যেদিন এই ছাত্ররা নিজেদের ভাষার জন্য প্রাণ দিয়েছিলেন, সেদিন সারা পৃথিবী তার সব ভাষাকে উদযাপন করে।' },
    ],
  });
})();
