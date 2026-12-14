/* Showcase: why ice floats. Polar water molecules, hydrogen bonds, the open hexagonal crystal, density, icebergs, lakes. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, C } = Showcase.lib;
  const OX = '#FF6B6B', HX = '#E8EEF5', BOND = C.cyan;
  // the ice lattice: honeycomb sites (bond length A) and the edges between them
  const A = 40, SITES = [], EDGES = [];
  (() => {
    const key = (x, y) => `${Math.round(x)}:${Math.round(y)}`, seen = new Map();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const cx = 200 + i * A * Math.sqrt(3) + (j % 2) * A * Math.sqrt(3) / 2, cy = 168 + j * 1.5 * A;
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 2 + k * Math.PI / 3, x = cx + A * Math.cos(a), y = cy + A * Math.sin(a);
        if (x < 180 || x > 640 || y < 120 || y > 340 || seen.has(key(x, y))) continue;
        seen.set(key(x, y), SITES.length); SITES.push([x, y]);
      }
    }
    for (let i = 0; i < SITES.length; i++) for (let j = i + 1; j < SITES.length; j++)
      if (Math.abs(Math.hypot(SITES[i][0] - SITES[j][0], SITES[i][1] - SITES[j][1]) - A) < 1) EDGES.push([i, j]);
  })();
  const NM = SITES.length, CX = 410, CY = 230;
  // each site's resting angle: the molecule's two hydrogens point along two of its bonds
  const SITE_ROT = SITES.map((p, i) => {
    const nb = EDGES.filter(e => e[0] === i || e[1] === i).map(e => SITES[e[0] === i ? e[1] : e[0]]).slice(0, 2);
    if (nb.length < 2) return (i * 67) % 360;
    const a1 = Math.atan2(nb[0][1] - p[1], nb[0][0] - p[0]), a2 = Math.atan2(nb[1][1] - p[1], nb[1][0] - p[0]);
    const bis = Math.atan2(Math.sin(a1) + Math.sin(a2), Math.cos(a1) + Math.cos(a2));
    return bis * 180 / Math.PI - 90;
  });
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // liquid: the same molecules squeezed closer together, jostling
  const liquid = (i, t) => {
    const [sx, sy] = SITES[i], bx = CX + (sx - CX) * 0.8 + (rnd(i) - 0.5) * 14, by = CY + (sy - CY) * 0.8 + (rnd(i + 99) - 0.5) * 14;
    return [bx + 7 * Math.sin(t * 1.3 + i * 1.7), by + 6 * Math.cos(t * 1.1 + i * 2.3), (i * 47 + t * 70 * (i % 2 ? 1 : -1)) % 360];
  };
  const L = {
    wax: { en: 'wax: the solid sinks', bn: 'মোম: কঠিন ডুবে যায়' }, water: { en: 'water: the ice floats', bn: 'পানি: বরফ ভেসে থাকে' },
    O: { en: 'oxygen  δ−', bn: 'অক্সিজেন  δ−' }, H: { en: 'hydrogen  δ+', bn: 'হাইড্রোজেন  δ+' },
    pull: { en: 'oxygen pulls the shared electrons', bn: 'অক্সিজেন ভাগ করা ইলেকট্রন টানে' },
    hb: { en: 'hydrogen bond', bn: 'হাইড্রোজেন বন্ধন' },
    liq: { en: 'liquid: bonds break and re-form, molecules pack close', bn: 'তরল: বন্ধন ভাঙে আর গড়ে, অণুগুলো ঘেঁষাঘেঁষি' },
    sol: { en: 'ice: a rigid hexagonal lattice full of open space', bn: 'বরফ: ফাঁকা জায়গায় ভরা শক্ত ষড়ভুজাকার জালি' },
    same: { en: 'the same mass', bn: 'একই ভর' }, dW: { en: 'water ≈ 1.00 g/cm³', bn: 'পানি ≈ ১.০০ গ্রাম/ঘন সেমি' }, dI: { en: 'ice ≈ 0.92 g/cm³', bn: 'বরফ ≈ ০.৯২ গ্রাম/ঘন সেমি' },
    more: { en: '≈ 9% more space', bn: '≈ ৯% বেশি জায়গা' }, float: { en: 'less dense → floats', bn: 'কম ঘন → ভাসে' },
    above: { en: '≈ 10% above', bn: '≈ ১০% ওপরে' }, below: { en: '≈ 90% below the surface', bn: '≈ ৯০% পানির নিচে' },
    ice: { en: 'ice: a lid that insulates', bn: 'বরফ: তাপরোধী ঢাকনা' }, c0: { en: '≈ 0 °C under the ice', bn: 'বরফের নিচে ≈ ০ °C' },
    c4: { en: '4 °C: the densest water sinks', bn: '৪ °C: সবচেয়ে ঘন পানি তলায়' }, life: { en: 'life survives below', bn: 'নিচে জীবন টিকে থাকে' },
  };
  function mol(parent, Or, Hr, d, stick) {
    const g = el('g', {}, parent), hx = Math.sin(52.25 * Math.PI / 180) * d, hy = Math.cos(52.25 * Math.PI / 180) * d;
    if (stick) for (const s of [-1, 1]) el('line', { x1: 0, y1: 0, x2: s * hx, y2: hy, stroke: '#C9CED6', 'stroke-width': stick, 'stroke-linecap': 'round' }, g);
    const h1 = el('circle', { cx: -hx, cy: hy, r: Hr, fill: HX }, g), h2 = el('circle', { cx: hx, cy: hy, r: Hr, fill: HX }, g);
    el('circle', { r: Or, fill: OX }, g);
    return { g, h1, h2 };
  }
  function build(g) {
    const S = {}, uid = 'ice' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const grad = (id, stops) => { const lg = el('linearGradient', { id: uid + id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, lg)); };
    grad('sea', [[0, '#3A8BE0', 0.55], [1, '#0B2F66', 0.8]]); grad('lake', [[0, '#9CD3FF', 0.55], [1, '#1E5FAF', 0.85]]);
    const lakeD = 'M70 140 Q90 410 400 416 Q710 410 730 140 Z';
    el('path', { d: lakeD }, el('clipPath', { id: uid + 'lk' }, defs));
    const hex = el('pattern', { id: uid + 'hx', width: 24, height: 41.6, patternUnits: 'userSpaceOnUse' }, defs);
    el('path', { d: 'M12 0 L24 6.9 L24 20.8 L12 27.7 L0 20.8 L0 6.9 Z M12 27.7 V41.6', fill: 'none', stroke: 'rgba(61,214,245,.35)', 'stroke-width': 1.2 }, hex);
    for (const n of ['s0', 's1', 's2', 's4', 's5', 's6', 'lbl']) S[n] = el('g', {}, g);
    // step 0: two beakers
    S.beak = [[130, 'rgba(245,196,106,.2)', '#E9D9A8'], [470, 'rgba(111,183,255,.2)', 'rgba(225,243,255,.85)']].map(([x, liq, solid], k) => {
      const bg = el('g', { 'data-ask': k ? 'why ice floats' : 'why most solids sink' }, S.s0);
      el('rect', { x, y: 196, width: 200, height: 184, fill: liq }, bg);
      el('path', { d: `M${x} 140 V380 H${x + 200} V140`, fill: 'none', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, bg);
      const block = el('rect', { width: 64, height: k ? 56 : 44, rx: k ? 8 : 4, fill: solid, stroke: k ? 'rgba(255,255,255,.9)' : 'none' }, bg);
      return { block, x };
    });
    // step 1: one big molecule
    S.big = mol(S.s1, 34, 21, 82, 9); set(S.big.g, { transform: 'translate(400 176)', 'data-ask': 'the water molecule' });
    S.arc = el('path', { d: '', fill: 'none', stroke: C.yellow, 'stroke-width': 2 }, S.s1);
    S.deg = el('text', { 'text-anchor': 'middle', class: 'sc-lbl', fill: C.yellow }, S.s1); S.deg.textContent = '104.5°';
    S.cloud = el('ellipse', { cx: 400, cy: 170, rx: 50, ry: 46, fill: 'rgba(255,107,107,.12)', stroke: 'rgba(255,107,107,.45)', 'stroke-dasharray': '4 5' }, S.s1);
    // steps 2–3: the crowd of molecules and their bonds
    S.liqBonds = Array.from({ length: 90 }, () => el('line', { stroke: BOND, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }, S.s2));
    S.latBonds = EDGES.map(() => el('line', { stroke: BOND, 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, S.s2));
    S.mols = SITES.map(() => mol(S.s2, 8, 5, 12, 0));
    set(S.s2, { 'data-ask': 'hydrogen bonds' });
    S.thermo = el('g', { 'data-ask': 'freezing point' }, S.s2);
    el('rect', { x: 70, y: 140, width: 16, height: 170, rx: 8, fill: 'none', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 1.5 }, S.thermo);
    el('circle', { cx: 78, cy: 318, r: 13, fill: C.sky }, S.thermo);
    S.merc = el('rect', { x: 74, width: 8, rx: 4, fill: C.sky }, S.thermo);
    S.tText = el('text', { x: 78, y: 352, 'text-anchor': 'middle', class: 'sc-lbl', fill: C.ink }, S.thermo);
    S.legend = el('line', { x1: 470, y1: 412, x2: 506, y2: 412, stroke: BOND, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, S.s2);
    // step 4: same mass, more space
    S.cylW = el('rect', { x: 230, width: 130, rx: 10, fill: 'rgba(111,183,255,.35)', stroke: C.sky, 'stroke-width': 1.5, 'data-ask': 'density of water' }, S.s4);
    S.cylI = el('rect', { x: 450, width: 130, rx: 10, fill: `url(#${uid}hx)`, stroke: 'rgba(225,243,255,.9)', 'stroke-width': 1.5, 'data-ask': 'density of ice' }, S.s4);
    S.cylI2 = el('rect', { x: 450, width: 130, rx: 10, fill: 'rgba(225,243,255,.12)' }, S.s4);
    S.mark = el('line', { x1: 214, x2: 600, stroke: C.yellow, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }, S.s4);
    S.base = el('line', { x1: 200, x2: 610, y1: 360, y2: 360, stroke: 'rgba(255,255,255,.3)', 'stroke-width': 2 }, S.s4);
    // step 5: an iceberg
    S.berg = el('path', { d: 'M338 160 L362 120 L392 98 L424 110 L452 136 L464 160 L528 186 L568 256 L540 334 L476 402 L384 420 L300 384 L250 304 L262 214 L300 176 Z', fill: 'rgba(232,246,255,.92)', stroke: '#FFFFFF', 'stroke-width': 1.5, 'data-ask': 'icebergs' }, S.s5);
    S.sea = el('rect', { x: 0, y: 160, width: 800, height: 290, fill: `url(#${uid}sea)` }, S.s5);
    S.surf = el('path', { fill: 'none', stroke: 'rgba(160,210,255,.8)', 'stroke-width': 2 }, S.s5);
    // step 6: a frozen lake
    el('rect', { x: 0, y: 0, width: 800, height: 140, fill: 'rgba(20,24,40,.6)' }, S.s6);
    el('path', { d: 'M0 140 H70 Q90 410 400 416 Q710 410 730 140 H800 V450 H0 Z', fill: '#2A2118' }, S.s6);
    el('path', { d: lakeD, fill: `url(#${uid}lake)`, 'data-ask': 'why lakes freeze from the top' }, S.s6);
    el('rect', { x: 60, y: 136, width: 680, height: 24, fill: 'rgba(232,246,255,.9)', 'clip-path': `url(#${uid}lk)`, 'data-ask': 'ice on lakes' }, S.s6);
    S.fish = [0, 1, 2].map(k => { const f = el('path', { d: 'M0 0 Q12 -9 24 0 Q12 9 0 0 Z M0 0 L-9 -7 L-9 7 Z', fill: ['#F5C46A', '#FF9F43', '#5FE3B5'][k], 'data-ask': 'how fish survive winter' }, S.s6); return f; });
    S.snow = Array.from({ length: 26 }, () => el('circle', { r: 2, fill: 'rgba(255,255,255,.8)' }, S.s6));
    S.L = {};
    for (const n of ['a', 'b', 'c', 'd', 'e']) S.L[n] = label(S.lbl);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const show = (e, on) => set(e, { opacity: on, display: on > 0.01 ? 'inline' : 'none' });

  function render(g, s, u, info) {
    const S = g._ice || (g._ice = build(g)), T = k => tr(L[k], info.lang), Ls = S.L, time = info.t;
    for (const n in Ls) Ls[n].show('', 0, 0, 0);
    // step 0: wax sinks, ice floats
    show(S.s0, s === 0 ? 1 : 0);
    if (s === 0) {
      S.beak.forEach((b, k) => {
        const p = seg(u, 0.12 + k * 0.3, 0.3 + k * 0.3), h = k ? 56 : 44, x = b.x + 68;
        let y = lerp(70, 196 - h / 2, ease(Math.min(1, p * 1.6)));
        if (!k) y = p < 0.62 ? y : lerp(196 - h / 2, 380 - h, ease(seg(p, 0.62, 1)));
        else if (p >= 0.62) y = 196 - h * 0.1 + 2 * Math.sin(time * 2.4);   // floats with about a tenth showing
        set(b.block, { x, y, opacity: seg(u, 0.08 + k * 0.3, 0.12 + k * 0.3) });
      });
      Ls.a.show(T('wax'), 230, 412, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.yellow });
      Ls.b.show(T('water'), 570, 412, seg(u, 0.65, 0.75), { anchor: 'middle', fill: C.sky });
    }
    // step 1: the molecule
    show(S.s1, s === 1 ? seg(u, 0, 0.1) : 0);
    if (s === 1) {
      const r = 46, a1 = (90 - 52.25) * Math.PI / 180, a2 = (90 + 52.25) * Math.PI / 180, on = seg(u, 0.3, 0.4);
      set(S.arc, { d: `M${400 + r * Math.cos(a1)} ${176 + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${400 + r * Math.cos(a2)} ${176 + r * Math.sin(a2)}`, opacity: on });
      set(S.deg, { x: 400, y: 248, opacity: on });
      set(S.cloud, { opacity: seg(u, 0.55, 0.7), rx: 44 + 4 * Math.sin(time * 2), ry: 42 + 3 * Math.sin(time * 2) });
      Ls.a.show(T('O'), 470, 112, seg(u, 0.12, 0.22), { fill: OX, to: [428, 150], from: [466, 116] });
      Ls.b.show(T('H'), 560, 300, seg(u, 0.18, 0.28), { fill: HX, to: [482, 252], from: [556, 292] });
      Ls.c.show(T('pull'), 400, 330, seg(u, 0.58, 0.7), { anchor: 'middle', fill: C.coral });
    }
    // steps 2–3: liquid, then freezing into the lattice
    const crowd = s === 2 || s === 3;
    show(S.s2, crowd ? 1 : 0);
    if (crowd) {
      const P = [];
      for (let i = 0; i < NM; i++) {
        const [lx, ly, lr] = liquid(i, time), p = s === 3 ? ease(seg(u, 0.12 + (i % 9) * 0.025, 0.5 + (i % 9) * 0.025)) : 0;
        let r0 = lr, r1 = SITE_ROT[i]; if (r1 - r0 > 180) r1 -= 360; if (r0 - r1 > 180) r1 += 360;
        const x = lerp(lx, SITES[i][0], p), y = lerp(ly, SITES[i][1], p);
        P.push([x, y]);
        set(S.mols[i].g, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lerp(r0, r1, p).toFixed(1)})`, opacity: s === 2 ? seg(u, 0, 0.08) : 1 });
      }
      // liquid bonds: between close neighbours, flickering on and off
      const liqOn = s === 2 ? seg(u, 0.2, 0.3) : 1 - seg(u, 0.15, 0.4);
      let n = 0;
      if (liqOn > 0.01) for (let i = 0; i < NM && n < S.liqBonds.length; i++) for (let j = i + 1; j < NM && n < S.liqBonds.length; j++) {
        const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
        if (d > 22 && d < 36 && Math.sin(time * 3.1 + i * 1.3 + j * 0.7) > 0.1) { set(S.liqBonds[n], { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], opacity: liqOn * 0.85 }); n++; }
      }
      for (; n < S.liqBonds.length; n++) set(S.liqBonds[n], { opacity: 0 });
      const latOn = s === 3 ? seg(u, 0.5, 0.7) : 0;
      EDGES.forEach(([a, b], k) => set(S.latBonds[k], { x1: P[a][0], y1: P[a][1], x2: P[b][0], y2: P[b][1], opacity: latOn * 0.9 }));
      const temp = s === 3 ? lerp(20, 0, ease(seg(u, 0.02, 0.4))) : 20, top = 300 - (temp + 6) / 26 * 150;
      set(S.merc, { y: top, height: 318 - top }); show(S.thermo, s === 3 ? 1 : seg(u, 0.6, 0.7) * 0);
      const tt = `${Math.round(temp)} °C`; if (S.tText.textContent !== tt) S.tText.textContent = tt;
      show(S.legend, 1);
      Ls.d.show(T('hb'), 514, 416, 1, { fill: BOND });
      if (s === 2) Ls.cap.show(T('liq'), 400, 380, seg(u, 0.4, 0.5), { anchor: 'middle' });
      if (s === 3) Ls.cap.show(T('sol'), 400, 380, seg(u, 0.62, 0.72), { anchor: 'middle', fill: C.cyan });
    }
    // step 4: same mass, more space
    show(S.s4, s === 4 ? seg(u, 0, 0.08) : 0);
    if (s === 4) {
      const hW = 180, hI = hW * 1.09 * 1 + (hW * 0.09) * 0, grow = ease(seg(u, 0.12, 0.35));
      set(S.cylW, { y: 360 - hW, height: hW }); set(S.cylI, { y: 360 - lerp(hW, hI, grow), height: lerp(hW, hI, grow) }); set(S.cylI2, { y: 360 - lerp(hW, hI, grow), height: lerp(hW, hI, grow) });
      set(S.mark, { y1: 360 - hW, y2: 360 - hW, opacity: seg(u, 0.3, 0.4) });
      Ls.a.show(T('same'), 405, 132, seg(u, 0.05, 0.15), { anchor: 'middle' });
      Ls.b.show(T('dW'), 295, 392, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.sky });
      Ls.c.show(T('dI'), 515, 392, seg(u, 0.45, 0.55), { anchor: 'middle', fill: '#E1F3FF' });
      Ls.d.show(T('more'), 596, 172, seg(u, 0.32, 0.42), { fill: C.yellow });
      Ls.cap.show(T('float'), 405, 432, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.mint });
    }
    // step 5: the iceberg
    show(S.s5, s === 5 ? seg(u, 0, 0.1) : 0);
    if (s === 5) {
      set(S.berg, { transform: `translate(0 ${(2.5 * Math.sin(time * 1.4)).toFixed(2)})` });
      let d = ''; for (let x = 0; x <= 800; x += 20) d += `${x ? 'L' : 'M'}${x} ${(160 + 2.5 * Math.sin(x / 50 + time * 2)).toFixed(1)}`;
      set(S.surf, { d });
      Ls.a.show(T('above'), 476, 116, seg(u, 0.3, 0.4), { fill: '#E1F3FF', to: [446, 132], from: [472, 120] });
      Ls.b.show(T('below'), 600, 300, seg(u, 0.45, 0.55), { fill: '#BFE3FF' });
    }
    // step 6: the frozen lake
    show(S.s6, s === 6 ? seg(u, 0, 0.1) : 0);
    if (s === 6) {
      S.fish.forEach((f, k) => { const x = 200 + ((time * (24 + k * 9) + k * 190) % 420), y = 300 + k * 30 + 6 * Math.sin(time * 1.5 + k); set(f, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }); });
      S.snow.forEach((c, k) => set(c, { cx: (k * 31 + 20 * Math.sin(time * 0.7 + k)) % 800, cy: (k * 17 + time * 26) % 130 + 4 }));
      Ls.a.show(T('ice'), 400, 126, seg(u, 0.5, 0.6), { anchor: 'middle', fill: '#E1F3FF' });
      Ls.b.show(T('c0'), 400, 186, seg(u, 0.35, 0.45), { anchor: 'middle', fill: '#E1F3FF' });
      Ls.c.show(T('c4'), 400, 394, seg(u, 0.15, 0.25), { anchor: 'middle', fill: '#CFE8FF' });
      Ls.d.show(T('life'), 640, 286, seg(u, 0.72, 0.82), { anchor: 'middle', fill: C.mint });
    }
  }

  Showcase.add({
    id: 'ice-floats',
    title: { en: 'Why does ice float?', bn: 'বরফ কেন ভাসে?' },
    match: [/\bice\b.*(float|dens|sink)|(float|dens).*\bice\b/i, /icebergs?.*(float|underwater|below)/i, /বরফ.*(ভাস|ঘনত্ব|ডোবে)/],
    render,
    steps: [
      { min: 12, en: 'Almost every substance is denser as a solid than as a liquid, so the solid sinks. Drop solid wax into melted wax and it goes straight to the bottom. But drop ice into water, and it floats. Why is water so strange?',
        bn: 'প্রায় সব পদার্থই তরলের চেয়ে কঠিন অবস্থায় বেশি ঘন, তাই কঠিন অংশটি ডুবে যায়। গলানো মোমে শক্ত মোম ফেললে তা সোজা তলায় চলে যায়। কিন্তু পানিতে বরফ ফেললে তা ভেসে থাকে। পানি কেন এত অদ্ভুত?' },
      { min: 12, en: 'It starts with the water molecule: one oxygen atom bonded to two hydrogens, in a bent shape about one hundred and four and a half degrees wide. Oxygen pulls the shared electrons toward itself, so it is slightly negative, and the hydrogens are slightly positive.',
        bn: 'শুরুটা পানির অণু থেকে: একটি অক্সিজেন পরমাণুর সঙ্গে যুক্ত দুটি হাইড্রোজেন, বাঁকানো আকারে, প্রায় সাড়ে একশো চার ডিগ্রি কোণে। অক্সিজেন ভাগ করা ইলেকট্রনগুলোকে নিজের দিকে টেনে নেয়, তাই এটি সামান্য ঋণাত্মক, আর হাইড্রোজেনগুলো সামান্য ধনাত্মক।' },
      { min: 13, en: 'Opposite charges attract, so the hydrogen of one molecule is drawn to the oxygen of another. This is a hydrogen bond. In liquid water, these bonds form and break trillions of times a second, letting the molecules tumble past each other and pack closely together.',
        bn: 'বিপরীত আধান পরস্পরকে আকর্ষণ করে, তাই একটি অণুর হাইড্রোজেন আরেকটি অণুর অক্সিজেনের দিকে আকৃষ্ট হয়। একে বলে হাইড্রোজেন বন্ধন। তরল পানিতে এই বন্ধনগুলো প্রতি সেকেন্ডে লক্ষ কোটি বার তৈরি হয় আর ভাঙে, ফলে অণুগুলো একে অপরের পাশ দিয়ে গড়িয়ে চলে আর ঘেঁষাঘেঁষি করে থাকে।' },
      { min: 13, en: 'As water cools to zero degrees and freezes, the molecules stop tumbling. Each one locks into hydrogen bonds with four neighbours, building a hexagonal crystal. These rigid rings hold the molecules further apart, leaving open space inside.',
        bn: 'পানি ঠান্ডা হয়ে শূন্য ডিগ্রিতে জমে গেলে অণুগুলোর গড়াগড়ি থেমে যায়। প্রতিটি অণু চারটি প্রতিবেশীর সঙ্গে হাইড্রোজেন বন্ধনে আটকে যায়, তৈরি করে ষড়ভুজাকার কেলাস। এই শক্ত বলয়গুলো অণুগুলোকে দূরে দূরে ধরে রাখে, ভেতরে থেকে যায় ফাঁকা জায়গা।' },
      { min: 12, en: 'So the same mass of water takes up more space as ice, about nine percent more. Ice has a density of about zero point nine two grams per cubic centimetre, compared with one for liquid water. Less dense things float.',
        bn: 'তাই একই ভরের পানি বরফ হলে বেশি জায়গা নেয়, প্রায় নয় শতাংশ বেশি। বরফের ঘনত্ব প্রতি ঘন সেন্টিমিটারে প্রায় শূন্য দশমিক নয় দুই গ্রাম, আর তরল পানির এক গ্রাম। কম ঘন জিনিস ভেসে থাকে।' },
      { min: 11, en: 'That is why ice floats, and why about ninety percent of an iceberg hides below the surface. Only the tip shows; the rest sits underwater, pushing aside its own weight of seawater.',
        bn: 'এ কারণেই বরফ ভাসে, আর একটি হিমশৈলের প্রায় নব্বই শতাংশ লুকিয়ে থাকে পানির নিচে। শুধু চূড়াটুকু দেখা যায়; বাকিটা পানির নিচে থেকে নিজের ওজনের সমান সমুদ্রের পানি সরিয়ে দেয়।' },
      { min: 14, en: 'This matters for life. Water is densest at about four degrees, so that water sinks to the bottom, while colder water stays on top and freezes there. The ice insulates the water beneath it, and fish survive the winter in the liquid water below.',
        bn: 'জীবনের জন্য এটা খুব জরুরি। প্রায় চার ডিগ্রিতে পানি সবচেয়ে ঘন, তাই সেই পানি তলায় নেমে যায়, আর আরও ঠান্ডা পানি ওপরে থেকে সেখানেই জমে বরফ হয়। বরফ নিচের পানিকে ঢাকনার মতো আগলে রাখে, আর মাছেরা নিচের তরল পানিতে শীত পার করে দেয়।' },
    ],
  });
})();
