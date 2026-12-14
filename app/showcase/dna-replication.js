/* Showcase: how DNA copies itself (replication). Hand-animated; enzyme names as most textbooks teach them (bacteria).
   Layout: the DNA lies flat across the board, 30 base pairs; the fork opens left to right.
   Top strand 5'→3' (lagging-strand template), bottom strand 3'→5' (leading-strand template). */
(() => {
  'use strict';
  const { el, set, seg, ease, smooth, lerp, track, fade, tr, label, C } = Showcase.lib;
  const SEQ = 'ATGCGATCCTAGGCATTACGGATCCGTAAT';
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const BASE = { A: '#FF7A5C', T: '#F5C46A', G: '#B18CFF', C: '#6FB7FF', U: '#FFC48A' };
  const N = SEQ.length, X0 = 52, DX = 24.5, xs = i => X0 + i * DX;
  const OLD = '#C9CDD8', NEW = '#5FE3B5', RNA = '#FF9F43';
  const TOP_C = 195, BOT_C = 255, TOP_O = 100, BOT_O = 350, LAG = 152, LEAD = 298, K = 2 * Math.PI / (10.5 * DX);
  const FRAG = [{ a: 0, p0: 9, p1: 10 }, { a: 11, p0: 18, p1: 19 }, { a: 20, p0: 24, p1: 25 }, { a: 26, p0: 28, p1: 29 }];
  const NICK = [10.5, 19.5, 25.5];   // between fragments, in base positions
  const PROOF = 14, WRONG = { A: 'G', T: 'C', G: 'A', C: 'T' };
  const rna = b => b === 'T' ? 'U' : b;         // primers are RNA: U instead of T
  const bonds = b => (b === 'G' || b === 'C') ? 3 : 2;

  const L = {
    letters: { en: 'billions of letters, copied in hours', bn: 'শত শত কোটি অক্ষর, কয়েক ঘণ্টায় কপি' },
    cell: { en: 'one cell', bn: 'একটি কোষ' }, two: { en: 'two cells: each needs a full copy', bn: 'দুটি কোষ: প্রত্যেকের চাই পূর্ণ কপি' },
    backbone: { en: 'sugar-phosphate backbone', bn: 'সুগার-ফসফেট মেরুদণ্ড' },
    rungs: { en: 'base pairs: the letters of the code', bn: 'ক্ষারক জোড়া: সংকেতের অক্ষর' },
    at: { en: 'A = T   2 hydrogen bonds', bn: 'A = T   ২টি হাইড্রোজেন বন্ধন' }, gc: { en: 'G ≡ C   3 hydrogen bonds', bn: 'G ≡ C   ৩টি হাইড্রোজেন বন্ধন' },
    origin: { en: 'origin', bn: 'অরিজিন' }, helicase: { en: 'helicase', bn: 'হেলিকেজ' }, fork: { en: 'replication fork', bn: 'রেপ্লিকেশন ফর্ক' },
    ssb: { en: 'single-strand binding proteins', bn: 'সিঙ্গল-স্ট্র্যান্ড বাইন্ডিং প্রোটিন' }, strain: { en: 'twisting strain', bn: 'পাক জমে টান' },
    topo: { en: 'topoisomerase', bn: 'টোপোআইসোমারেজ' }, primase: { en: 'primase', bn: 'প্রাইমেজ' }, primer: { en: 'RNA primer', bn: 'আরএনএ প্রাইমার' },
    pol3: { en: 'DNA polymerase III', bn: 'ডিএনএ পলিমারেজ III' }, speed: { en: '≈ 1,000 bases a second', bn: '≈ সেকেন্ডে ১,০০০ ক্ষারক' },
    dir: { en: 'builds 5′ → 3′ only', bn: 'শুধু 5′ → 3′ দিকে গড়ে' },
    leading: { en: 'leading strand: one continuous piece', bn: 'লিডিং স্ট্র্যান্ড: একটানা' },
    lagging: { en: 'lagging strand: built in pieces, away from the fork', bn: 'ল্যাগিং স্ট্র্যান্ড: টুকরো টুকরো, ফর্ক থেকে দূরে' },
    okazaki: { en: 'Okazaki fragment', bn: 'ওকাজাকি খণ্ড' }, pol1: { en: 'DNA polymerase I swaps RNA for DNA', bn: 'ডিএনএ পলিমারেজ I: আরএনএ সরিয়ে ডিএনএ' },
    ligase: { en: 'DNA ligase seals each gap', bn: 'ডিএনএ লাইগেজ প্রতিটি ফাঁক জোড়ে' },
    proof: { en: 'proofreading: wrong base out, right base in', bn: 'প্রুফরিডিং: ভুল ক্ষারক বাদ, সঠিকটি বসে' },
    errors: { en: '≈ 1 mistake per billion bases', bn: '≈ একশো কোটিতে ১টি ভুল' },
    old: { en: 'original strand', bn: 'পুরোনো সূত্র' }, new: { en: 'new strand', bn: 'নতুন সূত্র' },
    semi: { en: 'two identical copies, each half old and half new', bn: 'দুটি হুবহু কপি, প্রতিটির অর্ধেক পুরোনো, অর্ধেক নতুন' },
  };

  /* ---------- where everything is (step s, u = 0..1 through it, time in seconds) ---------- */
  function params(s, u, time) {
    const P = { s, u, time };
    P.ladder = s === 0 ? seg(u, 0.84, 1) : 1;
    P.twist = s === 0 ? 1 : s === 1 ? 1 - seg(u, 0.78, 0.98) : 0;
    P.phase = time * 1.25;
    P.letters = s === 2 ? seg(u, 0, 0.14) : s === 3 ? 1 - seg(u, 0, 0.12) : 0;
    P.hb = s >= 2 ? 1 : s === 1 ? seg(u, 0.85, 1) : 0;
    P.fork = track(s, u, 40, [[3, 0.12, 0.95, 330], [7, 0, 1, 600], [8, 0, 1, 745], [11, 0, 0.28, 830]], smooth);
    P.heli = s < 3 ? 0 : s === 3 ? seg(u, 0, 0.12) : s === 11 ? 1 - seg(u, 0.26, 0.36) : 1;
    P.ssb = track(s, u, 0, [[4, 0.05, 0.45, 1]], x => x);
    P.coils = s === 4 ? fade(u, 0, 0.3, 0.55, 0.85) : 0;
    P.topoX = s < 4 ? 900 : s === 4 ? lerp(880, P.fork + 130, ease(seg(u, 0.28, 0.5))) : Math.min(770, P.fork + 130);
    P.topo = s < 4 || s > 9 ? 0 : s === 4 ? seg(u, 0.28, 0.4) : 0.85;
    P.leadPrimer = track(s, u, 0, [[5, 0.25, 0.75, 1]], x => x);
    P.lead = track(s, u, 0, [[6, 0, 0.001, 101], [6, 0.12, 1, 320], [7, 0, 1, 585], [8, 0, 1, 730], [11, 0, 0.28, 800]], x => x);
    P.polLead = s >= 6 && s <= 8 ? (s === 6 ? seg(u, 0, 0.12) : 1) : s === 11 ? 1 - seg(u, 0.26, 0.36) : 0;
    const win = [[[8, 0.05, 0.15], [8, 0.15, 0.38]], [[8, 0.40, 0.48], [8, 0.48, 0.66]], [[8, 0.68, 0.76], [8, 0.76, 0.94]], [[11, 0.02, 0.1], [11, 0.1, 0.25]]];
    P.lagPrimer = win.map(([p]) => track(s, u, 0, [[...p, 1]], x => x));
    P.lagExt = win.map(([, e]) => track(s, u, 0, [[...e, 1]], x => x));
    P.fixed = [[9, 0.05, 0.2], [9, 0.2, 0.35], [9, 0.35, 0.48], [11, 0.25, 0.32], [9, 0.48, 0.6]].map(k => track(s, u, 0, [[...k, 1]], x => x));   // F1..F4, lead primer
    P.sealed = [[9, 0.62, 0.76], [9, 0.78, 0.92], [11, 0.3, 0.38]].map(k => track(s, u, 0, [[...k, 1]], x => x));
    P.split = s === 11 ? seg(u, 0.36, 0.5) : 0;
    P.dtw = s === 11 ? ease(seg(u, 0.5, 0.88)) : 0;
    return P;
  }
  const open = (x, fork) => smooth((fork - x) / 60);
  function yOf(which, x, P) {
    const o = open(x, P.fork);
    let y = which === 'top' ? lerp(TOP_C, TOP_O, o) : which === 'bot' ? lerp(BOT_C, BOT_O, o) : which === 'lag' ? LAG : LEAD;
    if (P.twist > 0 && (which === 'top' || which === 'bot')) {
      const c = (TOP_C + BOT_C) / 2, h = (BOT_C - TOP_C) / 2, cs = Math.cos(K * x + P.phase);
      y = which === 'top' ? c - h * lerp(1, cs, P.twist) : c + h * lerp(1, cs, P.twist);
    }
    if (P.split > 0 || P.dtw > 0) {
      const A = which === 'top' || which === 'lag', c = (A ? 126 : 324) + (A ? -18 : 18) * P.split, h = 26;
      const up = which === 'top' || which === 'lead', cs = Math.cos(K * x + P.phase + (A ? 0 : 1.4));
      y = c + (up ? -1 : 1) * h * lerp(1, cs, P.dtw);
    }
    return y;
  }
  // how far each new nucleotide has arrived (0..1)
  function builtLead(i, P) {
    if (i <= 2) return Math.max(0, Math.min(1, P.leadPrimer * 3 - i));
    return Math.max(0, Math.min(1, (P.lead - xs(i)) / 28));
  }
  const lagFrag = i => FRAG.findIndex(f => i >= f.a && i <= f.p1);
  function builtLag(i, P) {
    const k = lagFrag(i);
    if (k < 0) return 0;
    const f = FRAG[k];
    if (i >= f.p0) { const n = f.p1 - f.p0 + 1, j = f.p1 - i; return Math.max(0, Math.min(1, P.lagPrimer[k] * n - j)); }
    if (P.lagExt[k] <= 0) return 0;
    const xp = lerp(xs(f.p0), xs(f.a) - 14, P.lagExt[k]);   // lagging polymerase moves left, away from the fork
    return Math.max(0, Math.min(1, (xs(i) - xp) / 28));
  }
  const isPrimerLag = i => { const k = lagFrag(i); return k >= 0 && i >= FRAG[k].p0; };

  /* ---------- the scene's parts, made once ---------- */
  function build(g) {
    const S = {};
    for (const n of ['cell', 'dna', 'fx', 'enz', 'lbl', 'spotG']) S[n] = el('g', {}, g);
    // step 0: a cell that divides
    S.cells = [0, 1].map(() => {
      const cg = el('g', {}, S.cell);
      return { cg, mem: el('circle', { fill: 'rgba(123,140,255,.07)', stroke: 'rgba(123,140,255,.55)', 'stroke-width': 2 }, cg),
        nuc: el('circle', { fill: 'rgba(255,255,255,.035)', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 1.2 }, cg),
        chr: el('path', { fill: 'none', stroke: NEW, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, cg) };
    });
    S.ticker = el('text', { class: 'sc-mono', fill: 'rgba(237,237,239,.45)', y: 430 }, S.cell);
    // the DNA: backbones, bases, bonds
    const bb = (stroke, ask) => el('path', { fill: 'none', stroke, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'data-ask': ask }, S.dna);
    S.bbTop = bb(OLD, 'the sugar-phosphate backbone'); S.bbBot = bb(OLD, 'the sugar-phosphate backbone');
    S.bbLead = bb(NEW, 'the leading strand'); S.bbLeadP = bb(RNA, 'RNA primers');
    S.bbLag = bb(NEW, 'the lagging strand and Okazaki fragments'); S.bbLagP = bb(RNA, 'RNA primers');
    S.hb = el('path', { fill: 'none', stroke: 'rgba(237,237,239,.55)', 'stroke-width': 1.1, 'data-ask': 'hydrogen bonds between bases' }, S.dna);
    S.sweep = el('rect', { y: 172, width: 24, height: 106, rx: 8, fill: 'rgba(255,255,255,.08)', stroke: 'rgba(255,255,255,.28)' }, S.dna);
    const mkPeg = () => {
      const pg = el('g', { 'data-ask': 'base pairing (A–T, G–C)' }, S.dna);
      return { pg, line: el('line', { 'stroke-width': 8.5, 'stroke-linecap': 'round' }, pg), dot: el('circle', { r: 3.2, fill: '#E7E9F0' }, pg), tx: el('text', { class: 'sc-base', fill: '#0A0A0C' }, pg) };
    };
    S.pairs = Array.from({ length: N }, () => ({ top: mkPeg(), bot: mkPeg(), lag: mkPeg(), lead: mkPeg() }));
    // free nucleotides floating in, ready to be used
    S.free = Array.from({ length: 12 }, (_, k) => {
      const b = 'ATGC'[k % 4], fg = el('g', { opacity: 0, 'data-ask': 'free nucleotides' }, S.fx);
      el('line', { x1: 0, y1: -7, x2: 0, y2: 7, stroke: BASE[b], 'stroke-width': 7, 'stroke-linecap': 'round' }, fg);
      el('circle', { cx: 0, cy: -9, r: 2.8, fill: '#E7E9F0' }, fg);
      return fg;
    });
    S.coils = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: C.cyan, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0 }, S.fx));
    S.origin = el('g', { 'data-ask': 'the origin of replication' }, S.fx);
    el('line', { x1: 0, y1: -40, x2: 0, y2: 40, stroke: C.yellow, 'stroke-width': 1.4, 'stroke-dasharray': '3 4' }, S.origin);
    el('path', { d: 'M0 -40 l14 6 l-14 6 Z', fill: C.yellow }, S.origin);
    // enzymes
    S.heli = el('g', { 'data-ask': 'helicase' }, S.enz);
    S.heliRot = el('g', {}, S.heli);
    for (let k = 0; k < 6; k++) {
      const a0 = k * Math.PI / 3 + 0.12, a1 = (k + 1) * Math.PI / 3 - 0.12, r = 20;
      el('path', { d: `M${(r * Math.cos(a0)).toFixed(1)} ${(r * Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(a1)).toFixed(1)} ${(r * Math.sin(a1)).toFixed(1)}`, fill: 'none', stroke: C.pink, 'stroke-width': 10, 'stroke-linecap': 'round' }, S.heliRot);
    }
    el('circle', { r: 27, fill: 'none', stroke: 'rgba(255,107,154,.35)', 'stroke-width': 1.2 }, S.heli);
    S.topo = el('g', { 'data-ask': 'topoisomerase' }, S.enz);
    el('rect', { x: -20, y: -15, width: 40, height: 30, rx: 12, fill: 'rgba(61,214,245,.22)', stroke: C.cyan, 'stroke-width': 2 }, S.topo);
    el('path', { d: 'M-8 -15 L0 -3 L8 -15', fill: 'none', stroke: C.cyan, 'stroke-width': 2, 'stroke-linejoin': 'round' }, S.topo);
    const blob = (ask, fill, stroke, rx, ry) => {
      const b = el('g', { 'data-ask': ask }, S.enz);
      el('ellipse', { rx, ry, fill, stroke, 'stroke-width': 2 }, b);
      el('circle', { cx: rx * 0.55, cy: -ry * 0.6, r: ry * 0.45, fill, stroke, 'stroke-width': 1.6 }, b);
      return b;
    };
    S.primase = blob('primase', 'rgba(245,196,106,.28)', C.yellow, 20, 13);
    S.pol1 = blob('DNA polymerase I', 'rgba(111,183,255,.25)', C.sky, 19, 13);
    const pol = ask => {
      const p = el('g', { 'data-ask': ask }, S.enz);
      el('path', { d: 'M-30 -22 Q-30 -30 -22 -30 L22 -30 Q30 -30 30 -22 L30 22 Q30 30 22 30 L-22 30 Q-30 30 -30 22 Z M-11 -9 L11 -9 L11 9 L-11 9 Z', fill: 'rgba(177,140,255,.24)', 'fill-rule': 'evenodd', stroke: C.violet, 'stroke-width': 2.2 }, p);
      el('circle', { r: 15, fill: 'none', stroke: 'rgba(177,140,255,.7)', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, p);
      return p;
    };
    S.polLead = pol('DNA polymerase III'); S.polLag = pol('DNA polymerase III'); S.polProof = pol('DNA polymerase proofreading');
    S.ligase = el('g', { 'data-ask': 'DNA ligase' }, S.enz);
    el('path', { d: 'M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z', fill: 'rgba(95,227,181,.35)', stroke: NEW, 'stroke-width': 2, 'stroke-linejoin': 'round' }, S.ligase);
    S.ssb = Array.from({ length: N }, () => [0, 1].map(() => el('circle', { r: 5.5, fill: 'rgba(168,179,255,.75)', stroke: '#C9D0FF', 'stroke-width': 1, 'data-ask': 'single-strand binding proteins' }, S.enz)));
    // labels
    S.L = {};
    for (const n of ['top', 'mid', 'bot', 'side', 'ends5', 'ends3', 'b5', 'b3', 'leg1', 'leg2', 'enz1', 'enz2', 'note', 'old1', 'new1', 'old2', 'new2', 'big'])
      S.L[n] = label(S.lbl, n === 'big' ? 'sc-lbl lg' : 'sc-lbl');
    S.spot = el('path', { fill: 'rgba(5,5,8,.62)', 'fill-rule': 'evenodd', 'pointer-events': 'none' }, S.spotG);
    S.mark = el('text', { class: 'sc-lbl lg', 'text-anchor': 'middle' }, S.spotG);
    return S;
  }

  function render(g, s, u, info) {
    const S = g._dna || (g._dna = build(g)), lang = info.lang, time = info.t + s * 3.1;
    const P = params(s, u, time);

    /* step 0: one cell becomes two */
    const cellOp = s === 0 ? 1 - seg(u, 0.78, 0.92) : 0;
    set(S.cell, { opacity: cellOp, display: cellOp > 0 ? 'inline' : 'none' });
    if (cellOp > 0) {
      const k = ease(seg(u, 0.36, 0.7));
      S.cells.forEach((c, j) => {
        const cx = 400 + (j ? 1 : -1) * 150 * k, r = lerp(122, 96, k), nr = lerp(50, 38, k);
        set(c.mem, { cx, cy: 222, r }); set(c.nuc, { cx, cy: 222, r: nr });
        let d = '';
        for (let a = 0; a <= 30; a++) {
          const ang = a / 30 * Math.PI * 4.2 + time * 0.6 + j, rr = nr * 0.6 * (0.45 + 0.55 * Math.abs(Math.sin(a * 0.9)));
          d += `${a ? 'L' : 'M'}${(cx + rr * Math.cos(ang)).toFixed(1)} ${(222 + rr * Math.sin(ang)).toFixed(1)}`;
        }
        set(c.chr, { d });
        set(c.cg, { opacity: j === 0 ? 1 : (k > 0.02 ? 1 : 0) });
      });
      const run = 'ATGCGATCCTAGGCATTACGGATCCGTAATGCATGCCGATTACGGATCAGT'.repeat(4);
      if (S.ticker.textContent !== run) S.ticker.textContent = run;
      set(S.ticker, { x: 10 - (time * 38) % 460, opacity: seg(u, 0.12, 0.25) * 0.9 });
    }

    /* the DNA */
    set(S.dna, { opacity: P.ladder, display: P.ladder > 0 ? 'inline' : 'none' });
    set(S.fx, { opacity: P.ladder }); set(S.enz, { opacity: P.ladder });
    const path = (which, x0, x1) => { let d = ''; for (let x = x0; x <= x1 + 0.1; x += 6) d += `${d ? 'L' : 'M'}${Math.min(x, x1).toFixed(1)} ${yOf(which, Math.min(x, x1), P).toFixed(1)}`; return d; };
    set(S.bbTop, { d: path('top', 30, 775) }); set(S.bbBot, { d: path('bot', 30, 775) });
    // the new strands: runs of arrived nucleotides; primers stay orange until DNA polymerase I swaps them; nicks until ligase
    const runs = (ok, which, cutAfter) => {
      let d = '', start = -1;
      for (let i = 0; i <= N; i++) {
        const on = i < N && ok(i);
        if (on && start < 0) start = i;
        const end = start >= 0 && (!on || (cutAfter && cutAfter(i)));
        if (end) { const last = on ? i : i - 1; d += path(which, xs(start) - 10, xs(last) + (on ? 5 : 10)); start = -1; }
      }
      return d || 'M0 0';
    };
    const leadOk = i => builtLead(i, P) > 0.95, leadPrim = i => i <= 2 && P.fixed[4] < 0.5;
    set(S.bbLead, { d: runs(i => leadOk(i) && !leadPrim(i), 'lead') });
    set(S.bbLeadP, { d: runs(i => leadOk(i) && leadPrim(i), 'lead') });
    const lagOk = i => builtLag(i, P) > 0.95, fragFixed = i => { const k = lagFrag(i); return k >= 0 && P.fixed[k] >= 0.5; };
    const lagPrim = i => isPrimerLag(i) && !fragFixed(i);
    const nickAfter = i => NICK.some((n, k) => Math.abs(n - (i + 0.5)) < 0.01 && P.sealed[k] < 0.99);
    set(S.bbLag, { d: runs(i => lagOk(i) && !lagPrim(i), 'lag', nickAfter) });
    set(S.bbLagP, { d: runs(i => lagOk(i) && lagPrim(i), 'lag', nickAfter) });

    // bases and bonds
    let hb = '';
    const sweepI = s === 2 && u > 0.3 && u < 0.88 ? Math.floor(seg(u, 0.3, 0.88) * N) : -1;
    set(S.sweep, { x: sweepI >= 0 ? xs(sweepI) - 12 : -100, opacity: sweepI >= 0 ? 1 : 0 });
    const proofLetters = s === 10 ? seg(u, 0.1, 0.2) : 0;
    for (let i = 0; i < N; i++) {
      const x = xs(i), o = open(x, P.fork), tb = SEQ[i], bb = PAIR[tb];
      const yT = yOf('top', x, P), yB = yOf('bot', x, P), yLag = yOf('lag', x, P), yLead = yOf('lead', x, P);
      const lagB = builtLag(i, P), leadB0 = builtLead(i, P);
      const closed = o < 0.5 && P.split === 0;
      const peg = (pk, y, toward, base, b, color, letter) => {
        const dir = Math.sign(toward - y) || 1, len = Math.max(0, Math.min(19, Math.abs(toward - y) / 2 - 3));
        set(pk.pg, { opacity: b > 0 ? Math.min(1, b * 1.4) : 0, display: b > 0 ? 'inline' : 'none', transform: `translate(0 ${((1 - b) * dir * -26).toFixed(1)})` });
        if (b <= 0) return y + dir * len;
        set(pk.line, { x1: x, y1: y + dir * 3, x2: x, y2: y + dir * (3 + len), stroke: color });
        set(pk.dot, { cx: x, cy: y });
        set(pk.tx, { x, y: y + dir * (3 + len / 2) + 3.5, opacity: letter });
        if (pk.tx.textContent !== base) pk.tx.textContent = base;
        return y + dir * (3 + len);
      };
      const near = Math.abs(i - PROOF) <= 2 ? proofLetters : 0;
      const endT = peg(S.pairs[i].top, yT, closed ? yB : yLag, tb, 1, BASE[tb], P.letters);
      const endB = peg(S.pairs[i].bot, yB, closed ? yT : yLead, bb, 1, BASE[bb], Math.max(P.letters, near));
      // new nucleotides on the lagging strand (pairing with the top strand)
      const lb = isPrimerLag(i) && !fragFixed(i) ? rna(bb) : bb;
      const endLag = peg(S.pairs[i].lag, yLag, yT, lb, lagB, BASE[lb], 0);
      // and on the leading strand (pairing with the bottom strand: the same letters as the top)
      const prim = i <= 2 && P.fixed[4] < 0.5;
      let nb = prim ? rna(tb) : tb, nbB = leadB0, jig = 0;
      if (s === 10 && i === PROOF) {   // proofreading: a wrong base slips in, is cut out, and the right one goes in
        const w = WRONG[tb];
        if (u < 0.5) { nb = w; nbB = seg(u, 0.15, 0.32); jig = u > 0.33 ? Math.sin(time * 18) * 2.5 : 0; }
        else if (u < 0.66) { nb = w; nbB = 1 - seg(u, 0.5, 0.64); }
        else nbB = seg(u, 0.66, 0.8);
      }
      const endLead = peg(S.pairs[i].lead, yLead + jig, yB, nb, nbB, BASE[nb], near);
      // hydrogen bonds between partners paired right now
      const addBonds = (y1, y2, n) => { if (Math.abs(y2 - y1) < 2) return; for (let k = 0; k < n; k++) { const dx = (k - (n - 1) / 2) * 3.2; hb += `M${(x + dx).toFixed(1)} ${y1.toFixed(1)}L${(x + dx).toFixed(1)} ${y2.toFixed(1)}`; } };
      if (P.hb > 0 && closed && P.twist < 0.5) addBonds(endT, endB, bonds(tb));
      if (!closed && lagB > 0.95) addBonds(endT, endLag, bonds(tb));
      if (!closed && nbB > 0.95 && !(s === 10 && i === PROOF && u < 0.66)) addBonds(endB, endLead, bonds(tb));
      // single-strand binding proteins on bare template
      const bare = o > 0.9 && P.split === 0, stag = Math.max(0, Math.min(1, P.ssb * N * 1.4 - (N - i) * 0.4));
      set(S.ssb[i][0], { cx: x, cy: yT - 10, opacity: i % 2 || !bare || lagB > 0.3 ? 0 : P.ssb * stag });
      set(S.ssb[i][1], { cx: x, cy: yB + 10, opacity: i % 2 || !bare || leadB0 > 0.3 ? 0 : P.ssb * stag });
    }
    set(S.hb, { d: hb || 'M0 0', opacity: s >= 2 ? 1 : P.hb });

    // the origin flag
    set(S.origin, { transform: 'translate(64 225)', opacity: s >= 3 && s <= 9 ? (s === 3 ? seg(u, 0, 0.1) : 1) * (s >= 8 ? 0.4 : 1) : 0 });
    // enzymes
    const fx = P.fork;
    set(S.heli, { transform: `translate(${Math.min(fx, 800).toFixed(1)} 225)`, opacity: P.heli });
    set(S.heliRot, { transform: `rotate(${((time * 160) % 360).toFixed(0)})` });
    set(S.topo, { transform: `translate(${P.topoX.toFixed(1)} 225)`, opacity: P.topo });
    S.coils.forEach((c, k) => {
      const cx = fx + 70 + k * 58;
      let d = '';
      for (let a = 0; a <= 30; a++) { const t = a / 30; d += `${a ? 'L' : 'M'}${(cx - 18 + t * 36).toFixed(1)} ${(166 - 10 * Math.sin(t * Math.PI * 4 + time * 3)).toFixed(1)}`; }
      set(c, { d, opacity: P.coils * (cx < 790 ? 1 : 0) });
    });
    // primase lays the leading primer, then each lagging primer
    let prim = null;
    if (s === 5) prim = { x: lerp(-40, 76, ease(seg(u, 0, 0.22))) - seg(u, 0.8, 1) * 120, y: 324, op: fade(u, 0, 0.12, 0.8, 0.92) };
    FRAG.forEach((f, k) => {
      const w = k < 3 ? 8 : 11, a = [0.05, 0.40, 0.68, 0.02][k], b = [0.15, 0.48, 0.76, 0.1][k];
      if (s === w && u > a - 0.04 && u < b + 0.03) prim = { x: lerp(xs(f.p1) + 10, xs(f.p0) - 4, seg(u, a, b)), y: 126, op: fade(u, a - 0.04, a, b, b + 0.03) };
    });
    set(S.primase, { transform: prim ? `translate(${prim.x.toFixed(1)} ${prim.y})` : 'translate(-99 -99)', opacity: prim ? prim.op : 0 });
    // DNA polymerase III on the leading strand, right behind the fork
    set(S.polLead, { transform: `translate(${Math.max(P.lead, 101).toFixed(1)} 324)`, opacity: P.polLead });
    // on the lagging strand it works backwards, one fragment at a time
    let pl = null;
    FRAG.forEach((f, k) => { const e = P.lagExt[k]; if (e > 0 && e < 1) pl = lerp(xs(f.p0), xs(f.a) - 14, e); });
    set(S.polLag, { transform: `translate(${pl == null ? -99 : pl.toFixed(1)} 126)`, opacity: pl == null ? 0 : 1 });
    // DNA polymerase I swaps primers; ligase seals the nicks
    let p1 = null;
    for (const [ws, a, b, x, y] of [[9, 0.05, 0.2, xs(10), 126], [9, 0.2, 0.35, xs(19), 126], [9, 0.35, 0.48, xs(25), 126], [9, 0.48, 0.6, xs(2), 272], [11, 0.25, 0.32, xs(29), 126]])
      if (s === ws && u > a && u < b) p1 = { x: x - seg(u, a, b) * 30, y, op: fade(u, a, a + 0.03, b - 0.03, b) };
    set(S.pol1, { transform: p1 ? `translate(${p1.x.toFixed(1)} ${p1.y})` : 'translate(-99 -99)', opacity: p1 ? p1.op : 0 });
    let lg = null;
    for (const [ws, a, b, k] of [[9, 0.62, 0.76, 0], [9, 0.78, 0.92, 1], [11, 0.3, 0.38, 2]])
      if (s === ws && u > a && u < b) lg = { x: X0 + NICK[k] * DX, op: fade(u, a, a + 0.03, b - 0.02, b), r: (time * 120) % 360 };
    set(S.ligase, { transform: lg ? `translate(${lg.x.toFixed(1)} 152) rotate(${lg.r.toFixed(0)})` : 'translate(-99 -99)', opacity: lg ? lg.op : 0 });
    // proofreading polymerase
    const pp = s === 10 ? { x: xs(PROOF) + (u < 0.35 ? 22 : u < 0.5 ? lerp(22, 0, seg(u, 0.35, 0.5)) : 0), op: fade(u, 0.05, 0.15, 0.9, 1) } : null;
    set(S.polProof, { transform: pp ? `translate(${pp.x.toFixed(1)} 324)` : 'translate(-99 -99)', opacity: pp ? pp.op : 0 });
    // free nucleotides drifting in around the working polymerase
    const fOp = s >= 6 && s <= 8 ? 0.85 : 0, cx0 = s === 8 && pl != null ? pl : Math.max(P.lead, 101), cy0 = s === 8 && pl != null ? 126 : 330;
    S.free.forEach((f, k) => {
      const a = time * (0.5 + k * 0.07) + k * 2.1, rx = 70 + (k % 3) * 22, ry = 22 + (k % 4) * 6;
      set(f, { transform: `translate(${(cx0 - 40 + rx * Math.cos(a)).toFixed(1)} ${(cy0 + (k % 2 ? 6 : -6) + ry * Math.sin(a * 1.3)).toFixed(1)}) rotate(${((a * 57) % 360).toFixed(0)})`,
        opacity: fOp * (0.35 + 0.35 * Math.sin(a * 2 + k)) });
    });

    /* labels, step by step */
    const T = k => tr(L[k], lang), Ls = S.L;
    for (const k in Ls) Ls[k].show('', 0, 0, 0);
    if (s === 0) {
      Ls.top.show(T('letters'), 400, 400, seg(u, 0.14, 0.26) * (1 - seg(u, 0.78, 0.9)), { anchor: 'middle' });
      Ls.mid.show(T(u < 0.4 ? 'cell' : 'two'), 400, 72, seg(u, 0.02, 0.1) * (1 - seg(u, 0.78, 0.9)), { anchor: 'middle' });
    } else if (s === 1) {
      Ls.top.show(T('backbone'), 120, 120, fade(u, 0.08, 0.2, 0.75, 0.82), { to: [196, yOf('top', 196, P) - 4], from: [150, 126] });
      Ls.bot.show(T('rungs'), 430, 340, fade(u, 0.3, 0.42, 0.75, 0.82), { to: [418, 240], from: [440, 326] });
    } else if (s === 2) {
      Ls.leg1.show(T('at'), 540, 72, seg(u, 0.12, 0.24), { fill: BASE.A });
      Ls.leg2.show(T('gc'), 540, 98, seg(u, 0.2, 0.32), { fill: BASE.G });
      Ls.ends5.show('5′', 26, 190, seg(u, 0.62, 0.72), { anchor: 'middle', fill: C.yellow });
      Ls.ends3.show('3′', 782, 190, seg(u, 0.62, 0.72), { anchor: 'middle', fill: C.yellow });
      Ls.b3.show('3′', 26, 272, seg(u, 0.66, 0.76), { anchor: 'middle', fill: C.yellow });
      Ls.b5.show('5′', 782, 272, seg(u, 0.66, 0.76), { anchor: 'middle', fill: C.yellow });
      Ls.side.show('5′  →  3′', 400, 150, seg(u, 0.64, 0.74), { anchor: 'middle', fill: C.yellow });
      Ls.note.show('3′  ←  5′', 400, 310, seg(u, 0.68, 0.78), { anchor: 'middle', fill: C.yellow });
    } else if (s === 3) {
      Ls.side.show(T('origin'), 64, 172, fade(u, 0.04, 0.14, 0.9, 1), { anchor: 'middle', fill: C.yellow });
      Ls.enz1.show(T('helicase'), Math.min(fx + 34, 740), 230, seg(u, 0.1, 0.2), { fill: C.pink });
      Ls.note.show(T('fork'), Math.max(fx - 110, 120), 230, seg(u, 0.55, 0.68), { anchor: 'middle' });
    } else if (s === 4) {
      Ls.top.show(T('ssb'), 120, 64, seg(u, 0.12, 0.25), { to: [xs(4), TOP_O - 16], from: [150, 70] });
      Ls.side.show(T('strain'), Math.min(fx + 128, 700), 136, P.coils, { anchor: 'middle', fill: C.cyan });
      Ls.enz1.show(T('topo'), Math.min(P.topoX, 740), 270, seg(u, 0.4, 0.52), { anchor: 'middle', fill: C.cyan });
    } else if (s === 5) {
      Ls.enz1.show(T('primase'), 76, 374, fade(u, 0.15, 0.25, 0.8, 0.9), { anchor: 'middle', fill: C.yellow });
      Ls.note.show(T('primer'), 160, 262, seg(u, 0.55, 0.68), { to: [xs(1), LEAD - 6], from: [158, 258], fill: RNA });
    } else if (s === 6) {
      Ls.enz1.show(T('pol3'), Math.max(P.lead, 101), 386, seg(u, 0.08, 0.18), { anchor: 'middle', fill: C.violet });
      Ls.note.show(T('dir'), 110, 262, seg(u, 0.35, 0.47), { fill: NEW });
      Ls.side.show(T('speed'), 600, 410, seg(u, 0.7, 0.82), { anchor: 'middle' });
    } else if (s === 7) {
      Ls.note.show(T('leading'), Math.max(P.lead - 250, 60), 262, seg(u, 0.25, 0.38), { fill: NEW });
    } else if (s === 8) {
      Ls.top.show(T('lagging'), 400, 56, seg(u, 0.1, 0.22), { anchor: 'middle', fill: NEW });
      Ls.note.show(T('okazaki'), xs(5), 190, seg(u, 0.38, 0.48), { anchor: 'middle' });
      Ls.side.show(T('okazaki'), xs(15), 190, seg(u, 0.66, 0.74) * 0.75, { anchor: 'middle' });
    } else if (s === 9) {
      Ls.enz1.show(T('pol1'), 400, 56, fade(u, 0.04, 0.14, 0.55, 0.62), { anchor: 'middle', fill: C.sky });
      Ls.enz2.show(T('ligase'), 400, 56, seg(u, 0.62, 0.7), { anchor: 'middle', fill: NEW });
    } else if (s === 10) {
      Ls.top.show(T('proof'), 400, 214, seg(u, 0.12, 0.24), { anchor: 'middle' });
      Ls.note.show(T('errors'), 400, 432, seg(u, 0.82, 0.92), { anchor: 'middle', fill: NEW });
    } else if (s === 11) {
      const lo = seg(u, 0.4, 0.55), yA = 126 - 18 * P.split, yB = 324 + 18 * P.split;
      Ls.old1.show(T('old'), 20, yA - 36, lo, { fill: OLD }); Ls.new1.show(T('new'), 20, yA + 46, lo, { fill: NEW });
      Ls.new2.show(T('new'), 20, yB - 36, lo, { fill: NEW }); Ls.old2.show(T('old'), 20, yB + 46, lo, { fill: OLD });
      Ls.big.show(T('semi'), 400, 232, seg(u, 0.62, 0.74), { anchor: 'middle' });
    }
    // proofreading spotlight
    const spotOp = s === 10 ? fade(u, 0.02, 0.12, 0.9, 1) : 0, cxs = xs(PROOF), cys = 322, r = 64;
    set(S.spot, { d: `M0 0H800V450H0Z M${cxs - r} ${cys} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`, opacity: spotOp, display: spotOp > 0 ? 'inline' : 'none' });
    const mk = s === 10 && u > 0.82 ? '✓' : s === 10 && u > 0.33 && u < 0.6 ? '✗' : '';
    if (S.mark.textContent !== mk) S.mark.textContent = mk;
    set(S.mark, { x: cxs + 46, y: cys + 46, fill: u > 0.8 ? NEW : C.red, opacity: spotOp });
  }

  Showcase.add({
    id: 'dna-replication',
    title: { en: 'How DNA copies itself', bn: 'ডিএনএ কীভাবে নিজের কপি তৈরি করে' },
    match: [/\bdna\b.*(replicat|cop(y|ies|ied)|duplicat)|(replicat|cop(y|ies|ied)|duplicat).*\bdna\b/i, /ডিএনএ.*(প্রতিলিপি|অনুলিপি|রেপ্লিকেশন|কপি)|(প্রতিলিপি|অনুলিপি|রেপ্লিকেশন|কপি).*ডিএনএ/],
    render,
    steps: [
      { min: 14, en: 'Every time one of your cells divides, both new cells need a complete copy of its DNA. That is billions of letters of genetic code, copied in a few hours, with almost no mistakes. So how does a cell copy a molecule that long, that accurately?',
        bn: 'যতবার তোমার শরীরের একটি কোষ বিভাজিত হয়, নতুন দুটি কোষেরই ডিএনএ-র একটি সম্পূর্ণ কপি দরকার হয়। এটি শত শত কোটি অক্ষরের জিনগত সংকেত, যা কয়েক ঘণ্টায় প্রায় কোনো ভুল ছাড়াই কপি করা হয়। তাহলে এত লম্বা একটি অণু কোষ এত নিখুঁতভাবে কপি করে কীভাবে?' },
      { min: 14, en: 'DNA is a double helix: two long strands twisted around each other, like a spiral staircase. The sides of the staircase are the sugar-phosphate backbones. The steps are pairs of bases, and those bases are the letters of the code. To copy it, let us untwist it into a flat ladder.',
        bn: 'ডিএনএ একটি দ্বিসূত্রক হেলিক্স: দুটি লম্বা সূত্র একে অপরকে পেঁচিয়ে আছে, ঠিক একটি প্যাঁচানো সিঁড়ির মতো। সিঁড়ির দুই পাশ হলো সুগার-ফসফেট মেরুদণ্ড। আর সিঁড়ির ধাপগুলো হলো ক্ষারকের জোড়া, এই ক্ষারকগুলোই সংকেতের অক্ষর। কপি করার জন্য চলো এটিকে একটি সোজা মইয়ের মতো খুলে ফেলি।' },
      { min: 15, en: 'There are four bases: A, T, G and C, and they always pair the same way. A pairs with T, held by two hydrogen bonds, and G pairs with C, held by three. So each strand is a perfect template for the other. Notice the two strands run in opposite directions: five prime to three prime, and three prime to five prime.',
        bn: 'ক্ষারক চার ধরনের: A, T, G আর C, আর এরা সবসময় একইভাবে জোড়া বাঁধে। A জোড়া বাঁধে T-এর সাথে, দুটি হাইড্রোজেন বন্ধনে; আর G জোড়া বাঁধে C-এর সাথে, তিনটি বন্ধনে। তাই প্রতিটি সূত্রই অন্যটির নিখুঁত ছাঁচ। খেয়াল করো, সূত্র দুটি উল্টো দিকে চলে: একটি ফাইভ প্রাইম থেকে থ্রি প্রাইম, অন্যটি থ্রি প্রাইম থেকে ফাইভ প্রাইম।' },
      { min: 13, en: 'Copying begins at a spot called the origin of replication. An enzyme called helicase grips the DNA and moves along it, breaking the hydrogen bonds and unzipping the two strands. The Y-shaped opening it leaves behind is called the replication fork.',
        bn: 'কপি শুরু হয় একটি নির্দিষ্ট জায়গা থেকে, যার নাম রেপ্লিকেশনের অরিজিন বা উৎস। হেলিকেজ নামের একটি এনজাইম ডিএনএ আঁকড়ে ধরে এগিয়ে যায়, হাইড্রোজেন বন্ধন ভেঙে দুটি সূত্রকে চেইনের মতো খুলে দেয়। পেছনে যে Y আকৃতির ফাঁক তৈরি হয়, তার নাম রেপ্লিকেশন ফর্ক।' },
      { min: 13, en: 'Separated strands would snap back together, so single-strand binding proteins coat them and hold them apart. Meanwhile, unzipping piles up twisting strain in the DNA ahead of the fork. Topoisomerase relieves it by cutting the DNA, letting it untwist, and sealing it again.',
        bn: 'আলাদা হওয়া সূত্রগুলো আবার জোড়া লেগে যেতে চায়, তাই সিঙ্গল-স্ট্র্যান্ড বাইন্ডিং প্রোটিন এদের গায়ে লেগে আলাদা করে ধরে রাখে। এদিকে খোলার সময় ফর্কের সামনের ডিএনএ-তে পাক জমে টান তৈরি হয়। টোপোআইসোমারেজ ডিএনএ কেটে পাকটা খুলে দেয়, তারপর আবার জুড়ে দেয়।' },
      { min: 12, en: 'Now the copying itself. The main copying enzyme cannot start a new strand from nothing; it can only add to one that has already begun. So an enzyme called primase lays down a short starter: an RNA primer, just a few bases long.',
        bn: 'এবার আসল কপি করা। মূল কপি করার এনজাইম শূন্য থেকে নতুন সূত্র শুরু করতে পারে না; সে শুধু আগে থেকে শুরু হওয়া সূত্রের সাথে যোগ করতে পারে। তাই প্রাইমেজ নামের একটি এনজাইম একটি ছোট সূচনা বসিয়ে দেয়: কয়েকটি ক্ষারকের একটি আরএনএ প্রাইমার।' },
      { min: 14, en: 'DNA polymerase, called polymerase three in bacteria, clamps onto the primer and starts building. It reads the template and adds the matching nucleotide each time: A opposite T, G opposite C. It can only build in one direction, five prime to three prime, and in bacteria it adds about a thousand bases every second.',
        bn: 'ডিএনএ পলিমারেজ, ব্যাকটেরিয়ায় যার নাম পলিমারেজ থ্রি, প্রাইমারে আটকে গিয়ে গড়তে শুরু করে। সে ছাঁচ পড়ে আর প্রতিবার মিলে যাওয়া নিউক্লিওটাইড যোগ করে: T-এর উল্টোদিকে A, C-এর উল্টোদিকে G। সে শুধু এক দিকেই গড়তে পারে, ফাইভ প্রাইম থেকে থ্রি প্রাইম, আর ব্যাকটেরিয়ায় প্রতি সেকেন্ডে প্রায় এক হাজার ক্ষারক যোগ করে।' },
      { min: 12, en: 'On this strand, building five prime to three prime means moving toward the fork. So as helicase unzips ahead, polymerase follows right behind it, and the new strand grows in one continuous piece. This is the leading strand.',
        bn: 'এই সূত্রে ফাইভ প্রাইম থেকে থ্রি প্রাইম দিকে গড়া মানেই ফর্কের দিকে এগোনো। তাই হেলিকেজ সামনে খুলতে থাকে, আর পলিমারেজ ঠিক পেছনে পেছনে চলে; নতুন সূত্রটি একটানা এক টুকরোয় বাড়ে। একে বলে লিডিং স্ট্র্যান্ড।' },
      { min: 18, en: 'The other strand runs the opposite way, so its copy must be built away from the fork. Here the cell works in short pieces. Primase adds a new primer near the fork, polymerase builds backwards until it meets the last piece, and it repeats. These pieces are called Okazaki fragments, and this is the lagging strand.',
        bn: 'অন্য সূত্রটি উল্টো দিকে চলে, তাই এর কপি গড়তে হয় ফর্ক থেকে দূরে। এখানে কোষ কাজ করে ছোট ছোট টুকরোয়। প্রাইমেজ ফর্কের কাছে নতুন প্রাইমার বসায়, পলিমারেজ পেছন দিকে গড়তে থাকে আগের টুকরোয় না পৌঁছানো পর্যন্ত, আর এভাবে চলতে থাকে। এই টুকরোগুলোর নাম ওকাজাকি খণ্ড, আর এটিই ল্যাগিং স্ট্র্যান্ড।' },
      { min: 14, en: 'Now the clean-up. In bacteria, DNA polymerase one removes each RNA primer and fills the space with DNA. That leaves small breaks in the backbone between fragments, and DNA ligase seals each one, joining the fragments into a single continuous strand.',
        bn: 'এবার গোছানোর পালা। ব্যাকটেরিয়ায় ডিএনএ পলিমারেজ ওয়ান প্রতিটি আরএনএ প্রাইমার সরিয়ে সেই জায়গা ডিএনএ দিয়ে ভরে দেয়। তাতে টুকরোগুলোর মাঝে মেরুদণ্ডে ছোট ফাঁক থেকে যায়, আর ডিএনএ লাইগেজ প্রতিটি ফাঁক জুড়ে দিয়ে টুকরোগুলোকে একটানা একটি সূত্রে পরিণত করে।' },
      { min: 14, en: 'Mistakes do happen. Here, the wrong base slips in. Polymerase senses the bad fit, steps back, cuts the wrong base out, and puts in the right one. Thanks to this proofreading, and later repair, only about one mistake survives in every billion bases copied.',
        bn: 'ভুলও হয়। এখানে একটি ভুল ক্ষারক ঢুকে গেল। পলিমারেজ বেমানান জোড়াটা টের পায়, এক ধাপ পিছিয়ে ভুল ক্ষারকটি কেটে বের করে, আর সঠিকটি বসিয়ে দেয়। এই প্রুফরিডিং আর পরের মেরামতের ফলে প্রতি একশো কোটি ক্ষারকে মাত্র একটির মতো ভুল থেকে যায়।' },
      { min: 16, en: 'When copying is done, there are two DNA molecules, identical to the original. Each one keeps one old strand and one new strand. This is called semi-conservative replication, shown by Meselson and Stahl in 1958. Now each new cell gets its own complete copy.',
        bn: 'কপি শেষ হলে আমরা পাই দুটি ডিএনএ অণু, দুটিই মূলটির হুবহু। প্রতিটিতে থাকে একটি পুরোনো সূত্র আর একটি নতুন সূত্র। একে বলে অর্ধ-সংরক্ষণশীল রেপ্লিকেশন, যা মেসেলসন আর স্টাল ১৯৫৮ সালে প্রমাণ করেন। এখন প্রতিটি নতুন কোষ পায় নিজের সম্পূর্ণ একটি কপি।' },
    ],
  });
})();
