// For grown-ups: the code that keeps children out, and the page with every player's progress.
// The code is a child lock, not real security: it is kept with the players, so it is the same on every device.
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const $ = (id) => document.getElementById(id), T = () => PP.t('adult');
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = () => { PP.sfx.tap(); fn(b); }; return b; };
  const num = (v) => Math.max(0, Number(v) || 0);

  // ---------- the code ----------
  let ref = null, slips = 0, closed = 0;
  const code = () => (/^\d{4}$/.test(PP.data.pin) ? PP.data.pin : '');
  function online(db) {
    ref = db.collection('family').doc('lock');
    ref.onSnapshot((s) => { const v = s.exists && s.data().pin; if (/^\d{4}$/.test(v) && v !== PP.data.pin) { PP.data.pin = v; PP.save(); } }, () => {});
  }
  // Four digits on big keys. check(typed) returns '' when it is fine, or what to say
  function pad(title, check) {
    return new Promise((ok) => {
      const over = el('div', 'overlay pin'), card = el('div', 'card-pop'), dots = el('div', 'pin-dots'), say = el('p', 'pin-say'), keys = el('div', 'pin-keys'); let typed = '';
      say.setAttribute('role', 'alert');
      const draw = () => { dots.replaceChildren(...[0, 1, 2, 3].map((i) => el('i', i < typed.length ? 'on' : ''))); dots.setAttribute('aria-label', `${typed.length}/4`); };
      const end = (v) => { removeEventListener('keydown', key); over.remove(); ok(v); };
      const add = (n) => { if (typed.length > 3) return; PP.sfx.tap(); typed += n; say.textContent = ''; draw(); if (typed.length === 4) setTimeout(() => { const no = check(typed); if (!no) end(typed); else { PP.sfx.nope(); say.textContent = no; typed = ''; draw(); } }, 160); };
      const back = () => { typed = typed.slice(0, -1); draw(); };
      const key = (e) => { if (/^\d$/.test(e.key)) add(e.key); else if (e.key === 'Backspace') back(); else if (e.key === 'Escape') end(null); };
      for (const n of '123456789') { const b = el('button', '', n); b.type = 'button'; b.onclick = () => add(n); keys.append(b); }
      const x = btn('soft', '✕', () => end(null)), z = el('button', '', '0'), del = btn('soft', '⌫', back); z.type = 'button'; z.onclick = () => add('0'); x.setAttribute('aria-label', PP.t('cancel')); del.setAttribute('aria-label', T().erase);
      keys.append(x, z, del); addEventListener('keydown', key); draw();
      card.append(el('div', 'pin-lock', '🔒'), el('h2', '', title), dots, say, keys); over.append(card); document.body.append(over);
    });
  }
  async function ask() {
    if (!code()) return change();
    const v = await pad(T().ask, (typed) => {
      const wait = Math.ceil((closed - Date.now()) / 1000); if (wait > 0) return T().wait.replace('{n}', wait);
      if (typed === code()) { slips = 0; return ''; }
      if (++slips >= 5) { slips = 0; closed = Date.now() + 30000; return T().wait.replace('{n}', 30); }
      return T().wrong;
    });
    return v !== null;
  }
  // A grown-up's own profile was already opened with the code
  const isAdult = () => !!PP.players.currentId() && PP.players.current().kind === 'adult';
  async function gate(fn) { if (isAdult() || await ask()) fn(); }
  async function change() {
    const a = await pad(code() ? T().newPin : T().firstPin, () => ''); if (a === null) return false;
    const b = await pad(T().again, (v) => (v === a ? '' : T().differ)); if (b === null) return false;
    PP.data.pin = a; PP.save();
    try { if (!ref) throw 0; await ref.set({ pin: a }); PP.toast(T().pinDone, 2600); } catch (e) { PP.toast(T().pinHere, 4000); }
    return true;
  }

  // ---------- names of things ----------
  const lesson = (id) => PP.LESSONS.find((l) => l.id === id), tu = () => PP.t('tutor');
  function what(s) {
    const n = num(s.l), g = PP.t('games')[s.g]; if (!g) return '';
    if (s.g !== 'tutor') return `${g[0]} · ${PP.t('level')} ${n + 1}`;
    const l = PP.LESSONS.find((x) => x.n === n);
    return l ? `${T().lesson}: ${tu().titles[l.id]}` : n >= 100 ? `${tu().free}: ${tu().mods[n - 100] || ''}` : { 90: tu().review, 91: tu().place, 92: tu().talk }[n] || g[0];
  }
  const OPS = 'cpmxdl', GAME = { run: 'crowd-run', ct: 'color-train' }; // topics: run_p, ct_l ...
  const group = (k) => { if (k === 'sh' || k === 'lab' || /^(run|ct)_[cpmxdl]$|^qz_[mnbwvalfg]$/.test(k)) return k; const l = /^t_/.test(k) && lesson(k.slice(2)); return l ? 'mod' + l.mod : null; };
  const groupName = (g) => (g.startsWith('qz_') ? `${PP.t('quizTopics').qz}: ${PP.t('quizTopics')[g.slice(3)]}` : g === 'sh' || g === 'lab' ? PP.t('playTopics')[g] : g.startsWith('mod') ? `${T().lesson}: ${tu().mods[+g.slice(3)]}` : `${PP.t('games')[GAME[g.split('_')[0]]][0]}: ${T().ops[OPS.indexOf(g.slice(-1))]}`);
  const topicName = (k) => { const l = /^t_/.test(k) && lesson(k.slice(2)); return l ? `${T().lesson}: ${tu().titles[l.id]}` : groupName(k); };
  const reason = (w) => (!w ? '' : w.startsWith('ten_') ? tu().miss[w.slice(4)] || '' : PP.known(w) ? PP.phrase(w) : '');
  const time = (s) => (s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`);
  const LOC = { pt: 'pt-BR', en: 'en-GB', de: 'de-DE' };
  const date = (day, o) => new Date(day + 'T12:00').toLocaleDateString(LOC[PP.lang()], o);
  const DM = { day: 'numeric', month: 'short' }, list = (v) => (Array.isArray(v) ? v : []);

  // ---------- the page ----------
  let who = null, span = 7, back = 0, picked = null, docs = [], state = '', off = null, all = false, redraw = 0;
  function show() {
    PP.hush(); const ps = PP.players.list();
    if (!ps.some((p) => p.id === who)) who = (ps.find((p) => p.id === PP.players.currentId() && p.kind !== 'adult') || ps.find((p) => p.kind !== 'adult') || ps[0] || {}).id || null;
    $('adult').hidden = false; $('adult').scrollTop = 0; select(who);
  }
  function hide() { if (off) off(); off = null; $('adult').hidden = true; PPApp.fromAdult(); }
  function select(id) {
    if (off) off(); off = null; who = id; back = 0; picked = null; all = false; docs = []; state = '';
    if (id) { let first = true; off = PP.log.watch(id, PP.players.get(id).epoch, (d, s) => { docs = d; state = s; if (first) { first = false; return; } later(); }); }
    draw();
  }
  const later = () => { clearTimeout(redraw); redraw = setTimeout(() => { if (!$('adult').hidden) progress(); }, 120); };
  const refresh = () => { if (!$('adult').hidden) { if (who && !PP.players.get(who)) show(); else chips(); } };

  function chips() {
    $('ad-who').replaceChildren(...PP.players.list().map((p) => { const b = btn('chip', `${p.avatar} ${p.name}`, () => select(p.id)); b.setAttribute('aria-pressed', String(p.id === who)); return b; }));
  }
  function draw() {
    const t = T(), page = $('adult-page'), top = el('header', 'ad-top'), x = btn('round', '', hide); x.innerHTML = PP.icon('house'); x.setAttribute('aria-label', PP.t('done')); x.id = 'adult-close'; x.setAttribute('aria-label', t.close);
    top.append(x, el('h1', '', t.area)); const row = el('div', 'ad-chips'); row.id = 'ad-who'; row.setAttribute('aria-label', t.which);
    page.replaceChildren(top, row); chips();
    if (!who) { page.append(el('p', 'ad-card', t.nobody)); } else { const box = el('div', 'ad-list'); box.id = 'ad-progress'; page.append(box); progress(); page.append(PP.coins.panel(who, () => { const y = $('adult').scrollTop; draw(); $('adult').scrollTop = y; }), profile()); }
    const safe = el('section', 'ad-card'); safe.append(el('h2', '', t.lock), el('p', 'soft', t.lockText)); const c = btn('big-btn alt small', t.change, change); c.id = 'pin-btn'; safe.append(c); page.append(PP.backup.card(), safe);
  }

  function progress() {
    const box = $('ad-progress'), t = T(), p = PP.players.get(who); if (!box || !p) return;
    // the days on show, oldest first
    const now = new Date(), days = []; for (let i = span - 1; i >= 0; i--) days.push(PP.log.dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i - back * span, 12)));
    const seen = docs.filter((d) => days.includes(d.day)), visits = seen.flatMap((d) => list(d.l).map((s) => ({ ...s, day: d.day }))).filter((s) => what(s)).sort((a, b) => num(a.at) - num(b.at));
    const secs = {}; for (const s of visits) secs[s.day] = (secs[s.day] || 0) + num(s.s);
    const topics = {}, errors = []; for (const d of seen) { for (const [k, v] of Object.entries(d.t || {})) { const g = group(k); if (!g) continue; const o = topics[g] || (topics[g] = [0, 0]); o[0] += num(v && v[0]); o[1] += num(v && v[1]); } errors.push(...list(d.e).filter((e) => e && group(String(e.k)))); }
    const right = Object.values(topics).reduce((s, v) => s + v[0], 0), asked = Object.values(topics).reduce((s, v) => s + v[1], 0), active = days.filter((d) => visits.some((s) => s.day === d));
    if (!picked || !days.includes(picked)) picked = active[active.length - 1] || null;
    const at = box.contains(document.activeElement) && document.activeElement.dataset.k; box.replaceChildren();

    // which days
    const pick = el('div', 'ad-pick'), seg = el('div', 'seg'); for (const n of [7, 30]) { const b = btn('', t.days.replace('{n}', n), () => { span = n; back = 0; picked = null; progress(); }); b.dataset.k = 'span' + n; b.setAttribute('aria-pressed', String(n === span)); seg.append(b); }
    const older = docs.some((d) => d.day < days[0]), l = btn('arrow', '‹', () => { back++; picked = null; progress(); }), r = btn('arrow', '›', () => { back--; picked = null; progress(); }); l.disabled = !older; r.disabled = !back; l.dataset.k = 'older'; r.dataset.k = 'newer'; l.setAttribute('aria-label', t.older); r.setAttribute('aria-label', t.newer);
    const nav = el('div', 'ad-nav'); nav.append(l, el('b', '', `${date(days[0], DM)} – ${date(days[span - 1], DM)}`), r); pick.append(seg, nav); box.append(pick);
    if (state === 'device' || state === 'slow') box.append(el('p', 'ad-note', t[state]));

    // four numbers
    const tiles = el('div', 'ad-tiles'), tile = (label, v) => { const d = el('div'); d.append(el('span', '', label), el('b', '', v)); tiles.append(d); };
    tile(t.time, time(Object.values(secs).reduce((a, b) => a + b, 0))); tile(t.active, t.of.replace('{a}', active.length).replace('{b}', span));
    tile(t.first, asked ? `${Math.round(100 * right / asked)}%` : '–'); tile(t.finished, String(visits.filter((s) => num(s.st)).length)); box.append(tiles);

    // time on each day: tap one to open it
    const chart = el('section', 'ad-card'); chart.append(el('h2', '', t.perDay));
    if (!active.length) chart.append(el('p', 'soft', state === 'loading' ? t.loading : t.empty));
    else {
      const most = Math.max(...Object.values(secs), 1), step = [1, 2, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 720].find((m) => m * 60 >= most) || 1440, plot = el('div', 'ad-plot' + (span > 7 ? ' many' : ''));
      plot.append(el('span', 'max', `${step} min`));
      days.forEach((d, i) => {
        const v = secs[d] || 0, b = btn('col', null, () => { picked = d; progress(); }), bar = el('i'), last = span - 1 - i; b.dataset.k = d; bar.style.height = v ? `max(4px, ${v / step / 0.6}%)` : '0';
        b.setAttribute('aria-pressed', String(d === picked)); b.setAttribute('aria-label', `${date(d, DM)}: ${time(v)}`); b.title = `${date(d, DM)}: ${time(v)}`; b.disabled = !v;
        b.append(bar, el('small', '', span === 7 ? date(d, { weekday: 'short' }).replace('.', '') : last % 5 === 0 ? date(d, { day: 'numeric' }) : '')); plot.append(b);
      });
      chart.append(plot);
      const mine = visits.filter((s) => s.day === picked), ol = el('ol', 'ad-visits');
      chart.append(el('h3', '', `${date(picked, { weekday: 'long', day: 'numeric', month: 'long' })} · ${time(secs[picked] || 0)}`));
      for (const s of mine) {
        const li = el('li'), end = num(s.st) ? '★'.repeat(Math.min(3, num(s.st))) : num(s.l) >= 92 && s.g === 'tutor' ? '' : t.left, bits = [time(num(s.s))];
        if (num(s.n)) bits.push(t.right.replace('{a}', num(s.ok)).replace('{b}', num(s.n))); if (num(s.x)) bits.push(t.stuck.replace('{n}', num(s.x)));
        li.append(el('time', '', new Date(num(s.at)).toLocaleTimeString(LOC[PP.lang()], { hour: '2-digit', minute: '2-digit' })), el('b', '', what(s)), el('em', num(s.st) ? 'stars' : '', end), el('span', '', bits.join(' · '))); ol.append(li);
      }
      chart.append(ol);
    }
    box.append(chart);

    // where it went right, hardest first
    if (asked) {
      const sec = el('section', 'ad-card'); sec.append(el('h2', '', t.where), el('p', 'soft', t.whereText));
      for (const [g, [a, b]] of Object.entries(topics).filter(([, v]) => v[1]).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1] || y[1][1] - x[1][1])) {
        const v = a / b, k = b < 4 ? 'few' : v >= 0.8 ? 'good' : v >= 0.5 ? 'mid' : 'low', row = el('div', 'ad-topic ' + k), bar = el('div', 'meter'), fill = el('i'); fill.style.width = `${v * 100}%`; bar.append(fill);
        row.append(el('b', '', groupName(g)), el('span', '', `${{ few: '…', good: '✓', mid: '•', low: '!' }[k]} ${t[k]}`), bar, el('small', '', t.right.replace('{a}', a).replace('{b}', b))); sec.append(row);
      }
      box.append(sec);
      // the mistakes themselves; the same one counts up
      const same = new Map(); for (const e of errors.sort((a, b) => num(b.at) - num(a.at))) { const k = [e.k, e.qk, e.q, e.a, e.r, e.w].join('|'), o = same.get(k); if (o) o.n++; else same.set(k, { e, n: 1 }); }
      const rows = [...same.values()].sort((a, b) => b.n - a.n), miss = el('section', 'ad-card'); miss.append(el('h2', '', t.mistakes)); if (!rows.length) miss.append(el('p', 'soft', t.none));
      const ul = el('ul', 'ad-miss');
      for (const { e, n } of rows.slice(0, all ? 200 : 8)) {
        const li = el('li'), q = [PP.known(e.qk) ? PP.phrase(e.qk) : '', String(e.q || '')].filter(Boolean).join(' '), res = [e.a && `${t.chose} ${e.a}`, e.r && `${t.was} ${e.r}`].filter(Boolean).join(' · '), why = res ? '' : reason(String(e.w || ''));
        li.append(el('b', '', q || topicName(e.k)), el('span', '', res || why)); const foot = [q ? topicName(e.k) : '', n > 1 ? t.times.replace('{n}', n) : '', date(PP.log.dayOf(new Date(num(e.at))), DM)].filter(Boolean).join(' · '); li.append(el('small', '', foot)); ul.append(li);
      }
      miss.append(ul); if (rows.length > 8 && !all) { const b = btn('ad-more', t.more.replace('{n}', rows.length - 8), () => { all = true; progress(); }); miss.append(b); }
      box.append(miss);
    }

    // how hard the questions are now, subject by subject
    const known = Object.entries(p.quiz.sub).filter(([, x]) => x.k >= 5), f = PP.t('follow');
    if (known.length) {
      const sec = el('section', 'ad-card'), dl2 = el('dl', 'ad-follow'); sec.id = 'ad-follow'; sec.append(el('h2', '', f.quizNow), dl2);
      for (const [s, x] of known.sort((a, b) => a[1].v - b[1].v)) { const k = x.log.length >= 6 && PP.quiz.share(x) < 0.6 || x.v <= -2 ? 'down' : x.v >= 2 ? 'up' : 'same'; dl2.append(el('dt', '', PP.t('quizTopics')[s]), el('dd', '', f[k])); }
      box.append(sec);
    }

    // where this player is now, whatever the days on show
    const nowBox = el('section', 'ad-card'), run = PP.games.find((g) => g.step), [a, b] = run.step(p.math), dl = el('dl'); nowBox.append(el('h2', '', t.now));
    const row = (k, v) => dl.append(el('dt', '', k), el('dd', '', v));
    row(tu().adults && PP.t('games').tutor[0], t.lessons.replace('{a}', PP.LESSONS.filter((x) => (p.tutor[x.id] || {}).done).length).replace('{b}', PP.LESSONS.length));
    for (const g of PP.games) { const lv = p.stars[g.id] || {}; let n = 0; while (lv[n]) n++; row(PP.t('games')[g.id][0], `${PP.t('level')} ${n + 1}${g === run ? ` · ${PP.t('step').replace('{a}', a).replace('{b}', b)}` : ''}`); }
    row(t.stars, `★ ${PP.totalStars(p.stars)}`); nowBox.append(dl); box.append(nowBox);
    if (at) { const f = box.querySelector(`[data-k="${at}"]`); if (f && !f.disabled) f.focus({ preventScroll: true }); }
  }

  function profile() {
    const t = T(), p = PP.players.get(who), sec = el('section', 'ad-card'), row = el('div', 'row'); sec.append(el('h2', '', `${t.profile}: ${p.name}`), el('p', 'soft', `${p.kind === 'adult' ? '🔒 ' + t.adult : '🧒 ' + t.child}. ${p.kind === 'adult' ? t.adultText : t.childText}`));
    const sure = (id, text, warn, fn) => { const b = btn('big-btn alt small', text, () => { if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = warn; return; } fn(); }); b.id = id; return b; };
    const edit = btn('big-btn alt small', PP.t('editBtn'), () => PPApp.openEditor(who)); edit.id = 'edit-btn';
    row.append(edit, sure('reset-btn', PP.t('reset'), PP.t('resetSure'), () => { PP.players.reset(who); PP.forgetHeard(who); PP.toast(PP.t('resetDone')); select(who); }), sure('delete-btn', PP.t('del'), PP.t('delSure'), () => { const id = who; if (off) off(); off = null; PP.forgetHeard(id); PP.log.forget(id); PP.coins.forget(id); PP.players.remove(id); who = null; show(); }));
    sec.append(row); return sec;
  }

  PP.adult = { online, ask, gate, isAdult, open: () => gate(show), show, refresh, redraw: draw, showing: () => !$('adult').hidden };
})();
