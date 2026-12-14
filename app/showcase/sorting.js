/* Showcase: sorting. Bubble sort compares neighbours (≈ n²/2 checks); merge sort splits and merges (≈ n log n).
   Both run for real on the same 16 numbers; every frame shown is a real state of the array. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const START = [9, 3, 14, 6, 1, 12, 16, 5, 11, 2, 8, 15, 4, 10, 13, 7], N = START.length;
  // bubble sort: one frame per comparison
  const BUB = [];
  (() => { const a = START.slice(); let done = 0; for (let p = 0; p < N - 1; p++) { let swapped = false; for (let i = 0; i < N - 1 - p; i++) { const sw = a[i] > a[i + 1]; if (sw) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; swapped = true; } BUB.push({ a: a.slice(), i, sw, sortedFrom: N - p, n: BUB.length + 1 }); } done = p; if (!swapped) break; } BUB.push({ a: a.slice(), i: -1, sortedFrom: 0, n: BUB.length }); })();
  // merge sort (bottom-up): one frame per comparison while merging; width = size of the runs being merged
  const MER = [];
  (() => { let a = START.slice(), cmp = 0; MER.push({ a: a.slice(), w: 1, n: 0, lo: -1, hi: -1 }); for (let w = 1; w < N; w *= 2) { for (let lo = 0; lo < N; lo += 2 * w) { const mid = Math.min(lo + w, N), hi = Math.min(lo + 2 * w, N); const L_ = a.slice(lo, mid), R_ = a.slice(mid, hi); let i = 0, j = 0, k = lo; while (i < L_.length && j < R_.length) { cmp++; a[k++] = L_[i] <= R_[j] ? L_[i++] : R_[j++]; MER.push({ a: a.slice(), w, n: cmp, lo, hi }); } while (i < L_.length) a[k++] = L_[i++]; while (j < R_.length) a[k++] = R_[j++]; MER.push({ a: a.slice(), w, n: cmp, lo, hi }); } } MER.push({ a: a.slice(), w: N, n: cmp, lo: -1, hi: -1 }); })();
  const BUBN = BUB[BUB.length - 1].n, MERN = MER[MER.length - 1].n;
  const BW = 24, BG = 6, X0 = 160, BASE = 340, H = 13;
  const L = {
    why: { en: 'sorting is everywhere: search results, contacts, leaderboards', bn: 'সাজানো সব জায়গায়: সার্চের ফল, কন্টাক্ট, লিডারবোর্ড' },
    bubble: { en: 'bubble sort: compare neighbours, swap if out of order', bn: 'বাবল সর্ট: পাশাপাশি তুলনা, ভুল ক্রমে থাকলে অদলবদল' },
    checks: { en: 'comparisons', bn: 'তুলনা' }, big: { en: 'the biggest bubbles to the end each pass', bn: 'প্রতি দফায় সবচেয়ে বড়টি শেষে চলে যায়' },
    n2: { en: 'n items → up to n(n−1)/2 comparisons: 16 → 120, 1,000 → 499,500', bn: 'n টি উপাদান → সর্বোচ্চ n(n−1)/2 তুলনা: ১৬ → ১২০, ১,০০০ → ৪,৯৯,৫০০' },
    split: { en: 'merge sort: split in half, again and again', bn: 'মার্জ সর্ট: অর্ধেক করে ভাগ, বারবার' }, single: { en: 'until every piece is one item (already sorted)', bn: 'যতক্ষণ না প্রতিটি টুকরো একটি উপাদান (আগেই সাজানো)' },
    merge: { en: 'merge sorted pieces: keep taking the smaller front item', bn: 'সাজানো টুকরো জোড়া: সামনের ছোটটি নিতে থাকো' },
    race: { en: 'same 16 numbers, both algorithms', bn: 'একই ১৬টি সংখ্যা, দুটি অ্যালগরিদম' }, nlogn: { en: '1,000 items: ≈ 10,000 comparisons instead of ≈ 500,000', bn: '১,০০০ উপাদান: ≈ ৫,০০,০০০-এর বদলে ≈ ১০,০০০ তুলনা' },
    real: { en: 'Python’s sort uses Timsort: a clever mix of merge sort and insertion sort', bn: 'পাইথনের sort ব্যবহার করে টিমসর্ট: মার্জ আর ইনসার্শন সর্টের চতুর মিশ্রণ' },
    pick: { en: 'the right algorithm can be thousands of times faster', bn: 'সঠিক অ্যালগরিদম হাজার গুণ দ্রুত হতে পারে' },
  };
  function build(g) {
    const S = {};
    for (const n of ['one', 'race', 'lbl']) S[n] = el('g', {}, g);
    S.bars = Array.from({ length: N }, () => { const b = el('g', { 'data-ask': 'sorting algorithms' }, S.one); return { g: b, r: el('rect', { width: BW, rx: 4 }, b), t: el('text', { 'text-anchor': 'middle', class: 'sc-lbl sm', fill: '#0d0d10', style: 'font-weight:700' }, b) }; });
    S.mini = [0, 1].map(k => Array.from({ length: N }, () => el('rect', { width: 12, rx: 2 }, S.race)));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const col = (v, hl) => hl === 'cmp' ? C.yellow : hl === 'swap' ? C.coral : hl === 'done' ? C.mint : `hsl(${220 + v * 6} 70% ${50 + v}%)`;
  function drawBars(S, a, hl, offset = () => 0, lang) {
    S.bars.forEach((b, i) => {
      const v = a[i], x = X0 + i * (BW + BG) + offset(i), h = v * H;
      set(b.r, { x, y: BASE - h, height: h, fill: col(v, hl(i)) });
      const txt = lang === 'bn' ? bnNum(v) : String(v); if (b.t.textContent !== txt) b.t.textContent = txt;
      set(b.t, { x: x + BW / 2, y: BASE - 6 });
    });
  }
  function render(g, s, u, info) {
    const S = g._so || (g._so = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    vis(S.one, s <= 4 ? 1 : 0);
    if (s === 0) { drawBars(S, START, () => '', undefined, lang); Ls.cap.show(T('why'), 400, 50, seg(u, 0.1, 0.2), { anchor: 'middle' }); }
    if (s === 1 || s === 2) {
      const k = s === 1 ? Math.floor(seg(u, 0.05, 0.95) * 40) : 40 + Math.floor(seg(u, 0.02, 0.6) * (BUB.length - 41)), f = BUB[Math.min(BUB.length - 1, k)];
      drawBars(S, f.a, i => i >= f.sortedFrom ? 'done' : (i === f.i || i === f.i + 1) ? (f.sw ? 'swap' : 'cmp') : '', undefined, lang);
      Ls.a.show(`${T('checks')}: ${num(f.n)}`, 400, 380, 1, { anchor: 'middle', fill: C.yellow });
      if (s === 1) { Ls.cap.show(T('bubble'), 400, 50, seg(u, 0.02, 0.1), { anchor: 'middle' }); Ls.b.show(T('big'), 400, 410, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.mint }); }
      if (s === 2) Ls.cap.show(T('n2'), 400, 50, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.coral });
    }
    if (s === 3) {
      // splitting: gaps open between halves, quarters, eighths, single items
      const lv = seg(u, 0.05, 0.75) * 4, gapFor = i => { let o = 0; for (let L2 = 1; L2 <= 4; L2++) { const size = N >> L2, open = Math.max(0, Math.min(1, lv - (L2 - 1))); o += Math.floor(i / size) * 8 * open; } return o - 60 * Math.min(1, lv / 4); };
      drawBars(S, START, () => '', gapFor, lang);
      Ls.cap.show(T('split'), 400, 50, seg(u, 0.02, 0.1), { anchor: 'middle' }); Ls.a.show(T('single'), 400, 400, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.dim });
    }
    if (s === 4) {
      const k = Math.min(MER.length - 1, Math.floor(seg(u, 0.05, 0.9) * MER.length)), f = MER[k];
      const gapFor = i => Math.floor(i / Math.max(1, f.w * 2)) * 14 - 50 * (f.w >= N ? 0 : 1) + (f.w >= N ? 0 : 0);
      drawBars(S, f.a, i => f.w >= N ? 'done' : i >= f.lo && i < f.hi ? 'cmp' : '', f.w >= N ? () => 0 : gapFor, lang);
      Ls.a.show(`${T('checks')}: ${num(f.n)}`, 400, 380, 1, { anchor: 'middle', fill: C.yellow });
      Ls.cap.show(T('merge'), 400, 50, seg(u, 0.02, 0.1), { anchor: 'middle' });
    }
    // step 5: a race on the same numbers
    vis(S.race, s === 5 ? 1 : 0);
    if (s === 5) {
      const c = seg(u, 0.05, 0.85) * BUBN, bf = BUB[Math.min(BUB.length - 1, Math.floor(c))], mi = MER.findIndex(m => m.n >= Math.min(c, MERN)), mf = MER[mi < 0 ? MER.length - 1 : c >= MERN ? MER.length - 1 : mi];
      [bf.a, mf.a].forEach((a, k) => S.mini[k].forEach((r, i) => { const v = a[i], h = v * 9; set(r, { x: (k ? 450 : 90) + i * 16, y: 300 - h, height: h, fill: (k ? c >= MERN : bf.i < 0) ? C.mint : `hsl(${220 + v * 6} 70% ${50 + v}%)` }); }));
      Ls.a.show(`bubble: ${num(Math.min(Math.floor(c), BUBN))} ${T('checks')}`, 220, 340, 1, { anchor: 'middle', fill: bf.i < 0 ? C.mint : C.coral });
      Ls.b.show(`merge: ${num(Math.min(Math.floor(c), MERN))} ${T('checks')}`, 580, 340, 1, { anchor: 'middle', fill: c >= MERN ? C.mint : C.yellow });
      Ls.cap.show(T('race'), 400, 60, seg(u, 0.02, 0.1), { anchor: 'middle' }); Ls.c.show(T('nlogn'), 400, 400, seg(u, 0.85, 0.95), { anchor: 'middle', fill: C.mint });
    }
    if (s === 6) {
      vis(S.one, 1); drawBars(S, MER[MER.length - 1].a, () => 'done', undefined, lang);
      Ls.cap.show(T('pick'), 400, 50, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('real'), 400, 400, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.dim });
    }
  }
  Showcase.add({
    id: 'sorting',
    title: { en: 'Sorting: bubble sort vs merge sort', bn: 'সর্টিং: বাবল সর্ট বনাম মার্জ সর্ট' },
    match: [/bubble sort|merge sort|sorting algorithm|how (do |does )?(computers? )?sort|how (does )?sorting work/i, /সর্টিং|বাবল সর্ট|মার্জ সর্ট|সাজানোর অ্যালগরিদম/],
    render,
    debug: { bubble: BUBN, merge: MERN },
    steps: [
      { min: 10, en: 'Computers sort things all the time: search results, your contacts, game leaderboards. Here are sixteen numbers in a jumble. How do we put them in order?',
        bn: 'কম্পিউটার সারাক্ষণ জিনিস সাজায়: সার্চের ফলাফল, তোমার কন্টাক্ট, গেমের লিডারবোর্ড। এখানে ষোলোটি এলোমেলো সংখ্যা। এগুলোকে কীভাবে ক্রমে সাজাব?' },
      { min: 12, en: 'The simplest way is bubble sort. Walk along the list comparing neighbours, and swap any pair that is out of order. After each pass, the biggest remaining number has bubbled up to the end.',
        bn: 'সবচেয়ে সহজ উপায় হলো বাবল সর্ট। তালিকা ধরে এগোতে এগোতে পাশাপাশি দুটি করে তুলনা করো, আর ভুল ক্রমে থাকলে অদলবদল করো। প্রতি দফা শেষে বাকিগুলোর মধ্যে সবচেয়ে বড় সংখ্যাটি শেষে উঠে আসে।' },
      { min: 13, en: 'It works, but it is slow. With n items it can need about n squared over two comparisons. For sixteen items that is up to a hundred and twenty. For a thousand, nearly half a million.',
        bn: 'এটা কাজ করে, কিন্তু ধীর। n টি উপাদানে প্রায় n বর্গের অর্ধেক তুলনা লাগতে পারে। ষোলোটির জন্য সর্বোচ্চ একশো বিশটি। এক হাজারের জন্য প্রায় পাঁচ লাখ।' },
      { min: 11, en: 'Merge sort is smarter. Split the list in half, then split each half, again and again, until every piece is a single number. A single number is already sorted.',
        bn: 'মার্জ সর্ট আরও বুদ্ধিমান। তালিকাটিকে অর্ধেক করো, তারপর প্রতিটি অর্ধেককে আবার, বারবার, যতক্ষণ না প্রতিটি টুকরো একটি মাত্র সংখ্যা হয়। একটি সংখ্যা তো আগে থেকেই সাজানো।' },
      { min: 13, en: 'Now merge the pieces back together. To merge two sorted pieces, keep taking whichever front number is smaller. Pairs become sorted fours, fours become eights, and eights become the whole sorted list.',
        bn: 'এবার টুকরোগুলো আবার জোড়া দাও। দুটি সাজানো টুকরো জুড়তে বারবার সামনের যে সংখ্যাটি ছোট সেটি নাও। জোড়াগুলো হয় সাজানো চারটি, চারটি হয় আটটি, আর আটটি হয় পুরো সাজানো তালিকা।' },
      { min: 12, en: 'Race them on the same numbers. Merge sort needs only about n times log n comparisons. For a thousand items, that is around ten thousand instead of half a million.',
        bn: 'একই সংখ্যা দিয়ে দুটির দৌড় দেখো। মার্জ সর্টে লাগে মাত্র প্রায় n গুণ log n তুলনা। এক হাজার উপাদানের জন্য তা পাঁচ লাখের বদলে প্রায় দশ হাজার।' },
      { min: 11, en: 'Choosing the right algorithm can make a program thousands of times faster. Real languages use clever mixes: Python’s sort, Timsort, combines merge sort with insertion sort.',
        bn: 'সঠিক অ্যালগরিদম বেছে নিলে একটি প্রোগ্রাম হাজার গুণ দ্রুত হতে পারে। বাস্তবের প্রোগ্রামিং ভাষাগুলো চতুর মিশ্রণ ব্যবহার করে: পাইথনের sort, টিমসর্ট, মার্জ সর্টের সাথে ইনসার্শন সর্ট মিলিয়ে কাজ করে।' },
    ],
  });
})();
