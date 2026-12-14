/* Showcase: compound interest. Simple vs compound growth on ৳10,000 at 10%; 30 years; the rule of 72; starting early;
   debt compounds too. Every number is computed, not typed. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const P = 10000, R = 0.10;
  const simple = y => P * (1 + R * y), comp = y => P * Math.pow(1 + R, y);
  const fmt = (v, lang) => { const s = Math.round(v).toLocaleString('en-IN'); return '৳' + (lang === 'bn' ? bnNum(s) : s); };
  // charts
  const BX = 110, BW = 52, BB = 380, BS = 260 / 26000;   // bars: 10 years
  const LX = 100, LY = 390, LSX = 20, LSY = 300 / 180000, lx = y => LX + y * LSX, ly = v => LY - v * LSY;   // lines: 30 years
  const SIM = C.sky, COMP = C.mint, DEBT = C.red;
  const L = {
    start: { en: '৳10,000 saved at 10% a year (easy numbers)', bn: '৳১০,০০০ জমা, বছরে ১০% সুদে (সহজ হিসাবের জন্য)' },
    simple: { en: 'simple interest: the same ৳1,000 every year', bn: 'সরল সুদ: প্রতি বছর একই ৳১,০০০' },
    compound: { en: 'compound: interest is added, then earns interest too', bn: 'চক্রবৃদ্ধি: সুদ যোগ হয়, তারপর সেটিও সুদ আয় করে' }, onInt: { en: 'interest on interest', bn: 'সুদের ওপর সুদ' },
    y30: { en: 'after 30 years', bn: '৩০ বছর পরে' }, years: { en: 'years', bn: 'বছর' },
    r72: { en: 'rule of 72: doubling time ≈ 72 ÷ rate', bn: '৭২-এর নিয়ম: দ্বিগুণ হওয়ার সময় ≈ ৭২ ÷ হার' }, r72b: { en: '72 ÷ 10 ≈ 7.2 years to double', bn: '৭২ ÷ ১০ ≈ ৭.২ বছরে দ্বিগুণ' },
    early: { en: 'start 10 years earlier → end with ≈ 2.6× as much', bn: '১০ বছর আগে শুরু → শেষে ≈ ২.৬ গুণ বেশি' }, a20: { en: 'start at 20', bn: '২০ বছর বয়সে শুরু' }, a30: { en: 'start at 30', bn: '৩০ বছর বয়সে শুরু' }, age: { en: 'age 60', bn: '৬০ বছর বয়সে' },
    debt: { en: 'debt compounds too: an unpaid loan at 25% grows fast', bn: 'ঋণও চক্রবৃদ্ধিতে বাড়ে: ২৫% সুদের অপরিশোধিত ঋণ দ্রুত বাড়ে' }, pay: { en: 'save early, pay debts off early', bn: 'আগে জমাও, ঋণ আগে শোধ করো' },
  };
  function build(g) {
    const S = {};
    for (const n of ['bars', 'lines', 'lbl']) S[n] = el('g', {}, g);
    el('line', { x1: BX - 10, y1: BB, x2: BX + 10 * (BW + 12), y2: BB, stroke: C.dim }, S.bars);
    S.b = Array.from({ length: 10 }, () => ({ base: el('rect', { width: BW, rx: 4, fill: 'rgba(255,255,255,.18)' }, S.bars), int: el('rect', { width: BW, rx: 4, fill: SIM }, S.bars), extra: el('rect', { width: BW, rx: 4, fill: C.yellow }, S.bars) }));
    el('path', { d: `M${LX} ${ly(185000)} V${LY} H${lx(31)}`, fill: 'none', stroke: C.dim, 'stroke-width': 1.3 }, S.lines);
    S.ticks = [10, 20, 30].map(y => el('text', { x: lx(y), y: LY + 20, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: C.dim }, S.lines));
    S.sLine = el('path', { fill: 'none', stroke: SIM, 'stroke-width': 3, 'data-ask': 'simple interest' }, S.lines);
    S.cLine = el('path', { fill: 'none', stroke: COMP, 'stroke-width': 3.5, 'data-ask': 'compound interest' }, S.lines);
    S.lateLine = el('path', { fill: 'none', stroke: C.violet, 'stroke-width': 3 }, S.lines);
    S.dLine = el('path', { fill: 'none', stroke: DEBT, 'stroke-width': 3.5, 'data-ask': 'how debt grows' }, S.lines);
    S.dbl = Array.from({ length: 4 }, () => el('circle', { r: 6, fill: C.yellow }, S.lines));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const path = (fn, y0, y1, X_ = lx, Y_ = ly) => { let d = ''; for (let k = 0; k <= 60; k++) { const y = y0 + (y1 - y0) * k / 60; d += `${k ? 'L' : 'M'}${X_(y).toFixed(1)} ${Y_(fn(y)).toFixed(1)}`; } return d; };
  function render(g, s, u, info) {
    const S = g._ci || (g._ci = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    // steps 0–2: ten bars
    vis(S.bars, s <= 2 ? 1 : 0);
    if (s <= 2) {
      const shown = s === 0 ? 0 : Math.floor(seg(u, 0.1, 0.8) * 10.99);
      S.b.forEach((b, i) => {
        const y = i + 1, x = BX + i * (BW + 12), on = s > 0 && i < shown ? 1 : 0;
        const sv = simple(y), cv = s === 2 ? comp(y) : sv, hBase = P * BS, hInt = (sv - P) * BS, hEx = (cv - sv) * BS;
        set(b.base, { x, y: BB - hBase, height: hBase, opacity: on }); set(b.int, { x, y: BB - hBase - hInt, height: Math.max(0.1, hInt), opacity: on });
        set(b.extra, { x, y: BB - hBase - hInt - hEx, height: Math.max(0.1, hEx), opacity: on && s === 2 ? 1 : 0 });
      });
      if (s === 0) Ls.cap.show(T('start'), 400, 200, seg(u, 0.05, 0.15), { anchor: 'middle' });
      if (s === 1) { Ls.cap.show(T('simple'), 400, 50, seg(u, 0.02, 0.1), { anchor: 'middle', fill: SIM }); if (shown) Ls.a.show(`${num(shown)} ${T('years')}: ${fmt(simple(shown), lang)}`, 400, 420, 1, { anchor: 'middle' }); }
      if (s === 2) { Ls.cap.show(T('compound'), 400, 50, seg(u, 0.02, 0.1), { anchor: 'middle', fill: COMP }); if (shown) Ls.a.show(`${num(shown)} ${T('years')}: ${fmt(comp(shown), lang)}`, 400, 420, 1, { anchor: 'middle', fill: COMP }); Ls.b.show(T('onInt'), 760, 120, seg(u, 0.5, 0.6), { anchor: 'end', fill: C.yellow }); }
    }
    // steps 3–6: 30 years
    vis(S.lines, s >= 3 ? 1 : 0);
    if (s >= 3) {
      S.ticks.forEach((t, i) => { const v = num((i + 1) * 10); if (t.textContent !== v) t.textContent = v; });
      const yEnd = s === 3 ? 30 * ease(seg(u, 0.05, 0.8)) : 30;
      set(S.sLine, { d: path(simple, 0, Math.max(0.01, yEnd)), opacity: s === 5 ? 0 : 1 }); set(S.cLine, { d: path(comp, 0, Math.max(0.01, yEnd)) });
      // doublings (step 4)
      S.dbl.forEach((d, k) => { const y = Math.log(Math.pow(2, k + 1)) / Math.log(1 + R); set(d, { cx: lx(y), cy: ly(P * Math.pow(2, k + 1)), opacity: s === 4 ? seg(u, 0.2 + k * 0.12, 0.28 + k * 0.12) : 0 }); });
      // starting 10 years later (step 5): drawn on the same 40-year scale, compressed
      if (s === 5) {
        const X5 = y => LX + y * 15, Y5 = v => LY - v / 460000 * 300;
        set(S.cLine, { d: path(comp, 0, 40 * ease(seg(u, 0.05, 0.6)), X5, Y5) }); set(S.lateLine, { d: path(y => comp(y - 10), 10, Math.max(10.01, 10 + 30 * ease(seg(u, 0.05, 0.6))), X5, Y5), opacity: 1 });
        Ls.a.show(`${T('a20')}: ${fmt(comp(40), lang)}`, 760, Y5(comp(40)) + 22, seg(u, 0.55, 0.65), { anchor: 'end', fill: COMP }); Ls.b.show(`${T('a30')}: ${fmt(comp(30), lang)}`, 760, Y5(comp(30)) - 12, seg(u, 0.6, 0.7), { anchor: 'end', fill: C.violet });
        Ls.cap.show(T('early'), 400, 50, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.mint });
        S.ticks.forEach(t => set(t, { opacity: 0 }));
      } else { set(S.lateLine, { opacity: 0 }); S.ticks.forEach(t => set(t, { opacity: 1 })); }
      // the debt line stops where it leaves the chart (≈ 13 years at 25%)
      set(S.dLine, { d: s === 6 ? path(y => P * Math.pow(1.25, y), 0, Math.max(0.01, 13 * ease(seg(u, 0.1, 0.6)))) : 'M0 0', opacity: s === 6 ? 1 : 0 });
      if (s === 3) { Ls.a.show(`${fmt(comp(yEnd), lang)}`, lx(yEnd) - 6, ly(comp(yEnd)) - 12, seg(u, 0.1, 0.2), { anchor: 'end', fill: COMP }); Ls.b.show(`${fmt(simple(yEnd), lang)}`, lx(yEnd) - 6, ly(simple(yEnd)) + 22, seg(u, 0.1, 0.2), { anchor: 'end', fill: SIM }); Ls.cap.show(T('y30'), 400, 50, seg(u, 0.8, 0.9), { anchor: 'middle' }); }
      if (s === 4) { Ls.cap.show(T('r72'), 400, 50, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.yellow }); Ls.a.show(T('r72b'), 400, 84, seg(u, 0.2, 0.3), { anchor: 'middle' }); }
      if (s === 6) { Ls.cap.show(T('debt'), 400, 50, seg(u, 0.05, 0.15), { anchor: 'middle', fill: DEBT }); Ls.a.show(T('pay'), 400, 430, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint }); }
      if (s !== 5) Ls.e.show(T('years'), lx(31), LY + 38, 0.8, { anchor: 'end', fill: C.dim });
    }
  }
  Showcase.add({
    id: 'compound-interest',
    title: { en: 'The power of compound interest', bn: 'চক্রবৃদ্ধি সুদের শক্তি' },
    match: [/^(?!.*\d).*(compound interest|compounding|interest on interest)/i, /\brule of 72\b/i, /^(?!.*[\d০-৯]).*(চক্রবৃদ্ধি|৭২-এর নিয়ম)/],
    render,
    steps: [
      { min: 10, en: 'Suppose you save ten thousand taka at ten percent interest a year. Ten percent is high, but it keeps the numbers easy. How does it grow?',
        bn: 'ধরো, তুমি বছরে দশ শতাংশ সুদে দশ হাজার টাকা জমালে। দশ শতাংশ বেশি, কিন্তু এতে হিসাব সহজ থাকে। টাকাটা কীভাবে বাড়বে?' },
      { min: 11, en: 'With simple interest, you earn the same one thousand taka every year, because the interest is always worked out on the original amount. After ten years, you have twenty thousand.',
        bn: 'সরল সুদে প্রতি বছর একই এক হাজার টাকা পাও, কারণ সুদ সবসময় মূল টাকার ওপর হিসাব হয়। দশ বছর পরে তোমার কাছে থাকে বিশ হাজার।' },
      { min: 13, en: 'With compound interest, each year’s interest is added to your balance, and then it earns interest too. Eleven thousand becomes twelve thousand one hundred, then thirteen thousand three hundred and ten. After ten years: twenty-five thousand nine hundred and thirty-seven.',
        bn: 'চক্রবৃদ্ধি সুদে প্রতি বছরের সুদ তোমার জমার সাথে যোগ হয়, আর তারপর সেটিও সুদ আয় করে। এগারো হাজার হয় বারো হাজার একশো, তারপর তেরো হাজার তিনশো দশ। দশ বছর পরে: পঁচিশ হাজার নয়শো সাঁইত্রিশ।' },
      { min: 12, en: 'Give it time, and the gap explodes. After thirty years, simple interest gives forty thousand, but compound interest gives about one lakh seventy-four thousand: more than four times as much.',
        bn: 'সময় দিলে পার্থক্য বিস্ফোরিত হয়। ত্রিশ বছর পরে সরল সুদে হয় চল্লিশ হাজার, কিন্তু চক্রবৃদ্ধি সুদে প্রায় এক লাখ চুয়াত্তর হাজার: চার গুণেরও বেশি।' },
      { min: 11, en: 'A handy shortcut is the rule of seventy-two: divide seventy-two by the interest rate to find how long it takes to double. At ten percent, that is about seven years, and then it doubles again, and again.',
        bn: 'একটি সহজ কৌশল হলো বাহাত্তরের নিয়ম: সুদের হার দিয়ে বাহাত্তরকে ভাগ করলে পাবে দ্বিগুণ হতে কত সময় লাগে। দশ শতাংশে তা প্রায় সাত বছর, তারপর আবার দ্বিগুণ, আবার।' },
      { min: 12, en: 'That is why starting early matters so much. Save the same amount at twenty instead of thirty, and by sixty you end up with about two and a half times as much, just from ten extra years of compounding.',
        bn: 'এ কারণেই আগে শুরু করা এত গুরুত্বপূর্ণ। একই টাকা ত্রিশের বদলে বিশ বছর বয়সে জমাও, ষাট বছর বয়সে তোমার কাছে থাকবে প্রায় আড়াই গুণ বেশি, শুধু দশ বছর বেশি চক্রবৃদ্ধির কারণে।' },
      { min: 11, en: 'But it works against you too. Unpaid loans and credit cards compound in exactly the same way, often at even higher rates. So save early, and pay debts off early.',
        bn: 'কিন্তু এটি তোমার বিরুদ্ধেও কাজ করে। অপরিশোধিত ঋণ আর ক্রেডিট কার্ডের দেনা ঠিক একইভাবে চক্রবৃদ্ধিতে বাড়ে, প্রায়ই আরও বেশি হারে। তাই আগে জমাও, আর ঋণ আগে শোধ করো।' },
    ],
  });
})();
