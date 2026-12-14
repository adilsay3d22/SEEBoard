/* Showcase: how a generator makes electricity. Faraday's magnet and coil, induction, a spinning coil making AC, power stations. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const NC = '#FF5D5D', SC = '#4C8DFF', CU = '#D9894A';
  // where the magnet is (centre x) at each moment of steps 1–3: in, hold, out
  const magX = (s, u) => {
    if (s === 1) return u < 0.3 ? lerp(170, 400, ease(seg(u, 0.05, 0.3))) : u < 0.55 ? 400 : lerp(400, 170, ease(seg(u, 0.55, 0.8)));
    if (s === 2) { const ph = u < 0.5 ? seg(u, 0.05, 0.45) : seg(u, 0.55, 0.95); return 285 + 115 * Math.sin(ph * Math.PI * (u < 0.5 ? 6 : 3)); }
    return 285 + 115 * Math.sin(u * Math.PI * 4);
  };
  const L = {
    intro: { en: 'almost all electricity: magnets + coils + motion', bn: 'প্রায় সব বিদ্যুৎ: চুম্বক + কুণ্ডলী + গতি' }, faraday: { en: 'Michael Faraday, 1831', bn: 'মাইকেল ফ্যারাডে, ১৮৩১' },
    in: { en: 'magnet moves in → current', bn: 'চুম্বক ঢোকে → কারেন্ট' }, still: { en: 'magnet still → no current', bn: 'চুম্বক স্থির → কারেন্ট নেই' }, out: { en: 'magnet moves out → current the other way', bn: 'চুম্বক বের হয় → উল্টো দিকে কারেন্ট' },
    faster: { en: 'faster → bigger current', bn: 'দ্রুততর → বড় কারেন্ট' }, turns: { en: 'more turns → more voltage', bn: 'বেশি পাক → বেশি ভোল্টেজ' },
    change: { en: 'a CHANGING magnetic field pushes the electrons round', bn: 'পরিবর্তনশীল চৌম্বক ক্ষেত্র ইলেকট্রনকে ঠেলে ঘোরায়' }, induct: { en: 'electromagnetic induction', bn: 'তড়িৎচৌম্বক আবেশ' },
    spin: { en: 'a coil spinning between N and S', bn: 'N আর S-এর মাঝে ঘুরন্ত কুণ্ডলী' }, ac: { en: 'the current reverses every half turn: alternating current (AC)', bn: 'প্রতি আধা পাকে কারেন্টের দিক উল্টায়: পরিবর্তী প্রবাহ (AC)' },
    gas: { en: 'gas → steam', bn: 'গ্যাস → বাষ্প' }, water: { en: 'Kaptai dam: falling water', bn: 'কাপ্তাই বাঁধ: পড়ন্ত পানি' }, wind: { en: 'wind', bn: 'বাতাস' },
    turbine: { en: 'turbine', bn: 'টারবাইন' }, gen: { en: 'generator', bn: 'জেনারেটর' }, grid: { en: 'grid', bn: 'গ্রিড' }, home: { en: 'home', bn: 'বাসা' },
    hz: { en: 'Bangladesh: 50 cycles every second (50 Hz)', bn: 'বাংলাদেশ: প্রতি সেকেন্ডে ৫০টি চক্র (৫০ হার্জ)' },
    motor: { en: 'run it backwards: current in → spinning out = a motor', bn: 'উল্টো চালাও: কারেন্ট ঢোকে → ঘূর্ণন বের হয় = মোটর' },
    fans: { en: 'in every fan, pump and electric car', bn: 'প্রতিটি ফ্যান, পাম্প আর বৈদ্যুতিক গাড়িতে' },
  };
  function build(g) {
    const S = {};
    for (const n of ['lab', 'gen', 'plant', 'lbl']) S[n] = el('g', {}, g);
    // Faraday's set-up: a coil, a meter, a bar magnet
    S.coilBack = el('g', {}, S.lab); S.coilFront = el('g', { 'data-ask': 'coils and electromagnetic induction' }, S.lab);
    S.turnsA = Array.from({ length: 16 }, () => ({ b: el('path', { fill: 'none', stroke: 'rgba(217,137,74,.4)', 'stroke-width': 3 }, S.coilBack), f: el('path', { fill: 'none', stroke: CU, 'stroke-width': 4, 'stroke-linecap': 'round' }, S.coilFront) }));
    S.leads = el('path', { fill: 'none', stroke: CU, 'stroke-width': 3 }, S.lab);
    S.meter = el('g', { 'data-ask': 'galvanometers' }, S.lab);
    el('circle', { cx: 450, cy: 92, r: 46, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2 }, S.meter);
    el('path', { d: 'M418 92 A32 32 0 0 1 482 92', fill: 'none', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2 }, S.meter);
    el('line', { x1: 450, y1: 56, x2: 450, y2: 62, stroke: '#EDEDEF', 'stroke-width': 2 }, S.meter);
    S.needle = el('line', { x1: 450, y1: 112, x2: 450, y2: 62, stroke: C.yellow, 'stroke-width': 3, 'stroke-linecap': 'round' }, S.meter);
    S.mag = el('g', { 'data-ask': 'magnetic fields' }, S.lab);
    S.field = [0, 1, 2].map(k => el('path', { fill: 'none', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 1.3, 'stroke-dasharray': '4 4' }, S.mag));
    el('rect', { x: -60, y: -18, width: 60, height: 36, rx: 4, fill: SC }, S.mag); el('rect', { x: 0, y: -18, width: 60, height: 36, rx: 4, fill: NC }, S.mag);
    el('text', { x: -30, y: 7, 'text-anchor': 'middle', class: 'sc-lbl', fill: '#fff' }, S.mag).textContent = 'S'; el('text', { x: 30, y: 7, 'text-anchor': 'middle', class: 'sc-lbl', fill: '#fff' }, S.mag).textContent = 'N';
    S.elecs = Array.from({ length: 16 }, () => el('circle', { r: 3.5, fill: C.sky }, S.lab));
    // the generator: poles, a spinning coil, the output wave
    el('rect', { x: 110, y: 140, width: 80, height: 190, rx: 10, fill: NC }, S.gen); el('rect', { x: 430, y: 140, width: 80, height: 190, rx: 10, fill: SC }, S.gen);
    el('text', { x: 150, y: 245, 'text-anchor': 'middle', class: 'sc-lbl lg', fill: '#fff' }, S.gen).textContent = 'N'; el('text', { x: 470, y: 245, 'text-anchor': 'middle', class: 'sc-lbl lg', fill: '#fff' }, S.gen).textContent = 'S';
    S.gfield = [0, 1, 2, 3].map(k => el('line', { x1: 192, y1: 170 + k * 44, x2: 428, y2: 170 + k * 44, stroke: 'rgba(255,255,255,.18)', 'stroke-dasharray': '5 6' }, S.gen));
    S.loop = el('path', { fill: 'rgba(217,137,74,.12)', stroke: CU, 'stroke-width': 5, 'stroke-linejoin': 'round', 'data-ask': 'how generators work' }, S.gen);
    el('line', { x1: 310, y1: 150, x2: 310, y2: 372, stroke: '#9A9AA6', 'stroke-width': 3 }, S.gen);
    el('rect', { x: 296, y: 352, width: 28, height: 10, rx: 3, fill: '#C9A26B' }, S.gen); el('rect', { x: 296, y: 366, width: 28, height: 10, rx: 3, fill: '#C9A26B' }, S.gen);
    el('line', { x1: 570, y1: 240, x2: 780, y2: 240, stroke: 'rgba(255,255,255,.3)' }, S.gen);
    S.wave = el('path', { fill: 'none', stroke: C.yellow, 'stroke-width': 3 }, S.gen);
    S.wdot = el('circle', { r: 6, fill: C.yellow }, S.gen);
    S.motorArrow = el('path', { d: 'M260 120 A60 22 0 0 1 362 120', fill: 'none', stroke: C.mint, 'stroke-width': 3 }, S.gen);
    // the power station chain
    const box = (x, label) => el('rect', { x: x - 42, y: 200, width: 84, height: 70, rx: 14, fill: '#16161c', stroke: 'rgba(255,255,255,.3)' }, S.plant);
    el('path', { d: 'M90 235 H710', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 3 }, S.plant);
    S.flame = el('path', { d: 'M80 262 C66 244 76 228 88 214 C88 232 104 236 96 262 Z', fill: C.orange, 'data-ask': 'gas power stations' }, S.plant);
    box(230); S.blades = el('g', { 'data-ask': 'turbines' }, S.plant); for (let k = 0; k < 6; k++) el('path', { d: 'M0 0 L26 -6 L26 6 Z', fill: '#B9BCC6', transform: `rotate(${k * 60})` }, S.blades);
    box(380); S.mini = el('rect', { x: -22, y: -26, width: 44, height: 52, fill: 'none', stroke: CU, 'stroke-width': 3 }, S.plant);
    S.tower = el('path', { d: 'M540 290 L560 180 L580 290 M546 255 H574 M552 220 H568 M535 190 H585', fill: 'none', stroke: '#B9BCC6', 'stroke-width': 2.5 }, S.plant);
    S.house = el('path', { d: 'M680 290 V245 L710 220 L740 245 V290 Z M700 290 V266 H720 V290', fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2.5 }, S.plant);
    S.lamp = el('circle', { cx: 710, cy: 250, r: 6, fill: C.yellow }, S.plant);
    S.dam = el('path', { d: 'M160 120 L200 120 L215 170 L160 170 Z', fill: '#4C6A8A' }, S.plant);
    S.fall = Array.from({ length: 6 }, () => el('line', { stroke: '#9CD3FF', 'stroke-width': 2 }, S.plant));
    S.windT = el('g', {}, S.plant); el('line', { x1: 290, y1: 170, x2: 290, y2: 110, stroke: '#EDEDEF', 'stroke-width': 3 }, S.windT);
    S.wblades = el('g', {}, S.windT); for (let k = 0; k < 3; k++) el('line', { x1: 0, y1: 0, x2: 0, y2: -30, stroke: '#EDEDEF', 'stroke-width': 3, 'stroke-linecap': 'round', transform: `rotate(${k * 120})` }, S.wblades);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function coil(S, turns) {
    const x0 = 330, x1 = 470, cy = 240, ry = 46, rx = 11;
    S.turnsA.forEach((t, i) => {
      if (i >= turns) { set(t.b, { opacity: 0 }); set(t.f, { opacity: 0 }); return; }
      const x = x0 + (i + 0.5) * (x1 - x0) / turns;
      set(t.b, { d: `M${x} ${cy - ry} A${rx} ${ry} 0 0 0 ${x} ${cy + ry}`, opacity: 1 });
      set(t.f, { d: `M${x} ${cy - ry} A${rx} ${ry} 0 0 1 ${x + (x1 - x0) / turns * 0.5} ${cy + ry}`, opacity: 1 });
    });
    set(S.leads, { d: `M${x0 + 4} ${cy + ry} V${cy + 70} H260 V92 H404 M${x1 - 2} ${cy + ry} V${cy + 70} H640 V92 H496` });
  }
  function render(g, s, u, info) {
    const S = g._gn || (g._gn = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // steps 0–3: the magnet and the coil
    const labOn = s <= 3;
    vis(S.lab, labOn ? 1 : 0);
    if (labOn) {
      coil(S, s === 2 && u > 0.5 ? 16 : 8);
      const x = s === 0 ? 170 + 40 * Math.sin(time * 1.2) : magX(s, u), dx = (magX(s, Math.min(1, u + 0.004)) - magX(s, Math.max(0, u - 0.004))) / 0.008;
      // the needle follows how fast the field changes (more turns → more)
      const gain = s === 2 && u > 0.5 ? 2 : 1, needle = s === 0 ? 0 : Math.max(-60, Math.min(60, -dx * 0.06 * gain));
      set(S.mag, { transform: `translate(${x.toFixed(1)} 240)` });
      S.field.forEach((f, k) => { const h = 34 + k * 22; set(f, { d: `M60 0 C${110 + k * 20} ${-h} ${-110 - k * 20} ${-h} -60 0 M60 0 C${110 + k * 20} ${h} ${-110 - k * 20} ${h} -60 0` }); });
      const a = needle * Math.PI / 180;
      set(S.needle, { x2: 450 + 50 * Math.sin(a), y2: 112 - 50 * Math.cos(a) });
      // electrons riding round the coil while the needle is off zero (step 3)
      S.elecs.forEach((e, i) => { const ph = ((i / 16) + time * needle * 0.02) % 1, tx = 330 + (i % 8 + 0.5) * 17.5, ty = 240 + 46 * Math.cos(ph * 2 * Math.PI); set(e, { cx: tx.toFixed(1), cy: ty.toFixed(1), opacity: s === 3 ? 0.9 : 0 }); });
      if (s === 0) { Ls.cap.show(T('intro'), 400, 400, seg(u, 0.1, 0.2), { anchor: 'middle' }); Ls.a.show(T('faraday'), 400, 428, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.dim }); }
      if (s === 1) Ls.cap.show(T(u < 0.3 ? 'in' : u < 0.55 ? 'still' : 'out'), 400, 410, 1, { anchor: 'middle', fill: u < 0.3 || u >= 0.55 ? C.yellow : C.dim });
      if (s === 2) Ls.cap.show(T(u < 0.5 ? 'faster' : 'turns'), 400, 410, 1, { anchor: 'middle', fill: C.yellow });
      if (s === 3) { Ls.cap.show(T('change'), 400, 400, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.sky }); Ls.a.show(T('induct'), 400, 430, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.mint }); }
    }
    // steps 4 and 6: the spinning coil
    const genOn = s === 4 || s === 6;
    vis(S.gen, genOn ? 1 : 0);
    if (genOn) {
      const th = time * 2.4, w = 120 * Math.cos(th);
      set(S.loop, { d: `M${310 - w} 160 H${310 + w} V330 H${310 - w} Z`, fill: Math.cos(th) > 0 ? 'rgba(217,137,74,.18)' : 'rgba(217,137,74,.06)' });
      let d = ''; for (let k = 0; k <= 60; k++) { const t2 = th - (60 - k) * 0.08, x = 570 + k * 3.5, y = 240 - 70 * Math.sin(t2); d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }
      set(S.wave, { d, opacity: s === 4 ? 1 : 0.25 }); set(S.wdot, { cx: 780, cy: 240 - 70 * Math.sin(th), opacity: s === 4 ? 1 : 0 });
      vis(S.motorArrow, s === 6 ? 1 : 0);
      if (s === 4) { Ls.cap.show(T('spin'), 310, 110, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('ac'), 400, 420, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.yellow }); }
      if (s === 6) { Ls.cap.show(T('motor'), 400, 400, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.mint }); Ls.a.show(T('fans'), 400, 428, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.dim }); }
    }
    // step 5: the power station
    vis(S.plant, s === 5 ? 1 : 0);
    if (s === 5) {
      set(S.blades, { transform: `translate(230 235) rotate(${(time * 240) % 360})` });
      set(S.mini, { transform: `translate(380 235) scale(${Math.abs(Math.cos(time * 4)).toFixed(2)} 1)` });
      set(S.wblades, { transform: `translate(290 110) rotate(${(time * 120) % 360})` });
      S.fall.forEach((f, k) => { const y = 172 + ((time * 80 + k * 9) % 26); set(f, { x1: 205 + k * 2, y1: y, x2: 205 + k * 2, y2: y + 8 }); });
      set(S.flame, { transform: `translate(0 ${(2 * Math.sin(time * 9)).toFixed(1)})` });
      set(S.lamp, { opacity: 0.6 + 0.4 * Math.abs(Math.sin(time * 4)) });
      Ls.a.show(T('gas'), 88, 300, 1, { anchor: 'middle', fill: C.orange }); Ls.b.show(T('water'), 212, 106, 1, { anchor: 'end', fill: '#9CD3FF' }); Ls.c.show(T('wind'), 312, 80, 1, { fill: C.dim });
      Ls.d.show(T('turbine'), 230, 300, 1, { anchor: 'middle' }); Ls.e.show(T('gen'), 380, 300, 1, { anchor: 'middle', fill: CU }); Ls.f.show(T('grid'), 560, 310, 1, { anchor: 'middle', fill: C.dim }); Ls.g.show(T('home'), 710, 310, 1, { anchor: 'middle', fill: C.dim });
      Ls.cap.show(T('hz'), 400, 400, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.yellow });
    }
  }
  Showcase.add({
    id: 'generator',
    title: { en: 'How a generator makes electricity', bn: 'জেনারেটর কীভাবে বিদ্যুৎ তৈরি করে' },
    match: [/generators?\b.*(work|make|produce|electric)|electromagnetic induction|faraday'?s law|how (is|does) electricity (made|produced|generated)|how do power (stations|plants) work/i, /জেনারেটর|তড়িৎচৌম্বক আবেশ|বিদ্যুৎ (কীভাবে )?(তৈরি|উৎপাদন)/],
    render,
    steps: [
      { min: 11, en: 'Almost all the electricity you use was made by moving a magnet near a coil of wire, or a coil near a magnet. Michael Faraday discovered how this works in 1831.',
        bn: 'তুমি যে বিদ্যুৎ ব্যবহার করো, তার প্রায় সবটাই তৈরি হয় তারের কুণ্ডলীর পাশে চুম্বক নাড়িয়ে, অথবা চুম্বকের পাশে কুণ্ডলী নাড়িয়ে। আঠারোশো একত্রিশ সালে মাইকেল ফ্যারাডে আবিষ্কার করেন এটি কীভাবে কাজ করে।' },
      { min: 12, en: 'Push a magnet into a coil of wire, and the meter’s needle jumps: a current flows. Hold the magnet still, and the current stops. Pull it out, and the current flows the other way.',
        bn: 'একটি তারের কুণ্ডলীর মধ্যে চুম্বক ঢোকাও, মিটারের কাঁটা লাফিয়ে ওঠে: কারেন্ট প্রবাহিত হয়। চুম্বক স্থির রাখো, কারেন্ট থেমে যায়। বের করে আনো, কারেন্ট উল্টো দিকে বয়।' },
      { min: 13, en: 'Move the magnet faster, and the current gets bigger. Wind the coil with more turns, and the voltage grows too. What matters is how quickly the magnetic field through the coil is changing.',
        bn: 'চুম্বক আরও দ্রুত নাড়াও, কারেন্ট বাড়ে। কুণ্ডলীতে আরও বেশি পাক দাও, ভোল্টেজও বাড়ে। আসল ব্যাপার হলো, কুণ্ডলীর ভেতর দিয়ে চৌম্বক ক্ষেত্র কত দ্রুত বদলাচ্ছে।' },
      { min: 11, en: 'A changing magnetic field pushes on the free electrons in the wire and drives them around the circuit. This is called electromagnetic induction.',
        bn: 'পরিবর্তনশীল চৌম্বক ক্ষেত্র তারের মুক্ত ইলেকট্রনগুলোকে ধাক্কা দেয় আর বর্তনীতে ঘুরিয়ে নেয়। একে বলে তড়িৎচৌম্বক আবেশ।' },
      { min: 14, en: 'A generator does this nonstop: a coil spins between the poles of a magnet. Every half turn, the coil meets the field the other way round, so the current reverses. The output rises and falls like a wave: alternating current.',
        bn: 'জেনারেটর এটাই অবিরাম করে: চুম্বকের দুই মেরুর মাঝে একটি কুণ্ডলী ঘোরে। প্রতি আধা পাকে কুণ্ডলী উল্টো দিক থেকে ক্ষেত্রের মুখোমুখি হয়, তাই কারেন্টের দিক উল্টে যায়। আউটপুট তরঙ্গের মতো ওঠানামা করে: পরিবর্তী প্রবাহ, বা এসি।' },
      { min: 14, en: 'In a power station, something has to do the spinning. Steam from burning gas, falling water at the Kaptai dam, or the wind turns a turbine, and the turbine spins the generator. In Bangladesh, the current goes through fifty of these cycles every second.',
        bn: 'বিদ্যুৎকেন্দ্রে কাউকে না কাউকে ঘোরানোর কাজটা করতে হয়। গ্যাস পুড়িয়ে তৈরি বাষ্প, কাপ্তাই বাঁধের পড়ন্ত পানি, বা বাতাস একটি টারবাইন ঘোরায়, আর টারবাইন ঘোরায় জেনারেটর। বাংলাদেশে কারেন্ট প্রতি সেকেন্ডে এমন পঞ্চাশটি পূর্ণ চক্র সম্পন্ন করে।' },
      { min: 12, en: 'So electricity comes from motion plus magnetism. Run it backwards, sending a current into the coil, and the coil spins instead: that is an electric motor, inside every fan, pump and electric car.',
        bn: 'তাহলে বিদ্যুৎ আসে গতি আর চুম্বকত্ব থেকে। উল্টোভাবে চালাও, কুণ্ডলীতে কারেন্ট পাঠাও, তখন কুণ্ডলীটি নিজেই ঘোরে: এটাই বৈদ্যুতিক মোটর, যা আছে প্রতিটি ফ্যান, পাম্প আর বৈদ্যুতিক গাড়িতে।' },
    ],
  });
})();
