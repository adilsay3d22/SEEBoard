/* App shell: sidebar (lessons + tools), settings with the student's own API key, home screen, board camera,
   playback, click-to-ask, and the generate flow that streams a lesson from Claude onto a new frame. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const TAU = Math.PI * 2;
  // honors the OS "reduce motion" setting; ?motion in the URL forces the full animation
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]motion\b/.test(location.search);
  const narrowMQ = matchMedia('(max-width: 820px)');
  const clamp01 = t => Math.max(0, Math.min(1, t));
  const easeOut = t => 1 - Math.pow(1 - clamp01(t), 3);
  const ease = Board.ease, esc = Board.esc;
  const fmt = v => (v < -0.005 ? '−' : '') + Math.abs(v).toFixed(2);
  const attr = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const hasVoice = 'speechSynthesis' in window;
  let showAud = null;   // a prebuilt lesson's recorded narration, while it plays
  const hush = () => { if (hasVoice) speechSynthesis.cancel(); if (showAud) { showAud.pause(); showAud = null; } };
  // read aloud in the teaching language, at the chosen speed (Bangla needs a Bangla voice on the device)
  let noBnVoiceSaid = false;
  function say(text) {
    const bn = settings.lang === 'bn', u = new SpeechSynthesisUtterance(text);
    const v = speechSynthesis.getVoices().find(x => x.lang.replace('_', '-').toLowerCase().startsWith(bn ? 'bn' : 'en'));
    if (bn && !v) { if (!noBnVoiceSaid) { noBnVoiceSaid = true; toast('This device has no Bangla voice, so the lesson is captions only.'); } return; }
    u.lang = bn ? 'bn-BD' : 'en-US'; if (v) u.voice = v;
    u.rate = 1.02 * (settings.speed || 1);
    speechSynthesis.speak(u);
  }

  /* ---------- storage: lives in this browser only ---------- */
  function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('Could not save: browser storage is full or blocked.'); } }
  const settings = Object.assign({ apiKey: '', model: AI.MODELS[0].id, voice: false, sidebar: true, lang: 'en', check: true, speed: 1 }, load('wb.settings', {}));
  AI.setLanguage(settings.lang);
  // Served by our server, a signed-in student needs no key: the server makes the calls (with its limits).
  const server = { on: false, user: null, providers: [], googleClientId: '', devLogin: false };
  const viaServer = () => !!server.user && !settings.apiKey;
  const usableModels = () => viaServer() ? AI.MODELS.filter(m => server.providers.includes(m.provider)) : AI.modelsFor(AI.providerOf(settings.apiKey));
  // keep the model consistent with what can run it (the key's provider, or the server's)
  function fitModel() {
    const list = usableModels();
    if (list.length && !list.some(m => m.id === settings.model)) settings.model = list[0].id;
  }
  fitModel();
  const saveSettings = () => save('wb.settings', settings);
  let lessons = load('wb.lessons', null);
  if (!Array.isArray(lessons)) {
    lessons = [{ id: 'sample', title: AI.SAMPLE.title, createdAt: Date.now(), pinned: true,
      frames: [{ question: 'Why is the derivative of sin x equal to cos x?', lesson: AI.SAMPLE }] }];
  }
  // a record is a lesson (parts = frames), or a document (rec.doc) with the parts taught on its pages
  const keep = r => r.frames.length || r.doc;
  lessons = lessons.filter(r => r && typeof r.id === 'string' && Array.isArray(r.frames) && keep(r));
  const serialize = r => ({ id: r.id, title: r.title, createdAt: r.createdAt, updatedAt: r.updatedAt || r.createdAt, pinned: !!r.pinned, ...(r.saved ? { saved: true } : {}),
    ...(r.doc ? { doc: r.doc } : {}),
    frames: r.frames.filter(f => !f.pending && f.lesson.steps.length)
      .map(f => ({ question: f.question, lesson: f.lesson, ...(f.section != null ? { section: f.section } : {}), ...(f.doubts && f.doubts.length ? { doubts: f.doubts } : {}) })) });
  const saveLessons = () => { save('wb.lessons', lessons.map(serialize).filter(keep)); syncUp(); };

  /* ---------- account sync: each changed record goes up; deletions go up; the server's newer copies come down ---------- */
  async function api(method, path, body, rawType) {
    const r = await fetch('/api' + path, { method, body: body === undefined ? undefined : rawType ? body : JSON.stringify(body),
      headers: body === undefined ? {} : { 'Content-Type': rawType || 'application/json' } });
    if (!r.ok) { let m = ''; try { m = (await r.json()).error.message; } catch { /* not JSON */ } throw Object.assign(new Error(m || 'HTTP ' + r.status), { status: r.status }); }
    return (r.headers.get('content-type') || '').includes('json') ? r.json() : r;
  }
  const synced = new Map(load('wb.synced', []));   // id → what the server has (without updatedAt), so only changes upload
  const syncKey = o => JSON.stringify({ ...o, updatedAt: 0 });
  let syncT = null, syncing = Promise.resolve();
  function syncUp(now) {
    if (!server.user) return syncing;
    clearTimeout(syncT);
    const run = () => (syncing = syncing.then(async () => {
      const ids = new Set();
      for (const r of lessons) {
        const o = serialize(r);
        if (!keep(o)) continue;
        ids.add(r.id);
        const k = syncKey(o);
        if (synced.get(r.id) === k) continue;
        r.updatedAt = o.updatedAt = Date.now();
        try {
          if (r.doc && !synced.has(r.id)) {   // first upload of a document record: its file goes up too
            const blob = await idb.get(r.id).catch(() => null);
            if (blob) await api('PUT', '/files/' + encodeURIComponent(r.id), blob, blob.type || 'application/pdf');
          }
          await api('PUT', '/lessons/' + encodeURIComponent(r.id), o); synced.set(r.id, k);
        } catch { /* retried on the next save */ }
      }
      for (const id of [...synced.keys()]) if (!ids.has(id)) {
        try { await api('DELETE', '/lessons/' + encodeURIComponent(id)); synced.delete(id); } catch { /* retried later */ }
      }
      save('wb.synced', [...synced]);
    }));
    if (now) return run();
    syncT = setTimeout(run, 800);
    return syncing;
  }
  async function syncDown() {
    const rows = await api('GET', '/lessons');
    const onServer = new Set(rows.map(d => d.id));
    // known to the server before but gone now: deleted on another device
    lessons = lessons.filter(r => r === current || onServer.has(r.id) || !synced.has(r.id));
    for (const d of rows) {
      const local = findLesson(d.id);
      // keep the local copy when it's open, newer, or has changes the server hasn't seen yet (they upload next)
      const unsent = local && synced.get(d.id) !== syncKey(serialize(local));
      if (local === current || unsent || (local && (local.updatedAt || 0) >= (d.updatedAt || 0))) continue;
      const rec = { ...d, frames: d.frames || [] };   // frames are validated when opened
      if (local) lessons[lessons.indexOf(local)] = rec; else lessons.push(rec);
      synced.set(d.id, syncKey(serialize(rec)));
    }
    for (const id of [...synced.keys()]) if (!onServer.has(id)) synced.delete(id);
    lessons.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    saveLessons(); renderSidebar();
  }

  /* ---------- icons ---------- */
  const ICONS = {
    panel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    upload: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    quiz: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    wave: '<path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    pin: '<path d="M12 17v5M9 3h6l-1 6 3 3v2H7v-2l3-3z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="m6 7 1 13h10l1-13M9 7V4h6v3"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    mark: '<path d="M4 20c3-1 4-4 7-4s3 3 6 2 3-5 3-8"/><circle cx="7" cy="7" r="3"/>',
    save: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  };
  const icon = (n, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
  document.querySelectorAll('[data-i]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.i)));
  const PLAY = '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M5 3.2v9.6L13 8z" fill="currentColor"/></svg>';
  const PAUSE = '<svg width="16" height="16" viewBox="0 0 16 16"><rect x="4" y="3" width="2.6" height="10" rx="1" fill="currentColor"/><rect x="9.4" y="3" width="2.6" height="10" rx="1" fill="currentColor"/></svg>';

  /* ---------- elements ---------- */
  const app = $('#app'), main = $('#main'), svg = $('#board'), hero = $('#hero'), framesG = $('#frames');
  const input = $('#q'), bar = $('#bar'), dock = $('#dock'), chips = $('#chips');
  const heroCap = $('#heroCap'), heroText = $('#heroText'), readout = $('#readout');
  const cap = $('#cap'), capText = $('#capText'), statusEl = $('#status'), statusText = $('#statusText'), thinkEl = $('#think');
  const player = $('#player'), dotsEl = $('#dots'), titleEl = $('#title'), varsEl = $('#vars');
  const askEl = $('#ask'), askLbl = $('#askLbl'), askInput = $('#askInput'), toastEl = $('#toast'), menu = $('#menu');
  const pinnedList = $('#pinnedList'), recentList = $('#recentList'), searchInput = $('#searchInput'), planTag = $('#planTag');
  const settingsDlg = $('#settings'), exploreDlg = $('#explore');

  // a short notice; act = { label, run } adds one button to it (and keeps it up longer)
  function toast(msg, act) {
    toastEl.textContent = msg;
    if (act) { const b = document.createElement('button'); b.className = 'toast-act'; b.textContent = act.label; b.onclick = () => { toastEl.classList.remove('show'); act.run(); }; toastEl.append(b); }
    toastEl.classList.toggle('act', !!act); toastEl.classList.add('show');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('show'), act ? 7000 : 3600);
  }

  /* ---------- sidebar ---------- */
  function setSidebar(open, persist = true) {
    app.classList.toggle('side-closed', !open);
    if (persist && !narrowMQ.matches) { settings.sidebar = open; saveSettings(); }
  }
  // a first-time visitor sees the board, not a list: the sidebar stays shut until they have a lesson of their own
  const hasOwn = () => lessons.some(r => r.id !== 'sample');
  setSidebar(narrowMQ.matches || !hasOwn() ? false : settings.sidebar, false);
  const revealHistory = () => { if (!narrowMQ.matches && lessons.filter(r => r.id !== 'sample').length === 1) setSidebar(settings.sidebar, false); };
  narrowMQ.addEventListener('change', () => setSidebar(narrowMQ.matches ? false : settings.sidebar, false));
  $('#collapse').onclick = () => setSidebar(false);
  $('#expand').onclick = () => setSidebar(true);
  $('#scrim').onclick = () => setSidebar(false, false);
  const closeDrawer = () => { if (narrowMQ.matches) setSidebar(false, false); };

  function renderSidebar() {
    const q = searchInput.value.trim().toLowerCase();
    const match = r => !q || r.title.toLowerCase().includes(q);
    const item = r => `<div class="item${current === r ? ' on' : ''}" data-id="${esc(r.id)}" role="button" tabindex="0" title="${esc(r.title)}">` +
      `<span class="thumb">${thumbs.get(thumbKey(r)) ? `<img src="${thumbs.get(thumbKey(r))}" alt="">` : icon(r.doc ? 'doc' : 'wave', 16)}</span><span class="t">${esc(r.title)}</span><button class="more" data-more="${esc(r.id)}" aria-label="Lesson options">${icon('dots', 16)}</button></div>`;
    // saved lessons sit at the top; a saved board isn't listed twice
    const saved = lessons.filter(r => r.saved && match(r)), pinned = lessons.filter(r => r.pinned && !r.saved && match(r)), recent = lessons.filter(r => !r.pinned && !r.saved && match(r));
    $('#savedGroup').hidden = !saved.length;
    $('#savedList').innerHTML = saved.map(item).join('');
    $('#pinnedGroup').hidden = !pinned.length;
    pinnedList.innerHTML = pinned.map(item).join('');
    recentList.innerHTML = recent.map(item).join('') || `<div class="empty">${q ? 'No matching boards' : 'Your boards will appear here'}</div>`;
    queueThumbs();
    const sb = $('#saveBtn'), on = !!(current && current.saved);
    sb.textContent = on ? 'Saved' : 'Save'; sb.classList.toggle('on', on);
    const ready = settings.apiKey || server.user, u = server.user;
    planTag.textContent = ready ? '' : server.on ? 'Sign in' : 'Add API key';
    planTag.classList.toggle('warn', !ready);
    $('#userName').textContent = u ? u.name.split(' ')[0] : server.on ? 'Guest' : 'You';
    $('#userAvatar').innerHTML = u && u.picture ? `<img src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">` : esc((u ? u.name : server.on ? 'Guest' : 'You').slice(0, 1).toUpperCase());
  }
  /* each board in the list shows a small picture of its last part's finished drawing (lines only, no text cards) */
  const thumbs = new Map(), thumbKey = r => r.id + ':' + r.frames.length;
  const thumbHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  thumbHost.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden');
  document.body.appendChild(thumbHost);
  function makeThumb(r) {
    const f = [...r.frames].reverse().find(x => !x.pending && x.lesson && Array.isArray(x.lesson.steps) && x.lesson.steps.length);
    if (!f) return null;
    try {
      const lesson = Board.validateLesson(f.lesson), v = Board.createView(thumbHost, lesson, 0, 0);
      // the fullest moment of the drawing (a lesson can end on a cleared board with just a quiz)
      const CARD = new Set(['text', 'code', 'table', 'callout', 'quiz']);
      let best = null, most = -1;
      for (let j = 0; j < lesson.steps.length; j++) {
        const st = Board.stateAt(lesson, v.tls, j, Infinity, null), n = [...st.objs.values()].filter(o => !CARD.has(o.obj.type)).length;
        if (n >= most) { most = n; best = st; }
      }
      Board.renderFrame(v, best);
      v.g.querySelectorAll('foreignObject, .hit, .frame-bg, .skeleton').forEach(n => n.remove());
      const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 ${Board.FW + 20} ${v.H + 20}">${v.g.innerHTML}</svg>`;
      v.g.remove();
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
    } catch { return null; }
  }
  let thumbBusy = false;
  function queueThumbs() {
    if (thumbBusy) return;
    const r = lessons.find(x => !x.doc && x.frames.length && !thumbs.has(thumbKey(x)));
    if (!r) return;
    thumbBusy = true;
    (window.requestIdleCallback || setTimeout)(() => {
      thumbs.set(thumbKey(r), makeThumb(r));
      const url = thumbs.get(thumbKey(r));
      if (url) document.querySelectorAll(`.item[data-id="${CSS.escape(r.id)}"] .thumb`).forEach(t => { t.innerHTML = `<img src="${url}" alt="">`; });
      thumbBusy = false; queueThumbs();
    });
  }
  const findLesson = id => lessons.find(r => r.id === id);
  $('.side-scroll').addEventListener('click', e => {
    const more = e.target.closest('[data-more]');
    if (more) { e.stopPropagation(); openMenu(findLesson(more.dataset.more), more); return; }
    const it = e.target.closest('.item');
    if (it) openLesson(findLesson(it.dataset.id));
  });
  $('.side-scroll').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('item')) openLesson(findLesson(e.target.dataset.id));
  });

  function openMenu(rec, anchor) {
    if (!rec) return;
    menu.innerHTML = `<button data-act="save">${icon('save', 16)}${rec.saved ? 'Remove from saved' : 'Save'}</button><button data-act="pin">${icon('pin', 16)}${rec.pinned ? 'Unpin' : 'Pin'}</button>` +
      `<button data-act="rename">${icon('pen', 16)}Rename</button><button data-act="delete" class="danger">${icon('trash', 16)}Delete</button>`;
    menu.hidden = false;
    const r = anchor.getBoundingClientRect();
    menu.style.left = Math.min(r.left, innerWidth - menu.offsetWidth - 8) + 'px';
    menu.style.top = Math.min(r.bottom + 4, innerHeight - menu.offsetHeight - 8) + 'px';
    menu.onclick = e => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (!act) return;
      menu.hidden = true;
      if (act === 'pin') rec.pinned = !rec.pinned;
      if (act === 'save') rec.saved = !rec.saved;
      if (act === 'rename') {
        const t = prompt('Rename lesson', rec.title);
        if (t && t.trim()) { rec.title = t.trim().slice(0, 90); if (current === rec) titleEl.textContent = rec.title; }
      }
      if (act === 'delete') {
        if (!confirm(`Delete "${rec.title}"? This can't be undone.`)) return;
        if (current === rec) goHome();
        lessons = lessons.filter(x => x !== rec);
        if (rec.doc) { docs.delete(rec.id); idb.del(rec.id).catch(() => {}); }   // the server drops its copy with the lesson
      }
      saveLessons(); renderSidebar();
    };
  }
  document.addEventListener('pointerdown', e => {
    if (!menu.hidden && !menu.contains(e.target) && !e.target.closest('[data-more]')) menu.hidden = true;
  });

  $('#searchBtn').onclick = () => {
    searchInput.hidden = !searchInput.hidden;
    if (!searchInput.hidden) searchInput.focus(); else { searchInput.value = ''; renderSidebar(); }
  };
  searchInput.oninput = renderSidebar;
  searchInput.onkeydown = e => { if (e.key === 'Escape') $('#searchBtn').click(); };

  /* ---------- settings: bring your own key ---------- */
  const keyInput = $('#apiKey'), modelSel = $('#model'), keyStatus = $('#keyStatus');
  function renderModels() {
    modelSel.innerHTML = usableModels().map(m => `<option value="${m.id}">${m.name} · ${m.note}</option>`).join('');
    modelSel.value = settings.model;
  }
  function openSettings(note = '') {
    $('#settingsNote').textContent = note;
    keyInput.value = settings.apiKey; keyInput.type = 'password'; $('#showKey').textContent = 'Show';
    renderModels(); $('#voiceToggle').checked = settings.voice;
    $('#langSel').value = settings.lang; $('#checkToggle').checked = settings.check;
    keyStatus.textContent = ''; keyStatus.className = 'status-line';
    settingsDlg.showModal();
    if (!settings.apiKey) keyInput.focus();
  }
  keyInput.addEventListener('input', () => {
    settings.apiKey = keyInput.value.trim(); fitModel(); renderModels();
    saveSettings(); renderSidebar(); keyStatus.textContent = '';
  });
  modelSel.onchange = () => { settings.model = modelSel.value; saveSettings(); renderSidebar(); };
  $('#voiceToggle').onchange = e => { settings.voice = e.target.checked; saveSettings(); updVoice(); };
  $('#langSel').onchange = e => { settings.lang = e.target.value; AI.setLanguage(settings.lang); saveSettings(); };
  $('#checkToggle').onchange = e => { settings.check = e.target.checked; saveSettings(); };
  $('#showKey').onclick = () => {
    const show = keyInput.type === 'password';
    keyInput.type = show ? 'text' : 'password'; $('#showKey').textContent = show ? 'Hide' : 'Show';
  };
  $('#testKey').onclick = async () => {
    if (!settings.apiKey) { keyStatus.textContent = 'Paste a key first.'; keyStatus.className = 'status-line err'; return; }
    keyStatus.textContent = 'Checking…'; keyStatus.className = 'status-line';
    try {
      const name = await AI.testKey(settings.apiKey, settings.model);
      keyStatus.textContent = `✓ Connected · ${name}`; keyStatus.className = 'status-line ok';
    } catch (e) { keyStatus.textContent = AI.friendlyError(e) || 'Cancelled'; keyStatus.className = 'status-line err'; }
  };
  $('#clearAll').onclick = () => {
    if (!confirm(`Delete all lessons${server.user ? ' in your account' : ' saved in this browser'}? This can't be undone.`)) return;
    goHome(); lessons = []; docs.clear(); idb.clear().catch(() => {}); saveLessons(); renderSidebar(); settingsDlg.close();
  };
  $('#settingsBtn').onclick = () => openSettings();
  $('#userBtn').onclick = () => server.on ? openAccount() : openSettings();

  /* ---------- account: Google sign-in; lessons follow the student to any device ---------- */
  const accountDlg = $('#account');
  const loadGsi = () => window.google && google.accounts ? Promise.resolve() : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = no; document.head.append(s);
  });
  function openAccount(note = '') {
    const u = server.user;
    $('#accNote').textContent = note;
    $('#accIn').hidden = !u; $('#accOut').hidden = !!u;
    if (u) {
      $('#accName').textContent = u.name; $('#accEmail').textContent = u.email || '';
      $('#accPic').innerHTML = $('#userAvatar').innerHTML;
    } else {
      $('#devSignIn').hidden = !server.devLogin;
      $('#gsiNote').hidden = !!server.googleClientId;
      if (server.googleClientId) loadGsi().then(() => {
        google.accounts.id.initialize({ client_id: server.googleClientId, callback: r => signIn('/auth/google', { credential: r.credential }) });
        google.accounts.id.renderButton($('#gsiBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with' });
      }).catch(() => toast("Couldn't load Google sign-in. Check your connection."));
    }
    accountDlg.showModal();
  }
  async function signIn(path, body) {
    try {
      server.user = (await api('POST', path, body)).user;
      accountDlg.close(); toast(`Signed in as ${server.user.name}`);
      onSignedIn();
    } catch (e) { toast('Sign-in failed: ' + e.message); }
  }
  function onSignedIn() {
    fitModel(); renderSidebar();
    syncDown().catch(() => toast("Couldn't load your lessons from your account."));
  }
  $('#devSignIn').onclick = () => signIn('/auth/dev', { name: 'Test Student' });
  $('#accClose').onclick = () => accountDlg.close();
  $('#accSettings').onclick = () => { accountDlg.close(); openSettings(); };
  $('#signOut').onclick = async () => {
    await syncUp(true);   // nothing unsaved is lost: it's all in the account first, or we don't sign out
    if (lessons.some(r => keep(r) && synced.get(r.id) !== syncKey(serialize(r)))) {
      toast("Some lessons haven't reached your account yet. Check your connection, then sign out again.");
      return;
    }
    try { await api('POST', '/auth/logout'); } catch { /* the session is dropped locally anyway */ }
    server.user = null; accountDlg.close(); goHome();
    lessons = []; synced.clear(); save('wb.synced', []); docs.clear(); idb.clear().catch(() => {});   // a shared computer keeps nothing
    save('wb.lessons', []); fitModel(); renderSidebar(); toast('Signed out. Your lessons are safe in your account.');
  };

  /* ---------- explore ---------- */
  const TOPICS = {
    Math: ['What is a derivative, really?', 'Why is the area of a circle πr²?', 'What does an integral measure?', 'Why does the Pythagorean theorem work?'],
    Physics: ['Why do planets move in ellipses?', 'What is a wave?', 'How does a pendulum keep time?'],
    'Computer science': ['How does binary search work?', 'What is a vector in machine learning?'],
    'Biology & history': ['How does photosynthesis work?', 'What caused World War I?'],
  };
  $('#topics').innerHTML = Object.entries(TOPICS).map(([grp, qs]) =>
    `<div><h3>${grp}</h3><div class="topic-row">${qs.map(q => `<button class="topic">${esc(q)}</button>`).join('')}</div></div>`).join('');
  $('#topics').onclick = e => { const b = e.target.closest('.topic'); if (b) { exploreDlg.close(); askClaude(b.textContent, { fresh: true }); } };
  $('#exploreBtn').onclick = () => { exploreDlg.showModal(); closeDrawer(); };
  $('#exploreClose').onclick = () => exploreDlg.close();
  for (const d of [exploreDlg, settingsDlg, accountDlg]) d.addEventListener('click', e => { if (e.target === d) d.close(); });  // backdrop click

  /* ---------- camera: the board is infinite, the viewBox is the camera ---------- */
  const FW = Board.FW, FH = Board.FH, FX0 = 2600, FY0 = 1600, FGAP = 380;
  const frameX = i => FX0 + i * (FW + FGAP);
  let W = 0, H = 0, hs = 1, pan = null;
  const cam = { x: 0, y: 0, s: 1 };
  const fitS = () => Math.max(0.3, Math.min(1.5, (W - (narrowMQ.matches ? 20 : 72)) / FW, (H - 215) / FH));
  // on a phone the board is centred in the space between the top bar and the controls
  const frameTop = () => narrowMQ.matches ? 120 + Math.max(0, (H - 340 - FH * fitS()) / 2) : 72;
  const heroCam = () => ({ x: -W / 2, y: -H * 0.36, s: 1 });
  const frameCam = i => { const s = fitS(); return { x: frameX(i) + FW / 2 - W / s / 2, y: FY0 - frameTop() / s, s }; };
  // zoomed out: every part of the lesson side by side, like the whole blackboard at the end of class
  let overview = false;
  const overviewCam = () => {
    const n = Math.max(1, views.length), tw = n * FW + (n - 1) * FGAP, s = Math.max(0.05, Math.min(fitS(), (W - 80) / tw, (H - 300) / FH));
    return { x: FX0 + tw / 2 - W / s / 2, y: FY0 + FH / 2 - (H - 140) / 2 / s, s };
  };
  const targetCam = () => mode === 'hero' ? heroCam() : overview ? overviewCam() : frameCam(active);
  const applyCam = () => svg.setAttribute('viewBox', `${cam.x} ${cam.y} ${W / cam.s} ${H / cam.s}`);
  const panTo = (to, dur = 1100) => { pan = { from: { ...cam }, to, t0: performance.now(), dur: RM ? 1 : dur }; };
  function stepPan(now) {
    const p = ease((now - pan.t0) / pan.dur), { from, to } = pan;
    const s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * p);   // zoom feels even in log space
    const cx = from.x + W / 2 / from.s + ((to.x + W / 2 / to.s) - (from.x + W / 2 / from.s)) * p;
    const cy = from.y + H / 2 / from.s + ((to.y + H / 2 / to.s) - (from.y + H / 2 / from.s)) * p;
    cam.s = s; cam.x = cx - W / 2 / s; cam.y = cy - H / 2 / s;
    applyCam();
    if (p >= 1) pan = null;
  }
  function layout() {
    W = main.clientWidth; H = main.clientHeight;
    if (!W || !H) return;
    hs = Math.max(0.3, Math.min(1, (W - 40) / 840, (H * 0.36 - 56) / 100));
    hero.setAttribute('transform', `scale(${hs})`);
    heroCap.style.top = (H * 0.36 + 164 * hs + 24) + 'px';
    cap.style.top = (frameTop() + FH * fitS() + 6) + 'px';   // on the board's bottom edge, like subtitles
    if (pan) pan.to = targetCam(); else Object.assign(cam, targetCam());
    applyCam();
  }

  /* ---------- home screen: a short drawn lesson, a different one each visit, then the next while you watch ---------- */
  const HNS = 'http://www.w3.org/2000/svg';
  const C = { ink: '#EDEDEF', iris: '#7B8CFF', coral: '#FF7A5C', mint: '#5FE3B5', dim: '#8A8A93', faint: 'rgba(255,255,255,.16)' };
  const mk = (tag, a, parent) => { const e = document.createElementNS(HNS, tag); attr(e, a); parent.appendChild(e); return e; };
  const lerp = (a, b, k) => a + (b - a) * k;
  const h1 = v => (+v).toFixed(1);
  const arrowD = (x1, y1, x2, y2, h = 9) => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${h1(x2 - h * Math.cos(a + d))} ${h1(y2 - h * Math.sin(a + d))}`;
    return `M${h1(x1)} ${h1(y1)}L${h1(x2)} ${h1(y2)}M${p(0.45)}L${h1(x2)} ${h1(y2)}L${p(-0.45)}`;
  };
  const byId = id => document.getElementById(id);
  const sWave = byId('sWave'), sAlt = byId('sAlt'), hHint = byId('hHint');
  const toHero = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(hero.getScreenCTM().inverse());
  const pageT0 = performance.now();
  let dragging = false, dragged = false, resumeAt = 0, lastTouch = 0, dockShown = false;
  hero.addEventListener('pointerdown', () => { lastTouch = performance.now(); });

  // maths: every wave is a circle, seen from the side (drag the point)
  const R = 100, GAP = 70, WL = 520, CX = -295, X0 = CX + R + GAP, K = 2.5 * Math.PI / WL;
  const [hAxis, hCircle, hCenter, hDisc, hDyn, hArc, hRadius, hDrop, hLink, hWave, hMark, hHead, hRing, hPoint, hGrab] =
    ['hAxis', 'hCircle', 'hCenter', 'hDisc', 'hDyn', 'hArc', 'hRadius', 'hDrop', 'hLink', 'hWave', 'hMark', 'hHead', 'hRing', 'hPoint', 'hGrab'].map(byId);
  const AXL = (X0 + WL + 14) - (CX - R - 24), CIRC = TAU * R;
  attr(hAxis, { x1: CX - R - 24, y1: 0, x2: X0 + WL + 14, y2: 0 });
  attr(hCircle, { cx: CX, cy: 0, r: R }); attr(hCenter, { cx: CX, cy: 0 }); attr(hDisc, { cx: CX, cy: 0, r: R + 24 });
  hAxis.style.strokeDasharray = AXL; hCircle.style.strokeDasharray = CIRC;
  const wave = {
    caption: 'Every wave is a circle, seen from the side.', capAt: 2600, dur: 16000, hint: 'drag the white point', hintAt: 3800, hintPos: [CX, R + 38],
    reset() { this.theta = 0; this.acc = 0; this.a = 0; },
    frame(t, dt, now) {
      hAxis.style.strokeDashoffset = AXL * (1 - easeOut((t - 400) / 900));
      hCircle.style.strokeDashoffset = CIRC * (1 - ease((t - 500) / 850));
      hCenter.setAttribute('opacity', t < 1350 ? clamp01((t - 150) / 300) * (0.55 + 0.45 * Math.sin(t / 160)) : 0.45);
      hDyn.setAttribute('opacity', clamp01((t - 1300) / 400));
      if (!dragging && t > 1300 && now > resumeAt) {
        const s = (t - 1300) / 1000, w = 1.1 + 1.6 * Math.pow(Math.max(0, 1 - s / 4), 2);
        this.theta += w * dt / 1000; this.acc += w * dt / 1000;
      }
      const len = Math.min(WL, this.acc / K), theta = this.theta;
      const px = CX + R * Math.cos(theta), py = -R * Math.sin(theta);
      attr(hRadius, { x1: CX, y1: 0, x2: px, y2: py });
      attr(hDrop, { x1: px, y1: py, x2: px, y2: 0 });
      attr(hLink, { x1: px, y1: py, x2: X0, y2: py });
      attr(hMark, { x1: X0, y1: 0, x2: X0, y2: py });
      attr(hHead, { cx: X0, cy: py });
      for (const el of [hPoint, hGrab, hRing]) attr(el, { cx: px, cy: py });
      let d = `M${X0} ${py.toFixed(1)}`;
      for (let s = 4; s <= len; s += 4) d += `L${X0 + s} ${(-R * Math.sin(theta - K * s)).toFixed(1)}`;
      hWave.setAttribute('d', d);
      const a = ((theta % TAU) + TAU) % TAU, ar = 26;
      hArc.setAttribute('d', `M${CX + ar} 0A${ar} ${ar} 0 ${a > Math.PI ? 1 : 0} 0 ${(CX + ar * Math.cos(a)).toFixed(1)} ${(-ar * Math.sin(a)).toFixed(1)}`);
      const ph = (now % 1800) / 1800;
      attr(hRing, { r: 7 + 18 * ph, opacity: !dragged && t > 3800 ? 0.5 * (1 - ph) : 0 });
      this.a = a;
    },
    readout() { return `θ = ${this.a.toFixed(2)} rad    ·    sin θ = ${fmt(Math.sin(this.a))}`; },
  };
  function grab(e) {
    if (mode !== 'hero' || sc !== wave) return;
    dragging = dragged = true; wave.acc = Math.max(wave.acc, K * WL);
    e.target.setPointerCapture(e.pointerId); svg.classList.add('grabbing'); follow(e);
  }
  function follow(e) {
    if (!dragging || sc !== wave) return;
    const p = toHero(e);
    let diff = Math.atan2(-p.y, p.x - CX) - (((wave.theta % TAU) + TAU) % TAU);
    diff = (((diff + Math.PI) % TAU) + TAU) % TAU - Math.PI;
    wave.theta += diff;
  }
  function drop() { if (!dragging) return; dragging = false; resumeAt = performance.now() + 700; svg.classList.remove('grabbing'); }
  for (const el of [hGrab, hDisc]) {
    el.addEventListener('pointerdown', grab); el.addEventListener('pointermove', follow);
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  }

  // code: binary search checks the middle and throws away half
  const search = {
    caption: 'Binary search: check the middle, then throw away half.', capAt: 900, dur: 15000,
    build(g) {
      const N = 16, CW = 44, GP = 6, X = -(N * (CW + GP) - GP) / 2;
      this.vals = [3, 7, 12, 18, 21, 27, 33, 38, 42, 49, 55, 61, 68, 74, 80, 91];
      this.CW = CW; this.cx = i => X + i * (CW + GP) + CW / 2;
      this.cells = this.vals.map((v, i) => {
        const r = mk('rect', { x: X + i * (CW + GP), y: -22, width: CW, height: 44, rx: 8, class: 'hcell' }, g);
        const tx = mk('text', { x: this.cx(i), y: 6, 'text-anchor': 'middle', class: 'hnum hcell' }, g);
        tx.textContent = v;
        return { r, tx };
      });
      this.brk = mk('path', { fill: 'none', stroke: C.iris, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      this.mid = mk('path', { fill: C.coral, filter: 'url(#glow)' }, g);
      this.find = mk('text', { x: X, y: -56, class: 'hcode', fill: C.ink }, g);
      this.code = mk('text', { x: X, y: 74, class: 'hcode' }, g);
      this.target = -1; this.run(0);
    },
    run(t) {
      let ti;
      do { ti = Math.floor(Math.random() * 16); } while (ti === this.target);
      this.target = ti;
      const T = this.vals[ti], steps = [];
      let lo = 0, hi = 15;
      for (;;) {
        const mid = (lo + hi) >> 1, v = this.vals[mid], cmp = v === T ? '=' : v < T ? '<' : '>';
        steps.push({ lo, hi, mid, cmp });
        if (cmp === '=') break;
        if (cmp === '<') lo = mid + 1; else hi = mid - 1;
      }
      this.steps = steps; this.t0 = t;
      this.find.textContent = `find ${T} in a sorted list`;
    },
    frame(t) {
      const S = this.steps, STEP = 1500, rt = t - this.t0;
      if (rt > 700 + S.length * STEP + 2200) { this.run(t); this.frame(t); return; }
      const k = Math.max(0, Math.min(S.length - 1, Math.floor((rt - 700) / STEP))), st = S[k], pv = S[Math.max(0, k - 1)];
      const local = rt - 700 - k * STEP, mv = k ? ease(clamp01(local / 450)) : 1, show = rt > 700, decided = show && local > 950;
      const found = decided && st.cmp === '=';
      const lo = lerp(this.cx(pv.lo), this.cx(st.lo), mv) - this.CW / 2 - 2, hi = lerp(this.cx(pv.hi), this.cx(st.hi), mv) + this.CW / 2 + 2;
      const mx = lerp(this.cx(pv.mid), this.cx(st.mid), mv);
      this.brk.setAttribute('d', show ? `M${h1(lo)} 28V36H${h1(hi)}V28` : '');
      this.mid.setAttribute('d', show ? `M${h1(mx - 7)} -40L${h1(mx + 7)} -40L${h1(mx)} -29Z` : '');
      this.mid.setAttribute('fill', found ? C.mint : C.coral);
      this.cells.forEach((c, i) => {
        const inRange = i >= st.lo && i <= st.hi, cut = decided && !found && (st.cmp === '<' ? i <= st.mid : i >= st.mid), on = show && i === st.mid;
        const op = (clamp01((t - i * 45) / 300) * (!show || (inRange && !cut) ? 1 : 0.2)).toFixed(3);
        c.r.style.opacity = op; c.tx.style.opacity = op;
        attr(c.r, { fill: found && on ? 'rgba(95,227,181,.16)' : on ? 'rgba(255,122,92,.1)' : 'rgba(255,255,255,.03)',
          stroke: found && on ? C.mint : on ? C.coral : C.faint, 'stroke-width': on ? 2 : 1.2 });
        c.tx.setAttribute('fill', found && on ? C.mint : C.ink);
      });
      const v = this.vals[st.mid], T = this.vals[this.target];
      this.code.textContent = !show ? '' : !decided ? `mid = (lo + hi) // 2  =  ${st.mid}`
        : found ? `a[${st.mid}] == ${T}   found in ${k + 1} steps, not 16` : `a[${st.mid}] = ${v} ${st.cmp} ${T}   so keep the ${st.cmp === '<' ? 'right' : 'left'} half`;
      this.code.setAttribute('fill', found ? C.mint : C.dim);
      this.ro = show ? `step ${k + 1}  ·  ${st.hi - st.lo + 1} of 16 still possible` : '16 sorted numbers';
    },
    readout() { return this.ro || ''; },
  };

  // code: bubble sort, one comparison at a time
  const sort = {
    caption: 'Bubble sort: compare neighbours, swap, and the biggest bubbles to the end.', capAt: 900, dur: 17000,
    build(g) {
      this.N = 12; this.BW = 44; this.GP = 14; this.X = -(this.N * (this.BW + this.GP) - this.GP) / 2;
      this.code = mk('text', { x: this.X, y: -80, class: 'hcode' }, g);
      this.bars = Array.from({ length: this.N }, () => mk('rect', { width: this.BW, rx: 5 }, g));
      this.run(0);
    },
    run(t) {
      const n = this.N, a = Array.from({ length: n }, (_, i) => i + 1);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      this.vals = a;   // bar b has height vals[b]; it starts in slot b
      const at = a.map((_, i) => i), ops = [];
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - 1 - i; j++) {
          const swap = a[at[j]] > a[at[j + 1]];
          ops.push({ j, swap });
          if (swap) [at[j], at[j + 1]] = [at[j + 1], at[j]];
        }
        ops[ops.length - 1].sorted = n - 1 - i;   // after each pass, one more is in its final place
      }
      this.ops = ops; this.t0 = t; this.done = 0; this.at = a.map((_, i) => i); this.sorted = n; this.cmp = 0; this.swaps = 0;
    },
    frame(t) {
      const OP = 170, rt = t - this.t0, ops = this.ops;
      if (rt > 900 + ops.length * OP + 2400) { this.run(t); this.frame(t); return; }
      const k = Math.floor((rt - 900) / OP), f = ease(clamp01(((rt - 900) - k * OP) / (OP * 0.75)));
      while (this.done < Math.min(Math.max(k, 0), ops.length)) {
        const o = ops[this.done++];
        this.cmp++;
        if (o.swap) { [this.at[o.j], this.at[o.j + 1]] = [this.at[o.j + 1], this.at[o.j]]; this.swaps++; }
        if (o.sorted != null) this.sorted = o.sorted;
      }
      const finished = this.done >= ops.length, cur = k >= 0 && !finished ? ops[k] : null;
      if (finished) this.sorted = 0;
      const pos = [];
      this.at.forEach((b, s) => { pos[b] = s; });
      if (cur && cur.swap) { pos[this.at[cur.j]] = cur.j + f; pos[this.at[cur.j + 1]] = cur.j + 1 - f; }
      this.bars.forEach((el, b) => {
        const h = this.vals[b] * 12 * ease(clamp01((t - b * 50) / 500)), s = pos[b];
        const comparing = cur && (this.at[cur.j] === b || this.at[cur.j + 1] === b), placed = Math.round(s) >= this.sorted;
        attr(el, { x: h1(this.X + s * (this.BW + this.GP)), y: h1(92 - h), height: h1(h),
          fill: placed ? C.mint : comparing ? C.coral : C.iris, 'fill-opacity': placed ? 0.55 : comparing ? 0.9 : 0.4 });
      });
      this.code.textContent = cur ? `if a[${cur.j}] > a[${cur.j + 1}]   ${cur.swap ? 'yes, swap them' : 'no, leave them'}`
        : finished ? `sorted: ${this.cmp} comparisons, ${this.swaps} swaps` : 'for each pass: compare every pair of neighbours';
      this.code.setAttribute('fill', cur && cur.swap ? C.coral : finished ? C.mint : C.dim);
      this.ro = `comparisons ${this.cmp}  ·  swaps ${this.swaps}`;
    },
    readout() { return this.ro || ''; },
  };

  // science: an orbit is falling forever and always missing (Kepler: faster when closer)
  const orbit = {
    caption: 'An orbit is falling forever, and always missing.', capAt: 1200, dur: 14000,
    build(g) {
      this.a = 210; this.b = 125; this.e = Math.sqrt(1 - (this.b / this.a) ** 2); this.cx0 = 60; this.sx = this.cx0 - this.a * this.e; this.T = 5200;
      this.path = mk('ellipse', { cx: this.cx0, cy: 0, rx: this.a, ry: this.b, fill: 'none', stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1.4, pathLength: 1, 'stroke-dasharray': '1 1' }, g);
      this.sweep = mk('path', { fill: C.iris, 'fill-opacity': 0.16 }, g);
      mk('circle', { cx: this.sx, cy: 0, r: 11, fill: C.coral, filter: 'url(#glow)' }, g);
      this.sun = mk('text', { x: this.sx, y: 34, 'text-anchor': 'middle', class: 'hint' }, g);
      this.sun.textContent = 'sun';
      const line = col => mk('path', { fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      this.vel = line(C.iris); this.grav = line(C.coral);
      this.planet = mk('circle', { r: 6.5, fill: C.ink, filter: 'url(#glow)' }, g);
      this.vl = mk('text', { class: 'hint', fill: C.iris }, g); this.vl.textContent = 'velocity';
      this.gl = mk('text', { class: 'hint', fill: C.coral }, g); this.gl.textContent = 'gravity';
    },
    at(ms) {   // where the planet is after ms (Kepler's equation, solved by Newton's method)
      const M = TAU * ms / this.T;
      let E = M;
      for (let i = 0; i < 8; i++) E -= (E - this.e * Math.sin(E) - M) / (1 - this.e * Math.cos(E));
      const dE = TAU / this.T / (1 - this.e * Math.cos(E));
      return { x: this.cx0 + this.a * Math.cos(E), y: -this.b * Math.sin(E), vx: -this.a * Math.sin(E) * dE, vy: -this.b * Math.cos(E) * dE };
    },
    frame(t) {
      const ms = Math.max(0, t - 700), p = this.at(ms), show = clamp01((t - 700) / 400);
      this.path.setAttribute('stroke-dashoffset', (1 - ease(clamp01(t / 1600))).toFixed(3));
      let d = `M${h1(this.sx)} 0`;
      for (let i = 12; i >= 0; i--) { const q = this.at(Math.max(0, ms - i * 55)); d += `L${h1(q.x)} ${h1(q.y)}`; }
      this.sweep.setAttribute('d', d + 'Z');
      this.sweep.setAttribute('opacity', show);
      attr(this.planet, { cx: h1(p.x), cy: h1(p.y), opacity: show });
      const sp = Math.hypot(p.vx, p.vy), lv = Math.min(120, 22 + sp * 65);
      const vx = p.x + p.vx / sp * lv, vy = p.y + p.vy / sp * lv;
      const dx = this.sx - p.x, dy = -p.y, r = Math.hypot(dx, dy), lg = Math.min(95, 22 + 5200 / r);
      const gx = p.x + dx / r * lg, gy = p.y + dy / r * lg;
      attr(this.vel, { d: arrowD(p.x, p.y, vx, vy), opacity: show });
      attr(this.grav, { d: arrowD(p.x, p.y, gx, gy), opacity: show });
      const far = show * clamp01((r - 80) / 60);   // labels step aside when the planet swings in close
      attr(this.vl, { x: h1(vx + 8), y: h1(vy - 6), opacity: far });
      attr(this.gl, { x: h1(gx + 8), y: h1(gy + 14), opacity: far });
      this.sun.setAttribute('opacity', Math.max(far, 1 - show));
      this.ro = `distance ${r.toFixed(0)}  ·  speed ${(sp * 100).toFixed(0)}   (faster when closer)`;
    },
    readout() { return this.ro || ''; },
  };

  // science: light bends as it enters water (drag the light)
  const light = {
    caption: 'Light bends as it enters water, because it slows down.', capAt: 1200, dur: 15000, hint: 'drag the light', hintAt: 3200,
    build(g) {
      this.n = 1.33; this.L = 120;
      mk('rect', { x: -380, y: 0, width: 760, height: 112, fill: C.iris, 'fill-opacity': 0.07 }, g);
      mk('line', { x1: -380, y1: 0, x2: 380, y2: 0, stroke: 'rgba(255,255,255,.3)', 'stroke-width': 1.2 }, g);
      mk('line', { x1: 0, y1: -112, x2: 0, y2: 112, stroke: 'rgba(255,255,255,.22)', 'stroke-width': 1, 'stroke-dasharray': '4 6' }, g);
      for (const [x, y, s] of [[-370, -86, 'air'], [-370, 96, 'water']]) mk('text', { x, y, class: 'hint' }, g).textContent = s;
      this.a1 = mk('path', { fill: 'none', stroke: C.coral, 'stroke-width': 1.5 }, g);
      this.a2 = mk('path', { fill: 'none', stroke: C.iris, 'stroke-width': 1.5 }, g);
      this.t1 = mk('text', { class: 'hlbl', fill: C.coral, 'text-anchor': 'middle' }, g); this.t1.textContent = 'θ₁';
      this.t2 = mk('text', { class: 'hlbl', fill: C.iris, 'text-anchor': 'middle' }, g); this.t2.textContent = 'θ₂';
      this.refl = mk('line', { stroke: 'rgba(237,237,239,.25)', 'stroke-width': 1.4, 'stroke-dasharray': '3 6' }, g);
      const ray = () => mk('line', { stroke: C.ink, 'stroke-width': 2.4, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, g);
      this.inRay = ray(); this.outRay = ray();
      this.src = mk('circle', { r: 6, fill: C.ink, filter: 'url(#glow)' }, g);
      this.grabEl = mk('circle', { r: 26, class: 'grab' }, g);
      const move = e => { const p = toHero(e); this.th = Math.max(0.3, Math.min(1.42, Math.atan2(-p.x, -p.y))); };
      this.grabEl.addEventListener('pointerdown', e => { dragging = dragged = true; this.grabEl.setPointerCapture(e.pointerId); svg.classList.add('grabbing'); move(e); });
      this.grabEl.addEventListener('pointermove', e => { if (dragging) move(e); });
      const up = () => { if (!dragging) return; dragging = false; resumeAt = performance.now() + 3000; svg.classList.remove('grabbing'); };
      this.grabEl.addEventListener('pointerup', up); this.grabEl.addEventListener('pointercancel', up);
    },
    reset() { this.th = 0.75; },
    frame(t, dt, now) {
      if (!dragging && now > resumeAt) this.th += (0.85 + 0.45 * Math.sin((t - 1500) / 1600) - this.th) * Math.min(1, dt / 500);
      const th = this.th, th2 = Math.asin(Math.sin(th) / this.n), L = this.L;
      const sx = -L * Math.sin(th), sy = -L * Math.cos(th), ex = L * Math.sin(th2), ey = L * Math.cos(th2);
      attr(this.inRay, { x1: h1(sx), y1: h1(sy), x2: 0, y2: 0, 'stroke-dashoffset': (1 - ease(clamp01((t - 300) / 600))).toFixed(3) });
      attr(this.outRay, { x1: 0, y1: 0, x2: h1(ex), y2: h1(ey), 'stroke-dashoffset': (1 - ease(clamp01((t - 900) / 600))).toFixed(3) });
      const late = clamp01((t - 1500) / 500), r = 46;
      attr(this.refl, { x1: 0, y1: 0, x2: h1(-sx * 0.6), y2: h1(sy * 0.6), opacity: late });
      for (const el of [this.src, this.grabEl]) attr(el, { cx: h1(sx), cy: h1(sy) });
      attr(this.a1, { d: `M0 ${-r}A${r} ${r} 0 0 0 ${h1(-r * Math.sin(th))} ${h1(-r * Math.cos(th))}`, opacity: late });
      attr(this.a2, { d: `M0 ${r}A${r} ${r} 0 0 0 ${h1(r * Math.sin(th2))} ${h1(r * Math.cos(th2))}`, opacity: late });
      attr(this.t1, { x: h1(-68 * Math.sin(th / 2)), y: h1(-68 * Math.cos(th / 2) + 6), opacity: late });
      attr(this.t2, { x: h1(68 * Math.sin(th2 / 2)), y: h1(68 * Math.cos(th2 / 2) + 6), opacity: late });
      this.hintPos = [sx, sy - 18];
      const deg = v => Math.round(v * 180 / Math.PI);
      this.ro = `θ₁ = ${deg(th)}°   ·   θ₂ = ${deg(th2)}°   ·   water slows light by 1.33×`;
    },
    readout() { return this.ro || ''; },
  };

  // which scene: a different one each visit, then the next one every 15 seconds or so (not while you're playing with it)
  const SCENES = [wave, search, orbit, sort, light];
  let sc = null, sIdx = 0, sT0 = 0;
  function startScene(i) {
    sIdx = (i + SCENES.length) % SCENES.length; sc = SCENES[sIdx]; sT0 = performance.now(); dragged = false;
    sWave.style.display = sc === wave ? '' : 'none';
    sAlt.textContent = '';
    if (sc.build) sc.build(sAlt);
    if (sc.reset) sc.reset();
    heroText.textContent = ''; readout.textContent = ''; readout.style.opacity = 0;
    try { localStorage.setItem('wb.scene', String(sIdx)); } catch { /* storage blocked: any scene will do */ }
  }
  {
    let last = -1;
    try { last = +(localStorage.getItem('wb.scene') ?? -1); } catch { /* no storage */ }
    let i;
    do { i = Math.floor(Math.random() * SCENES.length); } while (i === last);
    startScene(i);
  }
  function heroFrame(now, dt) {
    if (mode !== 'hero') { sT0 += dt; return; }   // paused while a lesson is open
    // the intro always plays while it's on screen (even with the system's reduce-motion setting on, by choice)
    let t = now - sT0;
    if ((dragging || now - lastTouch < 5000) && t > sc.dur - 450) { sT0 += dt; t = now - sT0; }   // stay while they're playing with it
    if (t > sc.dur) { startScene(sIdx + 1); t = 0; }
    const fade = Math.min(clamp01(t / 400), 1 - clamp01((t - sc.dur + 400) / 400));
    hero.setAttribute('opacity', fade.toFixed(3));
    sc.frame(t, dt, now);
    const cap = sc.caption, n = Math.max(0, Math.min(cap.length, Math.floor((t - sc.capAt) / 32)));
    if (heroText.textContent.length !== n) heroText.textContent = cap.slice(0, n);
    readout.style.opacity = (clamp01((t - sc.capAt - cap.length * 32) / 500) * fade).toFixed(3);
    readout.textContent = sc.readout();
    hHint.textContent = sc.hint || '';
    if (sc.hintPos) attr(hHint, { x: h1(sc.hintPos[0]), y: h1(sc.hintPos[1]) });
    hHint.setAttribute('opacity', sc.hint && !dragged ? (clamp01((t - sc.hintAt) / 500) * 0.9 * fade).toFixed(3) : 0);
    if (!dockShown && now - pageT0 > 2900) {
      dockShown = true; dock.classList.add('show'); typeLoop();
      setTimeout(() => coach('ask', bar, 'Ask anything here. Use the mic to say it, the squiggle to draw it, or the paperclip to upload your notes.'), 1400);
    }
  }
  const EXAMPLES = ['What do you want to understand?', 'Why is the sky blue?', 'What is a derivative, really?', 'How does a Fourier transform work?', 'Why does ice float?'];
  async function typeLoop() {
    let i = 0;
    for (;;) {
      await wait(2600);
      const cur = EXAMPLES[i]; i = (i + 1) % EXAMPLES.length; const nxt = EXAMPLES[i];
      for (let k = cur.length; k >= 0; k--) { if (mode === 'hero') input.placeholder = cur.slice(0, k); await wait(12); }
      for (let k = 1; k <= nxt.length; k++) { if (mode === 'hero') input.placeholder = nxt.slice(0, k); await wait(36); }
    }
  }


  /* ---------- lessons on the board ---------- */
  let mode = 'hero', current = null, views = [], active = 0, genIdx = -1, busy = false;
  const abortRef = {};
  let step = 0, t = 0, playing = false, ended = false, overrides = {}, words = [], lit = -1, chunk = -1;

  function showLessonUI(on) {
    heroCap.style.opacity = on ? 0 : 1;
    chips.classList.toggle('gone', on);
    cap.hidden = !on;
    player.classList.toggle('show', on);
    main.classList.toggle('lesson-on', on);
    titleEl.classList.toggle('show', on);
    dock.classList.add('show');
    dock.classList.toggle('tucked', on); dock.classList.remove('open');
    input.placeholder = on ? 'Ask a follow-up, or click anything on the board…' : 'What do you want to understand?';
    if (!on) { varsEl.hidden = true; titleEl.textContent = ''; pen.classList.remove('show'); hoverTip.classList.remove('show'); }
  }
  function mountFrames() {
    framesG.innerHTML = ''; views = [];
    current.frames.forEach((f, i) => {
      if (!f.pending) f.lesson = Board.validateLesson(f.lesson);
      const v = Board.createView(framesG, f.lesson, frameX(i), FY0);
      views.push(v);
      renderMarks(i);
    });
  }
  function openLesson(rec) {
    if (!rec) return;
    closeDrawer();
    if (rec === current) { if (rec.doc && !rec.frames.length) openReader(rec); return; }
    if (busy) cancelGeneration();
    closeAsk(false); hush(); closeReader();
    current = rec;
    if (rec.frames.length) {
      mode = 'lesson';
      mountFrames();
      showLessonUI(true);
      titleEl.textContent = rec.title;
      selectFrame(rec.frames.length - 1, true);
    } else {   // a document nobody has asked about yet: just the reader
      mode = 'hero'; framesG.innerHTML = ''; views = [];
      showLessonUI(false); panTo(heroCam());
    }
    updDocBtn(); renderSidebar();
    if (rec.doc && !rec.frames.length) openReader(rec);
  }
  function goHome() {
    if (busy) cancelGeneration();
    closeAsk(false); hush(); closeReader(); setInking(false);
    $('#docBtn').hidden = true;
    playing = false; mode = 'hero'; current = null; overview = false; framesG.classList.remove('overview');
    showLessonUI(false); panTo(heroCam()); renderSidebar(); closeDrawer();
    setTimeout(() => { if (mode === 'hero') { framesG.innerHTML = ''; views = []; } }, 1200);
  }
  $('#newLesson').onclick = () => { goHome(); input.focus(); };
  document.querySelectorAll('.brand').forEach(b => { b.onclick = goHome; });

  function setOverview(on) {
    overview = on; framesG.classList.toggle('overview', on); $('#overviewBtn').classList.toggle('on', on);
    unhover(); panTo(targetCam());
  }
  $('#overviewBtn').onclick = () => setOverview(!overview);
  function selectFrame(i, play) {
    if (overview) { overview = false; framesG.classList.remove('overview'); $('#overviewBtn').classList.remove('on'); }
    active = i; overrides = {}; hush(); closeAsk(false);
    views.forEach((v, j) => { v.g.classList.toggle('dim', j !== i); if (j !== i) renderFinal(j); });
    panTo(frameCam(i));
    const f = current.frames[i], secs = current.doc && current.doc.sections;   // a course part: which section this is
    titleEl.textContent = current.title + (f && f.section != null && secs ? ` · ${f.section + 1} of ${secs.length}: ${secs[f.section].title}` : '');
    const v = views[i];
    renderVars();
    if (play && v.lesson.steps.length) { step = 0; t = 0; ended = false; playing = true; onStepStart(); }
    else { step = Math.max(0, v.lesson.steps.length - 1); t = Infinity; playing = false; ended = true; setCaption(); }
    buildDots(); updPlay();
  }
  function renderFinal(i) {
    const v = views[i];
    if (v && v.lesson.steps.length) Board.renderFrame(v, Board.stateAt(v.lesson, v.tls, v.lesson.steps.length - 1, Infinity, null));
  }
  function renderActive() {
    const v = views[active];
    if (!v || !v.lesson.steps.length) return;
    const st = Board.stateAt(v.lesson, v.tls, step, t, overrides);
    v.state = st;
    Board.renderFrame(v, st);
    placePen(v);
    placeStepNums(v);
    syncVars(st.vars);
    const tl = v.tls[step];
    if (tl && words.length) {
      // recorded narration knows when each word is said; otherwise words light up evenly
      const nl = tl.wt && tl.wt.length === words.length ? tl.wt.filter(s => s <= t + 0.05).length : Math.ceil(clamp01((t - 0.15) / (tl.dur * 0.8)) * words.length);
      const seg = dotsEl.querySelector('span.on');
      if (seg) seg.style.setProperty('--p', clamp01(t / tl.dur).toFixed(3));
      if (nl !== lit) { lit = nl; words.forEach((w, j) => w.classList.toggle('lit', j < nl)); showChunk(+words[Math.min(nl, words.length - 1)].dataset.c); }
    }
  }

  /* ---------- playback ---------- */
  function onStepStart() {
    hideStatus(); showNext(false); setCaption(); buildDots(); speak(); maybePrefetch(); updVoice();
    if (step === 1) coach('mark', $('#markBtn'), "Don't get something? Press ✎ (or M) and circle it on the board.");
    if (step === 2) coach('hover', $('#cap'), 'Hover over anything on the board, then click it to ask about it.');
  }
  /* what next: when a lesson ends, the obvious next moves, one tap each */
  const nextBar = $('#nextBar');
  function showNext(on) { nextBar.hidden = !on; cap.classList.toggle('done', on); }
  nextBar.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    showNext(false);
    if (b.dataset.next) askClaude(b.dataset.next);
    else if (b.dataset.act === 'quiz') $('#quizBtn').click();
    else { goHome(); setTimeout(() => input.focus(), 300); }
  };
  // the step's spoken text, with any {{live}} values filled in from where the step ends
  function stepText() {
    const v = views[active], tl = v && v.tls[step];
    return tl ? Board.live(tl.text, Board.stateAt(v.lesson, v.tls, step, Infinity, null).vars) : '';
  }
  // subtitles: the narration shows a phrase at a time (a sentence, or part of a long one), so it never runs past two lines
  /* step numbers: a small ① ② ③ by the first thing each step drew; click one to replay that step */
  let numAt = 0;
  function placeStepNums(v) {
    if (v.lesson.showcase) return;   // a prebuilt scene is one drawing, not separate objects
    const now = performance.now();
    if (now - numAt < 200) return;
    numAt = now;
    let g = v.g.querySelector(':scope > .stepnums');
    if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'stepnums'); v.g.appendChild(g); }
    const marks = [];
    for (let j = 0; j <= step && j < v.lesson.steps.length; j++) {
      const a = v.lesson.steps[j].actions.find(x => x.op === 'create' && x.obj && x.obj.type !== 'axes');
      const el = a && v.g.querySelector(`.obj[data-id="${CSS.escape(a.obj.id)}"]`);
      if (!el) continue;
      let b;
      const card = el.querySelector('.in');   // text cards: their box, not the space they were given
      if (card) {
        const r = card.getBoundingClientRect(), m = v.g.getScreenCTM();
        if (!r.width || !m) continue;
        const p = new DOMPoint(r.left, r.top).matrixTransform(m.inverse());
        b = { x: p.x, y: p.y, width: r.width, height: r.height };
      } else {
        try { b = el.getBBox(); } catch { continue; }
      }
      if (!b.width && !b.height) continue;
      marks.push(`<g class="stepnum${j === step ? ' on' : ''}" data-stepnum="${j}" transform="translate(${(b.x - 11).toFixed(1)} ${(b.y - 11).toFixed(1)})"><circle r="10"/><text y="4">${j + 1}</text></g>`);
    }
    const html = marks.join('');
    if (g.innerHTML !== html) g.innerHTML = html;
  }
  /* the teacher's pen: it sits at the tip of whichever line is being drawn right now */
  const pen = document.createElement('div');
  pen.className = 'pen';
  pen.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 21l1.2-4.6L16.6 4a2.1 2.1 0 0 1 3 3L7.2 19.4Z" fill="#EDEDEF" stroke="#0A0A0C" stroke-width="1.3" stroke-linejoin="round"/><path d="M3 21l1.2-4.6 3 3Z" fill="#FF7A5C"/></svg>';
  main.appendChild(pen);
  function placePen(v) {
    let el = null;
    if (playing) for (const n of v.g.querySelectorAll('[stroke-dashoffset]')) if (+n.getAttribute('stroke-dashoffset') > 0.002) el = n;
    const m = el && el.getScreenCTM();
    if (!m) { pen.classList.remove('show'); return; }
    const p = el.getPointAtLength((1 - +el.getAttribute('stroke-dashoffset')) * el.getTotalLength()), r = main.getBoundingClientRect();
    pen.style.transform = `translate(${m.a * p.x + m.c * p.y + m.e - r.left}px, ${m.b * p.x + m.d * p.y + m.f - r.top}px)`;
    pen.classList.add('show');
  }
  function setCaption() {
    const text = stepText();
    capText.innerHTML = ''; lit = -1; chunk = -1;
    let c = 0, len = 0;
    words = text ? text.split(' ').map((w, j) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = (j ? ' ' : '') + w; s.dataset.c = c;
      len += w.length + 1;
      if (/[.!?।]["')\]]*$/.test(w) || (len > 90 && /[,;:]$/.test(w)) || len > 130) { c++; len = 0; }
      capText.appendChild(s); return s;
    }) : [];
    showChunk(0);
  }
  function showChunk(k) { if (k === chunk) return; chunk = k; for (const w of words) w.classList.toggle('off', +w.dataset.c !== k); }
  function speak() {
    hush();
    const sv = views[active];
    if (sv && sv.lesson.showcase) { if (playing && settings.showAudio !== false) playShowAudio(sv, step, 0); return; }
    const text = stepText();
    if (hasVoice && settings.voice && playing && text) say(text);
  }
  // one dot per step across every part of the lesson (each follow-up is a part), so earlier parts stay reachable
  function buildDots() {
    if (!views[active]) return;
    let h = '';
    views.forEach((v, f) => {
      if (f) h += '<i class="sep"></i>';
      for (let j = 0; j < v.lesson.steps.length; j++) {
        const c = f < active || (f === active && j < step) ? 'done' : f === active && j === step ? 'on' : '';
        h += `<span class="${c}" data-frame="${f}" data-step="${j}" title="${views.length > 1 ? `Part ${f + 1}, step ${j + 1}` : `Step ${j + 1}`}"></span>`;
      }
      if (busy && f === genIdx) h += '<span class="wait" title="Drawing…"></span>';
    });
    dotsEl.innerHTML = h;
    $('#overviewBtn').hidden = views.length < 2;
  }
  function goTo(f, i, play = playing) {
    if (f !== active) selectFrame(f, false);
    goStep(i, play);
  }
  const hasPart = f => views[f] && views[f].lesson.steps.length;
  function goStep(i, play = playing) {
    const v = views[active];
    if (!v || !v.lesson.steps.length) return;
    step = Math.max(0, Math.min(v.lesson.steps.length - 1, i)); t = 0; ended = false; overrides = {}; playing = play; quizHold = false;
    onStepStart(); updPlay();
  }
  // a quiz on this step that the student hasn't answered: the lesson waits for it
  const openQuiz = () => {
    const v = views[active];
    return v && v.lesson.steps[step] && v.lesson.steps[step].actions.some(a => a.op === 'create' && a.obj.type === 'quiz' && !v.quiz.has(a.obj.id));
  };
  let quizHold = false;
  function tick(dt) {
    const v = views[active];
    if (!playing || !v) return;
    const tl = v.tls[step];
    if (!tl) return;
    t += dt * (settings.speed || 1) / 1000;
    if (t < tl.dur) return;
    if (openQuiz()) { t = tl.dur; quizHold = true; playing = false; updPlay(); showStatus('Pick an answer to continue'); return; }
    if (step + 1 < v.tls.length) { step++; t = 0; onStepStart(); }
    else if (busy && active === genIdx) { t = tl.dur; showStatus('Drawing the next step…'); }
    else if (hasPart(active + 1)) goTo(active + 1, 0, true);   // play on into the next part
    else {
      t = tl.dur; playing = false; ended = true; updPlay();
      if (nextSection(current) >= 0) { showStatus('Preparing the next section…'); maybePrefetch(); }   // a course carries on by itself
      else if (!busy) showNext(true);
    }
  }
  function togglePlay() {
    const v = views[active];
    if (!v || !v.lesson.steps.length) return;
    if (ended) goStep(0, true);
    else {
      playing = !playing;
      if (playing) {
        overrides = {};
        if (v.lesson.showcase && settings.showAudio !== false) playShowAudio(v, step, t);   // pick the recording up where it paused
      } else hush();
    }
    updPlay(); wake();
    if (!playing && (settings.tips || 0) < 3) {   // the first few pauses: remind them how to ask about anything
      settings.tips = (settings.tips || 0) + 1; saveSettings();
      toast("Stuck on something? Press ✎ (or M) and circle it, or click anything on the board.");
    }
  }
  const prev = () => t <= 1.5 && step === 0 && hasPart(active - 1) ? goTo(active - 1, views[active - 1].lesson.steps.length - 1) : goStep(t > 1.5 ? step : step - 1);
  const next = () => { const v = views[active]; if (v && step < v.lesson.steps.length - 1) goStep(step + 1); else if (hasPart(active + 1)) goTo(active + 1, 0); };
  const updPlay = () => { $('#play').innerHTML = playing ? PAUSE : PLAY; };
  // the voice button: a prebuilt lesson's recording, or the browser voice for live lessons
  const showNow = () => { const v = views[active]; return !!(mode === 'lesson' && v && v.lesson.showcase); };
  const voiceOn = () => showNow() ? settings.showAudio !== false : settings.voice;
  const updVoice = () => { const b = $('#voice'); if (b) b.classList.toggle('on', voiceOn()); if (!voiceOn()) hush(); };
  dotsEl.onclick = e => { const d = e.target.closest('[data-step]'); if (d) goTo(+d.dataset.frame, +d.dataset.step, true); };
  $('#play').onclick = togglePlay;
  $('#prev').onclick = prev;
  $('#next').onclick = next;
  function answerQuiz(id, pick) {
    const v = views[active], o = v && v.state && v.state.objs.get(id);
    if (!o || v.quiz.has(id)) return;
    v.quiz.set(id, pick);
    const q = o.obj, right = pick === q.answer;
    const msg = (right ? 'Correct! ' : `Not quite. The answer is ${'ABCDE'[q.answer]}. `) + (q.explain || '');
    hideStatus(); hush();
    words = []; capText.innerHTML = `<span class="w lit">${esc(msg)}</span>`;
    if (hasVoice && settings.voice) say(msg);
    if (quizHold) {   // carry on once they've had time to read why
      quizHold = false;
      const at = step, part = active;
      setTimeout(() => {
        if (mode !== 'lesson' || playing || step !== at || active !== part) return;
        if (step + 1 < views[active].lesson.steps.length) goStep(step + 1, true);
        else if (hasPart(active + 1)) goTo(active + 1, 0, true);
        else if (!busy && nextSection(current) < 0) { ended = true; updPlay(); showNext(true); }   // the quiz was the last thing: what next?
      }, Math.max(3500, msg.split(' ').length / 2.6 * 1000));
    }
  }
  $('#cc').onclick = e => { cap.classList.toggle('off'); e.currentTarget.classList.toggle('on'); };
  // playback speed: drawing and narration together
  const SPEEDS = [0.75, 1, 1.25, 1.5];
  const updSpeed = () => { $('#speedBtn').textContent = (settings.speed || 1) + '×'; };
  $('#speedBtn').onclick = () => {
    settings.speed = SPEEDS[(SPEEDS.indexOf(settings.speed || 1) + 1) % SPEEDS.length]; saveSettings(); updSpeed();
    if (showAud) showAud.playbackRate = settings.speed; else if (playing) speak();
  };
  updSpeed();
  // presentation mode (F): full screen, just the board and the words
  function setPresent(on) {
    app.classList.toggle('present', on); $('#presentBtn').classList.toggle('on', on);
    if (on) { setSidebar(false, false); if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setTimeout(layout, 120);
  }
  $('#presentBtn').onclick = () => setPresent(!app.classList.contains('present'));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && app.classList.contains('present')) setPresent(false); });
  if (!hasVoice) $('#voice').remove();
  else $('#voice').onclick = () => {
    if (showNow()) settings.showAudio = !(settings.showAudio !== false); else settings.voice = !settings.voice;
    saveSettings(); updVoice();
    if (voiceOn() && playing) { const v = views[active]; if (showNow()) playShowAudio(v, step, t); else speak(); }
  };

  let idleT;
  function wake() {
    player.classList.remove('idle'); clearTimeout(idleT);
    idleT = setTimeout(() => { if (mode === 'lesson' && playing) player.classList.add('idle'); }, 2400);
  }
  addEventListener('pointermove', wake);

  /* ---------- sliders: drag any var after (or during) a lesson ---------- */
  let dragVar = null;
  function renderVars() {
    const v = views[active], vs = v ? v.lesson.vars.filter(x => x.slider) : [];
    varsEl.hidden = !vs.length || mode !== 'lesson';
    varsEl.innerHTML = vs.map(x => `<label><span>${esc(x.label)}</span><input type="range" data-var="${x.name}" min="${x.min}" max="${x.max}" step="${(x.max - x.min) / 400}" value="${x.value}"><output data-out="${x.name}"></output></label>`).join('');
  }
  varsEl.addEventListener('input', e => {
    const n = e.target.dataset.var;
    if (!n) return;
    overrides[n] = +e.target.value;
    if (playing) { playing = false; hush(); updPlay(); }
  });
  varsEl.addEventListener('pointerdown', e => { if (e.target.dataset.var) dragVar = e.target.dataset.var; });
  addEventListener('pointerup', () => { dragVar = null; });
  function syncVars(vals) {
    if (varsEl.hidden) return;
    for (const inp of varsEl.querySelectorAll('input')) {
      const n = inp.dataset.var;
      if (!(n in vals)) continue;
      if (n !== dragVar) inp.value = vals[n];
      inp.nextElementSibling.textContent = (+vals[n]).toFixed(2);
    }
  }

  /* ---------- status line while Claude plans ---------- */
  function showStatus(text) { statusEl.hidden = false; statusText.textContent = text; }
  function hideStatus() { statusEl.hidden = true; thinkEl.textContent = ''; }
  function cancelGeneration() { if (abortRef.abort) { abortRef.cancelled = true; abortRef.abort(); } }
  // Stop: the student changed their mind; the request is dropped and the server stops Claude, so nothing more is billed
  const stopBtn = $('#stopBtn');
  stopBtn.onclick = cancelGeneration;
  async function askClaude(question, opts = {}) {
    question = (question || '').trim();
    if (!question) { input.focus(); return; }
    // a new question (not a follow-up) that a saved or prebuilt lesson already answers opens it straight away: no model call, no key needed
    const fresh = !opts.background && opts.course == null && !opts.images && !opts.mark && !opts.quiz && !opts.clicked && (opts.fresh || mode !== 'lesson' || !current);
    const hit = fresh && !opts.noSaved && savedFor(question);
    if (hit) { openSaved(hit.rec, question, hit.exact); return; }
    const pre = fresh && window.Showcase && Showcase.match(question);
    if (pre) { openShowcase(pre, question); return; }
    if (!settings.apiKey && !server.user) {
      if (server.on) openAccount('Sign in to start learning.');
      else openSettings('Add your API key (Anthropic, Groq or Gemini) to start generating lessons. It stays in this browser.');
      return;
    }
    if (busy) {
      if (!bgRun || opts.background) { toast('Still drawing the current lesson. One moment.'); return; }
      cancelGeneration(); await bgRun;   // the student's own question comes before preparing the next section
    }
    AI.setProxy(viaServer() ? '/api/ai' : null);
    // different words, maybe the same meaning: Claude Haiku checks the saved lessons (a few tokens) before a whole new lesson is made
    if (fresh && !opts.noSaved && (viaServer() || AI.providerOf(settings.apiKey) === 'anthropic')) {
      // only lessons in the question's own language (Bangla script or not): a Bangla question doesn't get an English lesson
      const bn = s => /[\u0980-\u09FF]/.test(s);
      const saved = lessons.filter(r => r.saved && r.frames.length && !r.doc && bn(r.frames[0].question) === bn(question)).slice(0, 40);
      if (saved.length) {
        const before = current, ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000);
        showStatus('Checking your saved lessons…');
        const i = await AI.matchSaved(question, saved.map(r => `${r.frames[0].question} (titled "${r.title}")`), settings.apiKey, ctrl.signal).catch(() => -1);
        clearTimeout(timer); hideStatus();
        if (current !== before) return;   // they moved on meanwhile
        if (i >= 0) { openSaved(saved[i], question, false); return; }
      }
    }
    // a course part: one section of the student's document, with its text (and page images, for models that see)
    let doc = null;
    if (opts.course != null) {
      const asked = current;
      try { doc = await courseRequest(asked, opts.course); } catch { if (!opts.background) toast("Couldn't read that part of the document."); return; }
      if (doc.error) { toast(doc.error); return; }
      if (current !== asked || busy) return;   // they moved on while it was being read
      if (!opts.background) closeReader();
    }
    if (!opts.background) { input.value = ''; input.blur(); closeAsk(false); hush(); closeDrawer(); setInking(false); showNext(false); }
    abortRef.abort = null;
    const followUp = !opts.fresh && current && (mode === 'lesson' || doc);
    const prevFrame = followUp && !doc && views[active] ? current.frames[active] : null;
    if (!followUp) {
      if (mode === 'lesson') { framesG.innerHTML = ''; views = []; }
      current = { id: uid(), title: question.slice(0, 90), createdAt: Date.now(), pinned: false, frames: [] };
      lessons.unshift(current); mode = 'lesson'; revealHistory();
      framesG.innerHTML = ''; views = [];
      showLessonUI(true); titleEl.textContent = current.title;
    } else if (mode !== 'lesson') {   // first question on a document: open its board
      mode = 'lesson'; mountFrames(); showLessonUI(true); titleEl.textContent = current.title;
    }
    const rec = current;
    const frame = { question, pending: true, lesson: { title: question, mode: 'visual', view: { x: [-5, 5], y: [-3, 3], equal: false }, vars: [], steps: [] },
      ...(doc ? { section: opts.course } : {}) };
    rec.frames.push(frame);
    const idx = rec.frames.length - 1;
    const view = Board.createView(framesG, frame.lesson, frameX(idx), FY0);
    views.push(view);
    if (opts.background) view.g.classList.add('dim');
    updDocBtn();
    let extra = '';
    if (prevFrame) {
      const parts = rec.frames.filter(f => f !== frame && f.lesson.steps.length);
      const quizzes = parts.reduce((n, f) => n + f.lesson.steps.reduce((m, s) => m + s.actions.filter(a => a.op === 'create' && a.obj.type === 'quiz').length, 0), 0);
      extra = `Session so far: ${parts.length} part(s) taught, ${quizzes} quiz question(s) given.`;
      if (opts.quiz) {
        const asked = parts.flatMap(f => f.lesson.steps.flatMap(s => s.actions)).filter(a => a.op === 'create' && a.obj.type === 'quiz').map(a => a.obj.q);
        extra += ' What the parts taught: ' + parts.map(f => `"${f.lesson.title}": ` +
          f.lesson.steps.map(s => s.narration.replace(/\{\w+\}/g, '')).join(' ')).join(' | ').slice(0, 5000) +
          (asked.length ? `\nAlready asked (don't repeat): ${asked.join(' | ')}` : '');
      }
      if (opts.mark) extra += '\n' + markContext(opts.mark);
    }
    view.g.classList.add('pending');
    busy = true; genIdx = idx; bar.classList.add('busy'); abortRef.cancelled = false;
    if (!opts.background) stopBtn.hidden = false;
    if (!opts.background) { selectFrame(idx, false); showStatus('Planning the lesson…'); words = []; capText.innerHTML = ''; }
    else buildDots();
    renderSidebar();
    let ctx = null;
    const dropped = [];   // what the board couldn't draw, for the repair round
    const here = () => current === rec && active === idx;
    try {
      const res = await AI.generate({
        apiKey: settings.apiKey, model: settings.model, question, abortRef, images: (doc && doc.images) || opts.images || null,
        check: settings.check && AI.providerOf(settings.apiKey || 'sk-ant') === 'anthropic' && (AI.MODELS.find(m => m.id === settings.model) || {}).provider === 'anthropic',
        onTool: () => { if (here() && !view.lesson.steps.length) showStatus('Checking the maths…'); },
        context: doc ? doc.context : prevFrame ? AI.followUpContext(prevFrame.lesson, opts.clicked, extra)
          : opts.images ? 'The student drew the attached sketch on the board and is asking about it. Read the drawing carefully, say what you see, and teach from it.' : '',
        onHeader: h => {
          const hdr = Board.validateHeader(h);
          frame.lesson = { ...hdr, steps: [] };
          Board.setLesson(view, frame.lesson);
          ctx = Board.makeCtx(hdr);
          if (idx === 0 && !rec.doc) { rec.title = hdr.title; if (current === rec) titleEl.textContent = hdr.title; renderSidebar(); }
          if (here()) renderVars();
        },
        onStep: raw => {
          if (!ctx) return;
          const { step: s, problems } = Board.validateStep(raw, ctx);
          if (problems.length) { console.warn('Skipped invalid parts of a step:', problems); dropped.push(...problems); }
          if (!s) return;
          Board.addStep(view, s);
          if (view.lesson.steps.length === 1) view.g.classList.remove('pending');
          if (current !== rec) return;
          if (here()) { if (view.lesson.steps.length === 1) { step = 0; t = 0; ended = false; playing = true; onStepStart(); updPlay(); } else buildDots(); }
          else if (opts.background && view.lesson.steps.length === 1 && ended && active === idx - 1) goTo(idx, 0, true);   // they finished and were waiting
          else buildDots();
        },
        onReset: () => {   // a fallback model took over: it starts the lesson again
          ctx = null; frame.lesson = { ...frame.lesson, steps: [] };
          Board.setLesson(view, frame.lesson); view.g.classList.add('pending');
          if (here()) { step = 0; t = 0; playing = false; words = []; capText.innerHTML = ''; showStatus('Switching to a backup model…'); }
        },
      });
      if (!view.lesson.steps.length) throw new Error(res.stopReason === 'refusal' ? 'refusal' : res.stopReason === 'max_tokens' ? 'cut' : 'empty');
      if (res.stopReason === 'refusal') toast('Claude stopped partway through this lesson.');
      if (dropped.length) {   // one repair round; keep the fix only if the board can draw more of it
        if (here()) showStatus('Fixing a drawing…');
        try {
          const fixed = await AI.repair({ apiKey: settings.apiKey, model: settings.model, question, lesson: frame.lesson, problems: dropped });
          if (fixed) {
            const h = Board.validateHeader(fixed), c2 = Board.makeCtx(h), steps = [];
            let left = 0;
            for (const s of fixed.steps || []) { const r = Board.validateStep(s, c2); left += r.problems.length; if (r.step) steps.push(r.step); }
            if (steps.length && left < dropped.length) {
              frame.lesson = { ...h, steps };
              Board.setLesson(view, frame.lesson);
              if (here()) { step = Math.min(step, steps.length - 1); t = 0; ended = false; onStepStart(); }
            }
          }
        } catch (e) { console.warn('Repair skipped:', e.message); }   // best effort: the original lesson stays
      }
    } catch (e) {
      const msg = abortRef.cancelled ? (opts.background ? '' : view.lesson.steps.length ? 'Stopped. What was drawn so far is kept.' : 'Stopped.')
        : e.message === 'refusal' ? 'Claude declined this question. Try rephrasing it.'
        : e.message === 'cut' ? 'That lesson ran too long and was cut off. Try a narrower question.'
          : e.message === 'empty' ? "Claude didn't return a lesson I could draw. Try rephrasing."
            : AI.friendlyError(e);
      if (msg && (!opts.background || ended)) toast(msg);   // a background part's failure matters only to a student who's waiting
    } finally {
      frame.pending = false; busy = false; genIdx = -1; stopBtn.hidden = true;
      bar.classList.remove('busy'); view.g.classList.remove('pending');
      if (!view.lesson.steps.length || (opts.background && abortRef.cancelled)) removeFrame(rec, frame);   // a half-prepared part goes
      else {
        if (opts.mark) { opts.mark.answer = rec.frames.indexOf(frame); if (current === rec) views.forEach((v, i) => renderMarks(i)); }   // its pin now leads here
        if (here()) { hideStatus(); buildDots(); } else if (current === rec) buildDots();
      }
      updDocBtn(); saveLessons(); renderSidebar();
    }
  }
  /* ---------- saved lessons: kept exactly as shown and replayed from storage, never re-asked ---------- */
  // a saved lesson answers its question again even reworded: Similar.score compares the meaningful words (no model call)
  const savedFor = q => {
    let best = null, top = 0;
    for (const r of lessons) if (r.saved && r.frames.length) {
      const s = Math.max(Similar.score(q, r.frames[0].question), Similar.score(q, r.title));
      if (s > top) { top = s; best = r; }
    }
    if (top < 0.8) return null;
    const n = Similar.norm(q);
    return { rec: best, exact: n === Similar.norm(best.frames[0].question) || n === Similar.norm(best.title) };
  };
  function openSaved(rec, question, exact) {
    input.value = ''; input.blur(); closeDrawer(); if (current === rec) current = null; openLesson(rec);
    // reworded: say which lesson opened, and offer a new one from the AI instead
    if (!exact) toast(`Opened your saved lesson “${rec.title}”.`, { label: 'Ask the AI instead', run: () => askClaude(question, { fresh: true, noSaved: true }) });
  }
  $('#saveBtn').onclick = () => {
    if (!current) return;
    current.saved = !current.saved;
    saveLessons(); renderSidebar();
    toast(current.saved ? 'Saved. It replays exactly as shown, and asking the same question opens it without the AI.' : 'Removed from saved.');
  };

  /* ---------- prebuilt lessons: hand-made animations with recorded narration ---------- */
  function openShowcase(def, question) {
    const lang = settings.lang === 'bn' ? 'bn' : 'en';
    if (busy) cancelGeneration();
    input.value = ''; input.blur(); closeDrawer();
    // asked before in this language: reopen that board rather than adding another
    let rec = lessons.find(r => r.frames.length === 1 && r.frames[0].lesson && r.frames[0].lesson.showcase === def.id && (r.frames[0].lesson.lang || 'en') === lang);
    if (rec) { lessons = [rec, ...lessons.filter(r => r !== rec)]; if (current === rec) { current = null; } }
    else {
      const lesson = Showcase.build(def.id, lang);
      if (!lesson) return;
      rec = { id: uid(), title: lesson.title, createdAt: Date.now(), pinned: false, frames: [{ question: question || lesson.title, lesson }] };
      lessons.unshift(rec); revealHistory();
    }
    saveLessons(); renderSidebar();
    openLesson(rec);
  }
  function playShowAudio(v, i, at) {
    const url = Showcase.audioUrl(v.lesson.showcase, v.lesson.lang || 'en', i);
    if (!url) { const text = stepText(); if (hasVoice && text) say(text); return; }   // no recording: the browser voice reads it
    if (showAud) showAud.pause();
    showAud = new Audio(url);
    showAud.playbackRate = settings.speed || 1;
    showAud.addEventListener('loadedmetadata', () => { if (at > 0.2 && isFinite(at)) showAud.currentTime = Math.min(at, showAud.duration || at); }, { once: true });
    showAud.play().catch(() => {});
  }
  function removeFrame(rec, frame) {
    const i = rec.frames.indexOf(frame);
    if (i < 0) return;
    rec.frames.splice(i, 1);
    if (!rec.frames.length && !rec.doc) lessons = lessons.filter(r => r !== rec);
    if (current !== rec) return;
    const v = views.splice(i, 1)[0];
    if (v) v.g.remove();
    if (!rec.frames.length) { goHome(); if (rec.doc) openLesson(rec); }   // a document goes back to its reader
    else if (active === i || active >= views.length) selectFrame(rec.frames.length - 1, false);
    else { if (active > i) active--; buildDots(); }   // a part they weren't watching: stay where they are
  }

  bar.addEventListener('submit', e => {
    e.preventDefault();
    if (sketching) askSketch(); else askClaude(input.value);
    dock.classList.remove('open');
  });
  /* draw your question: a sketch pad over the board; the drawing goes to Claude as a picture */
  const sketchEl = $('#sketch'), sketchCtx = sketchEl.getContext('2d');
  let sketching = false, sketchInk = false, sketchPt = null;
  function setSketch(on) {
    sketching = on; sketchEl.hidden = !on; $('#sketchBar').hidden = !on; main.classList.toggle('sketching', on);
    $('#sketchBtn').classList.toggle('on', on);
    if (on) {
      if (mode === 'lesson') goHome();
      const dpr = devicePixelRatio || 1;
      sketchEl.width = main.clientWidth * dpr; sketchEl.height = main.clientHeight * dpr;
      sketchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sketchCtx.lineCap = sketchCtx.lineJoin = 'round'; sketchCtx.lineWidth = 3; sketchCtx.strokeStyle = '#EDEDEF';
      sketchInk = false; input.placeholder = 'What do you want to know about your drawing?';
    } else input.placeholder = mode === 'lesson' ? 'Ask a follow-up, or click anything on the board…' : 'What do you want to understand?';
  }
  $('#sketchBtn').onclick = () => setSketch(!sketching);
  /* ask by voice: the browser's own speech recognition (Chrome and Edge send the audio to their speech service) */
  {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('#micBtn');
    if (!SR) mic.remove();
    else {
      let rec = null;
      mic.onclick = () => {
        if (rec) { rec.stop(); return; }
        rec = new SR();
        rec.lang = settings.lang === 'bn' ? 'bn-BD' : 'en-US'; rec.interimResults = true;
        const before = input.value, ph = input.placeholder;
        mic.classList.add('on'); input.placeholder = settings.lang === 'bn' ? 'শুনছি…' : 'Listening…';
        rec.onresult = e => { input.value = [...e.results].map(r => r[0].transcript).join(''); };
        rec.onerror = e => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Allow the microphone to ask by voice.');
          else if (e.error !== 'no-speech' && e.error !== 'aborted') toast("Couldn't hear that. Try again.");
        };
        rec.onend = () => {
          mic.classList.remove('on'); input.placeholder = ph; rec = null;
          if (input.value.trim() && input.value !== before) bar.requestSubmit();   // spoken question: ask it straight away
        };
        rec.start();
      };
    }
  }
  $('#sketchCancel').onclick = () => setSketch(false);
  $('#sketchClear').onclick = () => { sketchCtx.clearRect(0, 0, sketchEl.width, sketchEl.height); sketchInk = false; };
  sketchEl.addEventListener('pointerdown', e => { sketchEl.setPointerCapture(e.pointerId); sketchPt = [e.offsetX, e.offsetY]; });
  sketchEl.addEventListener('pointermove', e => {
    if (!sketchPt) return;
    sketchCtx.beginPath(); sketchCtx.moveTo(...sketchPt); sketchCtx.lineTo(e.offsetX, e.offsetY); sketchCtx.stroke();
    sketchPt = [e.offsetX, e.offsetY]; sketchInk = true;
  });
  for (const ev of ['pointerup', 'pointercancel']) sketchEl.addEventListener(ev, () => { sketchPt = null; });
  function askSketch() {
    if (!sketchInk) { toast('Draw something first, then ask about it.'); return; }
    if (!AI.seesImages(settings.model)) { toast("This model can't see drawings. Pick a Claude or Gemini model in Settings."); return; }
    // the drawing, on the board's dark ground, at most 1200 px wide
    const k = Math.min(1, 1200 / sketchEl.width), out = document.createElement('canvas');
    out.width = Math.round(sketchEl.width * k); out.height = Math.round(sketchEl.height * k);
    const g = out.getContext('2d');
    g.fillStyle = '#0A0A0C'; g.fillRect(0, 0, out.width, out.height); g.drawImage(sketchEl, 0, 0, out.width, out.height);
    const q = input.value.trim() || 'Explain what I drew.';
    setSketch(false);
    askClaude(q, { fresh: true, images: [out.toDataURL('image/png')] });
  }
  // in a lesson the question box is tucked away: "Ask" (or /) brings it up, and it tucks back when left empty
  const openBar = () => { dock.classList.add('open'); input.focus(); };
  $('#askOpen').onclick = openBar;
  input.addEventListener('blur', () => setTimeout(() => {
    if (!input.value.trim() && !dock.contains(document.activeElement) && menu.hidden) dock.classList.remove('open');
  }, 200));
  chips.querySelectorAll('button').forEach(b => b.addEventListener('click', () => askClaude(b.textContent, { fresh: true })));

  /* ---------- click-to-ask: click any object, ask about it ---------- */
  const NAMES = { axes: 'axes', plot: 'curve', point: 'point', segment: 'line', circle: 'circle', polygon: 'shape', text: 'text', tangent: 'tangent line', area: 'shaded area', arrow: 'arrow', code: 'code', cells: 'list', curve: 'shape', angle: 'angle', table: 'table', callout: 'label', bars: 'chart', quiz: 'question' };
  let askT = null, wasPlaying = false;   // what the ask box is about: { obj } | { mark, frame } | { mark, doc }
  framesG.addEventListener('pointerdown', e => {
    const fr = e.target.closest('.frame');
    if (!fr || mode !== 'lesson') return;
    const i = views.findIndex(v => v.g === fr);
    if (i < 0) return;
    if (overview) { e.stopPropagation(); if (i !== active) selectFrame(i, false); else setOverview(false); return; }   // pick a part to zoom into
    const sn = e.target.closest('[data-stepnum]');
    if (sn && i === active) { e.stopPropagation(); goStep(+sn.dataset.stepnum, true); return; }
    const pin = e.target.closest('[data-doubt]');
    if (pin) { e.stopPropagation(); openDoubt(i, +pin.dataset.doubt, e.clientX, e.clientY); return; }
    if (i !== active) { e.stopPropagation(); selectFrame(i, false); return; }
    const opt = e.target.closest('[data-opt]');
    if (opt) { e.stopPropagation(); answerQuiz(opt.dataset.quiz, +opt.dataset.opt); return; }
    const part = e.target.closest('[data-ask]');   // a labelled part of a prebuilt scene
    if (part) { e.stopPropagation(); openAsk({ obj: { type: 'part', id: part.dataset.ask, label: part.dataset.ask } }, e.clientX, e.clientY); return; }
    const objEl = e.target.closest('.obj'), v = views[i];
    const o = objEl && v.state && v.state.objs.get(objEl.dataset.id);
    if (!o || o.obj.type === 'axes' || o.obj.type === 'quiz') return;
    e.stopPropagation();
    openAsk({ obj: o.obj }, e.clientX, e.clientY);
  });
  // hover to ask: anything you can ask about lights up, with a hint by the pointer
  const hoverTip = document.createElement('div');
  hoverTip.className = 'hover-tip'; hoverTip.textContent = 'Click to ask about this';
  main.appendChild(hoverTip);
  let hovObj = null;
  const unhover = () => { if (hovObj) hovObj.classList.remove('hov'); hovObj = null; hoverTip.classList.remove('show'); };
  framesG.addEventListener('pointermove', e => {
    const fr = e.target.closest('.frame'), live = mode === 'lesson' && !inking && !overview && fr && !fr.classList.contains('dim');
    const part = live && e.target.closest('[data-ask]'), objEl = live && !part && e.target.closest('.obj');
    const v = objEl && views[active], o = v && v.state && v.state.objs.get(objEl.dataset.id);
    const target = part || (o && o.obj.type !== 'axes' && o.obj.type !== 'quiz' ? objEl : null);
    if (!target) { unhover(); return; }
    if (hovObj !== target) { unhover(); hovObj = target; target.classList.add('hov'); hoverTip.textContent = part ? `Ask about ${part.dataset.ask}` : 'Click to ask about this'; }
    const r = main.getBoundingClientRect();
    hoverTip.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 18}px)`;
    hoverTip.classList.add('show');
  });
  framesG.addEventListener('pointerleave', unhover);
  const askPin = $('#askPin');
  const dropTempMark = () => { if (askT && askT.temp && askT.el) askT.el.remove(); };
  function openAsk(target, x, y) {
    if (busy) { toast('Still drawing. Ask again in a moment.'); if (target.temp && target.el) target.el.remove(); return; }
    if (!askEl.classList.contains('show')) wasPlaying = playing; else dropTempMark();
    playing = false; updPlay(); hush();
    askT = target;
    const v = views[active], obj = target.obj;
    if (obj && v) {
      v.objsG.querySelectorAll('.sel').forEach(n => n.classList.remove('sel'));
      const c = v.cache.get(obj.id);
      if (c) c.g.classList.add('sel');
      v.objsG.classList.add('dimmed');
    }
    askLbl.textContent = obj ? (obj.label ? obj.label.replace(/\$/g, '') : NAMES[obj.type]) : target.temp ? 'Your mark' : 'Pinned doubt';
    askInput.value = target.mark ? target.mark.q || '' : '';
    askInput.placeholder = target.mark ? "What's confusing here?" : 'Ask about this…';
    askPin.hidden = !target.temp;
    askEl.style.left = Math.max(12, Math.min(x + 16, innerWidth - askEl.offsetWidth - 12)) + 'px';
    askEl.style.top = Math.max(12, Math.min(y - 64, innerHeight - 60)) + 'px';
    askEl.classList.add('show');
    setTimeout(() => askInput.focus(), 50);
  }
  function closeAsk(resume = true) {
    if (!askEl.classList.contains('show')) return;
    askEl.classList.remove('show'); askInput.blur();
    dropTempMark();
    for (const v of views) { v.objsG.classList.remove('dimmed'); v.objsG.querySelectorAll('.sel').forEach(n => n.classList.remove('sel')); }
    if (resume && wasPlaying) { playing = true; updPlay(); }
  }
  svg.addEventListener('pointerdown', () => closeAsk());
  askEl.addEventListener('submit', e => {
    e.preventDefault();
    const q = askInput.value.trim();
    if (!q) return;
    const t = askT;
    if (t.mark) keepMark(t, q);
    closeAsk(false);
    if (t.obj) askClaude(q, { clicked: t.obj });
    else if (t.doc) tutorAsk(t.mark, q);   // explained on the page itself
    else askClaude(q, { mark: t.mark });
  });
  askPin.onclick = () => {
    const t = askT;
    if (!t || !t.mark) return;
    keepMark(t, askInput.value.trim());
    closeAsk();
    toast('Doubt pinned. Click its pin whenever you want to ask it.');
  };

  /* ---------- doubts: draw around what confuses you (on the board or a page), then ask now or pin it for later ---------- */
  const NS = 'http://www.w3.org/2000/svg', f1 = n => Math.round(n * 10) / 10;
  const pathD = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const inkLayer = v => v.ink || (v.ink = v.g.appendChild(document.createElementNS(NS, 'g')));
  const answered = d => d.answer != null || !!d.lesson;   // a board doubt's answer is a part; a page doubt's is its overlay
  const pinSvg = (d, k, r) => `<g class="pin${answered(d) ? ' done' : ''}" data-doubt="${k}" transform="translate(${+d.x || 0} ${+d.y || 0})">` +
    `<title>${esc(d.q || 'Pinned doubt')}</title><circle r="${r}"/><text y="${r * 0.38}" font-size="${r * 1.15}">${answered(d) ? '✓' : '?'}</text></g>`;
  let inking = false, stroke = null;
  function setInking(on) {
    inking = on; main.classList.toggle('inking', on); $('#markBtn').classList.toggle('on', on);
    if (on) { playing = false; hush(); updPlay(); }
  }
  $('#markBtn').onclick = () => { setInking(!inking); if (inking) toast("Circle or underline the part you don't understand."); };
  // a freehand stroke on an SVG surface (a board frame, or a page); done(stroke, lastEvent) when the pointer lifts
  function startStroke(e, surface, layer, done) {
    e.preventDefault(); e.stopPropagation(); closeAsk(false);
    const inv = surface.getScreenCTM().inverse(), at = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(inv); return [p.x, p.y]; };
    const el = layer.appendChild(document.createElementNS(NS, 'path'));
    el.setAttribute('class', 'ink');
    stroke = { pts: [at(e)], at, el, done, last: [e.clientX, e.clientY], r: { x0: e.clientX, x1: e.clientX, y0: e.clientY, y1: e.clientY } };
    el.setAttribute('d', pathD(stroke.pts));
  }
  addEventListener('pointermove', e => {
    if (!stroke || Math.hypot(e.clientX - stroke.last[0], e.clientY - stroke.last[1]) < 3) return;
    stroke.last = [e.clientX, e.clientY];
    const r = stroke.r;
    r.x0 = Math.min(r.x0, e.clientX); r.x1 = Math.max(r.x1, e.clientX); r.y0 = Math.min(r.y0, e.clientY); r.y1 = Math.max(r.y1, e.clientY);
    stroke.pts.push(stroke.at(e));
    stroke.el.setAttribute('d', pathD(stroke.pts));
  });
  addEventListener('pointerup', e => { if (stroke) { const s = stroke; stroke = null; s.done(s, e); } });
  const box = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };

  svg.addEventListener('pointerdown', e => {   // capture: while marking, the board takes ink instead of clicks
    if (!inking || mode !== 'lesson' || e.button > 0) return;
    const v = views[active];
    if (!v || (busy && genIdx === active)) return;
    startStroke(e, v.g, inkLayer(v), (s, ev) => {
      const b = box(s.pts), m = v.m, X = px => f1(m.x0 + px / m.sx), Y = py => f1(m.y0 + (Board.FH - py) / m.sy);
      const narr = v.lesson.steps[step] ? v.lesson.steps[step].narration.replace(/\{\w+\}/g, '') : '';
      const under = objectsUnder(v, s.r);
      const mark = { path: pathD(s.pts), x: f1(b.x1), y: f1(b.y0), q: '', answer: null,
        about: `The student drew on the board at step ${step + 1} ("${narr.slice(0, 220)}") around x ${X(b.x0)} to ${X(b.x1)}, y ${Y(b.y1)} to ${Y(b.y0)} ` +
          `(board coordinates), over: ${under.join(', ') || 'empty space'}. Their doubt is about exactly that part: start from it.` };
      openAsk({ mark, frame: active, temp: true, el: s.el }, ev.clientX, ev.clientY);
    });
  }, true);
  function objectsUnder(v, r) {   // what's on screen inside the drawn mark (cards by their visible box)
    const out = [];
    for (const [id, c] of v.cache) {
      const o = v.state && v.state.objs.get(id), b = (c.g.querySelector('.in') || c.g).getBoundingClientRect();
      if (!o || !(b.width + b.height) || b.left > r.x1 + 6 || b.right < r.x0 - 6 || b.top > r.y1 + 6 || b.bottom < r.y0 - 6) continue;
      const ob = o.obj, txt = ob.label || ob.text || ob.q || '';
      out.push(`${ob.id} (${NAMES[ob.type] || ob.type}${txt ? ': ' + txt.replace(/\s+/g, ' ').slice(0, 60) : ''})`);
    }
    return out.slice(0, 12);
  }
  const markContext = m => m.about || '';
  function keepMark(t, q) {
    const m = t.mark;
    m.q = q;
    if (t.temp) {
      t.temp = false; if (t.el) t.el.remove();
      if (t.doc) reading.rec.doc.doubts.push(m);
      else (current.frames[t.frame].doubts = current.frames[t.frame].doubts || []).push(m);
    }
    if (t.doc) renderPageMarks(m.page); else renderMarks(t.frame);
    saveLessons();
  }
  function renderMarks(i) {
    const v = views[i], f = current && current.frames[i];
    if (v && f) inkLayer(v).innerHTML = (f.doubts || []).map((d, k) => `<path class="ink" d="${esc(d.path)}"/>` + pinSvg(d, k, 11)).join('');
  }
  function openDoubt(i, k, x, y) {
    const d = current.frames[i].doubts[k];
    if (d.answer != null && hasPart(d.answer)) { goTo(d.answer, 0, true); return; }
    if (i !== active) selectFrame(i, false);
    openAsk({ mark: d, frame: i }, x, y);
  }

  /* ---------- documents: PDFs, photos, office files. Read them here, mark what's unclear, get it taught on the page ---------- */
  const idb = (() => {   // the files themselves live in IndexedDB (too big for localStorage); lessons only reference them
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((ok, no) => {
      const r = indexedDB.open('wb', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    }));
    const run = (rw, f) => db().then(d => new Promise((ok, no) => {
      const tx = d.transaction('files', rw ? 'readwrite' : 'readonly'), q = f(tx.objectStore('files'));
      tx.oncomplete = () => ok(q.result); tx.onerror = () => no(tx.error);
    }));
    return { get: k => run(false, s => s.get(k)), put: (k, v) => run(true, s => s.put(v, k)), del: k => run(true, s => s.delete(k)), clear: () => run(true, s => s.clear()) };
  })();
  const docs = new Map();   // rec.id → { pdf | img, n, pages: [Promise<page>] }
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
  let pdfjs = null;
  async function loadPdfJs() {
    if (!pdfjs) { pdfjs = await import(PDFJS + 'pdf.min.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs'; }
    return pdfjs;
  }
  async function openDocData(rec) {
    if (docs.has(rec.id)) return docs.get(rec.id);
    let blob = await idb.get(rec.id).catch(() => null);
    if (!blob && server.user) {   // uploaded on another device
      try { blob = await (await api('GET', '/files/' + encodeURIComponent(rec.id))).blob(); idb.put(rec.id, blob).catch(() => {}); } catch { blob = null; }
    }
    if (!blob) throw new Error('missing');
    const d = await fileData(rec, blob);
    docs.set(rec.id, d);
    return d;
  }
  async function fileData(rec, blob) {
    const d = { pages: [], text: [] };
    if (rec.doc.kind === 'pdf') { d.pdf = await (await loadPdfJs()).getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise; d.n = d.pdf.numPages; }
    else { d.img = await createImageBitmap(blob); d.n = 1; }
    return d;
  }
  // a page's printed text as lines with positions: units where the page is 100 wide, y up from the bottom; h = text size
  function pageText(rec, p) {
    const d = docs.get(rec.id);
    return d.text[p] || (d.text[p] = (async () => {
      if (!d.pdf) return [];
      const pg = await d.pdf.getPage(p + 1), vp1 = pg.getViewport({ scale: 1 }), k = 100 / vp1.width, H = vp1.height * k, lines = [];
      for (const it of (await pg.getTextContent()).items) {
        if (!it.str || !it.str.trim()) continue;
        const [vx, vy] = vp1.convertToViewportPoint(it.transform[4], it.transform[5]);
        const x = vx * k, y = H - vy * k, w = it.width * k, h = (Math.abs(it.transform[3]) || it.height || 10) * k;
        const ln = lines.find(l => Math.abs(l.y - y) < 0.9 && x >= l.x1 - 1 && x - l.x1 < 6);   // same line, next to it
        if (ln) { ln.text += (x - ln.x1 > 0.4 ? ' ' : '') + it.str; ln.x1 = Math.max(ln.x1, x + w); ln.h = Math.max(ln.h, h); }
        else lines.push({ x0: x, x1: x + w, y, h, text: it.str });
      }
      for (const l of lines) { l.x0 = f1(l.x0); l.x1 = f1(l.x1); l.y = f1(l.y); l.h = f1(l.h); l.text = l.text.replace(/\s+/g, ' ').trim(); }
      return lines;
    })());
  }
  // page p as an image (1100 px wide), its height in the same units (width 100), and its lines
  function getPage(rec, p) {
    const d = docs.get(rec.id);
    return d.pages[p] || (d.pages[p] = (async () => {
      const c = document.createElement('canvas');
      if (d.pdf) {
        const pg = await d.pdf.getPage(p + 1), vp1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 1100 / vp1.width });
        c.width = Math.round(vp.width); c.height = Math.round(vp.height);
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      } else {
        const s = Math.min(1, 1600 / d.img.width);
        c.width = Math.round(d.img.width * s); c.height = Math.round(d.img.height * s);
        c.getContext('2d').drawImage(d.img, 0, 0, c.width, c.height);
      }
      return { url: c.toDataURL('image/jpeg', 0.82), h: 100 * c.height / c.width, lines: await pageText(rec, p) };
    })());
  }
  const NO_TEXT = "This page has no readable text, and this model can't read images. Pick a Claude or Gemini model in Settings.";

  /* ---------- "Learn a document": the document is the syllabus, taught section by section, in order, all of it ---------- */
  async function allLines(rec) {
    const d = await openDocData(rec), all = [];
    for (let p = 0; p < d.n; p++) (await pageText(rec, p)).forEach(l => all.push({ ...l, p }));
    return all;
  }
  // sections start at the document's headings (text clearly bigger than the body) and run 500 to 3500 characters
  async function buildSections(rec) {
    const d = await openDocData(rec), all = await allLines(rec);
    if (!all.length) return Array.from({ length: d.n }, (_, p) => ({ title: `Page ${p + 1}`, a: 0, b: 0, p0: p, p1: p }));   // scans, photos: page by page
    const hs = all.map(l => l.h).sort((x, y) => x - y), body = hs[hs.length >> 1];
    const isHead = l => l.h >= body * 1.25 && l.text.length <= 90 && /[a-z]/i.test(l.text);
    const secs = [];
    let start = 0, chars = 0, head = '';
    const push = end => {
      if (end <= start) return;
      const first = all[start];
      secs.push({ title: (isHead(first) ? first.text : head ? head + ' (continued)' : `Page ${first.p + 1}`).slice(0, 80), a: start, b: end, p0: first.p, p1: all[end - 1].p });
    };
    all.forEach((l, i) => {
      if (i > start && ((isHead(l) && chars >= 500) || chars >= 3500)) { push(i); start = i; chars = 0; }
      if (isHead(l)) head = l.text;
      chars += l.text.length;
    });
    push(all.length);
    return secs;
  }
  async function courseRequest(rec, k) {
    const secs = rec.doc.sections, s = secs[k], sees = AI.seesImages(settings.model);
    const text = (await allLines(rec)).slice(s.a, s.b).map(l => l.text).join('\n');
    if (!text.trim() && !sees) return { error: NO_TEXT };
    const pages = [...new Set([s.p0, Math.min(s.p1, s.p0 + 1)])];
    const images = sees ? await Promise.all(pages.map(p => getPage(rec, p).then(g => g.url))) : null;
    return {
      images,
      context: `The student gave you their document "${rec.doc.name}" as the syllabus: teach ALL of it, in order, the way a teacher goes through it with them. ` +
        `It has ${secs.length} section${secs.length > 1 ? 's' : ''}; this part is section ${k + 1}: "${s.title}" (page ${s.p0 + 1}${s.p1 > s.p0 ? ' to ' + (s.p1 + 1) : ''}).` +
        (k ? ` Already taught: ${secs.slice(Math.max(0, k - 4), k).map(x => `"${x.title}"`).join(', ')}.` : ' This is the first part: open with one sentence on what the document is about.') +
        " Teach everything in this section in the document's order: every definition, idea, worked example and exercise, step by step, drawing what can be drawn. Use as many steps as it needs, up to 8." +
        (k + 1 < secs.length ? ` The next section is "${secs[k + 1].title}": don't teach it yet.` : ' This is the last section: end with a short recap of the whole document.') +
        (text.trim() ? `\nSection text:\n"""\n${text.slice(0, 6000)}\n"""` : '\nThe pages have no text layer: read them from the attached images.') +
        (images ? '\nThe attached page images show its formulas and figures exactly.' : ''),
    };
  }
  const nextSection = rec => {
    const s = rec && rec.doc && rec.doc.sections;
    if (!s) return -1;
    const n = Math.max(-1, ...rec.frames.map(f => f.section ?? -1)) + 1;
    return n < s.length ? n : -1;
  };
  let bgRun = null;
  // while the student watches the newest part, the next section is prepared, so the course flows on without waiting
  function maybePrefetch() {
    const rec = current, k = nextSection(rec);
    if (k < 0 || busy || mode !== 'lesson' || active !== rec.frames.length - 1 || !(settings.apiKey || server.user)) return;
    bgRun = askClaude(rec.doc.sections[k].title, { course: k, background: true }).finally(() => { bgRun = null; });
  }
  async function startCourse(rec) {
    if (!rec.doc.sections) {
      toast('Reading your document…');
      try { rec.doc.sections = await buildSections(rec); } catch { toast("Couldn't read that document."); return; }
      saveLessons();
    }
    const last = rec.frames.findLastIndex(f => f.section != null);
    closeReader();
    if (last >= 0) { if (current !== rec) openLesson(rec); else showPart(last); return; }   // already under way: go there
    if (current !== rec) { goHome(); current = rec; renderSidebar(); }
    askClaude(rec.doc.sections[0].title, { course: 0 });
  }

  /* ---------- "Read with a tutor": the student reads; a marked doubt is explained ON the page, then the page is clean again ---------- */
  const readerEl = $('#reader'), pagesEl = $('#pages'), pageEl = p => pagesEl.querySelector(`.page[data-page="${p}"]`);
  let reading = null, readMark = false;
  const pageIO = new IntersectionObserver(es => {
    for (const e of es) {
      const p = +e.target.dataset.page;
      if (e.isIntersecting) showPage(p);
      if (e.intersectionRatio >= 0.5 && reading) { reading.page = p; $('#readerPage').textContent = `Page ${p + 1} of ${reading.d.n}`; }
    }
  }, { root: pagesEl, threshold: [0, 0.5] });
  async function openReader(rec, page = 0) {
    let d;
    try { d = await openDocData(rec); } catch { toast("This document isn't on this device. Sign in to get it from your account, or upload it again."); return; }
    hush(); playing = false; updPlay(); closeAsk(false); setInking(false); tutorClose(true);
    reading = { rec, d, page };
    $('#readerTitle').textContent = rec.doc.name;
    $('#readerPage').textContent = `Page ${page + 1} of ${d.n}`;
    pageIO.disconnect(); pagesEl.innerHTML = '';
    for (let p = 0; p < d.n; p++) {
      const w = document.createElement('div');
      w.className = 'page'; w.dataset.page = p;
      w.innerHTML = '<svg class="pmarks" viewBox="0 0 100 130" preserveAspectRatio="none"></svg>';   // the page image arrives in showPage
      pagesEl.append(w); pageIO.observe(w);
    }
    readerEl.hidden = false; updDocBtn();
    if (page) { await showPage(page); if (reading) pageEl(page).scrollIntoView({ block: 'start' }); }
  }
  function closeReader() {
    if (!reading) return;
    tutorClose(true);
    readerEl.hidden = true; reading = null; setReadMark(false); pageIO.disconnect(); updDocBtn();
  }
  async function showPage(p) {
    const w = pageEl(p);
    if (!reading || !w || w.dataset.ready) return;
    w.dataset.ready = '1';
    const pg = await getPage(reading.rec, p);
    if (!reading) return;
    w.style.aspectRatio = `100 / ${pg.h}`;
    const img = new Image();
    img.src = pg.url; img.alt = `Page ${p + 1}`; img.draggable = false;
    w.prepend(img);
    w.querySelector('svg').setAttribute('viewBox', `0 0 100 ${f1(pg.h)}`);
    renderPageMarks(p);
  }
  function renderPageMarks(p) {
    const w = reading && pageEl(p);
    if (w) w.querySelector('.pmarks').innerHTML = reading.rec.doc.doubts.map((d, k) => d.page === p ? `<path class="ink" d="${esc(d.path)}"/>` + pinSvg(d, k, 1.9) : '').join('');
  }
  function setReadMark(on) { readMark = on; readerEl.classList.toggle('marking', on); $('#readerMark').classList.toggle('on', on); }
  $('#readerMark').onclick = () => setReadMark(!readMark);
  pagesEl.addEventListener('pointerdown', e => {
    const w = e.target.closest('.page');
    if (!w || !reading) return;
    const pin = e.target.closest('[data-doubt]');
    if (pin) {
      e.stopPropagation();
      const d = reading.rec.doc.doubts[+pin.dataset.doubt];
      if (d.lesson) tutorReplay(d); else openAsk({ mark: d, doc: true }, e.clientX, e.clientY);
      return;
    }
    if (!readMark || e.button > 0 || tut) return;
    const p = +w.dataset.page, s = w.querySelector('.pmarks');
    startStroke(e, s, s, (st, ev) => {
      const b = box(st.pts);
      const mark = { page: p, path: pathD(st.pts), x: f1(b.x1), y: f1(b.y0), x0: f1(b.x0), x1: f1(b.x1), y0: f1(b.y0), y1: f1(b.y1), q: '', answer: null };
      openAsk({ mark, doc: true, temp: true, el: st.el }, ev.clientX, ev.clientY);
    });
  });
  function showPart(i) {   // from the reader to a part taught on the board
    closeReader();
    if (mode !== 'lesson') { mode = 'lesson'; mountFrames(); showLessonUI(true); titleEl.textContent = current.title; }
    goTo(i, 0, true); updDocBtn();
  }
  function updDocBtn() { $('#docBtn').hidden = !(current && current.doc && mode === 'lesson' && !reading); }
  $('#docBtn').onclick = () => {
    const f = current.frames[active], s = f && f.section != null && current.doc.sections && current.doc.sections[f.section];
    openReader(current, s ? s.p0 : 0);
  };
  $('#readerClose').onclick = () => { const r = reading && reading.rec; closeReader(); if (r && !r.frames.length) goHome(); };
  $('#readerCourse').onclick = () => { if (reading) startCourse(reading.rec); };

  // the overlay: a board frame drawn over the page, in the page's own coordinates, in pen colours
  const tutEl = $('#tutor'), tutCap = $('#tutCap');
  let tut = null;   // { doubt, svg, view, step, t, playing, words, lit, gen }
  async function tutorMount(doubt, lesson) {
    await showPage(doubt.page);
    const w = pageEl(doubt.page), pg = await getPage(reading.rec, doubt.page), H = Math.round(pg.h * 8);
    tutorClose(true);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'tutor-ink'); svg.setAttribute('viewBox', `0 0 800 ${H}`);
    w.append(svg);
    // the printed lines are taken space: notes go in the margins and gaps, the way a teacher writes on a copy
    const obstacles = pg.lines.map(l => ({ x0: l.x0 * 8 - 3, x1: l.x1 * 8 + 3, y0: (pg.h - l.y - l.h * 0.85) * 8, y1: (pg.h - l.y + l.h * 0.3) * 8 }));
    tut = { doubt, svg, view: Board.createView(svg, lesson, 0, 0, { H, paper: true, obstacles }), step: 0, t: 0, playing: false, words: [], lit: -1, gen: false };
    tutEl.hidden = false; readerEl.classList.add('tutoring');
    pagesEl.scrollTo({ top: w.offsetTop + w.offsetHeight * Math.max(0, doubt.y0 / pg.h - 0.2) - 16, behavior: 'smooth' });
    return pg;
  }
  function tutorClose(instant) {
    if (!tut) return;
    const old = tut;
    tut = null;
    if (busy && old.gen) cancelGeneration();
    hush(); tutEl.hidden = true; readerEl.classList.remove('tutoring');
    if (instant) old.svg.remove(); else { old.svg.classList.add('gone'); setTimeout(() => old.svg.remove(), 600); }
  }
  function tutorGo(i, play = true) {
    const v = tut.view;
    if (!v.lesson.steps.length) return;
    tut.step = Math.max(0, Math.min(v.lesson.steps.length - 1, i)); tut.t = 0; tut.playing = play;
    const text = Board.live(v.tls[tut.step].text, Board.stateAt(v.lesson, v.tls, tut.step, Infinity, null).vars);
    tutCap.innerHTML = ''; tut.lit = -1;
    tut.words = text.split(' ').map((w, j) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = (j ? ' ' : '') + w; tutCap.appendChild(s); return s; });
    hush();
    if (hasVoice && settings.voice && play) say(text);
    tutorBar();
  }
  function tutorBar() {
    if (!tut) return;
    const n = tut.view.lesson.steps.length;
    $('#tutDots').innerHTML = Array.from({ length: n }, (_, j) => `<span class="${j < tut.step ? 'done' : j === tut.step ? 'on' : ''}" data-tstep="${j}"></span>`).join('') +
      (tut.gen ? '<span class="wait"></span>' : '');
    $('#tutPlay').innerHTML = tut.playing ? PAUSE : PLAY;
  }
  function tutorTick(dt) {
    const v = tut.view, tl = v.tls[tut.step];
    if (!tl) return;
    if (tut.playing) {
      tut.t += dt * (settings.speed || 1) / 1000;
      if (tut.t >= tl.dur) {
        if (tut.step + 1 < v.tls.length) tutorGo(tut.step + 1);
        else { tut.t = tl.dur; if (!tut.gen) { tut.playing = false; tutorBar(); } }
      }
    }
    Board.renderFrame(v, Board.stateAt(v.lesson, v.tls, tut.step, tut.t, null));
    if (tut.words.length) {
      const nl = Math.ceil(clamp01((tut.t - 0.15) / (tl.dur * 0.8)) * tut.words.length);
      if (nl !== tut.lit) { tut.lit = nl; tut.words.forEach((w, j) => w.classList.toggle('lit', j < nl)); }
    }
  }
  // the tutor's source: the printed lines it cites, under a highlighter, beneath its own ink
  function showCites(t, pg, cite) {
    const ids = (Array.isArray(cite) ? cite : []).map(c => typeof c === 'number' ? c : parseInt(String(c).replace(/\D/g, ''), 10) - 1).filter(i => pg.lines[i]).slice(0, 4);
    if (!ids.length || !t || !t.svg) return ids;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = ids.map(i => {
      const l = pg.lines[i], y = (pg.h - l.y - l.h * 0.9) * 8;
      return `<rect class="cite-hl" x="${(l.x0 * 8 - 4).toFixed(1)}" y="${y.toFixed(1)}" width="${((l.x1 - l.x0) * 8 + 8).toFixed(1)}" height="${(l.h * 1.25 * 8).toFixed(1)}" rx="3"/>`;
    }).join('');
    t.svg.insertBefore(g, t.svg.firstChild);
    return ids;
  }
  async function tutorReplay(d) {
    if (busy) { toast('Still thinking. One moment.'); return; }
    const rpg = await tutorMount(d, Board.validateLesson(d.lesson));
    showCites(tut, rpg, d.cite);
    tutorGo(0);
  }
  function tutorContext(rec, doubt, pg, view, prior) {
    const H = view.y[1], r = { x0: doubt.x0, x1: doubt.x1, y0: f1(pg.h - doubt.y1), y1: f1(pg.h - doubt.y0) };   // the mark is stored y-down
    const inside = pg.lines.filter(l => l.y >= r.y0 - 1 && l.y <= r.y1 + 1 && l.x1 >= r.x0 && l.x0 <= r.x1).map(l => l.text).join(' ');
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, rx = f1((r.x1 - r.x0) / 2 + 1.5), ry = f1((r.y1 - r.y0) / 2 + 1.2);
    const near = [...pg.lines].sort((a, b) => Math.hypot(a.x0 - cx, a.y - cy) - Math.hypot(b.x0 - cx, b.y - cy)).slice(0, 36).sort((a, b) => b.y - a.y || a.x0 - b.x0);
    // a pen ellipse fitted to the mark: a teacher's circle hugs the spot (a round circle can't fit a wide formula)
    const ring = { type: 'curve', id: 'spot', x: `${f1(cx)}+${rx}*cos(u)`, y: `${f1(cy)}+${ry}*sin(u)`, color: 'red' };
    return `The student is reading "${rec.doc.name}" (page ${doubt.page + 1}) and marked a part they don't understand. You are their tutor writing ON their page with a pen, ` +
      `the way a teacher leans over and annotates a student's copy. The page itself is the board: x 0 to 100 from left to right, y 0 to ${H} from bottom to top (the top edge is y ${H}). Use exactly "view": ${JSON.stringify(view)}.\n` +
      `They marked x ${r.x0} to ${r.x1}, y ${r.y0} to ${r.y1}${inside ? `, which reads: "${inside.slice(0, 1500)}"` : ''}.\n` +
      `Annotate like a teacher. First ring the spot with exactly this object: ${JSON.stringify(ring)} (or underline a part of it with a segment). ` +
      'Then write short notes (text with "box": true, at most 12 words, "width" at most 38) in blank space near it, in the margins and gaps between paragraphs, never over printed text, ' +
      'and join each note to "spot" with an arrow; write any worked steps in blank space too. ' +
      '2 to 4 steps, everything inside the page, no axes, never clear. The narration is you explaining it out loud, kindly and simply.' +
      (prior ? `\nYou already explained: "${prior.slice(0, 1500)}". They are still confused, so explain it another way: simpler, with a different example.` : '') +
      (pg.lines.length ? `\nPrinted text on the page (line id, y, x range: text):\n${near.map(l => `L${pg.lines.indexOf(l) + 1}  y ${l.y}, x ${l.x0}-${l.x1}: ${l.text}`).join('\n')}` +
        '\nIn the lesson header also add "cite": the ids of the 1 to 3 printed lines your explanation is about, like ["L12", "L13"]. They get highlighted on the page.'
        : '\nThe page has no text layer: read it from the attached image.');
  }
  async function tutorAsk(doubt, question, more = '') {
    if (!settings.apiKey && !server.user) { if (server.on) openAccount('Sign in to ask your tutor.'); else openSettings('Add your API key to ask your tutor.'); return; }
    if (busy) { toast('Still thinking. One moment.'); return; }
    AI.setProxy(viaServer() ? '/api/ai' : null);
    const rec = reading.rec, sees = AI.seesImages(settings.model), pg = await getPage(rec, doubt.page);
    if (!pg.lines.length && !sees) { toast(NO_TEXT); return; }
    const view = { x: [0, 100], y: [0, f1(pg.h)], equal: true };
    const prior = more && doubt.lesson ? doubt.lesson.steps.map(s => s.narration.replace(/\{\w+\}/g, '')).join(' ') : '';
    await tutorMount(doubt, { title: question, mode: 'diagram', view, vars: [], steps: [] });
    const me = tut;
    me.gen = true; busy = true; abortRef.abort = null; abortRef.cancelled = false;
    tutCap.innerHTML = '<span class="w lit">Looking at your page…</span>'; tutorBar();
    let ctx = null;
    try {
      await AI.generate({
        apiKey: settings.apiKey, model: settings.model, question: more || question, abortRef, images: sees ? [pg.url] : null,
        context: tutorContext(rec, doubt, pg, view, prior),
        onHeader: h => {
          if (tut !== me) return;
          doubt.cite = showCites(me, pg, h.cite);   // the lines it's explaining, highlighted on the page
          const hdr = Board.validateHeader(h); hdr.view = view; Board.setLesson(me.view, { ...hdr, steps: [] }); ctx = Board.makeCtx(hdr);
        },
        onStep: raw => {
          if (tut !== me || !ctx) return;
          const { step: s } = Board.validateStep(raw, ctx);
          if (!s) return;
          Board.addStep(me.view, s);
          const n = me.view.lesson.steps.length;
          if (n === 1) tutorGo(0);
          else if (me.playing && me.step === n - 2 && me.t >= me.view.tls[n - 2].dur) tutorGo(n - 1);   // it was waiting for this one
          else tutorBar();
        },
      });
      if (me.view.lesson.steps.length) { doubt.lesson = me.view.lesson; renderPageMarks(doubt.page); saveLessons(); }
      else if (tut === me) { toast("Couldn't explain that one. Try asking it another way."); tutorClose(); }
    } catch (e) {
      const msg = AI.friendlyError(e);
      if (msg) toast(msg);
      if (tut === me && !me.view.lesson.steps.length) tutorClose();
    } finally { busy = false; me.gen = false; if (tut === me) tutorBar(); }
  }
  $('#tutPrev').onclick = () => { if (tut) tutorGo(tut.t > 1.5 ? tut.step : tut.step - 1); };
  $('#tutNext').onclick = () => { if (tut) tutorGo(tut.step + 1); };
  $('#tutPlay').onclick = () => {
    if (!tut) return;
    const tl = tut.view.tls[tut.step];
    if (!tut.playing && tl && tut.step === tut.view.tls.length - 1 && tut.t >= tl.dur) tutorGo(0);
    else { tut.playing = !tut.playing; if (!tut.playing) hush(); tutorBar(); }
  };
  $('#tutDots').onclick = e => { const d = e.target.closest('[data-tstep]'); if (d && tut) tutorGo(+d.dataset.tstep); };
  $('#tutDone').onclick = () => tutorClose();   // understood: the explanation goes, the page is as it was (the pin stays to replay it)
  $('#tutAskForm').onsubmit = e => {
    e.preventDefault();
    const q = $('#tutAsk').value.trim();
    if (!q || !tut || busy) return;
    $('#tutAsk').value = '';
    tutorAsk(tut.doubt, tut.doubt.q || q, q);
  };

  // upload: "Learn a document" teaches all of it; "Read with a tutor" and photos open to read. Office files become PDFs on our server.
  async function addDocument(file, how) {
    closeDrawer();
    if (file.size > 25e6) { toast('That file is over 25 MB. Try a smaller one.'); return; }
    let blob = file, kind = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name) ? 'pdf' : /^image\//.test(file.type) ? 'image' : 'office';
    if (kind === 'office') {
      if (!server.on) { toast('Save it as a PDF first (File, then Save as PDF), and upload that.'); return; }
      toast('Converting to PDF…');
      try { blob = await (await api('POST', '/convert?name=' + encodeURIComponent(file.name), file, 'application/octet-stream')).blob(); kind = 'pdf'; }
      catch (e) { toast(e.status === 501 ? "This server can't convert office files yet. Save it as a PDF and upload that." : "Couldn't convert that file. Save it as a PDF and upload that."); return; }
    }
    const rec = { id: uid(), title: file.name.replace(/\.\w+$/, '').slice(0, 90), createdAt: Date.now(), pinned: false, frames: [], doc: { name: file.name, kind, doubts: [] } };
    try { docs.set(rec.id, await fileData(rec, blob)); } catch { toast("Couldn't open that file."); return; }
    try { await idb.put(rec.id, blob); } catch { toast("Couldn't keep the file in this browser; it will be gone after a reload."); }
    lessons.unshift(rec); saveLessons(); revealHistory();   // signed in: the sync uploads the file with the record
    if (how === 'course') startCourse(rec); else openLesson(rec);
  }
  // the paperclip in the question box: learn a whole document, read one with a tutor, or a photo of homework
  $('#attachBtn').onclick = e => {
    menu.innerHTML = `<button data-pick="#fileIn" title="Upload notes or slides and get all of it taught, section by section">${icon('upload', 16)}Learn a document</button>` +
      `<button data-pick="#readIn" title="Read a PDF here and mark anything you don't understand">${icon('doc', 16)}Read with a tutor</button>` +
      `<button data-pick="#photoIn">${icon('camera', 16)}Photo of homework</button>`;
    menu.hidden = false;
    const r = e.currentTarget.getBoundingClientRect();
    menu.style.left = r.left + 'px'; menu.style.top = Math.max(8, r.top - menu.offsetHeight - 6) + 'px';   // opens upward, above the box
    menu.onclick = ev => { const b = ev.target.closest('[data-pick]'); if (!b) return; menu.hidden = true; $(b.dataset.pick).click(); };
  };
  for (const [inp, how] of [['#fileIn', 'course'], ['#readIn', 'read'], ['#photoIn', 'read']]) {
    $(inp).onchange = () => { const f = $(inp).files[0]; $(inp).value = ''; if (f) addDocument(f, how); };
  }

  /* ---------- quiz me: a quiz part on everything this session covered ---------- */
  $('#quizBtn').onclick = () => {
    closeDrawer();
    if (mode !== 'lesson' || !current || !current.frames.some(f => f.lesson.steps.length)) { toast("Open a lesson first, and I'll quiz you on it."); return; }
    askClaude('Quiz me on what we covered so far: 3 questions, one per step, each testing understanding.', { quiz: true });
  };

  /* ---------- first-visit tips: three pointers, each shown once ---------- */
  const tipsSeen = load('wb.coach', {});
  function coach(key, el, text) {
    if (tipsSeen[key] || !el || !el.getClientRects().length || app.classList.contains('present')) return;
    tipsSeen[key] = 1; save('wb.coach', tipsSeen);
    wake();
    const b = document.createElement('div');
    b.className = 'coach'; b.setAttribute('role', 'status');
    b.innerHTML = `<span>${esc(text)}</span><button type="button">Got it</button>`;
    document.body.appendChild(b);
    const r = el.getBoundingClientRect(), left = Math.max(12, Math.min(innerWidth - b.offsetWidth - 12, r.left + r.width / 2 - b.offsetWidth / 2));
    b.style.left = left + 'px'; b.style.top = Math.max(12, r.top - b.offsetHeight - 12) + 'px';
    b.style.setProperty('--ax', Math.max(14, Math.min(b.offsetWidth - 14, r.left + r.width / 2 - left)) + 'px');
    const close = () => { b.classList.add('gone'); setTimeout(() => b.remove(), 300); };
    b.querySelector('button').onclick = close;
    setTimeout(close, 9000);
  }

  /* ---------- keyboard ---------- */
  addEventListener('keydown', e => {
    wake();
    const typing = e.target.closest && e.target.closest('input, textarea, select') || document.querySelector('dialog[open]');
    if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openBar(); return; }
    if (e.key === 'Escape') {
      if (askEl.classList.contains('show')) closeAsk();
      else if (reading && !typing) $('#readerClose').click();
      else if (inking) setInking(false);
      else if (!stopBtn.hidden && !typing) cancelGeneration();
      menu.hidden = true; dock.classList.remove('open'); if (e.target === input) input.blur(); return;
    }
    if (!typing && e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey) { setPresent(!app.classList.contains('present')); return; }
    if (typing || mode !== 'lesson') return;
    if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey) $('#markBtn').click();
    else if (e.key.toLowerCase() === 'o' && !e.metaKey && !e.ctrlKey && views.length > 1) setOverview(!overview);
  });
  document.querySelectorAll('.ctrls button, .chips button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));

  /* ---------- loop ---------- */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(48, now - last);
    last = now;
    if (pan) stepPan(now);
    heroFrame(now, dt);
    if (mode === 'lesson') { tick(dt); renderActive(); }
    if (tut) tutorTick(dt);
    requestAnimationFrame(frame);
  }
  new ResizeObserver(layout).observe(main);
  layout(); renderSidebar(); updVoice(); updPlay();
  requestAnimationFrame(frame);
  // served by our server? then students sign in and the server holds the key; otherwise it's bring-your-own-key
  fetch('/api/config').then(r => r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null).then(cfg => {
    if (!cfg) return;
    Object.assign(server, cfg, { on: true });
    if (server.user) onSignedIn(); else { fitModel(); renderSidebar(); }
  }).catch(() => { /* opened as a file, or by a plain static server */ });
})();
