/* Showcase: mitosis. One cell becomes two identical cells: copy the DNA, condense, line up, pull apart, pinch in two. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, C } = Showcase.lib;
  const CX = 400, CY = 225, RX = 240, RY = 150, PL = 180, PR = 620;   // the cell and its two spindle poles
  // four chromosomes (two matching pairs): colour, length
  const CH = [[C.coral, 46], ['#FF9F9F', 46], [C.sky, 34], ['#9CCBFF', 34]];
  const LOOSE = [[350, 190], [440, 205], [372, 262], [430, 250]];
  const L = {
    intro: { en: 'one cell → two identical cells', bn: 'একটি কোষ → দুটি অভিন্ন কোষ' }, body: { en: 'you: ≈ 37 trillion cells; millions divide every second', bn: 'তুমি: ≈ ৩৭ লক্ষ কোটি কোষ; প্রতি সেকেন্ডে লাখো কোষ বিভাজিত হয়' },
    copy: { en: 'first, every chromosome is copied', bn: 'প্রথমে প্রতিটি ক্রোমোজোম কপি হয়' }, sister: { en: 'two identical sister chromatids, joined at the centromere', bn: 'দুটি অভিন্ন সিস্টার ক্রোমাটিড, সেন্ট্রোমিয়ারে যুক্ত' },
    pro: { en: 'prophase: chromosomes coil up, the nucleus breaks down, a spindle forms', bn: 'প্রোফেজ: ক্রোমোজোম কুণ্ডলী পাকায়, নিউক্লিয়াস ভেঙে যায়, স্পিন্ডল তৈরি হয়' },
    meta: { en: 'metaphase: they line up in the middle', bn: 'মেটাফেজ: তারা মাঝখানে সারিবদ্ধ হয়' }, ana: { en: 'anaphase: sisters are pulled to opposite poles', bn: 'অ্যানাফেজ: সিস্টারগুলোকে বিপরীত মেরুতে টেনে নেওয়া হয়' },
    telo: { en: 'telophase: two new nuclei; the cell pinches in two', bn: 'টেলোফেজ: দুটি নতুন নিউক্লিয়াস; কোষ মাঝখান থেকে দুই ভাগ হয়' },
    same: { en: 'each new cell: a full, identical set (46 chromosomes in humans)', bn: 'প্রতিটি নতুন কোষ: একটি সম্পূর্ণ, অভিন্ন সেট (মানুষে ৪৬টি ক্রোমোজোম)' },
    cancer: { en: 'when the brakes on division fail: cancer', bn: 'বিভাজনের নিয়ন্ত্রণ নষ্ট হলে: ক্যান্সার' },
  };
  function build(g) {
    const S = {};
    for (const n of ['cell', 'spin', 'chr', 'lbl']) S[n] = el('g', {}, g);
    S.mem = el('path', { fill: 'rgba(95,227,181,.07)', stroke: C.mint, 'stroke-width': 3, 'data-ask': 'cell division' }, S.cell);
    S.nuc = el('circle', { cx: CX, cy: CY, r: 90, fill: 'rgba(177,140,255,.1)', stroke: '#B18CFF', 'stroke-width': 2, 'stroke-dasharray': '1 0' }, S.cell);
    S.nucs = [0, 1].map(k => el('circle', { cx: k ? 560 : 240, cy: CY, r: 62, fill: 'rgba(177,140,255,.1)', stroke: '#B18CFF', 'stroke-width': 2 }, S.cell));
    S.poles = [PL, PR].map(x => el('circle', { cx: x, cy: CY, r: 7, fill: C.yellow }, S.spin));
    S.fibres = Array.from({ length: 8 }, () => el('line', { stroke: 'rgba(245,196,106,.45)', 'stroke-width': 1.5 }, S.spin));
    // each chromosome: two chromatids (a and b) that can move apart
    S.ch = CH.map(([col, len], k) => ({ col, len,
      loose: el('path', { fill: 'none', stroke: col, 'stroke-width': 2.5, opacity: 0.8 }, S.chr),
      a: el('rect', { width: 11, height: len, rx: 5.5, fill: col, 'data-ask': 'chromosomes' }, S.chr),
      b: el('rect', { width: 11, height: len, rx: 5.5, fill: col, 'data-ask': 'sister chromatids' }, S.chr),
      cen: el('circle', { r: 4, fill: '#F4F4F6' }, S.chr) }));
    // a close-up of one chromosome being copied (step 1)
    S.inset = el('g', { 'data-ask': 'DNA replication before cell division' }, g);
    el('rect', { x: 610, y: 50, width: 150, height: 150, rx: 16, fill: '#121216', stroke: 'rgba(255,255,255,.18)' }, S.inset);
    S.ia = el('rect', { x: 677, y: 80, width: 16, height: 90, rx: 8, fill: C.coral }, S.inset);
    S.ib = el('rect', { x: 677, y: 80, width: 16, height: 90, rx: 8, fill: '#FF9F9F' }, S.inset);
    S.ic = el('circle', { cx: 685, cy: 125, r: 6, fill: '#F4F4F6' }, S.inset);
    S.L = labels(S.lbl, ['a', 'b']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  // the cell outline: an ellipse that develops a waist as it pinches (pinch 0..1)
  const outline = pinch => { let d = ''; for (let k = 0; k <= 72; k++) { const t = k / 72 * Math.PI * 2, c = Math.cos(t); const w = 1 - pinch * Math.exp(-(c * c) / 0.06); d += `${k ? 'L' : 'M'}${(CX + RX * c * (1 + 0.12 * pinch)).toFixed(1)} ${(CY + RY * Math.sin(t) * w).toFixed(1)}`; } return d + 'Z'; };
  const bar = (r, cx, cy, len, ang) => set(r, { x: cx - 5.5, y: cy - len / 2, height: len, transform: `rotate(${ang} ${cx} ${cy})` });
  function render(g, s, u, info) {
    const S = g._mt || (g._mt = build(g)), T = k => tr(L[k], info.lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // the stages over the lesson: 0 intro, 1 copy, 2 prophase, 3 metaphase, 4 anaphase, 5 telophase, 6 two cells
    const pinch = s === 5 ? ease(seg(u, 0.3, 0.9)) * 0.97 : s === 6 ? 0.97 : 0;
    set(S.mem, { d: outline(pinch) });
    const nucOn = s <= 1 ? 1 : s === 2 ? 1 - seg(u, 0.3, 0.6) : 0;
    set(S.nuc, { opacity: nucOn, 'stroke-dasharray': s === 2 ? '6 6' : '1 0' });
    S.nucs.forEach(n => set(n, { opacity: s === 5 ? seg(u, 0.2, 0.45) : s === 6 ? 1 : 0, cx: n === S.nucs[0] ? lerp(240, 220, pinch) : lerp(560, 580, pinch) }));
    const spindle = s === 2 ? seg(u, 0.5, 0.8) : s === 3 || s === 4 ? 1 : s === 5 ? 1 - seg(u, 0.2, 0.5) : 0;
    vis(S.spin, spindle);
    S.ch.forEach((c, k) => {
      const [lx, ly] = LOOSE[k], my = CY - 75 + k * 50, dup = s === 0 ? 0 : s === 1 ? seg(u, 0.3, 0.6) : 1;
      // where the pair sits: loose in the nucleus → condensed → on the middle line → pulled apart
      let cx = lx, cy = ly, ang = [20, -30, 60, -10][k], gap = 6 * dup, split = 0;
      if (s >= 3 || (s === 2 && u > 0.6)) { const p = s === 2 ? seg(u, 0.6, 1) : s === 3 ? 1 : 1; cx = lerp(lx, CX, s === 3 ? ease(seg(u, 0, 0.5)) : s > 3 ? 1 : p * 0.3); cy = lerp(ly, my, s === 3 ? ease(seg(u, 0, 0.5)) : s > 3 ? 1 : p * 0.3); ang = s >= 3 ? 0 : ang; }
      if (s === 4) split = ease(seg(u, 0.1, 0.85)); if (s >= 5) split = 1;
      // pulled to the poles; in the new cells they sit side by side inside each nucleus
      const ax = lerp(cx - gap, s >= 5 ? 196 + k * 16 : PL + 70, split), bx = lerp(cx + gap, s >= 5 ? 556 + k * 16 : PR - 70, split);
      const ay = s >= 5 ? CY : cy, by = ay;
      const condensed = s >= 2 ? (s === 2 ? seg(u, 0.05, 0.4) : 1) : 0;
      // before condensing, a chromosome is a long loose thread
      let d = ''; for (let j = 0; j <= 20; j++) { const t = j / 20; d += `${j ? 'L' : 'M'}${(lx - 30 + t * 60 + 8 * Math.sin(t * 12 + k + time * 0.6)).toFixed(1)} ${(ly + 10 * Math.sin(t * 9 + k * 2)).toFixed(1)}`; }
      set(c.loose, { d, opacity: (1 - condensed) * 0.8 });
      bar(c.a, ax, ay, c.len, ang); bar(c.b, bx, by, c.len, ang);
      set(c.a, { opacity: condensed }); set(c.b, { opacity: condensed * dup });
      set(c.cen, { cx: (ax + bx) / 2, cy: ay, opacity: condensed * (1 - split) });
      S.fibres[k * 2] && set(S.fibres[k * 2], { x1: PL, y1: CY, x2: ax, y2: ay }); S.fibres[k * 2 + 1] && set(S.fibres[k * 2 + 1], { x1: PR, y1: CY, x2: bx, y2: by });
    });
    S.poles.forEach((p, i) => set(p, { cx: s >= 5 ? (i ? lerp(PR, 690, pinch) : lerp(PL, 110, pinch)) : i ? PR : PL }));
    if (s === 0) { Ls.cap.show(T('intro'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('body'), 400, 420, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.dim }); }
    vis(S.inset, s === 1 ? seg(u, 0.15, 0.25) : 0);
    if (s === 1) { const k = ease(seg(u, 0.3, 0.6)); set(S.ia, { x: 677 - 12 * k }); set(S.ib, { x: 677 + 12 * k, opacity: seg(u, 0.3, 0.35) }); set(S.ic, { opacity: seg(u, 0.55, 0.65) }); }
    if (s === 1) { Ls.cap.show(T('copy'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('sister'), 400, 420, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.dim }); }
    if (s === 2) Ls.cap.show(T('pro'), 400, 420, seg(u, 0.1, 0.2), { anchor: 'middle' });
    if (s === 3) Ls.cap.show(T('meta'), 400, 420, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.yellow });
    if (s === 4) Ls.cap.show(T('ana'), 400, 420, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.yellow });
    if (s === 5) Ls.cap.show(T('telo'), 400, 420, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint });
    if (s === 6) { Ls.cap.show(T('same'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('cancer'), 400, 420, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.coral }); }
  }
  Showcase.add({
    id: 'mitosis',
    title: { en: 'How cells divide: mitosis', bn: 'কোষ কীভাবে বিভাজিত হয়: মাইটোসিস' },
    match: [/mitosis|cell division|how (do|does) (a )?cells? (divide|split|multiply|reproduce)/i, /মাইটোসিস|কোষ বিভাজন|কোষ.*বিভাজিত/],
    render,
    steps: [
      { min: 11, en: 'Your body is made of about thirty-seven trillion cells, and millions of them divide every second to help you grow and heal. In mitosis, one cell becomes two identical cells.',
        bn: 'তোমার দেহ প্রায় সাঁইত্রিশ লক্ষ কোটি কোষ দিয়ে তৈরি, আর বেড়ে ওঠা ও ক্ষত সারাতে প্রতি সেকেন্ডে এদের লাখো কোষ বিভাজিত হয়। মাইটোসিসে একটি কোষ থেকে তৈরি হয় দুটি অভিন্ন কোষ।' },
      { min: 12, en: 'First, before dividing, the cell copies all of its DNA. Each chromosome becomes two identical sister chromatids, held together at a point called the centromere.',
        bn: 'প্রথমে, বিভাজনের আগে, কোষটি তার সব ডিএনএ কপি করে। প্রতিটি ক্রোমোজোম হয়ে যায় দুটি অভিন্ন সিস্টার ক্রোমাটিড, যা সেন্ট্রোমিয়ার নামের একটি বিন্দুতে যুক্ত থাকে।' },
      { min: 12, en: 'In prophase, the long threads of DNA coil up tightly into chromosomes you could see under a microscope. The nucleus breaks down, and a spindle of fibres grows from the two ends of the cell.',
        bn: 'প্রোফেজে ডিএনএ-র লম্বা সুতোগুলো শক্ত করে কুণ্ডলী পাকিয়ে ক্রোমোজোম তৈরি করে, যা অণুবীক্ষণ যন্ত্রে দেখা যায়। নিউক্লিয়াস ভেঙে যায়, আর কোষের দুই প্রান্ত থেকে তন্তুর একটি স্পিন্ডল গড়ে ওঠে।' },
      { min: 10, en: 'In metaphase, the spindle fibres grab each chromosome and line them all up along the middle of the cell.',
        bn: 'মেটাফেজে স্পিন্ডল তন্তুগুলো প্রতিটি ক্রোমোজোমকে ধরে সবগুলোকে কোষের মাঝখান বরাবর সারিবদ্ধ করে।' },
      { min: 10, en: 'In anaphase, the sister chromatids are pulled apart, one to each end of the cell. Each side now has one complete copy of every chromosome.',
        bn: 'অ্যানাফেজে সিস্টার ক্রোমাটিডগুলোকে আলাদা করে টেনে নেওয়া হয়, একটি করে কোষের প্রতিটি প্রান্তে। এখন প্রতিটি পাশে প্রতিটি ক্রোমোজোমের একটি করে সম্পূর্ণ কপি।' },
      { min: 11, en: 'In telophase, a new nucleus forms around each set, and the cell membrane pinches in the middle until it splits into two.',
        bn: 'টেলোফেজে প্রতিটি সেটের চারপাশে একটি নতুন নিউক্লিয়াস তৈরি হয়, আর কোষঝিল্লি মাঝখানে চেপে আসে, যতক্ষণ না দুই ভাগ হয়ে যায়।' },
      { min: 12, en: 'The result is two cells, each with a full, identical set of chromosomes: forty-six in every human cell. Normally this is tightly controlled. When those controls fail and cells divide without stopping, the result is cancer.',
        bn: 'ফলাফল দুটি কোষ, প্রতিটিতে ক্রোমোজোমের একটি সম্পূর্ণ, অভিন্ন সেট: মানুষের প্রতিটি কোষে ছেচল্লিশটি। সাধারণত এটি কঠোরভাবে নিয়ন্ত্রিত। সেই নিয়ন্ত্রণ নষ্ট হয়ে কোষ যখন না থেমে বিভাজিত হতে থাকে, তখন হয় ক্যান্সার।' },
    ],
  });
})();
