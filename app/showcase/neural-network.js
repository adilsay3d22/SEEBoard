/* Showcase: how a neural network learns. A real tiny network (2 inputs, 5 hidden neurons, 1 output) is trained here,
   once, when the lesson loads; the boundary, the error and the weights on screen are the real ones at each moment. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, fade, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const A = C.sky, B = C.orange;
  // the examples: group A inside a circle, group B in a ring around it (fixed seed, so every run is the same)
  let seed = 11;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const DATA = Array.from({ length: 90 }, (_, i) => { const inner = i % 2 === 0, r = inner ? 0.48 * Math.sqrt(rnd()) : 0.66 + 0.32 * rnd(), a = rnd() * 2 * Math.PI; return [r * Math.cos(a), r * Math.sin(a), inner ? 1 : 0]; });
  const H = 5;
  const forward = (x, y, P) => { const h = P.W1.map((w, j) => Math.tanh(w[0] * x + w[1] * y + P.b1[j])); const z = h.reduce((s, v, j) => s + v * P.W2[j], P.b2); return [1 / (1 + Math.exp(-z)), h]; };
  const copy = P => ({ W1: P.W1.map(w => w.slice()), b1: P.b1.slice(), W2: P.W2.slice(), b2: P.b2 });
  // train with plain gradient descent; keep a snapshot of the weights along the way
  const SNAP = [], LOSS = [], ACC = [];
  (() => {
    const P = { W1: Array.from({ length: H }, () => [rnd() * 2 - 1, rnd() * 2 - 1]), b1: Array.from({ length: H }, () => rnd() * 0.6 - 0.3), W2: Array.from({ length: H }, () => rnd() * 2 - 1), b2: 0 };
    for (let ep = 0; ep <= 1000; ep++) {
      let loss = 0, ok = 0; const g = { W1: P.W1.map(() => [0, 0]), b1: new Array(H).fill(0), W2: new Array(H).fill(0), b2: 0 };
      for (const [x, y, t] of DATA) {
        const [p, h] = forward(x, y, P), dz = p - t;
        loss -= t * Math.log(p + 1e-9) + (1 - t) * Math.log(1 - p + 1e-9); ok += (p > 0.5) === (t === 1) ? 1 : 0;
        for (let j = 0; j < H; j++) { g.W2[j] += dz * h[j]; const dh = dz * P.W2[j] * (1 - h[j] * h[j]); g.W1[j][0] += dh * x; g.W1[j][1] += dh * y; g.b1[j] += dh; }
        g.b2 += dz;
      }
      if (ep <= 100 || ep % 10 === 0) { SNAP.push({ ep, P: copy(P) }); LOSS.push(loss / DATA.length); ACC.push(ok / DATA.length); }
      const lr = 0.9 / DATA.length;
      for (let j = 0; j < H; j++) { P.W2[j] -= lr * g.W2[j]; P.W1[j][0] -= lr * g.W1[j][0]; P.W1[j][1] -= lr * g.W1[j][1]; P.b1[j] -= lr * g.b1[j]; }
      P.b2 -= lr * g.b2;
    }
  })();
  // layout: the network on the left, the examples on the right
  const PX = 450, PY = 70, PS = 320, toPx = v => PX + (v + 1.1) / 2.2 * PS, toPy = v => PY + (1.1 - v) / 2.2 * PS;
  const NODES = [[[95, 155], [95, 245]], Array.from({ length: H }, (_, j) => [235, 90 + j * 55]), [[370, 200]]];
  const GX = 22, GY = 22;
  const L = {
    task: { en: 'which group does a new point belong to?', bn: 'নতুন একটি বিন্দু কোন দলের?' }, ga: { en: 'group A', bn: 'দল A' }, gb: { en: 'group B', bn: 'দল B' },
    noRules: { en: 'no rules written: it learns from 90 examples', bn: 'কোনো নিয়ম লেখা হয়নি: ৯০টি উদাহরণ থেকে শেখে' },
    neuron: { en: 'one neuron', bn: 'একটি নিউরন' }, sum: { en: 'multiply by weights, add a bias', bn: 'ওজন দিয়ে গুণ, বায়াস যোগ' }, act: { en: 'squash into 0 to 1', bn: '০ থেকে ১-এর মধ্যে আনে' },
    inL: { en: 'input', bn: 'ইনপুট' }, hidL: { en: 'hidden layer', bn: 'লুকানো স্তর' }, outL: { en: 'output', bn: 'আউটপুট' },
    weights: { en: 'line thickness = weight (blue +, red −)', bn: 'রেখার পুরুত্ব = ওজন (নীল +, লাল −)' },
    random: { en: 'random weights: random guesses', bn: 'এলোমেলো ওজন: এলোমেলো অনুমান' },
    err: { en: 'error', bn: 'ত্রুটি' }, acc: { en: 'correct', bn: 'সঠিক' }, epoch: { en: 'round', bn: 'ধাপ' },
    back: { en: 'backpropagation: the error flows back, every weight is nudged downhill', bn: 'ব্যাকপ্রপাগেশন: ত্রুটি পেছনে যায়, প্রতিটি ওজন একটু করে বদলায়' },
    learned: { en: 'it found the circle by itself', bn: 'বৃত্তটি নিজেই খুঁজে পেয়েছে' },
    scale: { en: 'same idea, billions of weights: image recognition, translation, chatbots', bn: 'একই ধারণা, শত কোটি ওজন: ছবি চেনা, অনুবাদ, চ্যাটবট' },
  };
  function build(g) {
    const S = {};
    for (const n of ['plot', 'net', 'one', 'big', 'curve', 'lbl']) S[n] = el('g', {}, g);
    // the plot: a shaded grid shows what the network would answer for every spot
    S.cells = [];
    for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) S.cells.push({ x: -1.1 + (i + 0.5) * 2.2 / GX, y: 1.1 - (j + 0.5) * 2.2 / GY, r: el('rect', { x: PX + i * PS / GX, y: PY + j * PS / GY, width: PS / GX + 0.5, height: PS / GY + 0.5 }, S.plot) });
    el('rect', { x: PX, y: PY, width: PS, height: PS, fill: 'none', stroke: 'rgba(255,255,255,.2)', rx: 4 }, S.plot);
    S.dots = DATA.map(([x, y, t]) => el('circle', { cx: toPx(x), cy: toPy(y), r: 4.5, fill: t ? A : B, stroke: '#0d0d10', 'stroke-width': 1.2, 'data-ask': 'training data' }, S.plot));
    // the network
    S.edges = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < 2; i++) S.edges.push({ l: 1, i, j, e: el('line', { x1: NODES[0][i][0], y1: NODES[0][i][1], x2: NODES[1][j][0], y2: NODES[1][j][1], 'stroke-linecap': 'round' }, S.net) });
    for (let j = 0; j < H; j++) S.edges.push({ l: 2, j, e: el('line', { x1: NODES[1][j][0], y1: NODES[1][j][1], x2: NODES[2][0][0], y2: NODES[2][0][1], 'stroke-linecap': 'round' }, S.net) });
    S.pulses = S.edges.map(() => el('circle', { r: 3.5 }, S.net));
    S.nodes = NODES.flat().map(([x, y]) => el('circle', { cx: x, cy: y, r: 15, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2, 'data-ask': 'neurons in a neural network' }, S.net));
    // one neuron, close up
    S.oneParts = {
      in1: el('circle', { cx: 120, cy: 150, r: 22, fill: '#16161c', stroke: C.ink, 'stroke-width': 2 }, S.one), in2: el('circle', { cx: 120, cy: 300, r: 22, fill: '#16161c', stroke: C.ink, 'stroke-width': 2 }, S.one),
      w1: el('line', { x1: 142, y1: 158, x2: 352, y2: 215, stroke: C.sky, 'stroke-width': 4 }, S.one), w2: el('line', { x1: 142, y1: 292, x2: 352, y2: 235, stroke: C.sky, 'stroke-width': 5.5 }, S.one),
      body: el('circle', { cx: 400, cy: 225, r: 52, fill: '#16161c', stroke: C.mint, 'stroke-width': 3, 'data-ask': 'an artificial neuron' }, S.one),
      sig: el('path', { d: 'M372 245 C392 245 396 205 428 205', fill: 'none', stroke: C.mint, 'stroke-width': 3 }, S.one),
      out: el('line', { x1: 452, y1: 225, x2: 640, y2: 225, stroke: C.mint, 'stroke-width': 3 }, S.one),
    };
    // a much bigger network, for the last step
    S.bigNet = []; const cols = [6, 10, 12, 12, 10, 6], bx = c => 110 + c * 116;
    for (let c = 0; c < cols.length - 1; c++) for (let a = 0; a < cols[c]; a++) for (let b = 0; b < cols[c + 1]; b++) if ((a * 7 + b * 3 + c) % 3 === 0) el('line', { x1: bx(c), y1: 225 + (a - (cols[c] - 1) / 2) * 30, x2: bx(c + 1), y2: 225 + (b - (cols[c + 1] - 1) / 2) * 30, stroke: (a + b) % 2 ? 'rgba(111,183,255,.25)' : 'rgba(255,122,92,.2)' }, S.big);
    cols.forEach((n, c) => { for (let a = 0; a < n; a++) el('circle', { cx: bx(c), cy: 225 + (a - (n - 1) / 2) * 30, r: 7, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 1.5 }, S.big); });
    // the error curve
    el('line', { x1: 60, y1: 410, x2: 400, y2: 410, stroke: 'rgba(255,255,255,.3)' }, S.curve);
    S.lossP = el('path', { fill: 'none', stroke: C.coral, 'stroke-width': 2.5, 'data-ask': 'the loss function' }, S.curve);
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  // which snapshot of training to show: steps 0–3 untrained, step 4 the first 100 rounds, step 5 the rest
  const snapIndex = (s, u) => s < 4 ? 0 : s === 4 ? Math.round(100 * ease(seg(u, 0.1, 0.95))) : s === 5 ? 100 + Math.round(90 * seg(u, 0.05, 0.7)) : SNAP.length - 1;
  function render(g, s, u, info) {
    const S = g._nn || (g._nn = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    const k = snapIndex(s, u), P = SNAP[k].P;
    // the plot (not in the neuron close-up or the last step)
    vis(S.plot, s === 1 || s === 6 ? 0 : s === 2 ? 0.45 : 1);
    if (s !== 1 && s !== 6) {
      const shade = s >= 3 ? 1 : 0;
      S.cells.forEach(c => {
        const p = shade ? forward(c.x, c.y, P)[0] : 0.5;
        set(c.r, { fill: shade ? `rgba(${Math.round(lerp(255, 111, p))},${Math.round(lerp(159, 183, p))},${Math.round(lerp(67, 255, p))},${(0.12 + 0.3 * Math.abs(p - 0.5)).toFixed(2)})` : 'rgba(255,255,255,.02)' });
      });
      S.dots.forEach((d, i) => set(d, { opacity: s === 0 ? seg(u, 0.05 + (i % 30) * 0.01, 0.15 + (i % 30) * 0.01) : 1 }));
    }
    // the network
    vis(S.net, s === 0 ? seg(u, 0.4, 0.5) * 0.5 : s >= 2 && s <= 5 ? 1 : 0);
    if (s >= 2 && s <= 5) {
      S.edges.forEach((ed, i) => {
        const w = ed.l === 1 ? P.W1[ed.j][ed.i] : P.W2[ed.j];
        set(ed.e, { stroke: w >= 0 ? C.sky : C.coral, 'stroke-width': Math.min(7, 0.6 + Math.abs(w) * 1.4).toFixed(2), opacity: 0.85 });
        // pulses: forward in step 2, backward (the error) in steps 4–5
        const fwd = s === 2, backOn = s === 4 || s === 5, ph = ((time * 0.8 + (ed.l === 1 ? 0 : 0.5) + i * 0.013) % 1);
        const x1 = +ed.e.getAttribute('x1'), y1 = +ed.e.getAttribute('y1'), x2 = +ed.e.getAttribute('x2'), y2 = +ed.e.getAttribute('y2');
        const q = fwd ? ph : 1 - ph;
        set(S.pulses[i], { cx: lerp(x1, x2, q), cy: lerp(y1, y2, q), fill: fwd ? C.mint : C.red, opacity: fwd || backOn ? 0.9 : 0 });
      });
    } else S.pulses.forEach(p => set(p, { opacity: 0 }));
    vis(S.one, s === 1 ? seg(u, 0, 0.1) : 0);
    vis(S.big, s === 6 ? seg(u, 0.1, 0.25) : 0);
    // the error curve during training
    vis(S.curve, s >= 4 && s <= 5 ? 1 : 0);
    if (s >= 4 && s <= 5) {
      let d = '';
      for (let i = 0; i <= k; i += (i < 100 ? 1 : 1)) { const ep = SNAP[i].ep, x = 60 + Math.log10(ep + 1) / 3.0 * 340, y = 410 - LOSS[i] / LOSS[0] * 70; d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }
      set(S.lossP, { d });
    }
    // words
    if (s === 0) {
      Ls.cap.show(T('task'), 610, 50, seg(u, 0.05, 0.15), { anchor: 'middle' });
      Ls.a.show(T('ga'), 610, 410, seg(u, 0.3, 0.4), { anchor: 'end', fill: A }); Ls.b.show(T('gb'), 630, 410, seg(u, 0.3, 0.4), { fill: B });
      Ls.c.show(T('noRules'), 235, 400, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.mint });
    }
    if (s === 1) {
      Ls.cap.show(T('neuron'), 400, 70, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.mint });
      Ls.a.show('x₁ = 0.5', 120, 115, seg(u, 0.1, 0.2), { anchor: 'middle' }); Ls.b.show('x₂ = −0.3', 120, 345, seg(u, 0.1, 0.2), { anchor: 'middle' });
      Ls.c.show('w₁ = 0.8', 245, 170, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.sky }); Ls.d.show('w₂ = 1.2', 245, 290, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.sky });
      Ls.e.show(T('sum'), 400, 310, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.dim });
      Ls.f.show('0.5×0.8 + (−0.3)×1.2 + 0.1 = 0.14', 400, 345, seg(u, 0.4, 0.5), { anchor: 'middle' });
      Ls.g.show(T('act'), 640, 200, seg(u, 0.6, 0.7), { anchor: 'end', fill: C.mint }); Ls.h.show('σ(0.14) ≈ 0.53', 650, 230, seg(u, 0.7, 0.8), { fill: C.mint });
    }
    if (s === 2) {
      Ls.a.show(T('inL'), 95, 120, 1, { anchor: 'middle', fill: C.dim }); Ls.b.show(T('hidL'), 235, 55, 1, { anchor: 'middle', fill: C.dim }); Ls.c.show(T('outL'), 370, 165, 1, { anchor: 'middle', fill: C.dim });
      Ls.cap.show(T('weights'), 230, 420, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.dim });
    }
    if (s >= 3 && s <= 5) {
      const pct = Math.round(ACC[k] * 100), ls = LOSS[k].toFixed(2);
      Ls.a.show(`${T('err')} ${num(ls)}   ·   ${T('acc')} ${num(pct)}%   ·   ${T('epoch')} ${num(SNAP[k].ep)}`, 610, 410, 1, { anchor: 'middle', fill: ACC[k] > 0.95 ? C.mint : C.ink });
      if (s === 3) Ls.cap.show(T('random'), 610, 50, seg(u, 0.1, 0.2), { anchor: 'middle', fill: C.coral });
      if (s === 4) Ls.cap.show(T('back'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.red });
      if (s === 5) Ls.cap.show(T('learned'), 610, 50, seg(u, 0.7, 0.8), { anchor: 'middle', fill: C.mint });
      if (s >= 4) Ls.b.show(T('err'), 60, 330, 1, { fill: C.coral });
    }
    if (s === 6) Ls.cap.show(T('scale'), 400, 425, seg(u, 0.4, 0.5), { anchor: 'middle', fill: C.mint });
  }
  Showcase.add({
    id: 'neural-network',
    title: { en: 'How a neural network learns', bn: 'নিউরাল নেটওয়ার্ক কীভাবে শেখে' },
    match: [/neural net|deep learning|backprop/i, /how (does |do )?(an? |the )?(ai|machine learning|ml|models?)( models?)? (learn|work)\b/i, /নিউরাল নেটওয়ার্ক|মেশিন লার্নিং|এআই কীভাবে শেখে/],
    render,
    debug: { acc: ACC[ACC.length - 1], loss0: LOSS[0], loss: LOSS[LOSS.length - 1] },
    steps: [
      { min: 12, en: 'A neural network is a program that learns from examples instead of following rules we write. Here is a task: these points belong to two groups. Can a program learn to tell which group any new point is in?',
        bn: 'নিউরাল নেটওয়ার্ক এমন একটি প্রোগ্রাম, যা আমাদের লেখা নিয়ম মেনে চলে না, বরং উদাহরণ থেকে শেখে। একটি কাজ দেখো: এই বিন্দুগুলো দুটি দলে বিভক্ত। একটি প্রোগ্রাম কি শিখতে পারবে, যেকোনো নতুন বিন্দু কোন দলের?' },
      { min: 14, en: 'The building block is a neuron. It takes some numbers, multiplies each one by a weight, adds them up with a bias, and squashes the result into a value between zero and one. Here, zero point five times zero point eight, plus minus zero point three times one point two, plus zero point one, gives zero point one four.',
        bn: 'এর মূল উপাদান হলো নিউরন। এটি কিছু সংখ্যা নেয়, প্রতিটিকে একটি ওজন দিয়ে গুণ করে, একটি বায়াসসহ সব যোগ করে, আর ফলাফলকে শূন্য থেকে একের মধ্যে চেপে আনে। এখানে শূন্য দশমিক পাঁচ গুণ শূন্য দশমিক আট, যোগ মাইনাস শূন্য দশমিক তিন গুণ এক দশমিক দুই, যোগ শূন্য দশমিক এক, দাঁড়ায় শূন্য দশমিক এক চার।' },
      { min: 12, en: 'Neurons are wired into layers. The two coordinates of a point go in on the left, flow through a hidden layer of five neurons, and come out as one answer: how sure the network is that the point is in group A. Thicker lines are bigger weights.',
        bn: 'নিউরনগুলো স্তরে স্তরে যুক্ত। একটি বিন্দুর দুটি স্থানাঙ্ক বাঁ দিক দিয়ে ঢোকে, পাঁচটি নিউরনের একটি লুকানো স্তর পার হয়, আর বেরিয়ে আসে একটি উত্তর হয়ে: বিন্দুটি দল A-র, সে ব্যাপারে নেটওয়ার্ক কতটা নিশ্চিত। মোটা রেখা মানে বড় ওজন।' },
      { min: 11, en: 'At first the weights are random, so the answers are random too. The shading shows what the network would say for every spot, and it is badly wrong: the error is high.',
        bn: 'শুরুতে ওজনগুলো এলোমেলো, তাই উত্তরগুলোও এলোমেলো। রঙের ছায়া দেখায় প্রতিটি জায়গার জন্য নেটওয়ার্ক কী বলত, আর তা অনেকটাই ভুল: ত্রুটি অনেক বেশি।' },
      { min: 14, en: 'Now it learns. For each example, we compare its answer with the right one. The error is sent backwards through the network, and every weight is nudged a little in the direction that makes the error smaller. This is called backpropagation, and the error starts to fall.',
        bn: 'এবার এটি শেখে। প্রতিটি উদাহরণের জন্য আমরা এর উত্তরকে সঠিক উত্তরের সাথে মিলাই। ত্রুটি নেটওয়ার্কের মধ্য দিয়ে পেছনের দিকে পাঠানো হয়, আর প্রতিটি ওজনকে এমন দিকে একটু বদলানো হয় যাতে ত্রুটি কমে। একে বলে ব্যাকপ্রপাগেশন, আর ত্রুটি কমতে শুরু করে।' },
      { min: 12, en: 'After a thousand rounds, the shading wraps neatly around the inner group. Nobody told the network about circles. It found the shape by itself, just from the examples.',
        bn: 'এক হাজার ধাপ পরে রঙের ছায়া ভেতরের দলটিকে সুন্দরভাবে ঘিরে ফেলে। নেটওয়ার্ককে কেউ বৃত্তের কথা বলেনি। শুধু উদাহরণ থেকেই এটি নিজে আকারটি খুঁজে পেয়েছে।' },
      { min: 11, en: 'Real networks use the very same idea, with many more layers and billions of weights. That is how computers learn to recognise faces, translate languages, and answer questions, including the AI behind this app.',
        bn: 'বাস্তবের নেটওয়ার্কগুলো ঠিক এই ধারণাই ব্যবহার করে, আরও অনেক স্তর আর শত কোটি ওজন নিয়ে। এভাবেই কম্পিউটার মুখ চিনতে, ভাষা অনুবাদ করতে আর প্রশ্নের উত্তর দিতে শেখে, এই অ্যাপের পেছনের এআই-সহ।' },
    ],
  });
})();
