/* Showcase: why atoms bond. Full outer shells; ionic (Na gives Cl an electron → salt), covalent (sharing: H₂O, O₂), metallic. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, C } = Showcase.lib;
  const RS = [26, 46, 66];   // shell radii
  const COL = { Na: '#B18CFF', Cl: '#5FE3B5', Ne: '#F5C46A', O: '#FF6B6B', H: '#E8EEF5' };
  const L = {
    full: { en: 'neon: a full outer shell, so it doesn’t react', bn: 'নিয়ন: বাইরের খোল পূর্ণ, তাই বিক্রিয়া করে না' }, goal: { en: 'atoms bond to get a full outer shell', bn: 'বাইরের খোল পূর্ণ করতেই পরমাণু বন্ধন গড়ে' },
    na: { en: 'sodium 2,8,1: one spare electron', bn: 'সোডিয়াম ২,৮,১: একটি বাড়তি ইলেকট্রন' }, cl: { en: 'chlorine 2,8,7: needs one more', bn: 'ক্লোরিন ২,৮,৭: আর একটি দরকার' },
    give: { en: 'sodium gives its electron to chlorine', bn: 'সোডিয়াম তার ইলেকট্রন ক্লোরিনকে দিয়ে দেয়' }, ions: { en: 'Na⁺ and Cl⁻: opposite charges attract = ionic bond', bn: 'Na⁺ আর Cl⁻: বিপরীত আধান আকর্ষণ = আয়নিক বন্ধন' },
    salt: { en: 'NaCl: a cube-shaped crystal of ions = table salt', bn: 'NaCl: আয়নের ঘনক আকৃতির কেলাস = খাবার লবণ' },
    share: { en: 'sharing a pair of electrons = covalent bond', bn: 'এক জোড়া ইলেকট্রন ভাগাভাগি = সমযোজী বন্ধন' }, water: { en: 'water, H₂O: oxygen shares with two hydrogens', bn: 'পানি, H₂O: অক্সিজেন দুটি হাইড্রোজেনের সাথে ভাগ করে' },
    double: { en: 'oxygen gas, O₂: two shared pairs = a double bond', bn: 'অক্সিজেন গ্যাস, O₂: দুই জোড়া ভাগাভাগি = দ্বিবন্ধন' },
    metal: { en: 'metals: outer electrons roam free in a shared “sea”', bn: 'ধাতু: বাইরের ইলেকট্রন মুক্ত “সাগরে” ঘুরে বেড়ায়' }, conduct: { en: 'that is why metals conduct electricity and bend without breaking', bn: 'তাই ধাতু বিদ্যুৎ পরিবহন করে আর না ভেঙে বাঁকে' },
  };
  function atom(parent, sym, shells, ask) {
    const g = el('g', { 'data-ask': ask }, parent), rings = shells.map((n, i) => el('circle', { r: RS[i], fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1.3 }, g));
    el('circle', { r: 15, fill: COL[sym] }, g);
    const t = el('text', { y: 5, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: '#111', style: 'font-weight:700' }, g); t.textContent = sym;
    const es = shells.map((n, i) => Array.from({ length: n }, () => el('circle', { r: 4.5, fill: C.sky }, g)));
    return { g, rings, es, t };
  }
  const place = (a, time, spin = 0.4, skip = {}) => a.es.forEach((sh, i) => sh.forEach((e, j) => { if (skip[i] != null && j === skip[i]) return; const ang = j / sh.length * Math.PI * 2 + time * spin * (i % 2 ? -1 : 1) / (i + 1); set(e, { cx: (RS[i] * Math.cos(ang)).toFixed(1), cy: (RS[i] * Math.sin(ang)).toFixed(1) }); }));
  function build(g) {
    const S = {};
    for (const n of ['ne', 'ionic', 'lattice', 'cov', 'o2', 'metal', 'lbl']) S[n] = el('g', {}, g);
    S.neon = atom(S.ne, 'Ne', [2, 8], 'noble gases');
    S.na = atom(S.ionic, 'Na', [2, 8, 1], 'sodium'); S.cl = atom(S.ionic, 'Cl', [2, 8, 7], 'chlorine');
    S.moving = el('circle', { r: 5.5, fill: C.yellow }, S.ionic);
    S.chg = [el('text', { class: 'sc-lbl lg', fill: COL.Na }, S.ionic), el('text', { class: 'sc-lbl lg', fill: COL.Cl }, S.ionic)];
    S.cells = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const na = (i + j) % 2 === 0; S.cells.push({ i, j, c: el('circle', { cx: 190 + i * 70, cy: 95 + j * 62, r: na ? 14 : 22, fill: na ? COL.Na : COL.Cl, opacity: 0.9, 'data-ask': 'ionic crystals' }, S.lattice) }); }
    // water: O in the middle, two H, shared pairs where the shells overlap
    S.o = atom(S.cov, 'O', [2, 6], 'covalent bonds'); S.h1 = atom(S.cov, 'H', [1], 'hydrogen'); S.h2 = atom(S.cov, 'H', [1], 'hydrogen');
    S.pairs = Array.from({ length: 4 }, () => el('circle', { r: 5, fill: C.yellow }, S.cov));
    S.glowB = [0, 1].map(() => el('ellipse', { rx: 22, ry: 14, fill: 'rgba(245,196,106,.15)', stroke: 'rgba(245,196,106,.5)' }, S.cov));
    S.oa = atom(S.o2, 'O', [2, 6], 'double bonds'); S.ob = atom(S.o2, 'O', [2, 6], 'double bonds');
    S.dbl = Array.from({ length: 4 }, () => el('circle', { r: 5, fill: C.yellow }, S.o2));
    S.ionsM = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const c = el('g', { 'data-ask': 'metallic bonding' }, S.metal); el('circle', { cx: 130 + i * 78, cy: 110 + j * 70, r: 20, fill: 'rgba(255,159,67,.25)', stroke: C.orange, 'stroke-width': 1.5 }, c); el('text', { x: 130 + i * 78, y: 116 + j * 70, 'text-anchor': 'middle', class: 'sc-lbl', fill: C.orange }, c).textContent = '+'; S.ionsM.push(c); }
    S.sea = Array.from({ length: 50 }, () => el('circle', { r: 4, fill: C.sky }, S.metal));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._cb || (g._cb = build(g)), T = k => tr(L[k], info.lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // step 0: a full shell
    vis(S.ne, s === 0 ? 1 : 0);
    if (s === 0) { set(S.neon.g, { transform: 'translate(400 210) scale(1.5)' }); place(S.neon, time); Ls.a.show(T('full'), 400, 360, seg(u, 0.1, 0.2), { anchor: 'middle', fill: COL.Ne }); Ls.cap.show(T('goal'), 400, 400, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.mint }); }
    // steps 1–2: sodium and chlorine
    vis(S.ionic, s === 1 || s === 2 ? 1 : 0);
    set(S.ionic, { transform: 'translate(400 220) scale(1.25) translate(-400 -220)' });
    if (s === 1 || s === 2) {
      const p = s === 2 ? ease(seg(u, 0.1, 0.45)) : 0, close = s === 2 ? ease(seg(u, 0.55, 0.75)) : 0;
      const nx = lerp(230, 320, close), cx = lerp(560, 470, close);
      set(S.na.g, { transform: `translate(${nx} 220)` }); set(S.cl.g, { transform: `translate(${cx} 220)` });
      place(S.na, time, 0.4, { 2: 0 }); place(S.cl, time);
      // sodium's lone outer electron travels to chlorine's gap
      const a0 = time * 0.4 / 3, sx = nx + RS[2] * Math.cos(a0), sy = 220 + RS[2] * Math.sin(a0), tx = cx - RS[2], ty = 220;
      set(S.moving, { cx: lerp(sx, tx, p).toFixed(1), cy: (lerp(sy, ty, p) - Math.sin(p * Math.PI) * 60).toFixed(1) });
      set(S.na.es[2][0], { opacity: 0 }); set(S.na.rings[2], { opacity: 1 - p });
      S.chg[0].textContent = 'Na⁺'; S.chg[1].textContent = 'Cl⁻';
      set(S.chg[0], { x: nx - 18, y: 140, opacity: s === 2 ? seg(u, 0.45, 0.55) : 0 }); set(S.chg[1], { x: cx - 16, y: 140, opacity: s === 2 ? seg(u, 0.45, 0.55) : 0 });
      if (s === 1) { Ls.a.show(T('na'), 187, 340, seg(u, 0.1, 0.2), { anchor: 'middle', fill: COL.Na }); Ls.b.show(T('cl'), 600, 340, seg(u, 0.35, 0.45), { anchor: 'middle', fill: COL.Cl }); }
      if (s === 2) { Ls.a.show(T('give'), 400, 60, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.yellow }); Ls.cap.show(T('ions'), 400, 360, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint }); }
    }
    // step 3: the salt crystal
    vis(S.lattice, s === 3 ? 1 : 0);
    if (s === 3) { S.cells.forEach((c, k) => set(c.c, { opacity: seg(u, 0.05 + (c.i + c.j) * 0.05, 0.12 + (c.i + c.j) * 0.05) * 0.9 })); Ls.cap.show(T('salt'), 400, 420, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint }); }
    // step 4: water
    vis(S.cov, s === 4 ? 1 : 0);
    set(S.cov, { transform: 'translate(400 225) scale(1.7) translate(-400 -225)' });
    if (s === 4) {
      const ox = 400, oy = 200, hx = 64, hy = 58, near = ease(seg(u, 0.05, 0.3)), d = lerp(110, 62, near);
      set(S.o.g, { transform: `translate(${ox} ${oy})` }); set(S.h1.g, { transform: `translate(${ox - d * 0.8} ${oy + d * 0.75})` }); set(S.h2.g, { transform: `translate(${ox + d * 0.8} ${oy + d * 0.75})` });
      place(S.o, time, 0.3, { 1: null }); place(S.h1, time, 0.5); place(S.h2, time, 0.5);
      // two of oxygen's outer electrons and the hydrogens' electrons sit between the atoms as shared pairs
      const shared = seg(u, 0.3, 0.45);
      [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([side, k], i) => { set(S.pairs[i], { cx: ox + side * (d * 0.42) + (k ? 5 : -5) * side, cy: oy + d * 0.4 + (k ? 5 : -5), opacity: shared }); });
      S.glowB.forEach((b, i) => set(b, { cx: ox + (i ? 1 : -1) * d * 0.42, cy: oy + d * 0.4, transform: `rotate(${i ? -42 : 42} ${ox + (i ? 1 : -1) * d * 0.42} ${oy + d * 0.4})`, opacity: shared }));
      [S.o.es[1][0], S.o.es[1][3], S.h1.es[0][0], S.h2.es[0][0]].forEach(e => set(e, { opacity: 1 - shared }));
      Ls.cap.show(T('share'), 400, 380, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.yellow }); Ls.a.show(T('water'), 400, 60, seg(u, 0.05, 0.15), { anchor: 'middle' });
    }
    // step 5: a double bond
    vis(S.o2, s === 5 ? 1 : 0);
    set(S.o2, { transform: 'translate(400 220) scale(1.7) translate(-400 -220)' });
    if (s === 5) {
      const d = lerp(170, 80, ease(seg(u, 0.05, 0.3)));
      set(S.oa.g, { transform: `translate(${400 - d / 2} 220)` }); set(S.ob.g, { transform: `translate(${400 + d / 2} 220)` });
      place(S.oa, time, 0.3); place(S.ob, time, -0.3);
      const sh = seg(u, 0.3, 0.45);
      S.dbl.forEach((e, i) => set(e, { cx: 400 + (i % 2 ? 5 : -5), cy: 220 + (i < 2 ? -12 : 12) + (i % 2 ? 0 : 0), opacity: sh }));
      [S.oa.es[1][0], S.oa.es[1][1], S.ob.es[1][3], S.ob.es[1][4]].forEach(e => set(e, { opacity: 1 - sh }));
      Ls.cap.show(T('double'), 400, 360, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.yellow });
    }
    // step 6: metals
    vis(S.metal, s === 6 ? 1 : 0);
    if (s === 6) {
      S.sea.forEach((e, i) => { const x = 110 + ((i * 131 + time * (40 + (i % 5) * 12)) % 600), y = 95 + ((i * 67) % 240) + 8 * Math.sin(time * 2 + i); set(e, { cx: x.toFixed(1), cy: y.toFixed(1) }); });
      Ls.cap.show(T('metal'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.sky }); Ls.a.show(T('conduct'), 400, 410, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'chemical-bonds',
    title: { en: 'Why do atoms bond?', bn: 'পরমাণু কেন বন্ধন তৈরি করে?' },
    match: [/^(?!.*\d).*(chemical bond|atoms? (bond|join|stick)|ionic (bond|and covalent)|covalent bond|metallic bond|why do atoms)/i, /রাসায়নিক বন্ধন|আয়নিক বন্ধন|সমযোজী বন্ধন|পরমাণু.*বন্ধন/],
    render,
    steps: [
      { min: 12, en: 'Atoms are most stable when their outer shell of electrons is full. Neon already has a full outer shell, so it hardly ever reacts. Most other atoms bond with each other to reach that same, stable arrangement.',
        bn: 'পরমাণু সবচেয়ে স্থিতিশীল থাকে যখন তার ইলেকট্রনের বাইরের খোল পূর্ণ থাকে। নিয়নের বাইরের খোল আগে থেকেই পূর্ণ, তাই এটি প্রায় কখনো বিক্রিয়া করে না। বেশিরভাগ অন্য পরমাণু সেই একই স্থিতিশীল অবস্থায় পৌঁছাতে একে অপরের সাথে বন্ধন গড়ে।' },
      { min: 11, en: 'Sodium has one lonely electron in its outer shell, two, eight, one. Chlorine has seven, two, eight, seven, and needs just one more.',
        bn: 'সোডিয়ামের বাইরের খোলে একটি মাত্র নিঃসঙ্গ ইলেকট্রন, দুই, আট, এক। ক্লোরিনের আছে সাতটি, দুই, আট, সাত, আর তার দরকার শুধু আর একটি।' },
      { min: 13, en: 'So sodium gives its electron to chlorine. Now both have full shells, but sodium has become a positive ion and chlorine a negative ion. Opposite charges attract strongly: this is an ionic bond.',
        bn: 'তাই সোডিয়াম তার ইলেকট্রনটি ক্লোরিনকে দিয়ে দেয়। এখন দুজনেরই খোল পূর্ণ, কিন্তু সোডিয়াম হয়ে যায় ধনাত্মক আয়ন আর ক্লোরিন ঋণাত্মক আয়ন। বিপরীত আধান প্রবলভাবে আকর্ষণ করে: এটাই আয়নিক বন্ধন।' },
      { min: 11, en: 'Countless sodium and chloride ions stack together, alternating, into a cube-shaped crystal. That crystal is ordinary table salt.',
        bn: 'অসংখ্য সোডিয়াম আর ক্লোরাইড আয়ন পালাক্রমে সাজিয়ে একটি ঘনক আকৃতির কেলাস তৈরি করে। সেই কেলাসই আমাদের সাধারণ খাবার লবণ।' },
      { min: 13, en: 'When two atoms both need electrons, neither gives one away. Instead they share. In water, oxygen shares a pair of electrons with each of two hydrogen atoms, so every atom gets a full shell. This is a covalent bond.',
        bn: 'যখন দুটি পরমাণুরই ইলেকট্রন দরকার, কেউই দিয়ে দেয় না। তার বদলে তারা ভাগাভাগি করে। পানিতে অক্সিজেন দুটি হাইড্রোজেন পরমাণুর প্রতিটির সাথে এক জোড়া করে ইলেকট্রন ভাগ করে, ফলে প্রতিটি পরমাণুর খোল পূর্ণ হয়। এটাই সমযোজী বন্ধন।' },
      { min: 10, en: 'Atoms can share more than one pair. Two oxygen atoms share two pairs at once, making a double bond. That is the oxygen gas you are breathing.',
        bn: 'পরমাণু একাধিক জোড়াও ভাগ করতে পারে। দুটি অক্সিজেন পরমাণু একসাথে দুই জোড়া ভাগ করে, তৈরি করে দ্বিবন্ধন। এটাই সেই অক্সিজেন গ্যাস, যা তুমি নিঃশ্বাসে নিচ্ছ।' },
      { min: 12, en: 'In metals, the atoms let their outer electrons go into a shared sea that flows around all the positive ions. That is why metals conduct electricity so well, and why they bend instead of shattering.',
        bn: 'ধাতুতে পরমাণুগুলো তাদের বাইরের ইলেকট্রনগুলোকে একটি সাধারণ সাগরে ছেড়ে দেয়, যা সব ধনাত্মক আয়নের চারপাশে বয়ে চলে। এ কারণেই ধাতু এত ভালো বিদ্যুৎ পরিবহন করে, আর ভেঙে না গিয়ে বাঁকে।' },
    ],
  });
})();
