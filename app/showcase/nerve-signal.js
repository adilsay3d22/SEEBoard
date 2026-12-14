/* Showcase: how a nerve signal travels. A neuron; the resting −70 mV; the sodium/potassium spike; the wave down the axon;
   myelin makes it jump; the synapse passes it on with chemicals. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const NA = C.orange, K = C.violet, SPK = C.yellow;
  // one action potential, voltage (mV) over 0..1 of its time
  const AP = t => t < 0.15 ? -70 : t < 0.25 ? lerp(-70, -55, (t - 0.15) / 0.1) : t < 0.35 ? lerp(-55, 40, (t - 0.25) / 0.1) : t < 0.55 ? lerp(40, -80, (t - 0.35) / 0.2) : t < 0.8 ? lerp(-80, -70, (t - 0.55) / 0.25) : -70;
  const GX = 560, GW = 220, gy = v => 330 - (v + 90) / 130 * 210;
  const L = {
    anat: { en: 'dendrites → cell body → axon → terminals', bn: 'ডেনড্রাইট → কোষদেহ → অ্যাক্সন → প্রান্ত' }, count: { en: 'your brain: about 86 billion neurons', bn: 'তোমার মস্তিষ্ক: প্রায় ৮৬০০ কোটি নিউরন' },
    out: { en: 'outside: lots of sodium (Na⁺)', bn: 'বাইরে: প্রচুর সোডিয়াম (Na⁺)' }, in: { en: 'inside: potassium (K⁺), and negative overall', bn: 'ভেতরে: পটাশিয়াম (K⁺), আর সব মিলিয়ে ঋণাত্মক' },
    rest: { en: 'resting: −70 mV, kept by pumps (3 Na⁺ out, 2 K⁺ in)', bn: 'বিশ্রাম: −৭০ mV, পাম্প বজায় রাখে (৩ Na⁺ বাইরে, ২ K⁺ ভেতরে)' },
    thr: { en: 'threshold −55 mV', bn: 'সীমা −৫৫ mV' }, naIn: { en: 'Na⁺ channels open: sodium floods in → +40 mV', bn: 'Na⁺ চ্যানেল খোলে: সোডিয়াম ঢোকে → +৪০ mV' }, kOut: { en: 'K⁺ channels open: potassium flows out → back down', bn: 'K⁺ চ্যানেল খোলে: পটাশিয়াম বের হয় → আবার নিচে' },
    wave: { en: 'each patch triggers the next: the spike sweeps along', bn: 'প্রতিটি অংশ পরেরটিকে চালু করে: স্পাইক এগিয়ে যায়' }, all: { en: 'all-or-nothing: always the same size', bn: 'সব-অথবা-কিছুই-না: আকার সবসময় একই' },
    bare: { en: 'bare axon: ≈ 1 m/s', bn: 'খোলা অ্যাক্সন: ≈ ১ মি/সে' }, myelin: { en: 'myelin: the signal jumps gap to gap, up to ≈ 120 m/s', bn: 'মায়েলিন: সংকেত ফাঁক থেকে ফাঁকে লাফায়, ≈ ১২০ মি/সে পর্যন্ত' },
    syn: { en: 'synapse: a tiny gap between neurons', bn: 'সিন্যাপ্স: দুই নিউরনের মাঝে ক্ষুদ্র ফাঁক' }, nt: { en: 'neurotransmitters carry the message across', bn: 'নিউরোট্রান্সমিটার বার্তাটি পার করে দেয়' },
    think: { en: 'every thought, feeling and movement: patterns of spikes', bn: 'প্রতিটি চিন্তা, অনুভূতি আর নড়াচড়া: স্পাইকের নকশা' }, freq: { en: 'stronger signal = more spikes per second', bn: 'জোরালো সংকেত = প্রতি সেকেন্ডে বেশি স্পাইক' },
  };
  function build(g) {
    const S = {};
    for (const n of ['neuron', 'mem', 'graph', 'race', 'syn', 'net', 'lbl']) S[n] = el('g', {}, g);
    // a neuron
    const dend = [[-150, -80], [-170, -10], [-150, 70], [-100, -110], [-110, 100]];
    for (const [dx, dy] of dend) el('path', { d: `M150 225 Q${150 + dx * 0.5} ${225 + dy * 0.3} ${150 + dx * 0.55 + 60} ${225 + dy}`, fill: 'none', stroke: '#C9A9F5', 'stroke-width': 4, 'stroke-linecap': 'round' }, S.neuron);
    S.body = el('circle', { cx: 150, cy: 225, r: 42, fill: 'rgba(177,140,255,.25)', stroke: '#C9A9F5', 'stroke-width': 3, 'data-ask': 'neurons' }, S.neuron);
    el('circle', { cx: 150, cy: 225, r: 14, fill: '#8C6BD9' }, S.neuron);
    S.axon = el('line', { x1: 192, y1: 225, x2: 660, y2: 225, stroke: '#C9A9F5', 'stroke-width': 7, 'stroke-linecap': 'round', 'data-ask': 'axons' }, S.neuron);
    for (const dy of [-50, -15, 20, 55]) el('path', { d: `M660 225 Q700 225 730 ${225 + dy}`, fill: 'none', stroke: '#C9A9F5', 'stroke-width': 4 }, S.neuron);
    for (const dy of [-50, -15, 20, 55]) el('circle', { cx: 734, cy: 225 + dy, r: 7, fill: '#C9A9F5' }, S.neuron);
    S.spike = el('circle', { r: 14, fill: SPK, opacity: 0.9 }, S.neuron);
    S.trail = el('line', { y1: 225, y2: 225, stroke: 'rgba(245,196,106,.4)', 'stroke-width': 9, 'stroke-linecap': 'round' }, S.neuron);
    // the membrane, close up
    el('rect', { x: 40, y: 200, width: 480, height: 50, fill: 'rgba(201,169,245,.18)' }, S.mem);
    for (let x = 48; x < 520; x += 16) { el('circle', { cx: x, cy: 204, r: 4, fill: '#C9A9F5' }, S.mem); el('circle', { cx: x, cy: 246, r: 4, fill: '#C9A9F5' }, S.mem); }
    S.chans = [140, 300, 440].map(x => ({ x, a: el('rect', { x: x - 14, y: 196, width: 10, height: 58, rx: 4, fill: NA }, S.mem), b: el('rect', { x: x + 4, y: 196, width: 10, height: 58, rx: 4, fill: NA }, S.mem) }));
    S.nas = Array.from({ length: 22 }, () => el('circle', { r: 5.5, fill: NA }, S.mem));
    S.ks = Array.from({ length: 14 }, () => el('circle', { r: 5.5, fill: K }, S.mem));
    // the voltage graph
    el('line', { x1: GX, y1: 120, x2: GX, y2: 335, stroke: 'rgba(255,255,255,.3)' }, S.graph);
    el('line', { x1: GX, y1: 335, x2: GX + GW, y2: 335, stroke: 'rgba(255,255,255,.3)' }, S.graph);
    S.thrLine = el('line', { x1: GX, y1: gy(-55), x2: GX + GW, y2: gy(-55), stroke: C.coral, 'stroke-dasharray': '5 5' }, S.graph);
    el('line', { x1: GX, y1: gy(0), x2: GX + GW, y2: gy(0), stroke: 'rgba(255,255,255,.12)' }, S.graph);
    S.apPath = el('path', { fill: 'none', stroke: SPK, 'stroke-width': 3, 'data-ask': 'the action potential' }, S.graph);
    S.apDot = el('circle', { r: 6, fill: SPK }, S.graph);
    S.yv = [40, 0, -70].map(v => { const t = el('text', { x: GX - 8, y: gy(v) + 4, 'text-anchor': 'end', class: 'sc-lbl sm', fill: C.dim }, S.graph); return { v, t }; });
    // two axons racing: bare and myelinated
    el('line', { x1: 80, y1: 150, x2: 720, y2: 150, stroke: '#C9A9F5', 'stroke-width': 6 }, S.race);
    el('line', { x1: 80, y1: 300, x2: 720, y2: 300, stroke: '#C9A9F5', 'stroke-width': 6 }, S.race);
    for (let k = 0; k < 8; k++) el('rect', { x: 92 + k * 80, y: 284, width: 66, height: 32, rx: 16, fill: '#F2E6C9', stroke: '#C9B88F', 'data-ask': 'myelin' }, S.race);
    S.rs = [el('circle', { r: 11, fill: SPK }, S.race), el('circle', { r: 11, fill: SPK }, S.race)];
    // the synapse
    S.term = el('path', { d: 'M40 160 H250 Q330 160 330 225 Q330 290 250 290 H40', fill: 'rgba(201,169,245,.18)', stroke: '#C9A9F5', 'stroke-width': 3, 'data-ask': 'synapses' }, S.syn);
    S.recv = el('path', { d: 'M760 150 H470 Q400 150 400 225 Q400 300 470 300 H760', fill: 'rgba(95,227,181,.12)', stroke: C.mint, 'stroke-width': 3 }, S.syn);
    S.ves = Array.from({ length: 6 }, (_, i) => el('circle', { cx: 200 + (i % 3) * 40, cy: 195 + Math.floor(i / 3) * 60, r: 16, fill: 'none', stroke: '#F5C46A', 'stroke-width': 2 }, S.syn));
    S.nts = Array.from({ length: 24 }, () => el('circle', { r: 4, fill: '#F5C46A' }, S.syn));
    S.rec = [180, 210, 240, 270].map(y => el('rect', { x: 398, y: y - 8, width: 12, height: 16, rx: 3, fill: C.mint }, S.syn));
    // a small network
    S.nodes = Array.from({ length: 16 }, (_, i) => [90 + (i * 173) % 620, 80 + (i * 97) % 290]);
    S.links = []; S.nodes.forEach((a, i) => S.nodes.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 200) S.links.push([i, j, el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(201,169,245,.3)', 'stroke-width': 1.5 }, S.net)]); }));
    S.nodeEls = S.nodes.map(([x, y]) => el('circle', { cx: x, cy: y, r: 9, fill: '#8C6BD9' }, S.net));
    S.pulses = S.links.map(() => el('circle', { r: 4, fill: SPK }, S.net));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._nv || (g._nv = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    // steps 0 and 3: the whole neuron
    vis(S.neuron, s === 0 || s === 3 ? 1 : 0);
    if (s === 0 || s === 3) {
      const x = s === 3 ? 192 + ((time * 160) % 480) : -50;
      set(S.spike, { cx: x, cy: 225, opacity: s === 3 ? 0.95 : 0 }); set(S.trail, { x1: Math.max(192, x - 70), x2: x, opacity: s === 3 ? 1 : 0 });
      if (s === 0) { Ls.cap.show(T('anat'), 400, 380, seg(u, 0.1, 0.2), { anchor: 'middle' }); Ls.a.show(T('count'), 400, 410, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.dim }); }
      if (s === 3) { Ls.cap.show(T('wave'), 400, 380, seg(u, 0.1, 0.2), { anchor: 'middle', fill: SPK }); Ls.a.show(T('all'), 400, 410, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.dim }); }
    }
    // steps 1–2: the membrane and the spike
    vis(S.mem, s === 1 || s === 2 ? 1 : 0); vis(S.graph, s === 1 || s === 2 ? 1 : 0);
    if (s === 1 || s === 2) {
      const t = s === 2 ? seg(u, 0.05, 0.95) : 0, v = AP(t), naOpen = s === 2 && t > 0.25 && t < 0.38, kOpen = s === 2 && t > 0.36 && t < 0.6;
      const naIn = s === 2 ? ease(seg(t, 0.25, 0.37)) : 0, kOut = s === 2 ? ease(seg(t, 0.36, 0.55)) : 0;
      S.chans.forEach(c => { const o = naOpen ? 7 : kOpen ? 7 : 0; set(c.a, { x: c.x - 14 - o, fill: kOpen ? K : NA }); set(c.b, { x: c.x + 4 + o, fill: kOpen ? K : NA }); });
      S.nas.forEach((n, i) => { const x = 60 + (i * 53) % 450, y0 = 110 + (i * 37) % 70, inner = i < 9 && naIn > 0, ch = S.chans[i % 3].x; set(n, { cx: (inner ? lerp(x, ch, naIn) : x) + 3 * Math.sin(time * 3 + i), cy: inner ? lerp(y0, 285 + (i % 3) * 14, naIn) : y0 + 3 * Math.cos(time * 2 + i) }); });
      S.ks.forEach((k, i) => { const x = 60 + (i * 71) % 450, y0 = 280 + (i * 23) % 60, outer = i < 6 && kOut > 0, ch = S.chans[i % 3].x; set(k, { cx: (outer ? lerp(x, ch, kOut) : x) + 3 * Math.sin(time * 2.5 + i), cy: outer ? lerp(y0, 150 - (i % 3) * 14, kOut) : y0 + 3 * Math.cos(time * 2 + i) }); });
      let d = ''; const tEnd = s === 2 ? t : 0.12; for (let k = 0; k <= 60; k++) { const tt = k / 60; if (tt > tEnd + 0.001) break; d += `${k ? 'L' : 'M'}${(GX + tt * GW).toFixed(1)} ${gy(AP(tt)).toFixed(1)}`; }
      set(S.apPath, { d: d || 'M0 0' }); set(S.apDot, { cx: GX + tEnd * GW, cy: gy(AP(tEnd)) });
      S.yv.forEach(o => { const txt = (o.v > 0 ? '+' : o.v < 0 ? '−' : '') + (lang === 'bn' ? bnNum(Math.abs(o.v)) : Math.abs(o.v)); if (o.t.textContent !== txt) o.t.textContent = txt; });
      Ls.e.show(`${(v > 0 ? '+' : v < 0 ? '−' : '')}${lang === 'bn' ? bnNum(Math.abs(Math.round(v))) : Math.abs(Math.round(v))} mV`, GX + GW, 105, 1, { anchor: 'end', fill: SPK });
      if (s === 1) { Ls.a.show(T('out'), 280, 80, seg(u, 0.05, 0.15), { anchor: 'middle', fill: NA }); Ls.b.show(T('in'), 280, 370, seg(u, 0.2, 0.3), { anchor: 'middle', fill: K }); Ls.cap.show(T('rest'), 400, 420, seg(u, 0.45, 0.55), { anchor: 'middle' }); }
      if (s === 2) {
        Ls.d.show(T('thr'), GX + GW, gy(-55) - 6, 1, { anchor: 'end', fill: C.coral });
        if (t > 0.25) Ls.a.show(T('naIn'), 280, 80, seg(t, 0.25, 0.3), { anchor: 'middle', fill: NA });
        if (t > 0.38) Ls.b.show(T('kOut'), 280, 380, seg(t, 0.38, 0.45), { anchor: 'middle', fill: K });
      }
    }
    // step 4: bare vs myelinated
    vis(S.race, s === 4 ? 1 : 0);
    if (s === 4) {
      const p = seg(u, 0.1, 0.9), slow = 80 + p * 160, jumps = Math.min(8, Math.floor(p * 12)), fast = jumps >= 8 ? 720 : 86 + jumps * 80;
      set(S.rs[0], { cx: slow, cy: 150 }); set(S.rs[1], { cx: fast, cy: 300 });
      Ls.a.show(T('bare'), 80, 120, 1, { fill: C.dim }); Ls.b.show(T('myelin'), 80, 352, seg(u, 0.1, 0.2), { fill: '#F2E6C9' });
    }
    // step 5: the synapse
    vis(S.syn, s === 5 ? 1 : 0);
    if (s === 5) {
      const rel = seg(u, 0.25, 0.4);
      S.ves.forEach((v, i) => set(v, { transform: `translate(${(rel * (90 - (i % 3) * 40)).toFixed(1)} 0)`, opacity: 1 - seg(u, 0.35, 0.45) }));
      S.nts.forEach((n, i) => { const k = seg(u, 0.35 + (i % 8) * 0.02, 0.7 + (i % 8) * 0.02); set(n, { cx: lerp(332, 396, k) + 4 * Math.sin(time * 4 + i), cy: 180 + (i * 17) % 100, opacity: seg(u, 0.35, 0.4) }); });
      const hit = seg(u, 0.7, 0.8);
      S.rec.forEach(r => set(r, { fill: hit > 0.5 ? C.yellow : C.mint }));
      set(S.recv, { fill: `rgba(95,227,181,${(0.12 + hit * 0.25).toFixed(2)})` });
      Ls.cap.show(T('syn'), 365, 80, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('nt'), 400, 380, seg(u, 0.45, 0.55), { anchor: 'middle', fill: '#F5C46A' });
    }
    // step 6: a thinking network
    vis(S.net, s === 6 ? 1 : 0);
    if (s === 6) {
      S.links.forEach(([i, j], k) => { const ph = (time * 0.7 + k * 0.137) % 1, a = S.nodes[i], b = S.nodes[j]; set(S.pulses[k], { cx: lerp(a[0], b[0], ph), cy: lerp(a[1], b[1], ph), opacity: (k % 3 === Math.floor(time) % 3) ? 0.95 : 0 }); });
      S.nodeEls.forEach((n, i) => set(n, { fill: Math.sin(time * 3 + i * 1.7) > 0.7 ? SPK : '#8C6BD9' }));
      Ls.cap.show(T('think'), 400, 410, seg(u, 0.1, 0.2), { anchor: 'middle', fill: SPK }); Ls.a.show(T('freq'), 400, 438, seg(u, 0.45, 0.55), { anchor: 'middle', fill: C.dim });
    }
  }
  Showcase.add({
    id: 'nerve-signal',
    title: { en: 'How a nerve signal travels', bn: 'স্নায়ু-সংকেত কীভাবে চলে' },
    match: [/^(?!.*neural net).*\b(nerve|neuron)s?\b.*\b(signal|impulse|fire|work|send|travel)|action potential|how (do|does) (the )?(brain|nerves) (send|communicate)/i, /স্নায়ু.*(সংকেত|কীভাবে)|নিউরন.*(কাজ|সংকেত)|অ্যাকশন পটেনশিয়াল/],
    render,
    steps: [
      { min: 12, en: 'Your nervous system is made of cells called neurons. Signals come in through the branching dendrites, pass the cell body, and race down a long fibre called the axon to the terminals. Your brain has about eighty-six billion of them.',
        bn: 'তোমার স্নায়ুতন্ত্র নিউরন নামের কোষ দিয়ে তৈরি। সংকেত শাখাযুক্ত ডেনড্রাইট দিয়ে আসে, কোষদেহ পার হয়, আর অ্যাক্সন নামের একটি লম্বা তন্তু বেয়ে ছুটে যায় প্রান্তে। তোমার মস্তিষ্কে এমন নিউরন আছে প্রায় আট হাজার ছয়শো কোটি।' },
      { min: 13, en: 'At rest, a neuron is like a charged battery. Outside there is lots of sodium; inside there is potassium, and the inside is negative, about minus seventy millivolts. Tiny pumps keep it that way, pushing three sodium ions out for every two potassium ions in.',
        bn: 'বিশ্রামে একটি নিউরন চার্জ করা ব্যাটারির মতো। বাইরে প্রচুর সোডিয়াম; ভেতরে পটাশিয়াম, আর ভেতরটা ঋণাত্মক, প্রায় মাইনাস সত্তর মিলিভোল্ট। ক্ষুদ্র পাম্পগুলো এই অবস্থা বজায় রাখে, প্রতি দুটি পটাশিয়াম আয়ন ভেতরে আনার বিনিময়ে তিনটি সোডিয়াম আয়ন বাইরে ঠেলে দেয়।' },
      { min: 14, en: 'When a signal pushes the voltage past a threshold, about minus fifty-five, sodium channels snap open. Sodium floods in, and the inside shoots up to about plus forty. Then potassium channels open, potassium rushes out, and the voltage drops back down. That spike is called an action potential.',
        bn: 'যখন কোনো সংকেত ভোল্টেজকে একটি সীমা, প্রায় মাইনাস পঞ্চান্ন, পার করিয়ে দেয়, সোডিয়াম চ্যানেল ঝট করে খুলে যায়। সোডিয়াম হুড়মুড় করে ঢোকে, আর ভেতরটা লাফিয়ে প্রায় প্লাস চল্লিশে ওঠে। তারপর পটাশিয়াম চ্যানেল খোলে, পটাশিয়াম বেরিয়ে যায়, আর ভোল্টেজ আবার নেমে আসে। এই স্পাইককে বলে অ্যাকশন পটেনশিয়াল।' },
      { min: 11, en: 'Each patch of membrane that fires triggers the patch next to it, so the spike sweeps down the axon like a wave. It is all or nothing: a neuron either fires a full spike, or none at all.',
        bn: 'ঝিল্লির যে অংশ জ্বলে ওঠে, সেটি পাশের অংশকে চালু করে দেয়, তাই স্পাইকটি ঢেউয়ের মতো অ্যাক্সন বেয়ে এগিয়ে যায়। এটি সব-অথবা-কিছুই-না: একটি নিউরন হয় পুরো স্পাইক দেয়, নয়তো একেবারেই না।' },
      { min: 12, en: 'Many axons are wrapped in a fatty insulation called myelin. The signal then jumps from gap to gap, reaching up to about a hundred and twenty metres a second, compared with about one metre a second on a bare axon.',
        bn: 'অনেক অ্যাক্সন মায়েলিন নামের চর্বিজাতীয় অন্তরকে মোড়ানো থাকে। তখন সংকেত এক ফাঁক থেকে আরেক ফাঁকে লাফিয়ে যায়, সেকেন্ডে প্রায় একশো বিশ মিটার পর্যন্ত, যেখানে খোলা অ্যাক্সনে গতি সেকেন্ডে মাত্র এক মিটারের মতো।' },
      { min: 13, en: 'At the end of the axon is a tiny gap, the synapse. The spike makes the terminal release chemical messengers called neurotransmitters. They drift across, lock onto receptors, and can start a new signal in the next neuron.',
        bn: 'অ্যাক্সনের শেষে আছে একটি ক্ষুদ্র ফাঁক, সিন্যাপ্স। স্পাইকের ফলে প্রান্ত থেকে নিউরোট্রান্সমিটার নামের রাসায়নিক বার্তাবাহক বের হয়। এরা ফাঁক পার হয়, গ্রাহকের সাথে আটকে যায়, আর পরের নিউরনে নতুন সংকেত শুরু করতে পারে।' },
      { min: 11, en: 'Every thought, feeling and movement you make is a pattern of these spikes racing through billions of neurons. A stronger signal does not make bigger spikes; it makes more of them every second.',
        bn: 'তোমার প্রতিটি চিন্তা, অনুভূতি আর নড়াচড়া হলো শত কোটি নিউরনের মধ্য দিয়ে ছুটে চলা এই স্পাইকগুলোর একটি নকশা। জোরালো সংকেত বড় স্পাইক তৈরি করে না; বরং প্রতি সেকেন্ডে আরও বেশি স্পাইক তৈরি করে।' },
    ],
  });
})();
