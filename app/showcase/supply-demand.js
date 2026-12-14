/* Showcase: supply and demand. Demand slopes down, supply slopes up, the price settles where they cross;
   shifts move it (more buyers before Eid; fewer onions after a supply shock). */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  // the graph: quantity along, price up (0..10 each)
  const OX = 120, OY = 390, W = 520, Hh = 320, X = q => OX + q / 10 * W, Y = p => OY - p / 10 * Hh;
  const D = (q, sh = 0) => 9 - 0.8 * (q - sh), Sp = (q, sh = 0) => 1 + 0.7 * (q - sh);   // demand and supply prices at quantity q (shift moves sideways)
  const cross = (dsh, ssh) => { const q = (8 + 0.8 * dsh + 0.7 * ssh) / 1.5; return [q, D(q, dsh)]; };
  const DEM = C.sky, SUP = C.coral;
  const L = {
    q: { en: 'why do prices go up and down?', bn: 'দাম কেন ওঠানামা করে?' },
    price: { en: 'price (Tk per kg)', bn: 'দাম (প্রতি কেজি টাকা)' }, qty: { en: 'quantity', bn: 'পরিমাণ' },
    dem: { en: 'demand: cheaper → people buy more', bn: 'চাহিদা: দাম কম → মানুষ বেশি কেনে' }, sup: { en: 'supply: pricier → sellers offer more', bn: 'যোগান: দাম বেশি → বিক্রেতা বেশি আনে' },
    eq: { en: 'they agree here: the market price', bn: 'এখানে দুই পক্ষ একমত: বাজারদর' },
    surplus: { en: 'too high: unsold stock → price falls', bn: 'বেশি দাম: অবিক্রীত মাল → দাম কমে' }, shortage: { en: 'too low: queues and shortages → price rises', bn: 'কম দাম: লাইন আর ঘাটতি → দাম বাড়ে' },
    eid: { en: 'before Eid: more people want to buy → demand shifts right', bn: 'ঈদের আগে: বেশি মানুষ কিনতে চায় → চাহিদা ডানে সরে' }, eidR: { en: 'price and quantity both rise', bn: 'দাম আর পরিমাণ দুটোই বাড়ে' },
    shock: { en: 'a flood or import ban cuts onion supply → supply shifts left', bn: 'বন্যা বা আমদানি বন্ধে পেঁয়াজের যোগান কমে → যোগান বাঁয়ে সরে' }, shockR: { en: 'the price jumps (Bangladesh, 2019)', bn: 'দাম লাফিয়ে বাড়ে (বাংলাদেশ, ২০১৯)' },
    signal: { en: 'prices are signals that balance what people want with what is available', bn: 'দাম একটি সংকেত, যা চাওয়া আর পাওয়ার মধ্যে ভারসাম্য আনে' },
  };
  function build(g) {
    const S = {};
    for (const n of ['stall', 'graph', 'lbl']) S[n] = el('g', {}, g);
    // a market stall
    el('path', { d: 'M280 150 L520 150 L560 200 L240 200 Z', fill: C.coral, opacity: 0.85 }, S.stall);
    for (let k = 0; k < 6; k++) el('path', { d: `M${240 + k * 53} 200 Q${266 + k * 53} 222 ${293 + k * 53} 200`, fill: k % 2 ? '#F4F4F6' : C.coral }, S.stall);
    el('rect', { x: 260, y: 250, width: 280, height: 90, rx: 8, fill: '#5B4330' }, S.stall);
    for (let k = 0; k < 14; k++) el('circle', { cx: 285 + (k % 7) * 38, cy: 255 - Math.floor(k / 7) * 14, r: 13, fill: '#B5487A', stroke: '#E07BA6' }, S.stall);
    S.tag = el('g', {}, S.stall); el('rect', { x: 470, y: 270, width: 90, height: 40, rx: 8, fill: '#F4F4F6' }, S.tag);
    S.tagT = el('text', { x: 515, y: 297, 'text-anchor': 'middle', class: 'sc-lbl lg', fill: '#111' }, S.tag);
    // the graph
    el('path', { d: `M${OX} ${Y(10.5)} V${OY} H${X(10.5)}`, fill: 'none', stroke: C.dim, 'stroke-width': 1.5 }, S.graph);
    S.dLine = el('line', { stroke: DEM, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'data-ask': 'demand curves' }, S.graph);
    S.sLine = el('line', { stroke: SUP, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'data-ask': 'supply curves' }, S.graph);
    S.dOld = el('line', { stroke: DEM, 'stroke-width': 2, 'stroke-dasharray': '5 6', opacity: 0.4 }, S.graph);
    S.sOld = el('line', { stroke: SUP, 'stroke-width': 2, 'stroke-dasharray': '5 6', opacity: 0.4 }, S.graph);
    S.eqDot = el('circle', { r: 8, fill: C.yellow, 'data-ask': 'market equilibrium' }, S.graph);
    S.eqH = el('line', { stroke: C.yellow, 'stroke-dasharray': '4 5' }, S.graph); S.eqV = el('line', { stroke: C.yellow, 'stroke-dasharray': '4 5' }, S.graph);
    S.gapLine = el('line', { 'stroke-width': 3 }, S.graph); S.gapA = el('line', { 'stroke-width': 8, 'stroke-linecap': 'round' }, S.graph);
    S.arrowP = el('path', { fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.graph);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const line = (e, fn, sh) => set(e, { x1: X(0.6), y1: Y(fn(0.6, sh)), x2: X(9.8), y2: Y(fn(9.8, sh)) });
  function render(g, s, u, info) {
    const S = g._sd || (g._sd = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    vis(S.stall, s === 0 ? 1 : 0);
    if (s === 0) { vis(S.graph, 0); const p = Math.round(40 + 20 * Math.sin(time * 1.2) + 10 * Math.sin(time * 3.1)); S.tagT.textContent = `৳${num(p)}`; Ls.cap.show(T('q'), 400, 80, seg(u, 0.05, 0.15), { anchor: 'middle' }); return; }
    vis(S.graph, 1);
    Ls.e.show(T('price'), OX - 8, Y(10.5) - 10, 0.8, { fill: C.dim }); Ls.f.show(T('qty'), X(10.5), OY + 26, 0.8, { anchor: 'end', fill: C.dim });
    const dsh = s === 4 ? 2.2 * ease(seg(u, 0.2, 0.6)) : s >= 5 ? 0 : 0, ssh = s === 5 ? -2.6 * ease(seg(u, 0.2, 0.6)) : 0;
    line(S.dLine, D, dsh); line(S.sLine, Sp, ssh);
    set(S.dLine, { opacity: s === 1 ? seg(u, 0.1, 0.3) : 1 }); set(S.sLine, { opacity: s === 1 ? 0 : s === 2 ? seg(u, 0.1, 0.3) : 1 });
    line(S.dOld, D, 0); line(S.sOld, Sp, 0); set(S.dOld, { opacity: s === 4 ? 0.4 : 0 }); set(S.sOld, { opacity: s === 5 ? 0.4 : 0 });
    const [qe, pe] = cross(dsh, ssh), eqOn = s >= 3 ? 1 : 0;
    set(S.eqDot, { cx: X(qe), cy: Y(pe), opacity: eqOn }); set(S.eqH, { x1: OX, y1: Y(pe), x2: X(qe), y2: Y(pe), opacity: eqOn }); set(S.eqV, { x1: X(qe), y1: Y(pe), x2: X(qe), y2: OY, opacity: eqOn });
    // step 3: what happens away from the crossing
    if (s === 3) {
      const hi = u < 0.55, p = hi ? 7.4 : 3.2, qd = 0.6 + (9 - p) / 0.8 - 0.6, qs = (p - 1) / 0.7;
      const a = Math.min(qd, qs), b = Math.max(qd, qs), on = hi ? seg(u, 0.2, 0.3) : seg(u, 0.6, 0.7);
      set(S.gapLine, { x1: OX, y1: Y(p), x2: X(b), y2: Y(p), stroke: 'rgba(255,255,255,.3)', opacity: on });
      set(S.gapA, { x1: X(a), y1: Y(p), x2: X(b), y2: Y(p), stroke: hi ? SUP : DEM, opacity: on * 0.6 });
      const ay = Y(p) + (hi ? 18 : -18), dir = hi ? 1 : -1;
      set(S.arrowP, { d: `M${X(9.3)} ${Y(p)} V${Y(p) + dir * 46} M${X(9.3) - 7} ${Y(p) + dir * 38} L${X(9.3)} ${Y(p) + dir * 46} L${X(9.3) + 7} ${Y(p) + dir * 38}`, stroke: C.yellow, opacity: on });
      Ls.a.show(T(hi ? 'surplus' : 'shortage'), 400, 26, on, { anchor: 'middle', fill: hi ? SUP : DEM });
      Ls.cap.show(T('eq'), X(qe) + 16, Y(pe) + 30, seg(u, 0.05, 0.15), { fill: C.yellow });
    } else { set(S.gapLine, { opacity: 0 }); set(S.gapA, { opacity: 0 }); set(S.arrowP, { opacity: 0 }); }
    if (s === 1) Ls.a.show(T('dem'), X(5.5), Y(D(2)) - 10, seg(u, 0.3, 0.4), { fill: DEM });
    if (s === 2) { Ls.a.show(T('dem'), X(1), Y(9.6), 0.5, { fill: DEM }); Ls.b.show(T('sup'), X(5.2), Y(Sp(9.5)) - 12, seg(u, 0.3, 0.4), { fill: SUP }); }
    if (s >= 4) Ls.d.show(`${lang === 'bn' ? 'দাম' : 'price'} ≈ ৳${num(Math.round(pe * 10))}`, X(qe) + 16, Y(pe) - 12, 1, { fill: C.yellow });
    if (s === 4) { Ls.cap.show(T('eid'), 400, 26, seg(u, 0.05, 0.15), { anchor: 'middle', fill: DEM }); Ls.a.show(T('eidR'), 400, 440, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.yellow }); }
    if (s === 5) { Ls.cap.show(T('shock'), 400, 26, seg(u, 0.05, 0.15), { anchor: 'middle', fill: SUP }); Ls.a.show(T('shockR'), 400, 440, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.yellow }); }
    if (s === 6) Ls.cap.show(T('signal'), 400, 26, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
  }
  Showcase.add({
    id: 'supply-demand',
    title: { en: 'How supply and demand set prices', bn: 'চাহিদা আর যোগান কীভাবে দাম ঠিক করে' },
    match: [/supply and demand|demand and supply|how (are|do) prices? (set|decided|determined|change)|why do prices (rise|go up|change|fall)/i, /চাহিদা (ও|আর|এবং) যোগান|যোগান (ও|আর|এবং) চাহিদা|দাম কেন (বাড়ে|কমে|ওঠানামা)/],
    render,
    steps: [
      { min: 9, en: 'Why do prices go up and down? Why are onions cheap one month and expensive the next? It comes down to two forces: supply and demand.',
        bn: 'দাম কেন ওঠানামা করে? কেন এক মাসে পেঁয়াজ সস্তা আর পরের মাসে দামি? এর পেছনে দুটি শক্তি: চাহিদা আর যোগান।' },
      { min: 11, en: 'Demand describes buyers. The lower the price, the more people want to buy. Draw price against quantity, and the demand curve slopes downward.',
        bn: 'চাহিদা ক্রেতাদের কথা বলে। দাম যত কম, মানুষ তত বেশি কিনতে চায়। পরিমাণের বিপরীতে দাম আঁকলে চাহিদা রেখা নিচের দিকে নামে।' },
      { min: 11, en: 'Supply describes sellers. The higher the price, the more they want to sell, because it pays to grow and bring more. So the supply curve slopes upward.',
        bn: 'যোগান বিক্রেতাদের কথা বলে। দাম যত বেশি, তারা তত বেশি বিক্রি করতে চায়, কারণ বেশি উৎপাদন করে আনলে লাভ হয়। তাই যোগান রেখা ওপরের দিকে ওঠে।' },
      { min: 14, en: 'Where the curves cross, buyers and sellers agree: that is the market price. If the price is higher, sellers are left with unsold stock and must cut prices. If it is lower, there are queues and shortages, and the price rises. Either way it is pushed back to the crossing.',
        bn: 'যেখানে দুটি রেখা মিলেছে, সেখানে ক্রেতা আর বিক্রেতা একমত: এটাই বাজারদর। দাম এর চেয়ে বেশি হলে বিক্রেতার মাল অবিক্রীত থাকে, দাম কমাতে হয়। কম হলে লাইন আর ঘাটতি দেখা দেয়, দাম বাড়ে। দুই ক্ষেত্রেই দাম ঠেলে আবার মিলনবিন্দুতে ফেরে।' },
      { min: 12, en: 'Now suppose more people want to buy, as before Eid. The whole demand curve shifts to the right, and the crossing moves up: the price and the amount sold both rise.',
        bn: 'এবার ধরো, ঈদের আগের মতো আরও বেশি মানুষ কিনতে চায়। পুরো চাহিদা রেখা ডানে সরে যায়, আর মিলনবিন্দু ওপরে ওঠে: দাম আর বিক্রির পরিমাণ দুটোই বাড়ে।' },
      { min: 13, en: 'Or suppose a flood ruins the crop, or imports are stopped. Fewer onions are available at every price, so the supply curve shifts to the left, and the price jumps. That is what happened to onion prices in Bangladesh in 2019.',
        bn: 'অথবা ধরো, বন্যায় ফসল নষ্ট হলো, বা আমদানি বন্ধ হলো। প্রতিটি দামেই পেঁয়াজ কম পাওয়া যায়, তাই যোগান রেখা বাঁয়ে সরে, আর দাম লাফিয়ে বাড়ে। দুই হাজার উনিশ সালে বাংলাদেশে পেঁয়াজের দামে ঠিক এটাই ঘটেছিল।' },
      { min: 10, en: 'So a price is a signal. It rises when something is scarce and falls when it is plentiful, balancing what people want with what is available.',
        bn: 'তাহলে দাম একটি সংকেত। কোনো কিছু দুর্লভ হলে দাম বাড়ে, প্রচুর হলে কমে, আর এভাবেই মানুষের চাওয়া আর যা পাওয়া যায় তার মধ্যে ভারসাম্য আসে।' },
    ],
  });
})();
