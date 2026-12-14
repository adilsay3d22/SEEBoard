/* Showcase: why we have seasons. Not the distance from the Sun: the tilt of Earth's axis. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, labels, hideAll, vis, C } = Showcase.lib;
  const SX = 400, SY = 222, RX = 290, RY = 100, TILT = 23.5, OCEAN = '#2C6FD1', SUN = '#FFD45C';
  const D2R = Math.PI / 180;
  // where Earth is in each month on the orbit (seen from a little above): June left, December right
  const POS = { jun: Math.PI, sep: Math.PI / 2, dec: 0, mar: -Math.PI / 2 };
  const at = th => [SX + RX * Math.cos(th), SY + RY * Math.sin(th)];
  const L = {
    myth: { en: 'Closer to the Sun = summer?', bn: 'সূর্যের কাছে = গ্রীষ্ম?' },
    near: { en: 'early January: 147 million km (closest)', bn: 'জানুয়ারির শুরু: ১৪.৭ কোটি কিমি (সবচেয়ে কাছে)' },
    far: { en: 'early July: 152 million km (farthest)', bn: 'জুলাইয়ের শুরু: ১৫.২ কোটি কিমি (সবচেয়ে দূরে)' },
    nearly: { en: 'only about 3% different: the orbit is nearly a circle', bn: 'পার্থক্য মাত্র ৩%: কক্ষপথ প্রায় বৃত্তাকার' },
    tilt: { en: 'the axis is tilted 23.5°', bn: 'অক্ষ ২৩.৫° হেলে আছে' },
    same: { en: 'and always points the same way, toward the North Star', bn: 'আর সবসময় একই দিকে, ধ্রুবতারার দিকে থাকে' },
    jun: { en: 'June', bn: 'জুন' }, sep: { en: 'September', bn: 'সেপ্টেম্বর' }, dec: { en: 'December', bn: 'ডিসেম্বর' }, mar: { en: 'March', bn: 'মার্চ' },
    lean: { en: 'June: the north leans toward the Sun', bn: 'জুন: উত্তর গোলার্ধ সূর্যের দিকে হেলে' },
    away: { en: 'December: the north leans away', bn: 'ডিসেম্বর: উত্তর গোলার্ধ সূর্য থেকে দূরে হেলে' },
    nsum: { en: 'northern summer', bn: 'উত্তরে গ্রীষ্ম' }, swin: { en: 'southern winter', bn: 'দক্ষিণে শীত' },
    nwin: { en: 'northern winter', bn: 'উত্তরে শীত' }, ssum: { en: 'southern summer', bn: 'দক্ষিণে গ্রীষ্ম' },
    arctic: { en: 'Arctic: daylight all day', bn: 'উত্তর মেরু: সারাদিন আলো' }, arcticD: { en: 'Arctic: dark all day', bn: 'উত্তর মেরু: সারাদিন অন্ধকার' },
    overhead: { en: 'Sun overhead at 23.5° N', bn: '২৩.৫° উত্তরে সূর্য মাথার ওপর' }, overheadS: { en: 'Sun overhead at 23.5° S', bn: '২৩.৫° দক্ষিণে সূর্য মাথার ওপর' },
    high: { en: 'June noon in Dhaka: Sun ≈ 90° up', bn: 'জুনের দুপুরে ঢাকা: সূর্য ≈ ৯০° উঁচুতে' },
    low: { en: 'December noon: Sun ≈ 43° up', bn: 'ডিসেম্বরের দুপুর: সূর্য ≈ ৪৩° উঁচুতে' },
    hot: { en: 'same sunlight, small patch → hotter', bn: 'একই আলো, ছোট জায়গায় → বেশি গরম' },
    cool: { en: 'spread over a big patch → cooler', bn: 'বড় জায়গায় ছড়িয়ে → কম গরম' },
    dJun: { en: 'June in Dhaka: ≈ 13½ hours of daylight', bn: 'জুনে ঢাকা: ≈ সাড়ে ১৩ ঘণ্টা দিন' },
    dDec: { en: 'December: ≈ 10½ hours', bn: 'ডিসেম্বরে: ≈ সাড়ে ১০ ঘণ্টা দিন' },
    eq: { en: 'March and September: day and night about equal', bn: 'মার্চ ও সেপ্টেম্বর: দিন-রাত প্রায় সমান' },
    tiltNot: { en: 'it is the tilt, not the distance', bn: 'দূরত্ব নয়, কারণ হলো হেলে থাকা অক্ষ' },
  };
  function smallEarth(parent) {
    const g = el('g', { 'data-ask': "Earth's tilted axis" }, parent), body = el('g', {}, g);
    el('circle', { r: 17, fill: OCEAN }, body);
    const night = el('path', { d: 'M0 17A17 17 0 0 1 0 -17Z', fill: 'rgba(5,8,20,.72)' }, body);
    const axis = el('line', { x1: 0, y1: -27, x2: 0, y2: 27, stroke: '#EDEDEF', 'stroke-width': 2, 'stroke-linecap': 'round', transform: `rotate(${TILT})` }, g);
    el('circle', { cx: 0, cy: -27, r: 2.6, fill: '#EDEDEF', transform: `rotate(${TILT})` }, g);
    return { g, night, axis };
  }
  function build(g) {
    const S = {}, uid = 'ss' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const rg = el('radialGradient', { id: uid + 'g' }, defs);
    el('stop', { offset: 0, 'stop-color': SUN, 'stop-opacity': 0.9 }, rg); el('stop', { offset: 1, 'stop-color': SUN, 'stop-opacity': 0 }, rg);
    for (const n of ['orbit', 'zoom', 'beam', 'days', 'lbl']) S[n] = el('g', {}, g);
    // the orbit view
    S.ring = el('ellipse', { cx: SX, cy: SY, rx: RX, ry: RY, fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1.5, 'stroke-dasharray': '3 6' }, S.orbit);
    S.sun = el('g', { 'data-ask': 'the Sun' }, S.orbit);
    el('circle', { cx: SX, cy: SY, r: 85, fill: `url(#${uid}g)` }, S.sun); el('circle', { cx: SX, cy: SY, r: 36, fill: SUN }, S.sun);
    S.dist = [0, 1].map(() => el('line', { stroke: C.yellow, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, S.orbit));
    S.earths = ['jun', 'sep', 'dec', 'mar', 'move'].map(() => smallEarth(S.orbit));
    // the close-up: a big Earth with its latitude lines, lit from one side
    S.big = el('g', { 'data-ask': 'how sunlight falls on Earth' }, S.zoom);
    S.rays = Array.from({ length: 9 }, () => el('line', { stroke: SUN, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.75 }, S.zoom));
    S.globe = el('circle', { r: 140, fill: OCEAN }, S.big);
    S.lat = [66.5, 23.5, 0, -23.5, -66.5].map(f => ({ f, dim: el('line', { stroke: 'rgba(255,255,255,.35)', 'stroke-width': f ? 1.4 : 2 }, S.big), lit: el('line', { stroke: '#FFE38A', 'stroke-width': f ? 2.4 : 3, 'stroke-linecap': 'round' }, S.big) }));
    S.bigNight = el('path', { fill: 'rgba(5,8,20,.68)' }, S.big);
    S.bigAxis = el('line', { stroke: '#EDEDEF', 'stroke-width': 3, 'stroke-linecap': 'round' }, S.big);
    S.sub = el('circle', { r: 6, fill: SUN, stroke: '#fff', 'stroke-width': 1.5 }, S.big);
    // concentrated vs spread sunlight
    S.ground = el('line', { x1: 40, y1: 360, x2: 760, y2: 360, stroke: 'rgba(255,255,255,.4)', 'stroke-width': 2 }, S.beam);
    S.beams = [0, 1].map(k => ({ rays: Array.from({ length: 7 }, () => el('line', { stroke: SUN, 'stroke-width': 2, 'stroke-linecap': 'round' }, S.beam)), patch: el('rect', { y: 356, height: 8, rx: 3 }, S.beam) }));
    // day length: the Sun's path across the sky
    S.horizon = el('line', { x1: 60, y1: 340, x2: 740, y2: 340, stroke: 'rgba(255,255,255,.4)', 'stroke-width': 2 }, S.days);
    S.arcs = [0, 1].map(k => el('path', { fill: 'none', stroke: k ? C.sky : C.orange, 'stroke-width': 2.5, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }, S.days));
    S.suns = [0, 1].map(() => el('circle', { r: 13, fill: SUN }, S.days));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f', 'g']);
    S.L.cap = Showcase.lib.label(S.lbl, 'sc-lbl lg');
    return S;
  }
  // lit part of a latitude line on the big Earth (sun from the right when sunRight)
  function latitude(o, cx, cy, R, sunRight) {
    const c = Math.cos(o.f * D2R), s = Math.sin(o.f * D2R), rot = TILT * D2R;
    const pt = x => [cx + x * Math.cos(rot) - (-R * s) * Math.sin(rot), cy + x * Math.sin(rot) + (-R * s) * Math.cos(rot)];
    const [x1, y1] = pt(-R * c), [x2, y2] = pt(R * c);
    set(o.dim, { x1, y1, x2, y2 });
    // where the line crosses the day/night boundary (the vertical through the centre)
    const t = Math.abs(x2 - x1) < 1e-6 ? (x1 >= cx === sunRight ? 0 : 1) : (cx - x1) / (x2 - x1);
    let a = 0, b = 1;
    if (sunRight) { if (x2 > x1) a = Math.max(0, Math.min(1, t)); else b = Math.max(0, Math.min(1, t)); }
    else { if (x2 > x1) b = Math.max(0, Math.min(1, t)); else a = Math.max(0, Math.min(1, t)); }
    set(o.lit, { x1: lerp(x1, x2, a), y1: lerp(y1, y2, a), x2: lerp(x1, x2, b), y2: lerp(y1, y2, b), opacity: b > a ? 1 : 0 });
  }
  function render(g, s, u, info) {
    const S = g._ss || (g._ss = build(g)), T = k => tr(L[k], info.lang), Ls = S.L;
    hideAll(Ls);
    const orbitOn = s === 0 || s === 1 || s === 6;
    vis(S.orbit, orbitOn ? 1 : 0);
    if (orbitOn) {
      // the moving Earth goes round once in step 0; the four seasons appear in steps 1 and 6
      const th = s === 0 ? Math.PI - u * 2 * Math.PI : POS.jun;
      ['jun', 'sep', 'dec', 'mar', 'move'].forEach((k, i) => {
        const e = S.earths[i], theta = k === 'move' ? th : POS[k];
        const on = k === 'move' ? (s === 0 ? 1 : 0) : s === 0 ? 0 : s === 1 ? seg(u, 0.1 + i * 0.12, 0.2 + i * 0.12) : 1;
        const [x, y] = at(theta), sc = 0.82 + 0.2 * Math.sin(theta), toSun = Math.atan2(SY - y, SX - x) * 180 / Math.PI;
        vis(e.g, on); set(e.g, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})` });
        set(e.night, { transform: `rotate(${toSun.toFixed(1)})` });
      });
      // the Sun sits in front of the far side of the orbit
      if (S.sun.nextSibling !== S.dist[0]) S.orbit.insertBefore(S.sun, S.dist[0]);
    }
    if (s === 0) {
      const jan = at(-0.21), jul = at(Math.PI - 0.21);
      set(S.dist[0], { x1: SX + 30, y1: SY, x2: jan[0] - 14, y2: jan[1], opacity: seg(u, 0.35, 0.45) });
      set(S.dist[1], { x1: SX - 30, y1: SY, x2: jul[0] + 14, y2: jul[1], opacity: seg(u, 0.5, 0.6) });
      Ls.cap.show(T('myth'), 400, 50, seg(u, 0.02, 0.12), { anchor: 'middle' });
      Ls.a.show(T('near'), 760, 350, seg(u, 0.35, 0.45), { anchor: 'end', fill: C.yellow });
      Ls.b.show(T('far'), 40, 96, seg(u, 0.5, 0.6), { fill: C.yellow });
      Ls.c.show(T('nearly'), 400, 412, seg(u, 0.7, 0.8), { anchor: 'middle' });
    } else S.dist.forEach(d => set(d, { opacity: 0 }));
    if (s === 1 || s === 6) {
      const lab = (k, dx, dy, a) => { const [x, y] = at(POS[k]); return [x + dx, y + dy, a]; };
      const spots = { jun: lab('jun', -36, 6, 'end'), sep: lab('sep', 0, 48, 'middle'), dec: lab('dec', 36, 6, 'start'), mar: lab('mar', 0, -36, 'middle') };
      ['jun', 'sep', 'dec', 'mar'].forEach((k, i) => { const [x, y, a] = spots[k]; Ls[['d', 'e', 'f', 'g'][i]].show(T(k), x, y, s === 1 ? seg(u, 0.15 + i * 0.12, 0.25 + i * 0.12) : 1, { anchor: a, fill: C.dim }); });
    }
    if (s === 1) { Ls.cap.show(T('tilt'), 400, 50, seg(u, 0.55, 0.65), { anchor: 'middle' }); Ls.a.show(T('same'), 400, 412, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.dim }); }
    if (s === 6) {
      Ls.a.show(`${T('nsum')}`, 70, 260, seg(u, 0.1, 0.2), { fill: C.orange }); Ls.b.show(`${T('nwin')}`, 730, 260, seg(u, 0.2, 0.3), { anchor: 'end', fill: C.sky });
      Ls.c.show(T('eq'), 400, 412, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.dim });
      Ls.cap.show(T('tiltNot'), 400, 50, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.mint });
    }
    // the close-ups: June (Sun on the right), December (Sun on the left); the axis never moves
    const zoomOn = s === 2 || s === 5;
    vis(S.zoom, zoomOn ? seg(u, 0, 0.1) : 0);
    if (zoomOn) {
      const sunRight = s === 2, cx = sunRight ? 300 : 500, cy = 225, R = 140;
      set(S.big, { transform: '' }); set(S.globe, { cx, cy });
      S.lat.forEach(o => latitude(o, cx, cy, R, sunRight));
      set(S.bigNight, { d: sunRight ? `M${cx} ${cy - R}A${R} ${R} 0 0 0 ${cx} ${cy + R}Z` : `M${cx} ${cy - R}A${R} ${R} 0 0 1 ${cx} ${cy + R}Z` });
      const ax = Math.sin(TILT * D2R) * (R + 30), ay = Math.cos(TILT * D2R) * (R + 30);
      set(S.bigAxis, { x1: cx - ax, y1: cy + ay, x2: cx + ax, y2: cy - ay });
      set(S.sub, { cx: cx + (sunRight ? R : -R), cy, opacity: seg(u, 0.4, 0.5) });
      S.rays.forEach((r, i) => {
        const y = cy - 120 + i * 30, xs = sunRight ? 790 : 10, xe = sunRight ? cx + Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) + 6 : cx - Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)) - 6;
        const p = ease(seg(u, 0.05 + i * 0.02, 0.3 + i * 0.02));
        set(r, { x1: xs, y1: y, x2: lerp(xs, xe, p), y2: y });
      });
      const side = sunRight ? 470 : 330, anc = sunRight ? 'start' : 'end';
      Ls.cap.show(T(sunRight ? 'lean' : 'away'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle' });
      Ls.a.show(T(sunRight ? 'arctic' : 'arcticD'), sunRight ? cx - 24 : cx + 24, cy - R - 12, seg(u, 0.3, 0.4), { anchor: sunRight ? 'end' : 'start', fill: sunRight ? '#FFE38A' : C.dim });
      Ls.b.show(T(sunRight ? 'overhead' : 'overheadS'), cx, cy + R + 36, seg(u, 0.45, 0.55), { anchor: 'middle', fill: SUN });
      Ls.c.show(T(sunRight ? 'nsum' : 'nwin'), sunRight ? cx - R - 16 : cx + R + 16, cy - 70, seg(u, 0.6, 0.7), { anchor: sunRight ? 'end' : 'start', fill: sunRight ? C.orange : C.sky });
      Ls.d.show(T(sunRight ? 'swin' : 'ssum'), sunRight ? cx - R - 16 : cx + R + 16, cy + 90, seg(u, 0.7, 0.8), { anchor: sunRight ? 'end' : 'start', fill: sunRight ? C.sky : C.orange });
    }
    // step 3: the same beam of light, high Sun vs low Sun
    vis(S.beam, s === 3 ? 1 : 0);
    if (s === 3) {
      [[200, 88], [570, 43]].forEach(([cx, elev], k) => {
        const b = S.beams[k], a = elev * D2R, dx = -Math.cos(a), dy = -Math.sin(a), px = Math.sin(a), py = -Math.cos(a), sp = 13, foot = sp / Math.sin(a), p = ease(seg(u, 0.1 + k * 0.25, 0.35 + k * 0.25));
        b.rays.forEach((r, i) => {
          const gx = cx + (i - 3) * foot, len = 260;
          set(r, { x1: gx + dx * len * (k ? 1.05 : 1), y1: 360 + dy * len, x2: gx + dx * len * (1 - p), y2: 360 + dy * len * (1 - p), opacity: 0.85 });
        });
        set(b.patch, { x: cx - 3.5 * foot, width: 7 * foot, fill: k ? 'rgba(255,212,92,.35)' : 'rgba(255,212,92,.95)', opacity: seg(u, 0.3 + k * 0.25, 0.4 + k * 0.25) });
      });
      Ls.a.show(T('high'), 200, 70, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.orange });
      Ls.b.show(T('low'), 570, 70, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.sky });
      Ls.c.show(T('hot'), 200, 400, seg(u, 0.55, 0.65), { anchor: 'middle', fill: SUN });
      Ls.d.show(T('cool'), 570, 400, seg(u, 0.65, 0.75), { anchor: 'middle', fill: '#E8D9A0' });
    }
    // step 4: longer days
    vis(S.days, s === 4 ? 1 : 0);
    if (s === 4) {
      const arcs = [[120, 680, 64], [250, 550, 214]];
      arcs.forEach(([x0, x1, top], k) => {
        const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = 340 - top;
        set(S.arcs[k], { d: `M${x0} 340A${rx} ${ry} 0 0 1 ${x1} 340`, opacity: seg(u, 0.1 + k * 0.3, 0.2 + k * 0.3) });
        const p = seg(u, 0.12 + k * 0.3, 0.42 + k * 0.3), ang = Math.PI * (1 - p);
        set(S.suns[k], { cx: cx + rx * Math.cos(ang), cy: 340 - ry * Math.sin(ang), opacity: seg(u, 0.1 + k * 0.3, 0.15 + k * 0.3), fill: k ? '#FFE9A8' : SUN });
      });
      Ls.a.show(T('dJun'), 400, 46, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.orange });
      Ls.b.show(T('dDec'), 400, 196, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.sky });
    }
  }
  Showcase.add({
    id: 'seasons',
    title: { en: 'Why do we have seasons?', bn: 'ঋতু পরিবর্তন কেন হয়?' },
    match: [/\bseasons?\b/i, /why (is|are) (it )?(summer|winter)s? (hot|cold|warm|colder|hotter)/i, /ঋতু/],
    render,
    steps: [
      { min: 12, en: 'Many people think summer comes when Earth is closest to the Sun. But Earth is actually closest in early January, in the middle of the northern winter, and farthest in early July. The difference is only about three percent.',
        bn: 'অনেকে ভাবে, পৃথিবী যখন সূর্যের সবচেয়ে কাছে থাকে তখন গ্রীষ্ম আসে। কিন্তু আসলে পৃথিবী সবচেয়ে কাছে থাকে জানুয়ারির শুরুতে, উত্তর গোলার্ধের শীতের মাঝখানে, আর সবচেয়ে দূরে থাকে জুলাইয়ের শুরুতে। পার্থক্য মাত্র তিন শতাংশের মতো।' },
      { min: 12, en: 'The real reason is the tilt. Earth spins around an axis that is tilted about twenty-three and a half degrees, and as Earth travels around the Sun, the axis keeps pointing the same way, toward the North Star.',
        bn: 'আসল কারণ হলো হেলে থাকা অক্ষ। পৃথিবী যে অক্ষের চারদিকে ঘোরে সেটি প্রায় সাড়ে তেইশ ডিগ্রি হেলে আছে, আর পৃথিবী সূর্যের চারদিকে ঘোরার সময় অক্ষটি সবসময় একই দিকে, ধ্রুবতারার দিকে তাক করে থাকে।' },
      { min: 13, en: 'So in June, the northern half of Earth leans toward the Sun. The Sun shines straight down at twenty-three and a half degrees north, the Arctic gets daylight all day long, and it is summer in the north and winter in the south.',
        bn: 'তাই জুনে পৃথিবীর উত্তর অর্ধেক সূর্যের দিকে হেলে থাকে। সাড়ে তেইশ ডিগ্রি উত্তরে সূর্য একদম মাথার ওপর থেকে আলো দেয়, উত্তর মেরু অঞ্চলে সারাদিন আলো থাকে, আর উত্তরে গ্রীষ্ম, দক্ষিণে শীত।' },
      { min: 13, en: 'Why does leaning toward the Sun make it hotter? When the Sun is high, its light falls on a small patch and heats it strongly. When the Sun is low, the same light spreads over a much bigger patch, so each part gets less heat.',
        bn: 'সূর্যের দিকে হেলে থাকলে গরম বেশি কেন? সূর্য যখন উঁচুতে, তার আলো ছোট একটি জায়গায় পড়ে আর সেটিকে বেশি গরম করে। সূর্য যখন নিচুতে, একই আলো অনেক বড় জায়গায় ছড়িয়ে পড়ে, তাই প্রতিটি অংশ কম তাপ পায়।' },
      { min: 12, en: 'The days are longer too. In Dhaka, the Sun climbs high and stays up for about thirteen and a half hours in June, but in December it stays low and sets after only about ten and a half hours.',
        bn: 'দিনও লম্বা হয়। ঢাকায় জুনে সূর্য অনেক উঁচুতে ওঠে আর প্রায় সাড়ে তেরো ঘণ্টা আকাশে থাকে, কিন্তু ডিসেম্বরে নিচু পথে চলে আর মাত্র সাড়ে দশ ঘণ্টার মতো পরেই অস্ত যায়।' },
      { min: 12, en: 'Six months later, Earth is on the other side of the Sun. The axis still points the same way, so now the north leans away. It is winter in the north, while Australia and the rest of the south have summer.',
        bn: 'ছয় মাস পরে পৃথিবী সূর্যের অন্য পাশে। অক্ষ এখনো একই দিকে তাক করা, তাই এবার উত্তর গোলার্ধ সূর্য থেকে দূরে হেলে থাকে। উত্তরে তখন শীত, আর অস্ট্রেলিয়াসহ দক্ষিণে গ্রীষ্ম।' },
      { min: 11, en: 'In March and September, neither half leans toward the Sun, and day and night are about equal everywhere. So seasons come from the tilt, not the distance. With no tilt, there would be no seasons at all.',
        bn: 'মার্চ আর সেপ্টেম্বরে কোনো অর্ধেকই সূর্যের দিকে হেলে থাকে না, তাই সব জায়গায় দিন আর রাত প্রায় সমান। তাহলে ঋতু আসে হেলে থাকা অক্ষ থেকে, দূরত্ব থেকে নয়। অক্ষ না হেললে কোনো ঋতুই থাকত না।' },
    ],
  });
})();
