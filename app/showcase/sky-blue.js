/* Showcase: why the sky is blue (Rayleigh scattering), and why sunsets are red. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, C } = Showcase.lib;
  const SPEC = ['#FF5D5D', '#FF9F43', '#F5D76E', '#5FE3B5', '#4C9BFF', '#6F6BFF', '#B18CFF'];   // red → violet
  const L = {
    red: { en: 'red ≈ 700 nm', bn: 'লাল ≈ ৭০০ ন্যানোমিটার' }, violet: { en: 'violet ≈ 400 nm', bn: 'বেগুনি ≈ ৪০০ ন্যানোমিটার' },
    white: { en: 'sunlight: every color mixed', bn: 'সূর্যালোক: সব রঙের মিশ্রণ' },
    blueW: { en: 'blue: short waves ≈ 450 nm', bn: 'নীল: ছোট তরঙ্গ ≈ ৪৫০ ন্যানোমিটার' }, redW: { en: 'red: long waves ≈ 700 nm', bn: 'লাল: লম্বা তরঙ্গ ≈ ৭০০ ন্যানোমিটার' },
    air: { en: 'air: N₂ and O₂ molecules', bn: 'বাতাস: N₂ আর O₂ অণু' }, tiny: { en: '≈ 1,000× smaller than a light wave', bn: 'আলোর তরঙ্গের চেয়ে ≈ ১,০০০ গুণ ছোট' },
    law: { en: 'scattering ∝ 1 / λ⁴', bn: 'বিক্ষেপণ ∝ ১ / λ⁴' }, five: { en: 'blue scatters ≈ 5× more than red', bn: 'নীল, লালের চেয়ে ≈ ৫ গুণ বেশি বিক্ষিপ্ত' },
    every: { en: 'blue reaches you from every direction', bn: 'নীল আলো আসে চারদিক থেকে' },
    sun: { en: 'sunlight', bn: 'সূর্যালোক' }, scat: { en: 'scattered', bn: 'বিক্ষিপ্ত' }, eye: { en: 'what reaches your eye', bn: 'চোখে যা পৌঁছায়' },
    noon: { en: 'noon: short path', bn: 'দুপুর: ছোট পথ' }, set: { en: 'sunset: long path through air', bn: 'সূর্যাস্ত: বাতাসের ভেতর লম্বা পথ' },
    lost: { en: 'blue scattered away → red and orange remain', bn: 'নীল হারিয়ে যায় → থাকে লাল আর কমলা' },
    mars: { en: 'on Mars, sunsets look blue', bn: 'মঙ্গলে সূর্যাস্ত নীল দেখায়' },
  };
  function build(g) {
    const S = {};
    S.defs = el('defs', {}, g);
    const grad = (id, stops, v) => { const lg = el(v ? 'linearGradient' : 'radialGradient', v ? { id, x1: 0, y1: 0, x2: 0, y2: 1 } : { id }, S.defs); stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, lg)); };
    S.uid = 'sky' + Math.random().toString(36).slice(2, 7);
    grad(S.uid + 'day', [[0, '#2F6FE0', 0.85], [1, '#9CC8FF', 0.55]], true);
    grad(S.uid + 'dusk', [[0, '#3A2B6B', 0.8], [0.6, '#FF8A4C', 0.6], [1, '#FFC86B', 0.7]], true);
    grad(S.uid + 'glow', [[0, '#FFE9A8', 0.9], [1, '#FFE9A8', 0]]);
    for (const n of ['bg', 'scene', 'fx', 'lbl']) S[n] = el('g', {}, g);
    // step 0: sun, prism, spectrum
    S.sun = el('g', { 'data-ask': 'sunlight' }, S.scene);
    el('circle', { r: 70, fill: `url(#${S.uid}glow)` }, S.sun);
    el('circle', { r: 30, fill: '#FFE07A' }, S.sun);
    S.beam = el('line', { stroke: '#F4F4F6', 'stroke-width': 5, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.scene);
    S.prism = el('path', { d: 'M380 160 L430 260 L330 260 Z', fill: 'rgba(180,200,255,.12)', stroke: 'rgba(200,215,255,.7)', 'stroke-width': 2, 'data-ask': 'prisms and dispersion' }, S.scene);
    S.rays = SPEC.map(c => el('line', { stroke: c, 'stroke-width': 4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.scene));
    // step 1: two waves
    S.waves = [C.sky, '#FF5D5D'].map(c => el('path', { fill: 'none', stroke: c, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'data-ask': 'wavelength' }, S.scene));
    // step 2–3: air molecules
    S.mols = Array.from({ length: 30 }, (_, k) => {
      const m = el('g', { 'data-ask': 'air molecules' }, S.scene);
      el('circle', { cx: -4.5, r: 5, fill: k % 5 ? '#8FA2C8' : '#C98FA0' }, m); el('circle', { cx: 4.5, r: 5, fill: k % 5 ? '#8FA2C8' : '#C98FA0' }, m);
      return m;
    });
    S.big = el('g', { 'data-ask': 'Rayleigh scattering' }, S.scene);
    el('circle', { r: 34, fill: 'rgba(76,155,255,.12)', stroke: 'rgba(76,155,255,.5)', 'stroke-dasharray': '4 5' }, S.big);
    el('circle', { cx: -9, r: 10, fill: '#8FA2C8' }, S.big); el('circle', { cx: 9, r: 10, fill: '#8FA2C8' }, S.big);
    S.inBeam = el('line', { x1: 40, y1: 225, x2: 366, y2: 225, stroke: '#F4F4F6', 'stroke-width': 6, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.fx);
    S.through = ['#FF5D5D', '#FF9F43', '#F5D76E'].map((c, k) => el('line', { x1: 434, y1: 219 + k * 6, x2: 780, y2: 219 + k * 6, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.fx));
    S.pulses = Array.from({ length: 24 }, () => el('line', { stroke: '#4C9BFF', 'stroke-width': 3, 'stroke-linecap': 'round' }, S.fx));
    S.bars = [['#4C9BFF', 5.9], ['#FF5D5D', 1]].map(([c]) => el('rect', { height: 14, rx: 4, fill: c }, S.fx));
    // step 4: sky dome and observer
    S.dome = el('path', { d: 'M60 392 A340 330 0 0 1 740 392 Z', fill: `url(#${S.uid}day)`, 'data-ask': 'why the sky is blue' }, S.bg);
    S.ground = el('rect', { x: 0, y: 392, width: 800, height: 58, fill: '#13251C' }, S.bg);
    S.person = el('g', { 'data-ask': 'how we see color' }, S.scene);
    el('circle', { cx: 0, cy: -34, r: 7, fill: '#EDEDEF' }, S.person);
    el('path', { d: 'M0 -27 V-8 M0 -8 L-7 2 M0 -8 L7 2 M-9 -20 L9 -20', stroke: '#EDEDEF', 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' }, S.person);
    S.skyRays = Array.from({ length: 16 }, () => el('line', { stroke: '#4C9BFF', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-dasharray': '6 6' }, S.fx));
    S.sunBeams = [0, 1, 2].map(() => el('line', { stroke: 'rgba(255,240,200,.55)', 'stroke-width': 2, 'stroke-linecap': 'round' }, S.fx));
    // step 5: three rows of bars
    S.rows = [0, 1].map(() => SPEC.map(c => el('rect', { width: 34, rx: 4, fill: c }, S.scene)));
    S.eyeCurve = el('path', { fill: 'none', stroke: '#EDEDEF', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, S.scene);
    S.swatch = el('rect', { width: 120, height: 60, rx: 12, fill: '#7EB6FF', 'data-ask': 'why the sky is not violet' }, S.scene);
    // step 6: Earth, atmosphere, sunset path
    S.atm = el('circle', { cx: 400, cy: 1420, r: 1125, fill: 'none', stroke: 'rgba(120,170,255,.25)', 'stroke-width': 70, 'data-ask': 'the atmosphere' }, S.bg);
    S.earth = el('circle', { cx: 400, cy: 1420, r: 1060, fill: '#13251C', stroke: '#1F3A2C', 'stroke-width': 2 }, S.bg);
    S.noonBeam = el('line', { x1: 400, y1: 30, x2: 400, y2: 352, stroke: '#FFF3C4', 'stroke-width': 5, 'stroke-linecap': 'round' }, S.fx);
    S.setBeam = Array.from({ length: 12 }, () => el('line', { 'stroke-width': 6, 'stroke-linecap': 'round' }, S.fx));
    S.lostRays = Array.from({ length: 10 }, () => el('line', { stroke: '#4C9BFF', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, S.fx));
    S.sun2 = el('circle', { r: 20, 'data-ask': 'sunsets' }, S.scene);
    // step 7: two panels
    S.panels = [0, 1].map(k => { const pg = el('g', {}, S.bg); el('rect', { x: k ? 412 : 28, y: 40, width: 360, height: 300, rx: 18, fill: `url(#${S.uid}${k ? 'dusk' : 'day'})` }, pg); el('circle', { cx: k ? 470 : 200, cy: k ? 300 : 110, r: k ? 26 : 22, fill: k ? '#FF7A3C' : '#FFF1B0' }, pg); return pg; });
    S.L = {};
    for (const n of ['a', 'b', 'c', 'd', 'e', 'f']) S.L[n] = label(S.lbl);
    return S;
  }
  const hide = (e, on) => set(e, { opacity: on, display: on > 0.01 ? 'inline' : 'none' });

  function render(g, s, u, info) {
    const S = g._sky || (g._sky = build(g)), T = k => tr(L[k], info.lang), time = info.t;
    const Ls = S.L;
    for (const n in Ls) Ls[n].show('', 0, 0, 0);
    // step 0: prism
    hide(S.sun, s === 0 ? 1 : s === 4 ? 1 : 0);
    set(S.sun, { transform: s === 4 ? 'translate(150 96) scale(.7)' : 'translate(110 130)' });
    hide(S.beam, s === 0 ? 1 : 0); hide(S.prism, s === 0 ? 1 : 0);
    if (s === 0) {
      set(S.beam, { x1: 140, y1: 140, x2: 362, y2: 212, 'stroke-dashoffset': 1 - ease(seg(u, 0.08, 0.32)) });
      S.rays.forEach((r, k) => { set(r, { x1: 404, y1: 222, x2: 760, y2: 140 + k * 30, 'stroke-dashoffset': 1 - ease(seg(u, 0.38 + k * 0.03, 0.62 + k * 0.03)) }); hide(r, 1); });
      Ls.a.show(T('white'), 60, 214, seg(u, 0.2, 0.3), { fill: '#F4F4F6' });
      Ls.b.show(T('red'), 770, 128, seg(u, 0.72, 0.82), { anchor: 'end', fill: SPEC[0] });
      Ls.c.show(T('violet'), 770, 344, seg(u, 0.76, 0.86), { anchor: 'end', fill: SPEC[6] });
    } else S.rays.forEach(r => hide(r, 0));
    // step 1: waves
    S.waves.forEach((w, k) => {
      if (s !== 1) { hide(w, 0); return; }
      const lam = k ? 92 : 46, y0 = k ? 300 : 160, A = 30, reveal = ease(seg(u, k ? 0.3 : 0.05, k ? 0.55 : 0.3));
      let d = '';
      for (let x = 80; x <= 80 + 640 * reveal; x += 4) d += `${d ? 'L' : 'M'}${x} ${(y0 - A * Math.sin((x - time * 70) * 2 * Math.PI / lam)).toFixed(1)}`;
      set(w, { d: d || 'M0 0' }); hide(w, 1);
    });
    if (s === 1) { Ls.a.show(T('blueW'), 80, 112, seg(u, 0.1, 0.2), { fill: C.sky }); Ls.b.show(T('redW'), 80, 252, seg(u, 0.35, 0.45), { fill: '#FF5D5D' }); }
    // steps 2–3: molecules
    const molsOn = s === 2 ? seg(u, 0, 0.15) : s === 3 ? 0.35 : 0;
    S.mols.forEach((m, k) => {
      const bx = 60 + (k * 137) % 680, by = 70 + (k * 89) % 330, a = time * (0.8 + (k % 5) * 0.2) + k;
      set(m, { transform: `translate(${(bx + 6 * Math.sin(a)).toFixed(1)} ${(by + 6 * Math.cos(a * 1.3)).toFixed(1)}) rotate(${((a * 40) % 360).toFixed(0)})` });
      hide(m, molsOn * (s === 3 && Math.abs(bx - 400) < 80 && Math.abs(by - 225) < 80 ? 0 : 1));
    });
    if (s === 2) { Ls.a.show(T('air'), 400, 44, seg(u, 0.1, 0.2), { anchor: 'middle' }); Ls.b.show(T('tiny'), 400, 430, seg(u, 0.4, 0.52), { anchor: 'middle', fill: C.dim }); }
    hide(S.big, s === 3 ? 1 : 0); set(S.big, { transform: 'translate(400 225)' });
    hide(S.inBeam, s === 3 ? 1 : 0); set(S.inBeam, { 'stroke-dashoffset': 1 - ease(seg(u, 0.05, 0.25)) });
    S.through.forEach((t, k) => { hide(t, s === 3 ? 1 : 0); set(t, { 'stroke-dashoffset': 1 - ease(seg(u, 0.25 + k * 0.03, 0.45 + k * 0.03)) }); });
    S.pulses.forEach((p, k) => {
      if (s !== 3 || u < 0.25) { hide(p, 0); return; }
      const ang = k * Math.PI * 2 / 24 + 0.13, r = 40 + ((time * 110 + (k % 3) * 40) % 170);
      set(p, { x1: 400 + Math.cos(ang) * r, y1: 225 + Math.sin(ang) * r, x2: 400 + Math.cos(ang) * (r + 14), y2: 225 + Math.sin(ang) * (r + 14) });
      hide(p, seg(u, 0.25, 0.35) * (1 - (r - 40) / 170));
    });
    S.bars.forEach((b, k) => { hide(b, s === 3 ? seg(u, 0.6, 0.7) : 0); set(b, { x: 70, y: 380 + k * 22, width: (k ? 1 : 5.9) * 36 * ease(seg(u, 0.62, 0.8)) }); });
    if (s === 3) {
      Ls.a.show(T('law'), 400, 70, seg(u, 0.45, 0.55), { anchor: 'middle', fill: '#EDEDEF' });
      Ls.b.show(T('five'), 70, 366, seg(u, 0.6, 0.7), {});
    }
    // step 4: sky dome
    hide(S.dome, s === 4 ? seg(u, 0.35, 0.85) : 0); hide(S.ground, s === 4 ? 1 : 0);
    hide(S.person, s === 4 || s === 6 ? 1 : 0); set(S.person, { transform: s === 6 ? 'translate(402 361) scale(.8)' : 'translate(420 392)' });
    S.sunBeams.forEach((b, k) => { hide(b, s === 4 ? seg(u, 0.05, 0.2) : 0); set(b, { x1: 170, y1: 104 + k * 10, x2: 760, y2: 150 + k * 70 }); });
    S.skyRays.forEach((r, k) => {
      if (s !== 4) { hide(r, 0); return; }
      const px = 200 + (k * 211) % 520, py = 130 + ((k * 0.62 * 520) % 1) * 0 + (px - 170) / 590 * 46 + (k % 3) * 70;
      set(r, { x1: px, y1: py, x2: 420, y2: 360, 'stroke-dashoffset': -(time * 30) % 12 });
      hide(r, seg(u, 0.12 + k * 0.025, 0.2 + k * 0.025));
    });
    if (s === 4) Ls.a.show(T('every'), 400, 434, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.sky });
    // step 5: why not violet
    const sunlight = [0.85, 0.95, 1, 0.95, 0.85, 0.7, 0.55], scattered = [0.2, 0.25, 0.32, 0.45, 0.7, 0.85, 1];
    S.rows.forEach((row, r) => row.forEach((b, k) => {
      const h = (r ? scattered : sunlight)[k] * 80 * ease(seg(u, 0.05 + r * 0.25, 0.25 + r * 0.25));
      set(b, { x: 250 + k * 46, y: (r ? 330 : 190) - h, height: Math.max(0.1, h) }); hide(b, s === 5 ? 1 : 0);
    }));
    hide(S.eyeCurve, s === 5 ? seg(u, 0.55, 0.65) : 0);
    if (s === 5) { let d = ''; for (let k = 0; k <= 24; k++) { const x = 250 + k / 24 * 310, z = (k / 24 - 0.55) / 0.22; d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${(330 - 80 * Math.exp(-z * z)).toFixed(1)}`; } set(S.eyeCurve, { d }); }
    hide(S.swatch, s === 5 ? seg(u, 0.75, 0.85) : 0); set(S.swatch, { x: 620, y: 220 });
    if (s === 5) {
      Ls.a.show(T('sun'), 240, 128, seg(u, 0.05, 0.15), { anchor: 'end' }); Ls.b.show(T('scat'), 240, 268, seg(u, 0.3, 0.4), { anchor: 'end' });
      Ls.c.show(T('eye'), 680, 300, seg(u, 0.75, 0.85), { anchor: 'middle', fill: '#7EB6FF' });
    }
    // step 6: sunset
    const on6 = s === 6 ? 1 : 0;
    hide(S.earth, on6); hide(S.atm, on6); hide(S.noonBeam, on6 * fade(u, 0.05, 0.15, 0.3, 0.4));
    const warm = seg(u, 0.4, 0.9);
    hide(S.sun2, s === 6 ? 1 : 0);
    set(S.sun2, { cx: lerp(400, 70, ease(seg(u, 0.3, 0.45))), cy: lerp(30, 318, ease(seg(u, 0.3, 0.45))), fill: warm > 0.3 ? '#FF7A3C' : '#FFF1B0' });
    S.setBeam.forEach((b, k) => {
      const t0 = k / 12, t1 = (k + 1) / 12, x0 = lerp(90, 398, t0), x1 = lerp(90, 398, t1), y0 = lerp(316, 352, t0), y1 = lerp(316, 352, t1);
      const col = t0 < 0.3 ? '#FFF3C4' : t0 < 0.55 ? '#FFD36B' : t0 < 0.8 ? '#FF9F43' : '#FF6B4A';
      set(b, { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col }); hide(b, s === 6 ? seg(u, 0.45 + t0 * 0.3, 0.5 + t0 * 0.3) : 0);
    });
    S.lostRays.forEach((r, k) => {
      const t = (k + 0.5) / 10, x = lerp(90, 398, t), y = lerp(316, 352, t), a = -Math.PI / 2 + (k % 2 ? 0.5 : -0.4), len = 22 + (time * 40 + k * 9) % 30;
      set(r, { x1: x, y1: y, x2: x + Math.cos(a) * len, y2: y + Math.sin(a) * len }); hide(r, s === 6 ? seg(u, 0.5 + t * 0.3, 0.56 + t * 0.3) * 0.9 : 0);
    });
    if (s === 6) {
      Ls.a.show(T('noon'), 412, 70, fade(u, 0.05, 0.15, 0.3, 0.4), {});
      Ls.b.show(T('set'), 220, 270, seg(u, 0.45, 0.55), { anchor: 'middle', fill: '#FFD36B' });
      Ls.c.show(T('lost'), 400, 430, seg(u, 0.75, 0.85), { anchor: 'middle', fill: '#FF9F43' });
    }
    // step 7: recap panels
    S.panels.forEach((p, k) => hide(p, s === 7 ? seg(u, 0.05 + k * 0.12, 0.2 + k * 0.12) : 0));
    if (s === 7) {
      Ls.a.show(T('law'), 400, 386, seg(u, 0.4, 0.5), { anchor: 'middle' });
      Ls.b.show(T('mars'), 400, 420, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.sky });
    }
  }

  Showcase.add({
    id: 'sky-blue',
    title: { en: 'Why is the sky blue?', bn: 'আকাশ কেন নীল?' },
    match: [/sky.*\bblue\b|\bblue\b.*sky/i, /sunsets?.*(red|orange)|(red|orange).*sunsets?/i, /rayleigh/i, /আকাশ.*নীল|নীল.*আকাশ|সূর্যাস্ত.*লাল/],
    render,
    steps: [
      { min: 11, en: 'Sunlight looks white, but it is really a mix of every color. Pass it through a prism and it spreads into a rainbow, from red to violet. So why does the sky pick out blue?',
        bn: 'সূর্যের আলো সাদা দেখায়, কিন্তু আসলে এতে সব রঙ মেশানো। প্রিজমের মধ্য দিয়ে গেলে তা রংধনুর মতো ছড়িয়ে পড়ে, লাল থেকে বেগুনি পর্যন্ত। তাহলে আকাশ কেন শুধু নীল রঙটাই বেছে নেয়?' },
      { min: 11, en: 'Light travels as a wave, and each color has its own wavelength. Red light has long waves, about seven hundred nanometers. Blue light has short waves, about four hundred and fifty. Remember that difference.',
        bn: 'আলো তরঙ্গ হিসেবে চলে, আর প্রতিটি রঙের নিজস্ব তরঙ্গদৈর্ঘ্য আছে। লাল আলোর তরঙ্গ লম্বা, প্রায় সাতশো ন্যানোমিটার। নীল আলোর তরঙ্গ ছোট, প্রায় সাড়ে চারশো। এই পার্থক্যটা মনে রেখো।' },
      { min: 12, en: 'The air is mostly nitrogen and oxygen molecules. Each one is about a thousand times smaller than a wave of light. When light passes these tiny particles, some of it is bounced off in new directions. This is called scattering.',
        bn: 'বাতাস মূলত নাইট্রোজেন আর অক্সিজেন অণু দিয়ে তৈরি। প্রতিটি অণু আলোর একটি তরঙ্গের চেয়ে প্রায় এক হাজার গুণ ছোট। আলো এই ক্ষুদ্র কণাগুলোর পাশ দিয়ে যাওয়ার সময় কিছু আলো নতুন দিকে ছিটকে যায়। একে বলে বিক্ষেপণ।' },
      { min: 14, en: 'Particles much smaller than the wavelength scatter short waves far more strongly: the amount goes as one over the wavelength to the fourth power. So blue light is scattered about five times more than red, which mostly passes straight through. This is Rayleigh scattering.',
        bn: 'তরঙ্গদৈর্ঘ্যের চেয়ে অনেক ছোট কণা ছোট তরঙ্গকে অনেক বেশি বিক্ষিপ্ত করে: এর পরিমাণ তরঙ্গদৈর্ঘ্যের চতুর্থ ঘাতের ব্যস্তানুপাতিক। তাই নীল আলো লালের চেয়ে প্রায় পাঁচ গুণ বেশি বিক্ষিপ্ত হয়, আর লাল আলো মূলত সোজা চলে যায়। একে বলে র‍্যালে বিক্ষেপণ।' },
      { min: 12, en: 'Now stand on the ground and look up. Sunlight crosses the whole sky, and everywhere along the way, air molecules scatter blue light toward you. Blue arrives from every direction, so the whole sky glows blue.',
        bn: 'এবার মাটিতে দাঁড়িয়ে ওপরে তাকাও। সূর্যের আলো সারা আকাশ পার হয়, আর পথের প্রতিটি জায়গায় বাতাসের অণু নীল আলো তোমার দিকে বিক্ষিপ্ত করে। নীল আলো আসে চারদিক থেকে, তাই পুরো আকাশটাই নীল দেখায়।' },
      { min: 13, en: 'Violet is scattered even more, so why is the sky not violet? Sunlight contains less violet, some of it is absorbed high in the atmosphere, and our eyes are much more sensitive to blue. Together, we see sky blue.',
        bn: 'বেগুনি আরও বেশি বিক্ষিপ্ত হয়, তাহলে আকাশ বেগুনি নয় কেন? সূর্যের আলোয় বেগুনি কম থাকে, কিছুটা বায়ুমণ্ডলের অনেক ওপরে শোষিত হয়, আর আমাদের চোখ নীলের প্রতি অনেক বেশি সংবেদনশীল। সব মিলিয়ে আমরা দেখি আকাশি নীল।' },
      { min: 13, en: 'At sunset, sunlight reaches you at a low angle, so it travels through much more air. Along that long path, most of the blue is scattered away, and the light that survives is orange and red. That is why sunsets glow red.',
        bn: 'সূর্যাস্তের সময় আলো খুব হেলে আসে, তাই অনেক বেশি বাতাস পার হতে হয়। সেই লম্বা পথে বেশিরভাগ নীল আলো বিক্ষিপ্ত হয়ে হারিয়ে যায়, আর যে আলো টিকে থাকে তা কমলা আর লাল। তাই সূর্যাস্ত লাল দেখায়।' },
      { min: 11, en: 'So one rule explains both: tiny molecules scatter short wavelengths most. Blue fills the sky by day, and red is what is left at sunset. Fun fact: on Mars, the dust makes sunsets look blue.',
        bn: 'তাহলে একটি নিয়মই দুটো ব্যাখ্যা করে: ক্ষুদ্র অণু ছোট তরঙ্গদৈর্ঘ্যকে সবচেয়ে বেশি বিক্ষিপ্ত করে। দিনে নীল আলো আকাশ ভরে দেয়, আর সূর্যাস্তে থেকে যায় লাল। মজার তথ্য: মঙ্গল গ্রহে ধুলোর কারণে সূর্যাস্ত নীল দেখায়।' },
    ],
  });
})();
