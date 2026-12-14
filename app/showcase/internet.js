/* Showcase: how the internet sends a message. DNS finds the address; the photo is cut into numbered packets; routers pass
   them hop by hop on different paths; undersea fibre carries them as light; TCP puts them back in order. */
(() => {
  'use strict';
  const { el, set, seg, ease, lerp, tr, label, labels, hideAll, vis, bnNum, C } = Showcase.lib;
  const NODES = [[70, 225], [200, 120], [210, 330], [340, 200], [470, 90], [480, 320], [600, 200], [730, 225]];
  const EDGES = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5], [4, 6], [5, 6], [6, 7], [4, 7], [5, 7]];
  // each packet's route through the routers (they don't all go the same way)
  const ROUTES = [[0, 1, 4, 7], [0, 2, 5, 7], [0, 1, 3, 4, 6, 7], [0, 2, 3, 5, 6, 7], [0, 1, 4, 6, 7], [0, 2, 5, 6, 7]];
  const ROUTES_AROUND = [[0, 2, 3, 4, 7], [0, 2, 5, 7], [0, 2, 3, 5, 7], [0, 2, 5, 6, 7], [0, 2, 3, 4, 6, 7], [0, 2, 5, 6, 7]];
  const PC = ['#FF7A5C', '#F5C46A', '#5FE3B5', '#6FB7FF', '#B18CFF', '#FF6B9A'];
  const L = {
    send: { en: 'you send a photo to a friend far away', bn: 'তুমি দূরের এক বন্ধুকে একটি ছবি পাঠাচ্ছ' },
    dns: { en: 'DNS: the internet’s phone book turns a name into a number', bn: 'ডিএনএস: ইন্টারনেটের ফোনবুক নামকে নম্বরে বদলে দেয়' },
    cut: { en: 'cut into small packets (≈ 1,500 bytes each)', bn: 'ছোট ছোট প্যাকেটে কাটা (প্রতিটি ≈ ১,৫০০ বাইট)' }, label: { en: 'each one labelled: where to, and its number', bn: 'প্রতিটিতে লেখা: কোথায় যাবে, আর তার নম্বর' },
    hop: { en: 'routers pass each packet one hop closer', bn: 'রাউটার প্রতিটি প্যাকেটকে এক ধাপ কাছে পাঠায়' }, paths: { en: 'packets can take different paths', bn: 'প্যাকেট ভিন্ন ভিন্ন পথে যেতে পারে' },
    sea: { en: 'across oceans: pulses of light in undersea fibre-optic cables', bn: 'সমুদ্র পেরিয়ে: সমুদ্রতলের ফাইবার-অপটিক তারে আলোর ঝলক' }, speed: { en: 'light in glass: ≈ 200,000 km per second', bn: 'কাচের ভেতর আলো: সেকেন্ডে ≈ ২,০০,০০০ কিমি' },
    bd: { en: 'Bangladesh connects through submarine cables landing at Cox’s Bazar and Kuakata', bn: 'বাংলাদেশ যুক্ত সাবমেরিন কেবলে, যা নেমেছে কক্সবাজার আর কুয়াকাটায়' },
    order: { en: 'they arrive out of order: TCP sorts them by number', bn: 'এলোমেলোভাবে পৌঁছায়: টিসিপি নম্বর দেখে সাজায়' }, lost: { en: 'one lost? it is simply sent again', bn: 'একটি হারিয়েছে? আবার পাঠানো হয়' },
    around: { en: 'a link breaks: packets just route around it', bn: 'একটি সংযোগ ভাঙলে: প্যাকেট অন্য পথে ঘুরে যায়' }, net: { en: 'a network of networks, with no single centre', bn: 'নেটওয়ার্কের নেটওয়ার্ক, কোনো একক কেন্দ্র নেই' },
    you: { en: 'you', bn: 'তুমি' }, friend: { en: 'friend', bn: 'বন্ধু' },
  };
  function build(g) {
    const S = {}, uid = 'in' + Math.random().toString(36).slice(2, 7), defs = el('defs', {}, g);
    const lg = el('linearGradient', { id: uid, x1: 0, y1: 0, x2: 1, y2: 1 }, defs); el('stop', { offset: 0, 'stop-color': '#FF9F43' }, lg); el('stop', { offset: 0.6, 'stop-color': '#FF6B9A' }, lg); el('stop', { offset: 1, 'stop-color': '#6F6BFF' }, lg);
    for (const n of ['net', 'photo', 'dns', 'sea', 'pk', 'lbl']) S[n] = el('g', {}, g);
    S.edges = EDGES.map(([a, b]) => el('line', { x1: NODES[a][0], y1: NODES[a][1], x2: NODES[b][0], y2: NODES[b][1], stroke: 'rgba(255,255,255,.18)', 'stroke-width': 2 }, S.net));
    S.nodes = NODES.map(([x, y], i) => i === 0 || i === 7 ? el('rect', { x: x - 26, y: y - 18, width: 52, height: 36, rx: 6, fill: '#16161c', stroke: '#EDEDEF', 'stroke-width': 2 }, S.net) : el('circle', { cx: x, cy: y, r: 16, fill: '#16161c', stroke: C.sky, 'stroke-width': 2, 'data-ask': 'routers' }, S.net));
    S.breakX = el('path', { d: 'M196 166 l16 16 m0 -16 l-16 16', stroke: C.red, 'stroke-width': 4, 'stroke-linecap': 'round' }, S.net);
    // the photo and its tiles
    S.tiles = Array.from({ length: 6 }, (_, i) => { const tg = el('g', { 'data-ask': 'data packets' }, S.pk); const c = el('rect', { width: 50, height: 40, rx: 4, fill: `url(#${uid})`, stroke: PC[i], 'stroke-width': 2.5 }, tg); const t = el('text', { x: 25, y: 26, 'text-anchor': 'middle', class: 'sc-lbl', fill: '#fff', style: 'font-weight:700' }, tg); t.textContent = '#' + (i + 1); const hd = el('text', { x: 25, y: -6, 'text-anchor': 'middle', class: 'sc-mono', fill: PC[i], style: 'font-size:9px' }, tg); hd.textContent = '→ 203.0.113.7'; return { g: tg, c, t, hd }; });
    S.sun = el('circle', { cx: 0, cy: 0, r: 0 }, S.photo);
    // DNS lookup card
    S.card = el('rect', { x: 200, y: 150, width: 400, height: 120, rx: 16, fill: '#121216', stroke: 'rgba(255,255,255,.2)' }, S.dns);
    S.name = el('text', { x: 400, y: 200, 'text-anchor': 'middle', class: 'sc-mono', fill: '#EDEDEF', style: 'font-size:22px' }, S.dns); S.name.textContent = 'friends-photos.example';
    S.ip = el('text', { x: 400, y: 245, 'text-anchor': 'middle', class: 'sc-mono', fill: C.mint, style: 'font-size:24px' }, S.dns); S.ip.textContent = '203.0.113.7';
    // the sea floor
    el('rect', { x: 0, y: 0, width: 800, height: 450, fill: 'rgba(30,80,150,.18)' }, S.sea);
    S.land = el('path', { d: 'M560 40 L640 30 L720 60 L740 120 L700 170 L650 150 L610 175 L580 130 Z', fill: '#2C5E3F', stroke: '#5FA37A', 'data-ask': 'submarine cables in Bangladesh' }, S.sea);
    S.cables = [['M615 168 C560 240 400 300 60 330', "Cox's Bazar"], ['M650 152 C620 260 460 380 60 420', 'Kuakata']].map(([d]) => el('path', { d, fill: 'none', stroke: 'rgba(245,196,106,.5)', 'stroke-width': 3 }, S.sea));
    S.pulses = Array.from({ length: 14 }, () => el('circle', { r: 4, fill: '#FFF3C4' }, S.sea));
    S.L = labels(S.lbl, ['a', 'b', 'c', 'd', 'e', 'f']);
    S.L.cap = label(S.lbl, 'sc-lbl lg');
    return S;
  }
  const along = (route, k) => { const pts = route.map(i => NODES[i]); const seglen = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); const tot = seglen.reduce((a, b) => a + b, 0); let d = Math.max(0, Math.min(1, k)) * tot, i = 0; while (i < seglen.length - 1 && d > seglen[i]) { d -= seglen[i]; i++; } const f = seglen[i] ? d / seglen[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
  function render(g, s, u, info) {
    const S = g._in || (g._in = build(g)), lang = info.lang, T = k => tr(L[k], lang), Ls = S.L, time = info.t;
    hideAll(Ls);
    const netOn = s === 0 || s === 3 || s === 5 || s === 6;
    vis(S.net, netOn ? 1 : 0); vis(S.breakX, s === 6 && u > 0.2 ? 1 : 0);
    S.edges.forEach((e, i) => set(e, { stroke: s === 6 && u > 0.2 && i === 2 ? 'rgba(255,93,93,.6)' : 'rgba(255,255,255,.18)', 'stroke-dasharray': s === 6 && u > 0.2 && i === 2 ? '4 6' : 'none' }));
    if (netOn) { Ls.e.show(T('you'), NODES[0][0], NODES[0][1] + 36, 0.8, { anchor: 'middle', fill: C.dim }); Ls.f.show(T('friend'), NODES[7][0], NODES[7][1] + 36, 0.8, { anchor: 'middle', fill: C.dim }); }
    vis(S.dns, s === 1 ? 1 : 0);
    if (s === 1) { set(S.ip, { opacity: seg(u, 0.35, 0.5) }); Ls.cap.show(T('dns'), 400, 80, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show('↓', 400, 222, seg(u, 0.3, 0.4), { anchor: 'middle', fill: C.dim }); }
    vis(S.sea, s === 4 ? 1 : 0);
    if (s === 4) {
      S.pulses.forEach((p, i) => { const cable = S.cables[i % 2], len = cable.getTotalLength ? cable.getTotalLength() : 600; let pt = { x: -20, y: -20 }; try { pt = cable.getPointAtLength(((time * 220 + i * 90) % len)); } catch { } set(p, { cx: pt.x.toFixed(1), cy: pt.y.toFixed(1) }); });
      Ls.cap.show(T('sea'), 300, 60, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('speed'), 300, 95, seg(u, 0.35, 0.45), { anchor: 'middle', fill: '#FFF3C4' });
      Ls.b.show(T('bd'), 400, 440, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.mint });
    }
    // packets: cut (step 2), travelling (3, 6), arriving (5)
    const pkOn = s === 0 || s === 2 || s === 3 || s === 5 || s === 6;
    vis(S.pk, pkOn ? 1 : 0);
    if (pkOn) {
      S.tiles.forEach((t, i) => {
        const gx = i % 3, gy = Math.floor(i / 3);
        let x = 300 + gx * 50, y = 180 + gy * 40, cut = 0, hd = 0;
        if (s === 0) { x = 300 + gx * 50; y = 180 + gy * 40; }
        if (s === 2) { cut = ease(seg(u, 0.15, 0.45)); x = lerp(300 + gx * 50, 160 + i * 85, cut); y = lerp(180 + gy * 40, 210, cut); hd = seg(u, 0.55, 0.7); }
        if (s === 3 || s === 6) { const R_ = (s === 6 && u > 0.2 ? ROUTES_AROUND : ROUTES)[i], k = seg(u, 0.05 + i * 0.07, 0.55 + i * 0.07); const [px, py] = along(R_, k); x = px - 25; y = py - 20; }
        if (s === 5) {
          // arrive in a jumble (packet 4 lost and re-sent), then sorted into place
          const order = [2, 0, 5, 1, 3, 4][i], arrive = seg(u, 0.05 + order * 0.08, 0.12 + order * 0.08), lostLate = i === 3 ? seg(u, 0.6, 0.7) : 1, sort = ease(seg(u, 0.72, 0.9));
          const jx = 140 + order * 90, jy = 200 + (order % 2) * 30, fx = 300 + gx * 50, fy = 180 + gy * 40;
          x = lerp(jx, fx, sort); y = lerp(jy, fy, sort); set(t.g, { opacity: i === 3 ? lostLate : arrive });
        } else set(t.g, { opacity: s === 0 ? seg(u, 0.1, 0.2) : 1 });
        set(t.g, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
        set(t.c, { 'stroke-width': s === 0 || (s === 5 && u > 0.9) ? 0 : 2.5 }); set(t.t, { opacity: s === 0 || (s === 5 && u > 0.9) ? 0 : 1 }); set(t.hd, { opacity: s === 2 ? hd : 0 });
      });
    }
    if (s === 0) Ls.cap.show(T('send'), 400, 60, seg(u, 0.05, 0.15), { anchor: 'middle' });
    if (s === 2) { Ls.cap.show(T('cut'), 400, 80, seg(u, 0.15, 0.25), { anchor: 'middle' }); Ls.a.show(T('label'), 400, 330, seg(u, 0.55, 0.65), { anchor: 'middle', fill: C.dim }); }
    if (s === 3) { Ls.cap.show(T('hop'), 400, 40, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('paths'), 400, 420, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.dim }); }
    if (s === 5) { Ls.cap.show(T('order'), 400, 80, seg(u, 0.05, 0.15), { anchor: 'middle' }); Ls.a.show(T('lost'), 400, 330, seg(u, 0.5, 0.6), { anchor: 'middle', fill: C.yellow }); }
    if (s === 6) { Ls.cap.show(T('around'), 400, 40, seg(u, 0.2, 0.3), { anchor: 'middle', fill: C.red }); Ls.a.show(T('net'), 400, 420, seg(u, 0.6, 0.7), { anchor: 'middle', fill: C.mint }); }
  }
  Showcase.add({
    id: 'internet',
    title: { en: 'How the internet sends a message', bn: 'ইন্টারনেট কীভাবে বার্তা পাঠায়' },
    match: [/how (does |do )?(the )?internet work|how (is|are) (data|messages?|photos?|emails?) (sent|send|travel)|data packets?|packet switching|what (is|are) (a )?packets?\b/i, /ইন্টারনেট (কীভাবে|কিভাবে) কাজ|ডেটা প্যাকেট|ইন্টারনেট.*বার্তা/],
    render,
    steps: [
      { min: 10, en: 'You send a photo to a friend in another country, and it arrives in a second. It does not travel as one piece. Let us follow it.',
        bn: 'তুমি অন্য দেশের এক বন্ধুকে একটি ছবি পাঠালে, আর তা এক সেকেন্ডে পৌঁছে গেল। এটি এক টুকরো হয়ে যায় না। চলো পিছু নিই।' },
      { min: 11, en: 'First, your device needs the address. Names like websites are for people; computers use numbers called IP addresses. The domain name system, DNS, works like a phone book and looks the number up.',
        bn: 'প্রথমে তোমার যন্ত্রের ঠিকানা দরকার। ওয়েবসাইটের মতো নাম মানুষের জন্য; কম্পিউটার ব্যবহার করে আইপি ঠিকানা নামের নম্বর। ডোমেইন নেম সিস্টেম, বা ডিএনএস, ফোনবুকের মতো নম্বরটি খুঁজে দেয়।' },
      { min: 12, en: 'Then the photo is cut into small packets, about fifteen hundred bytes each. Every packet is labelled with where it is going and its number in the sequence.',
        bn: 'তারপর ছবিটি ছোট ছোট প্যাকেটে কাটা হয়, প্রতিটি প্রায় পনেরোশো বাইট। প্রতিটি প্যাকেটে লেখা থাকে সেটি কোথায় যাবে আর ক্রমে তার নম্বর কত।' },
      { min: 12, en: 'The packets hop from router to router. Each router reads the address and sends the packet one step closer. Packets from the same photo can take completely different paths.',
        bn: 'প্যাকেটগুলো এক রাউটার থেকে আরেক রাউটারে লাফিয়ে যায়। প্রতিটি রাউটার ঠিকানা পড়ে প্যাকেটটিকে এক ধাপ কাছে পাঠায়। একই ছবির প্যাকেটগুলো সম্পূর্ণ আলাদা পথে যেতে পারে।' },
      { min: 13, en: 'To cross oceans, packets travel as pulses of light through fibre-optic cables on the sea floor, at about two hundred thousand kilometres a second. Bangladesh connects to the world through submarine cables that land at Cox’s Bazar and Kuakata.',
        bn: 'সমুদ্র পার হতে প্যাকেটগুলো সমুদ্রতলের ফাইবার-অপটিক তারের মধ্য দিয়ে আলোর ঝলক হয়ে চলে, সেকেন্ডে প্রায় দুই লাখ কিলোমিটার বেগে। বাংলাদেশ পৃথিবীর সাথে যুক্ত সাবমেরিন কেবলের মাধ্যমে, যা কক্সবাজার আর কুয়াকাটায় এসে নেমেছে।' },
      { min: 12, en: 'The packets arrive in a jumble. A protocol called TCP uses their numbers to put them back in order, and if one went missing, it simply asks for it again. Then your friend sees the photo.',
        bn: 'প্যাকেটগুলো এলোমেলোভাবে পৌঁছায়। টিসিপি নামের একটি প্রটোকল নম্বর দেখে এগুলোকে আবার ক্রমে সাজায়, আর কোনোটি হারিয়ে গেলে শুধু আবার চেয়ে নেয়। তারপর তোমার বন্ধু ছবিটি দেখতে পায়।' },
      { min: 11, en: 'Because there is no single path and no centre, the internet is tough. If a link breaks, the packets just route around it. It is a network of networks, spanning the whole planet.',
        bn: 'যেহেতু কোনো একক পথ বা কেন্দ্র নেই, ইন্টারনেট খুব মজবুত। কোনো সংযোগ ভেঙে গেলে প্যাকেটগুলো শুধু অন্য পথে ঘুরে যায়। এটি নেটওয়ার্কের নেটওয়ার্ক, যা পুরো পৃথিবী জুড়ে ছড়িয়ে আছে।' },
    ],
  });
})();
