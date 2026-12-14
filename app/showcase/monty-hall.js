/* Showcase: the Monty Hall problem. Three doors, the host opens a goat, and switching wins two times in three:
   the cases, a simulation of 1,000 games, and the 100-door version. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  // 1,000 games, decided once with a fixed seed: does switching win, does staying win?
  let seed = 3;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const GAMES = Array.from({ length: 1000 }, () => { const car = Math.floor(rnd() * 3), pick = Math.floor(rnd() * 3); return car !== pick; });   // true = switching wins
  const CUMSW = [0]; GAMES.forEach(w => CUMSW.push(CUMSW[CUMSW.length - 1] + (w ? 1 : 0)));
  const DX = [200, 400, 600];
  const L = {
    pick: { en: 'one car, two goats: you pick door 1', bn: 'একটি গাড়ি, দুটি ছাগল: তুমি ১ নম্বর দরজা বেছে নিলে' },
    host: { en: 'the host, who knows, opens door 3: a goat', bn: 'উপস্থাপক, যিনি জানেন, ৩ নম্বর দরজা খোলেন: ছাগল' }, offer: { en: 'stick with door 1, or switch to door 2?', bn: '১ নম্বরেই থাকবে, নাকি ২ নম্বরে বদলাবে?' },
    fifty: { en: 'most people say 50–50…', bn: 'বেশিরভাগ মানুষ বলে ৫০–৫০…' }, two: { en: '…but switching wins 2 times out of 3', bn: '…কিন্তু বদলালে ৩ বারের মধ্যে ২ বার জেতো' },
    third: { en: 'your door: 1/3 chance', bn: 'তোমার দরজা: ১/৩ সম্ভাবনা' }, others: { en: 'the other two together: 2/3', bn: 'বাকি দুটি মিলে: ২/৩' }, moves: { en: 'the host opens a goat: the whole 2/3 moves to the last door', bn: 'উপস্থাপক ছাগল দেখান: পুরো ২/৩ চলে যায় শেষ দরজায়' },
    cases: { en: 'every possibility (you picked door 1)', bn: 'সব সম্ভাবনা (তুমি ১ নম্বর বেছেছ)' }, stay: { en: 'stay', bn: 'থাকো' }, sw: { en: 'switch', bn: 'বদলাও' },
    win: { en: 'wins', bn: 'জেতে' }, lose: { en: 'loses', bn: 'হারে' },
    games: { en: 'games played', bn: 'খেলা হয়েছে' }, swWins: { en: 'switching won', bn: 'বদলে জিতেছে' }, stWins: { en: 'staying won', bn: 'থেকে জিতেছে' },
    hundred: { en: '100 doors: you pick one, the host opens 98 goats…', bn: '১০০টি দরজা: তুমি একটি বাছো, উপস্থাপক ৯৮টি ছাগল দেখান…' }, would: { en: '…now would you switch?', bn: '…এখন কি বদলাবে?' },
  };
  function door(parent, x, w, h, n) {
    const g = el('g', { 'data-ask': 'the Monty Hall problem' }, parent);
    const back = el('rect', { x: x - w / 2, y: 290 - h, width: w, height: h, rx: 6, fill: '#121216', stroke: 'rgba(255,255,255,.2)' }, g);
    const prize = el('text', { x, y: 290 - h * 0.35, 'text-anchor': 'middle', style: `font-size:${Math.round(w * 0.55)}px` }, g);
    const panel = el('rect', { x: x - w / 2, y: 290 - h, width: w, height: h, rx: 6, fill: '#7B5A3A', stroke: '#C9A26B', 'stroke-width': 2 }, g);
    const num = el('text', { x, y: 290 - h * 0.5 + 8, 'text-anchor': 'middle', class: 'sc-lbl lg', fill: '#F4E7D2' }, g); num.textContent = n;
    const ring = el('rect', { x: x - w / 2 - 6, y: 290 - h - 6, width: w + 12, height: h + 12, rx: 10, fill: 'none', stroke: C.yellow, 'stroke-width': 3 }, g);
    return { g, panel, prize, num, ring, x, w };
  }
  function build(g) {
    const S = {};
    for (const n of ['doors', 'odds', 'table', 'sim', 'many', 'lbl']) S[n] = el('g', {}, g);
    S.d = DX.map((x, i) => door(S.doors, x, 110, 180, i + 1));
    S.d.forEach((d, i) => { d.prize.textContent = i === 1 ? '🚗' : '🐐'; });
    // odds brackets
    S.brA = el('path', { fill: 'none', stroke: C.sky, 'stroke-width': 3 }, S.odds); S.brB = el('path', { fill: 'none', stroke: C.coral, 'stroke-width': 3 }, S.odds);
    // every case
    S.rows = [0, 1, 2].map(r => { const rg = el('g', {}, S.table); [0, 1, 2].forEach(c => { el('rect', { x: 120 + c * 70, y: 100 + r * 90, width: 56, height: 70, rx: 6, fill: '#121216', stroke: c === 0 ? C.yellow : 'rgba(255,255,255,.2)', 'stroke-width': c === 0 ? 2.5 : 1 }, rg); el('text', { x: 148 + c * 70, y: 146 + r * 90, 'text-anchor': 'middle', style: 'font-size:30px' }, rg).textContent = c === r ? '🚗' : '🐐'; }); return rg; });
    S.res = [0, 1, 2].map(r => [el('text', { x: 470, y: 142 + r * 90, 'text-anchor': 'middle', class: 'sc-lbl' }, S.table), el('text', { x: 640, y: 142 + r * 90, 'text-anchor': 'middle', class: 'sc-lbl' }, S.table)]);
    // the simulation bars
    S.bars = [0, 1].map(k => el('rect', { x: 260, y: 150 + k * 90, height: 46, rx: 8, fill: k ? C.sky : C.mint }, S.sim));
    // 100 doors
    S.small = Array.from({ length: 100 }, (_, i) => el('rect', { x: 70 + (i % 25) * 26.5, y: 110 + Math.floor(i / 25) * 56, width: 20, height: 44, rx: 3, fill: '#7B5A3A', stroke: '#C9A26B' }, S.many));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  function render(g, s, u, info) {
    const S = g._mh || (g._mh = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, num = x => lang === 'bn' ? bnNum(x) : String(x);
    hideAll(Ls);
    const doorsOn = s <= 3;
    vis(S.doors, doorsOn ? 1 : 0);
    if (doorsOn) {
      S.d.forEach((d, i) => {
        const open = (s >= 1 && i === 2 ? ease(seg(u, s === 1 ? 0.15 : 0, s === 1 ? 0.35 : 0.01)) : 0) || (s === 2 && u > 0.7 && i === 1 ? ease(seg(u, 0.7, 0.85)) : 0);
        set(d.panel, { transform: `translate(${d.x - d.w / 2} 0) scale(${(1 - open * 0.85).toFixed(3)} 1) translate(${-(d.x - d.w / 2)} 0)` });
        set(d.num, { opacity: 1 - open });
        set(d.ring, { opacity: i === 0 ? seg(u, s === 0 ? 0.5 : 0, s === 0 ? 0.6 : 0.01) : 0 });
        const num_ = String(i + 1), shown = lang === 'bn' ? bnNum(num_) : num_; if (d.num.textContent !== shown) d.num.textContent = shown;
      });
      if (s === 0) Ls.cap.show(T('pick'), 400, 60, seg(u, 0.05, 0.15), { anchor: 'middle' });
      if (s === 1) { Ls.cap.show(T('host'), 400, 60, seg(u, 0.1, 0.2), { anchor: 'middle' }); Ls.a.show(T('offer'), 400, 340, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.yellow }); }
      if (s === 2) { Ls.cap.show(T('fifty'), 400, 60, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.dim }); Ls.a.show(T('two'), 400, 340, seg(u, 0.35, 0.45), { anchor: 'middle', fill: C.mint }); }
    }
    // step 3: where the odds sit
    vis(S.odds, s === 3 ? 1 : 0);
    if (s === 3) {
      const mv = ease(seg(u, 0.55, 0.8));
      set(S.brA, { d: 'M145 320 V335 H255 V320' });
      set(S.brB, { d: `M${lerp(345, 345, mv)} 320 V335 H${lerp(655, 455, mv)} V320` });
      Ls.a.show(T('third'), 200, 365, seg(u, 0.05, 0.15), { anchor: 'middle', fill: C.sky }); Ls.b.show(T('others'), lerp(500, 400, mv), 365, seg(u, 0.25, 0.35), { anchor: 'middle', fill: C.coral });
      Ls.cap.show(T('moves'), 400, 60, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.coral });
    }
    // step 4: every case
    vis(S.table, s === 4 ? 1 : 0);
    if (s === 4) {
      S.rows.forEach((r, i) => set(r, { opacity: seg(u, 0.05 + i * 0.12, 0.15 + i * 0.12) }));
      S.res.forEach(([a, b], r) => {
        const sw = r !== 0; a.textContent = `${T('stay')}: ${sw ? T('lose') : T('win')}`; b.textContent = `${T('sw')}: ${sw ? T('win') : T('lose')}`;
        set(a, { fill: sw ? C.coral : C.mint, opacity: seg(u, 0.45 + r * 0.08, 0.5 + r * 0.08) }); set(b, { fill: sw ? C.mint : C.coral, opacity: seg(u, 0.45 + r * 0.08, 0.5 + r * 0.08) });
      });
      Ls.cap.show(T('cases'), 400, 60, seg(u, 0.02, 0.1), { anchor: 'middle' });
      Ls.a.show(`${T('stay')}: ${num(1)}/${num(3)}   ·   ${T('sw')}: ${num(2)}/${num(3)}`, 400, 410, seg(u, 0.75, 0.85), { anchor: 'middle', fill: C.mint });
    }
    // step 5: 1,000 games
    vis(S.sim, s === 5 ? 1 : 0);
    if (s === 5) {
      const n = Math.round(1000 * ease(seg(u, 0.05, 0.85))), sw = CUMSW[n], st = n - sw;
      set(S.bars[0], { width: Math.max(0.1, sw / 1000 * 440) }); set(S.bars[1], { width: Math.max(0.1, st / 1000 * 440) });
      Ls.a.show(`${T('swWins')}: ${num(sw)}`, 250, 180, 1, { anchor: 'end', fill: C.mint }); Ls.b.show(`${T('stWins')}: ${num(st)}`, 250, 270, 1, { anchor: 'end', fill: C.sky });
      Ls.cap.show(`${T('games')}: ${num(n)}`, 400, 80, 1, { anchor: 'middle' });
      if (n > 0) Ls.c.show(`${num(Math.round(sw / n * 100))}%  vs  ${num(Math.round(st / n * 100))}%`, 400, 360, seg(u, 0.85, 0.95), { anchor: 'middle', fill: C.mint });
    }
    // step 6: 100 doors
    vis(S.many, s === 6 ? 1 : 0);
    if (s === 6) {
      S.small.forEach((d, i) => { const gone = i !== 0 && i !== 63 && u > 0.3 + (i % 25) * 0.008; set(d, { opacity: gone ? 0.12 : 1, stroke: i === 0 ? C.yellow : i === 63 && u > 0.55 ? C.mint : '#C9A26B', 'stroke-width': i === 0 || (i === 63 && u > 0.55) ? 3 : 1 }); });
      Ls.cap.show(T('hundred'), 400, 60, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('would'), 400, 380, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint });
    }
  }
  Showcase.add({
    id: 'monty-hall',
    title: { en: 'The Monty Hall problem', bn: 'মন্টি হল সমস্যা' },
    match: [/monty hall|three doors?.*(goat|car|switch)|goat.*doors?.*switch/i, /মন্টি হল|তিনটি দরজা.*ছাগল/],
    render,
    steps: [
      { min: 11, en: 'Here is a famous puzzle. Behind one of three doors is a car, and behind the other two are goats. You pick a door, say door one.',
        bn: 'এখানে একটি বিখ্যাত ধাঁধা। তিনটি দরজার একটির পেছনে একটি গাড়ি, আর বাকি দুটির পেছনে ছাগল। তুমি একটি দরজা বেছে নিলে, ধরো এক নম্বর।' },
      { min: 11, en: 'The host, who knows where the car is, opens another door, door three, and shows you a goat. Then he asks: do you want to stick with door one, or switch to door two?',
        bn: 'উপস্থাপক, যিনি জানেন গাড়িটি কোথায়, আরেকটি দরজা, তিন নম্বর, খুলে তোমাকে একটি ছাগল দেখান। তারপর জিজ্ঞেস করেন: এক নম্বরেই থাকবে, নাকি দুই নম্বরে বদলাবে?' },
      { min: 10, en: 'Most people think it is fifty-fifty, so it does not matter. But it does. If you switch, you win two times out of three.',
        bn: 'বেশিরভাগ মানুষ ভাবে এটা পঞ্চাশ-পঞ্চাশ, তাই কিছু যায় আসে না। কিন্তু যায় আসে। বদলালে তুমি তিনবারের মধ্যে দুইবার জেতো।' },
      { min: 13, en: 'Here is why. When you picked, your door had a one in three chance. The other two doors together had two in three. The host always opens a goat, so he does not change your one third. The whole two thirds now sits on the one door left.',
        bn: 'কারণটা এই। তুমি যখন বেছেছিলে, তোমার দরজায় সম্ভাবনা ছিল তিন ভাগের এক। বাকি দুটি দরজা মিলে তিন ভাগের দুই। উপস্থাপক সবসময় ছাগলই দেখান, তাই তিনি তোমার তিন ভাগের এক বদলান না। পুরো তিন ভাগের দুই এখন বাকি একটি দরজায়।' },
      { min: 12, en: 'Check every possibility. The car is behind door one, two or three. Staying wins only in the first case. Switching wins in the other two.',
        bn: 'প্রতিটি সম্ভাবনা যাচাই করো। গাড়িটি এক, দুই বা তিন নম্বর দরজার পেছনে। থেকে গেলে জেতো শুধু প্রথম ক্ষেত্রে। বদলালে জেতো বাকি দুটিতে।' },
      { min: 11, en: 'Still not convinced? Play it a thousand times. Switching wins about two thirds of the games, and staying only about one third.',
        bn: 'এখনো বিশ্বাস হচ্ছে না? এক হাজার বার খেলো। বদলালে প্রায় তিন ভাগের দুই খেলায় জেতো, আর থেকে গেলে মাত্র তিন ভাগের এক।' },
      { min: 11, en: 'Imagine one hundred doors. You pick one, and the host opens ninety-eight goats, leaving just one other door closed. Now switching feels obvious, and it is the same logic.',
        bn: 'একশোটি দরজা কল্পনা করো। তুমি একটি বাছলে, আর উপস্থাপক আটানব্বইটি ছাগল দেখালেন, শুধু আরেকটি দরজা বন্ধ রইল। এখন বদলানোটা স্পষ্ট মনে হয়, আর যুক্তিটা ঠিক একই।' },
    ],
  });
})();
