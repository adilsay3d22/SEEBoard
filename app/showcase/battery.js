/* Showcase: how a battery works. Electrodes and electrolyte; electrons go round the outside, lithium ions cross the inside;
   charging pushes them back; cells add up; why a damaged separator is dangerous. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const LI = C.mint, E = C.sky, N = 14;
  // each lithium ion has a home between the graphite layers (left) and a seat in the metal oxide (right)
  const ANO = Array.from({ length: N }, (_, i) => [222 + (i % 2) * 34 + 14, 150 + Math.floor(i / 2) * 25]);
  const CAT = Array.from({ length: N }, (_, i) => [512 + (i % 2) * 34 + 14, 150 + Math.floor(i / 2) * 25]);
  const L = {
    volta: { en: 'Alessandro Volta, 1800: zinc, copper and salty cloth', bn: 'আলেসান্দ্রো ভোল্টা, ১৮০০: দস্তা, তামা আর লবণ-ভেজা কাপড়' }, store: { en: 'a battery stores energy in chemicals', bn: 'ব্যাটারি রাসায়নিক পদার্থে শক্তি জমিয়ে রাখে' },
    zinc: { en: 'zinc', bn: 'দস্তা' }, copper: { en: 'copper', bn: 'তামা' }, cloth: { en: 'salty cloth', bn: 'লবণ-ভেজা কাপড়' },
    anode: { en: '− graphite (anode)', bn: '− গ্রাফাইট (অ্যানোড)' }, cathode: { en: '+ metal oxide (cathode)', bn: '+ ধাতব অক্সাইড (ক্যাথোড)' },
    elec: { en: 'electrolyte: lets ions through, not electrons', bn: 'ইলেক্ট্রোলাইট: আয়ন যেতে দেয়, ইলেকট্রন নয়' }, sep: { en: 'separator', bn: 'বিভাজক' },
    out: { en: 'electrons can’t cross inside, so they go round the outside, powering the bulb', bn: 'ইলেকট্রন ভেতর দিয়ে যেতে পারে না, তাই বাইরের তার ঘুরে যায়, বাতি জ্বালায়' },
    ions: { en: 'inside, lithium ions (Li⁺) cross to balance the charge', bn: 'ভেতরে লিথিয়াম আয়ন (Li⁺) ওপারে যায়, আধানের ভারসাম্য রাখতে' },
    flat: { en: 'all moved across: the battery is flat', bn: 'সব ওপারে চলে গেছে: ব্যাটারি শেষ' }, charge: { en: 'charging pushes them back: energy stored again', bn: 'চার্জ দিলে তারা ফিরে যায়: আবার শক্তি জমা হয়' }, charger: { en: 'charger', bn: 'চার্জার' },
    cell: { en: 'one cell ≈ 3.7 V', bn: 'একটি সেল ≈ ৩.৭ V' }, phone: { en: 'phone: 1 cell', bn: 'ফোন: ১টি সেল' }, laptop: { en: 'laptop: a few', bn: 'ল্যাপটপ: কয়েকটি' }, car: { en: 'electric car: thousands', bn: 'বৈদ্যুতিক গাড়ি: হাজার হাজার' },
    pierce: { en: 'if the separator is pierced, the electrodes touch…', bn: 'বিভাজক ফুটো হলে ইলেকট্রোড দুটি ছুঁয়ে যায়…' }, hot: { en: '…a short circuit inside: it can overheat. Never crush or puncture a battery.', bn: '…ভেতরে শর্ট সার্কিট: অতিরিক্ত গরম হতে পারে। ব্যাটারি কখনো চাপ দিয়ো না বা ফুটো কোরো না।' },
  };
  function build(g) {
    const S = {}, uid = 'bt' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const rg = el('radialGradient', { id: uid }, defs); el('stop', { offset: 0, 'stop-color': '#FFE9A0' }, rg); el('stop', { offset: 1, 'stop-color': '#FFD45C', 'stop-opacity': 0 }, rg);
    const hg = el('radialGradient', { id: uid + 'h' }, defs); el('stop', { offset: 0, 'stop-color': '#FF5D5D', 'stop-opacity': 0.8 }, hg); el('stop', { offset: 1, 'stop-color': '#FF5D5D', 'stop-opacity': 0 }, hg);
    for (const n of ['pile', 'cell', 'pack', 'lbl']) S[n] = el('g', {}, g);
    S.discs = Array.from({ length: 15 }, (_, i) => el('rect', { x: 330, y: 360 - (i + 1) * 17, width: 140, height: 13, rx: 4, fill: ['#A9AFBC', '#D9C7A0', '#D9894A'][i % 3], 'data-ask': 'the voltaic pile' }, S.pile));
    // the cell
    S.case = el('rect', { x: 200, y: 125, width: 400, height: 205, rx: 18, fill: 'rgba(255,255,255,.03)', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2, 'data-ask': 'how batteries work' }, S.cell);
    S.ely = el('rect', { x: 296, y: 132, width: 208, height: 191, fill: 'rgba(111,183,255,.08)' }, S.cell);
    S.ano = el('rect', { x: 212, y: 135, width: 84, height: 185, rx: 8, fill: '#2B2B33', stroke: '#6B6B78', 'data-ask': 'battery anodes' }, S.cell);
    for (let k = 0; k < 8; k++) el('line', { x1: 216, y1: 150 + k * 22, x2: 292, y2: 150 + k * 22, stroke: '#55555F', 'stroke-width': 1.5 }, S.cell);
    S.cat = el('rect', { x: 504, y: 135, width: 84, height: 185, rx: 8, fill: '#21324D', stroke: '#4C6A9A', 'data-ask': 'battery cathodes' }, S.cell);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) el('circle', { cx: 516 + i * 21, cy: 146 + j * 23, r: 3, fill: '#4C6A9A' }, S.cell);
    S.sep = el('line', { x1: 400, y1: 130, x2: 400, y2: 325, stroke: 'rgba(255,255,255,.55)', 'stroke-width': 2, 'stroke-dasharray': '6 5', 'data-ask': 'battery separators' }, S.cell);
    S.wire = el('path', { d: 'M254 125 V64 H370 M430 64 H546 V125', fill: 'none', stroke: '#B9BCC6', 'stroke-width': 3.5 }, S.cell);
    S.glow = el('circle', { cx: 400, cy: 64, r: 62, fill: `url(#${uid})` }, S.cell);
    S.bulb = el('circle', { cx: 400, cy: 64, r: 22, fill: '#1b1b22', stroke: '#EDEDEF', 'stroke-width': 2 }, S.cell);
    S.plug = el('g', {}, S.cell); el('rect', { x: 372, y: 46, width: 56, height: 36, rx: 8, fill: '#16161c', stroke: C.mint, 'stroke-width': 2 }, S.plug);
    el('path', { d: 'M396 52 L388 66 H400 L394 78', fill: 'none', stroke: C.mint, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, S.plug);
    S.ions = Array.from({ length: N }, () => { const g2 = el('g', {}, S.cell); el('circle', { r: 8, fill: LI }, g2); el('text', { y: 4, 'text-anchor': 'middle', class: 'sc-lbl sm', fill: '#0d0d10', style: 'font-size:9px;font-weight:700' }, g2).textContent = 'Li⁺'; return g2; });
    S.elecs = Array.from({ length: 12 }, () => el('circle', { r: 4, fill: E }, S.cell));
    S.level = el('rect', { x: 640, width: 26, rx: 4, fill: C.mint }, S.cell); el('rect', { x: 636, y: 140, width: 34, height: 176, rx: 6, fill: 'none', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 1.5 }, S.cell);
    S.heat = el('circle', { cx: 400, cy: 228, r: 120, fill: `url(#${uid}h)` }, S.cell);
    S.spike = el('path', { d: 'M400 60 L408 230 L392 230 Z', fill: '#B9BCC6' }, S.cell);
    // cells add up
    S.packs = [[1, 160], [4, 360], [40, 600]].map(([n, x]) => { const p = el('g', {}, S.pack); for (let i = 0; i < n; i++) el('rect', { x: x - (n === 1 ? 14 : n === 4 ? 34 : 90) + (i % (n === 40 ? 10 : 4)) * (n === 40 ? 18 : 18), y: 180 + Math.floor(i / (n === 40 ? 10 : 4)) * 30, width: 13, height: 26, rx: 3, fill: '#2C6FD1', stroke: '#9CC8FF' }, p); return p; });
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  // charge: 1 = every ion in the graphite, 0 = every ion in the oxide; ion i is crossing while the charge passes its turn
  const ionPos = (i, charge) => { const k = Math.max(0, Math.min(1, (1 - charge) * N - i)); const [ax, ay] = ANO[i], [cx, cy] = CAT[i]; return [lerp(ax, cx, k), lerp(ay, cy, k) - Math.sin(k * Math.PI) * 18]; };
  function render(g, s, u, info) {
    const S = g._bt || (g._bt = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    vis(S.pile, s === 0 ? 1 : 0);
    if (s === 0) {
      S.discs.forEach((d, i) => set(d, { opacity: seg(u, 0.05 + i * 0.03, 0.1 + i * 0.03) }));
      Ls.a.show(T('zinc'), 486, 351, seg(u, 0.1, 0.15), { fill: '#A9AFBC' }); Ls.b.show(T('cloth'), 486, 334, seg(u, 0.13, 0.18), { fill: '#D9C7A0' }); Ls.c.show(T('copper'), 486, 317, seg(u, 0.16, 0.21), { fill: '#D9894A' });
      Ls.cap.show(T('volta'), 400, 50, seg(u, 0.5, 0.6), { anchor: 'middle' }); Ls.d.show(T('store'), 400, 405, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.mint });
    }
    const cellOn = s >= 1 && s <= 4 || s === 6;
    vis(S.cell, cellOn ? 1 : 0);
    if (cellOn) {
      let charge = 1, flow = 0;
      if (s === 2) flow = 1;
      if (s === 3) { charge = 1 - 0.55 * seg(u, 0.1, 0.9); flow = 1; }
      if (s === 4) { charge = u < 0.4 ? lerp(0.45, 0, seg(u, 0, 0.35)) : lerp(0, 1, seg(u, 0.45, 0.95)); flow = u < 0.4 ? 1 : -1; }
      if (s === 6) charge = 0.7;
      const charging = s === 4 && u >= 0.4;
      S.ions.forEach((io, i) => { const [x, y] = ionPos(i, charge); set(io, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, opacity: s === 1 ? 0.35 : 1 }); });
      // electrons round the wire, direction from − (left) to + (right) while discharging
      const lit = s >= 2 && s <= 4 && !charging && charge > 0.02;
      const path = [[254, 125], [254, 64], [546, 64], [546, 125]], len = 61 + 292 + 61;
      S.elecs.forEach((e, i) => {
        let d = ((i / 12) * len + time * 70 * (charging ? -1 : 1)) % len; if (d < 0) d += len;
        const [x, y] = d < 61 ? [254, 125 - d] : d < 353 ? [254 + d - 61, 64] : [546, 64 + d - 353];
        set(e, { cx: x, cy: y, opacity: (s >= 2 && s <= 4) && (lit || charging) && !(x > 370 && x < 430 && y === 64) ? 1 : 0 });
      });
      set(S.glow, { opacity: lit ? 0.9 : 0 }); set(S.bulb, { fill: lit ? 'rgba(255,233,160,.6)' : '#1b1b22', opacity: charging ? 0 : 1 });
      vis(S.plug, charging ? 1 : 0);
      set(S.level, { y: 316 - 172 * charge, height: 172 * charge, fill: charge < 0.15 ? C.red : C.mint });
      vis(S.heat, s === 6 ? seg(u, 0.45, 0.6) * (0.75 + 0.25 * Math.sin(time * 8)) : 0);
      vis(S.spike, s === 6 ? 1 : 0); set(S.spike, { transform: `translate(0 ${(-120 + 120 * ease(seg(u, 0.1, 0.4))).toFixed(1)})` });
      set(S.sep, { stroke: s === 6 && u > 0.4 ? C.red : 'rgba(255,255,255,.55)' });
      if (s === 1) {
        Ls.a.show(T('anode'), 254, 352, seg(u, 0.1, 0.2), { anchor: 'middle', fill: '#B9BCC6' }); Ls.b.show(T('cathode'), 546, 352, seg(u, 0.25, 0.35), { anchor: 'middle', fill: '#9CB8E8' });
        Ls.c.show(T('elec'), 400, 384, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.sky }); Ls.d.show(T('sep'), 400, 118, seg(u, 0.65, 0.75), { anchor: 'middle', fill: C.dim });
      }
      if (s === 2) Ls.cap.show(T('out'), 400, 380, seg(u, 0.2, 0.3), { anchor: 'middle', fill: E });
      if (s === 3) Ls.cap.show(T('ions'), 400, 380, seg(u, 0.1, 0.2), { anchor: 'middle', fill: LI });
      if (s === 4) { Ls.cap.show(T(charging ? 'charge' : 'flat'), 400, 380, 1, { anchor: 'middle', fill: charging ? C.mint : C.red }); if (charging) Ls.a.show(T('charger'), 400, 30, 1, { anchor: 'middle', fill: C.mint }); }
      if (s === 6) { Ls.a.show(T('pierce'), 400, 380, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.orange }); Ls.cap.show(T('hot'), 400, 412, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.red }); }
    }
    vis(S.pack, s === 5 ? 1 : 0);
    if (s === 5) {
      S.packs.forEach((p, i) => set(p, { opacity: seg(u, 0.15 + i * 0.2, 0.25 + i * 0.2) }));
      Ls.cap.show(T('cell'), 400, 80, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint });
      Ls.a.show(T('phone'), 160, 330, seg(u, 0.2, 0.3), { anchor: 'middle' }); Ls.b.show(T('laptop'), 360, 330, seg(u, 0.4, 0.5), { anchor: 'middle' }); Ls.c.show(T('car'), 600, 330, seg(u, 0.6, 0.7), { anchor: 'middle' });
    }
  }
  Showcase.add({
    id: 'battery',
    title: { en: 'How does a battery work?', bn: 'ব্যাটারি কীভাবে কাজ করে?' },
    match: [/^(?!.*\d).*\bbatter(y|ies)\b.*\b(work|store|power|charge|made|inside)|how (do|does) (a |an )?(lithium[- ]ion )?batter(y|ies)/i, /ব্যাটারি.*(কীভাবে|কাজ)|লিথিয়াম.?আয়ন/],
    render,
    steps: [
      { min: 11, en: 'A battery stores energy in chemicals and releases it as electricity. The very first one, built by Alessandro Volta in 1800, was simply a stack of zinc and copper discs separated by cloth soaked in salt water.',
        bn: 'ব্যাটারি রাসায়নিক পদার্থে শক্তি জমিয়ে রাখে আর তা বিদ্যুৎ হিসেবে ছেড়ে দেয়। সবচেয়ে প্রথমটি, আঠারোশো সালে আলেসান্দ্রো ভোল্টার তৈরি, ছিল শুধু দস্তা আর তামার চাকতির একটি স্তূপ, মাঝে মাঝে লবণ-পানিতে ভেজা কাপড়।' },
      { min: 13, en: 'Every battery has the same parts: a negative electrode, here graphite, a positive electrode, here a metal oxide, and an electrolyte between them that lets ions through but not electrons. A thin separator keeps the two electrodes from touching.',
        bn: 'প্রতিটি ব্যাটারিতে একই অংশ থাকে: একটি ঋণাত্মক ইলেকট্রোড, এখানে গ্রাফাইট, একটি ধনাত্মক ইলেকট্রোড, এখানে একটি ধাতব অক্সাইড, আর এদের মাঝে ইলেক্ট্রোলাইট, যা আয়ন যেতে দেয় কিন্তু ইলেকট্রন নয়। একটি পাতলা বিভাজক ইলেকট্রোড দুটিকে ছুঁতে দেয় না।' },
      { min: 11, en: 'Connect a circuit, and a reaction at the negative electrode releases electrons. They cannot cross the electrolyte, so they travel the long way, through the wire, powering the bulb on the way.',
        bn: 'একটি বর্তনী যুক্ত করো, আর ঋণাত্মক ইলেকট্রোডে একটি বিক্রিয়া ইলেকট্রন ছেড়ে দেয়। তারা ইলেক্ট্রোলাইট পার হতে পারে না, তাই লম্বা পথে, তার দিয়ে যায়, আর পথে বাতি জ্বালায়।' },
      { min: 12, en: 'At the same time, inside the battery, lithium ions leave the graphite and cross the electrolyte to the metal oxide. This keeps the charges balanced, so the electrons keep flowing.',
        bn: 'একই সময়ে, ব্যাটারির ভেতরে লিথিয়াম আয়ন গ্রাফাইট ছেড়ে ইলেক্ট্রোলাইট পার হয়ে ধাতব অক্সাইডে যায়। এতে আধানের ভারসাম্য বজায় থাকে, তাই ইলেকট্রন বইতে থাকে।' },
      { min: 13, en: 'When almost all the lithium has moved across, the battery is flat. A charger pushes electrons and lithium ions back into the graphite, the hard way, storing the energy again. That is why lithium-ion batteries can be recharged hundreds of times.',
        bn: 'যখন প্রায় সব লিথিয়াম ওপারে চলে যায়, ব্যাটারির চার্জ শেষ। চার্জার তখন ইলেকট্রন আর লিথিয়াম আয়নকে কঠিন পথে আবার গ্রাফাইটে ঠেলে পাঠায়, শক্তি আবার জমা হয়। এ কারণেই লিথিয়াম-আয়ন ব্যাটারি শত শত বার রিচার্জ করা যায়।' },
      { min: 11, en: 'One lithium-ion cell gives about three point seven volts. A phone uses one cell, a laptop a few, and an electric car thousands of them, working together.',
        bn: 'একটি লিথিয়াম-আয়ন সেল প্রায় তিন দশমিক সাত ভোল্ট দেয়। একটি ফোনে একটি সেল, ল্যাপটপে কয়েকটি, আর বৈদ্যুতিক গাড়িতে হাজার হাজার সেল একসাথে কাজ করে।' },
      { min: 11, en: 'That thin separator matters. If a battery is crushed or punctured, the electrodes can touch, making a short circuit inside. The cell can overheat or even catch fire, so never damage a battery.',
        bn: 'ওই পাতলা বিভাজকটি খুব গুরুত্বপূর্ণ। ব্যাটারি চাপে চ্যাপ্টা বা ফুটো হলে ইলেকট্রোড দুটি ছুঁয়ে যেতে পারে, ভেতরে শর্ট সার্কিট হয়। সেলটি অতিরিক্ত গরম হতে পারে, এমনকি আগুনও ধরতে পারে, তাই কখনো ব্যাটারি নষ্ট কোরো না।' },
    ],
  });
})();
