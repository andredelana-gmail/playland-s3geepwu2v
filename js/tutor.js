// Lessons with Leo: a tutor that lets the child do something first, asks, and answers each mistake
// in its own way. Here: the map, the next lesson, remembering, the level check, the notes for
// grown-ups, and the first lesson ever made: ten fireflies light one lantern (tens and ones).
// The other lessons are in js/tutor-math.js and js/tutor-world.js, on the engine js/tutor-kit.js. Leo speaks because this is a lesson; every spoken line also shows as a caption.
// Lesson notes are kept per player (players.js) and shown to grown-ups.
(() => {
  const NIGHT = ['#1b2350', '#3b3f8f'], TEN = '#ff9a3d', ONE = '#ffe066';
  const T = () => PP.t('tutor');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---------- drawing ----------
  function glow(g, x, y, r, color, a) {
    const c = g.createRadialGradient(x, y, 0, x, y, r);
    c.addColorStop(0, color); c.addColorStop(1, 'rgba(255,220,120,0)');
    g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  function firefly(g, x, y, r, t, bright = 1) {
    glow(g, x, y + r * 0.2, r * 2, ONE, 0.45 * bright);
    if (PP.art(g, Math.sin(t * 22) > 0 ? 'fly:up' : 'fly:down', x - r * 1.25, y - r * 1.35, r * 2.5, r * 2.5)) return;
    const f = 0.75 + 0.25 * Math.sin(t * 22);
    g.fillStyle = 'rgba(220,240,255,.75)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.62, y - r * 0.5, r * 0.55, r * 0.32 * f, s * -0.6, 0, 7); g.fill(); }
    g.fillStyle = '#5a4a3a'; g.beginPath(); g.arc(x, y - r * 0.35, r * 0.5, 0, 7); g.fill();
    g.fillStyle = ONE; g.beginPath(); g.ellipse(x, y + r * 0.3, r * 0.6, r * 0.62, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.18, y - r * 0.4, r * 0.17, 0, 7); g.arc(x + r * 0.18, y - r * 0.4, r * 0.17, 0, 7); g.fill();
    g.fillStyle = '#1d2b36'; g.beginPath(); g.arc(x - r * 0.16, y - r * 0.38, r * 0.09, 0, 7); g.arc(x + r * 0.2, y - r * 0.38, r * 0.09, 0, 7); g.fill();
  }
  function lantern(g, x, y, r, t) {
    glow(g, x, y, r * 1.9, TEN, 0.55 + 0.1 * Math.sin(t * 3));
    if (PP.art(g, 'lantern', x - r * 1.3, y - r * 1.36, r * 2.6, r * 2.6)) { tenInside(g, x, y, r); return; }
    g.fillStyle = '#8a4b2a'; g.fillRect(x - r * 0.34, y - r * 1.05, r * 0.68, r * 0.2); g.fillRect(x - r * 0.34, y + r * 0.85, r * 0.68, r * 0.2);
    g.strokeStyle = '#8a4b2a'; g.lineWidth = r * 0.08; g.beginPath(); g.arc(x, y - r * 1.1, r * 0.24, Math.PI, 0); g.stroke();
    g.fillStyle = TEN; g.beginPath(); g.ellipse(x, y, r * 0.86, r * 0.92, 0, 0, 7); g.fill();
    tenInside(g, x, y, r);
  }
  function tenInside(g, x, y, r) { // the ten that live inside
    g.fillStyle = '#fff2b8';
    for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(x + (i % 5 - 2) * r * 0.29, y - r * 0.14 + Math.floor(i / 5) * r * 0.3, r * 0.1, 0, 7); g.fill(); }
  }
  function numeral(g, n, x, y, size, plain, hot) { // tens in orange, ones in yellow
    const s = String(n), dx = size * 0.62;
    g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    [...s].forEach((c, i) => {
      const ones = i === s.length - 1, k = hot === (ones ? 'ones' : 'tens') ? 1.18 : 1, X = x + (i - (s.length - 1) / 2) * dx;
      g.save(); g.translate(X, y); g.scale(k, k);
      g.lineWidth = size * 0.14; g.strokeStyle = '#1b2350'; g.strokeText(c, 0, 0);
      g.fillStyle = plain ? '#fff' : ones ? ONE : TEN; g.fillText(c, 0, 0); g.restore();
    });
  }
  function night(g, w, h, t) {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, NIGHT[0]); s.addColorStop(1, NIGHT[1]);
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.globalAlpha = 0.3 + 0.3 * Math.sin(t * 1.5 + i); g.fillStyle = '#fff'; g.beginPath(); g.arc((i * 97.3) % w, (i * 61.7) % (h * 0.75), 1 + i % 3 * 0.6, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    for (const [x, y, rx, ry, c1, c2] of [[0.15, 1.02, 0.6, 0.24, '#3a4a9a', '#232c66'], [0.85, 1.04, 0.7, 0.22, '#2c5f78', '#173349']]) {
      const s2 = g.createLinearGradient(0, h * (y - ry), 0, h); s2.addColorStop(0, c1); s2.addColorStop(1, c2);
      g.fillStyle = s2; g.beginPath(); g.ellipse(w * x, h * y, w * rx, h * ry, 0, 0, 7); g.fill();
    }
    const z = Math.min(w, h) * 0.11;
    g.globalAlpha = 0.55; for (const [x, y] of [[0.05, 0.82], [0.93, 0.83], [0.8, 0.84]]) PP.drawEmoji(g, '🌲', w * x, h * y, z); g.globalAlpha = 1;
  }

  // ---------- modules ----------
  const MODS = [
    { icon: '🐞', sky: ['#4fb8e8', '#b9ecff'], ground: '#5cc98a' }, { icon: '🧺', sky: ['#ff9a6b', '#ffd9b0'], ground: '#f2b25c' }, { icon: '🎈', sky: ['#7c8cf0', '#c9d2ff'], ground: '#8fa3e8' },
    { icon: '🏮', sky: NIGHT, ground: '#232c66' }, { icon: '🐾', sky: ['#3fb59a', '#bff0de'], ground: '#4aa36b' }, { icon: '🍪', sky: ['#d98a5a', '#ffe0bd'], ground: '#b9713f' },
    { icon: '🍕', sky: ['#e8705f', '#ffd2c2'], ground: '#d95a4a' }, { icon: '⚖️', sky: ['#5a9fd6', '#d3ecff'], ground: '#6fb5a0' }, { icon: '🔤', sky: ['#b06be0', '#ecd2ff'], ground: '#9455c8' },
    { icon: '🧩', sky: ['#3f8f8a', '#b5e6df'], ground: '#2f7a72' }, { icon: '🔬', sky: ['#45b36b', '#d2f5c8'], ground: '#3a9a55' },
  ];
  const TRACKS = [[0, 1, 2, 3, 4, 5, 6, 7], [8], [9], [10]]; // math, words, logic, science
  const REVIEW = 90, PLACE = 91, TALK = 92, ROOM = 100; // level numbers that are not lessons
  const notes = () => PP.players.current().tutor || {};
  const passed = (l) => { const n = notes()[l.id]; return !!n && (n.done || n.known); };
  const lessons = () => PP.LESSONS, title = (l) => T().titles[l.id];
  const dueNow = () => lessons().filter((l) => { const n = notes()[l.id]; return n && n.done && n.due <= Date.now(); }).sort((a, b) => notes()[a.id].due - notes()[b.id].due);

  // Which lesson comes next, and why. Two math lessons, then one of the other subjects. If sums went
  // wrong in the first game, the lesson about them comes first.
  const FACTS = { p: ['suma', 'sumb', 'sumc'], m: ['suba', 'subb'], x: ['mula', 'mulb', 'mulc'], d: ['diva', 'divb'] };
  function nextLesson() {
    const math = PP.players.current().math || {}, bad = { p: 0, m: 0, x: 0, d: 0 };
    for (const [f, v] of Object.entries(math.facts || {})) if (v < 0) bad[f.match(/[pmxd]/)[0]]++;
    const latest = lessons().filter((l) => (notes()[l.id] || {}).runs).sort((a, b) => notes()[b.id].at - notes()[a.id].at)[0];
    const open = (t) => TRACKS[t].flatMap((m) => lessons().filter((l) => l.mod === m && !passed(l))), first = open(0)[0];
    const [kind, n] = Object.entries(bad).sort((a, b) => b[1] - a[1])[0];
    if (n >= 3) { const l = lessons().find((x) => FACTS[kind].includes(x.id) && !passed(x)); if (l && (!first || l.mod <= first.mod + 1)) return { l, why: 'game' }; }
    // a subject that is hard in the questions gets the next lesson, but not twice in a row
    for (const s of PP.quiz.weak()) { const t = { m: 0, l: 1, g: 2, n: 3, b: 3, w: 3 }[s], l = t != null && open(t)[0]; if (l && !(latest && TRACKS[t].includes(latest.mod))) return { l, why: 'quiz' }; }
    const done = TRACKS.map((ms) => lessons().filter((l) => ms.includes(l.mod) && (notes()[l.id] || {}).done).length), others = [1, 2, 3].filter((t) => open(t).length).sort((a, b) => done[a] - done[b]);
    const side = done[1] + done[2] + done[3], t = others.length && (!first || done[0] >= 2 * (side + 1)) ? others[0] : 0, l = open(t)[0];
    return l ? { l, why: (notes()[l.id] || {}).runs ? 'again' : 'track' } : null;
  }

  // How hard the practice of a lesson starts: 2 when the last ones on this track were easy, 0 when they needed much help
  PP.lesson.pace = (L) => {
    const track = TRACKS.find((ms) => ms.includes(L.mod)), last = lessons().filter((l) => l !== L && track.includes(l.mod) && (notes()[l.id] || {}).runs).sort((a, b) => notes()[b.id].at - notes()[a.id].at).slice(0, 3);
    const mine = notes()[L.id]; if (mine && mine.runs && !mine.done) return 0;
    const [a, b] = last.flatMap((l) => Object.values(notes()[l.id].ok)).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
    return b < 10 ? 1 : a / b >= 0.9 ? 2 : a / b < 0.6 ? 0 : 1;
  };

  // ---------- the map ----------
  function map(stage) {
    const box = el('div', 'tu-map'), next = nextLesson(), due = dueNow(), top = el('div', 'tu-top');
    const go = (level) => () => { PP.sfx.tap(); PPApp.startGame(PP.tutor, level); };
    const big = (cls, icon, label, level) => { const b = el('button', 'tu-big ' + cls); b.append(el('i', '', icon), el('b', '', label)); b.onclick = go(level); top.append(b); };
    if (next) big('next', '▶️', `${T().next}: ${title(next.l)}`, next.l.n);
    if (due.length) big('', '🔁', T().review, REVIEW);
    if (!lessons().some(passed)) big('', '🎯', T().place, PLACE);
    big('', '💬', T().talk, TALK);
    box.append(top);
    MODS.forEach((m, i) => {
      const part = el('section', 'tu-mod'), row = el('div', 'tu-path'), all = lessons().filter((l) => l.mod === i);
      part.style.setProperty('--m', m.sky[0]); part.append(el('h3', '', `${m.icon} ${T().mods[i]}`));
      for (const l of all) {
        const n = notes()[l.id], b = el('button', 'tu-node' + (next && next.l === l ? ' next' : '') + (n && n.done ? ' done' : ''));
        b.dataset.lesson = l.id; b.append(el('b', '', title(l)), el('span', '', n && n.done ? '★' : n && n.known ? '✓' : '▶')); b.onclick = go(l.n); row.append(b);
      }
      const free = el('button', 'tu-node free'); free.dataset.room = i; free.append(el('b', '', T().free), el('span', '', '🎨')); free.onclick = go(ROOM + i); row.append(free);
      part.append(row); box.append(part);
    });
    const grown = el('button', 'tu-adults', '🔒 ' + T().adults);
    grown.onclick = () => { PP.sfx.tap(); PP.adult.gate(() => { if (box.isConnected) report(box); }); };
    box.append(grown); stage.append(box);
    const at = box.querySelector('.tu-node.next'); if (at && lessons().some(passed)) at.scrollIntoView({ block: 'center' });
    return { stop() { box.remove(); } };
  }

  // ---------- notes for grown-ups ----------
  function report(box) {
    const over = el('div', 'overlay tu-over'), card = el('div', 'card-pop tu-report'), t = T(), me = PP.players.current(), all = lessons(), ran = all.filter((l) => (notes()[l.id] || {}).runs).sort((a, b) => notes()[b.id].at - notes()[a.id].at);
    card.append(el('h2', '', t.adults), el('p', 'tu-sub', `${me.avatar} ${me.name} · ${t.of.replace('{a}', all.filter((l) => (notes()[l.id] || {}).done).length).replace('{b}', all.length)}`));
    const bars = el('div', 'tu-bars');
    MODS.forEach((m, i) => { const row = el('div'), ls = all.filter((l) => l.mod === i); row.append(el('span', '', `${m.icon} ${t.mods[i]}`)); const dots = el('span', 'dots'); for (const l of ls) dots.append(el('i', (notes()[l.id] || {}).done ? 'on' : passed(l) ? 'half' : '')); row.append(dots); bars.append(row); });
    card.append(bars);
    const next = nextLesson(); if (next) card.append(el('p', '', `${t.nextIs.replace('{x}', `${t.mods[next.l.mod]}, ${title(next.l)}`)} ${t.why[next.why]}`));
    if (!ran.length) card.append(el('p', '', t.none));
    const due = dueNow(); if (due.length) card.append(el('p', '', `${t.due}: ${due.map(title).join(', ')}.`));
    for (const l of ran.slice(0, 5)) { // the latest lessons
      const n = notes()[l.id], sum = Object.values(n.ok).reduce((s, [a, b]) => [s[0] + a, s[1] + b], [0, 0]), worst = Object.keys(n.miss).filter((k) => n.miss[k]).sort((a, b) => n.miss[b] - n.miss[a])[0], item = el('div', 'tu-last');
      item.append(el('b', '', `${n.done ? '★' : '◐'} ${title(l)}`), el('p', '', t.first.replace('{a}', sum[0]).replace('{b}', sum[1])));
      if (worst) item.append(el('p', '', l.id === 'ten' ? `${t.confused} ${t.miss[worst] || ''}` : `${t.heard}: “${PP.phrase(worst)}”`));
      card.append(item);
    }
    if (ran.length) { const l = ran.find((x) => !notes()[x.id].done) || ran[0]; card.append(el('p', 'tu-home', `🏠 ${t.atHome}: ${t.homes[l.mod]}`)); }
    card.append(PP.talk.panel());
    const again = el('button', 'tu-adults dark', '🎯 ' + t.place); again.onclick = () => { PP.sfx.tap(); PPApp.startGame(PP.tutor, PLACE); };
    const ok = el('button', 'big-btn go', PP.t('done')); ok.onclick = () => { PP.sfx.tap(); over.remove(); };
    card.append(again, ok); over.append(card); box.parentNode.append(over);
    const old = PPApp.current(), stop = old.inst.stop; old.inst.stop = () => { over.remove(); stop(); };
  }

  // ---------- one lesson, remembering, level check ----------
  const bar = () => document.getElementById('hud-mid');
  const running = (S, work) => { PP.talk.inLesson(S, bar()); work.catch((e) => console.error(e)); return { stop: S.stop, repeat: S.repeat, _S: S }; };
  function lesson(stage, api, l) {
    const S = PP.lesson.session(stage, MODS[l.mod]);
    return running(S, PP.lesson.teach(S, l, 'm' + l.mod, (note, stars) => { if (note.done && !(notes()[l.id] || {}).done) PP.coins.lesson(true, false, 3); PP.players.taught(l.id, note); api.win(stars, l.id + '_c'); }));
  }
  const askOne = async (S, l, d) => { await PP.voiceReady(['tutor', 'm' + l.mod]); S.reset(); const [kit, args] = l.gen(d); S.kit = kit; S.asked++; S.slip = null; const r = await PP.kits[kit](S, args); PP.log.answer('t_' + l.id, r.first, { ...S.slip, w: r.why }); return r.first; };
  function review(stage, api) { // a minute with things learned days ago
    const S = PP.lesson.session(stage, MODS[7]), list = dueNow().slice(0, 5);
    return running(S, (async () => {
      await PP.voiceReady(['tutor']); await S.pause(200); await S.say('rv_hi', true); let good = 0;
      for (const l of list) { const right = await askOne(S, l, 1); PP.coins.lesson(right, false); if (right) good++; PP.players.remembered(l.id, right); }
      S.reset(); await S.say('rv_end', true); api.win(good >= list.length - 1 ? 3 : 2, 'rv_end');
    })());
  }
  const CHECK = ['numa', 'numb', 'numd', 'suma', 'sumb', 'sumc', 'suba', 'subb', 'ten', 'tena', 'mula', 'diva', 'frab', 'balb'];
  function place(stage, api) { // harder and harder, until two slips
    const S = PP.lesson.session(stage, MODS[0]);
    return running(S, (async () => {
      await PP.voiceReady(['tutor']); await S.pause(200); await S.say('pl_hi', true); let slips = 0; const knows = new Set();
      for (const id of CHECK) { const l = lessons().find((x) => x.id === id); if (await askOne(S, l, 1)) { for (const x of lessons()) if (x.mod === l.mod && lessons().indexOf(x) <= lessons().indexOf(l)) knows.add(x.id); } else if (++slips === 2) break; }
      PP.players.known([...knows]); S.reset(); await S.say('pl_end', true); api.win(3, 'pl_end');
    })());
  }

  // ---------- the lesson: ten fireflies light one lantern ----------
  function tenLesson(stage, api) {
    const view = PP.fitCanvas(stage), { g } = view;
    const talk = el('button', 'tu-talk'); talk.innerHTML = '<img src="art/leo.webp" alt=""><img class="open" src="art/leo-talk.webp" alt=""><span role="status"></span>';
    const ctl = el('div', 'tu-ctl');
    stage.append(talk, ctl);
    const st = { flies: [], lamps: [], target: 0, plain: false, live: false, hot: '', counted: 0, need: 0, busy: false, tap: null, hint: 0, beat: '', dance: false };
    const took = { ok: { count: [0, 0], toten: [0, 0], build: [0, 0], read: [0, 0] }, miss: { count: 0, toten: 0, swap: 0, sum: 0, tens: 0, less: 0, more: 0 } };
    const t0 = Date.now(), timers = new Set();
    let raf = 0, alive = true, last = '', skip = null, talkEnd = 0;

    // ----- time: every wait ends quietly when the lesson is closed -----
    const wait = (ms) => new Promise((ok) => { const id = setTimeout(() => { timers.delete(id); ok(); }, ms); timers.add(id); });
    const never = new Promise(() => {});
    const pause = async (ms) => { await wait(ms); if (!alive) await never; };

    // Leo says something. `hold` waits until the sentence is over; a tap skips it
    async function say(keys, hold) {
      keys = [].concat(keys); last = keys;
      talk.lastChild.textContent = (keys.length > 1 ? keys.filter((k) => !/^n\d/.test(k)) : keys).map(PP.phrase).join(' ');
      talk.classList.remove('pop'); void talk.offsetWidth; talk.classList.add('pop');
      PP.say(keys); talkEnd = Date.now() + (PP.data.opts.voice ? PP.sayTime(keys) * 1000 : 0);
      if (!hold) return;
      const ms = PP.data.opts.voice ? PP.sayTime(keys) * 1000 + 250 : 900 + talk.lastChild.textContent.length * 55;
      await Promise.race([pause(ms), new Promise((ok) => { skip = ok; })]);
      skip = null; if (!alive) await never;
    }
    const mouth = setInterval(() => talk.classList.toggle('open', Date.now() < talkEnd && !talk.classList.contains('open')), 140);
    talk.onclick = () => { if (skip) { PP.hush(); talkEnd = 0; skip(); } else say(last); };

    // ----- places: tens always on the left, ones on the right, as in the written number -----
    function layout() {
      const { w, h } = view, short = h < 520, top = short ? 96 : 184, bottom = h - (short ? 92 : 130), card = st.target ? Math.min(92, (bottom - top) * 0.28) : 0;
      const W = Math.min(w - 20, 860), x0 = (w - W) / 2, y0 = top + card, H = bottom - y0 - (st.live ? 56 : 0);
      const tall = w < h * 0.8, cols = tall ? 2 : 5, rows = 10 / cols; // on a phone the branch stands upright: two columns of five
      const cell = Math.min(W * (tall ? 0.5 : 0.62) / (cols + 0.2), H / (rows + 0.3), 92), fx = x0 + W * 0.69, fy = y0 + H / 2, lr = Math.min(W * (tall ? 0.105 : 0.085), H * 0.2, 66);
      return { w, h, cols, rows, W, x0, top, y0, H, bottom, card, cell, fx, fy, lr, lx: x0 + W * 0.17 };
    }
    const seat = (i, L = layout()) => { const c = L.cols === 2 ? Math.floor(i / 5) : i % 5, r = L.cols === 2 ? i % 5 : Math.floor(i / 5); return { x: L.fx + (c - (L.cols - 1) / 2) * L.cell, y: L.fy + (r - (L.rows - 1) / 2) * L.cell }; };
    const hook = (i, n, L = layout()) => { const two = n > 1; return { x: L.lx + (two ? (i % 2 - 0.5) * L.lr * 2.3 : 0), y: L.fy + (n > 2 ? (Math.floor(i / 2) - 0.5) * L.lr * 2.5 : 0) }; };

    function addFly(x, y) {
      const p = x == null ? { x: view.w * (0.3 + Math.random() * 0.6), y: view.h + 30 } : { x, y };
      st.flies.push({ ...p, wob: Math.random() * 6 }); PP.sfx.up(st.flies.length);
    }
    async function settle(tens, ones) { // put this many there
      st.flies.length = Math.min(st.flies.length, ones); st.lamps.length = Math.min(st.lamps.length, tens);
      while (st.lamps.length < tens) st.lamps.push({ x: view.w * 0.2, y: -60 });
      for (let i = st.flies.length; i < ones; i++) { addFly(); await pause(110); }
    }
    async function fuse() { // ten become one
      st.busy = true; await pause(420);
      const p = hook(st.lamps.length, st.lamps.length + 1); st.flies.forEach((f) => { f.to = p; }); PP.sfx.whoosh();
      await pause(620);
      st.flies = []; st.lamps.push({ ...p, pop: 1 }); PP.sfx.good(); PP.confetti(25);
      await pause(300); st.busy = false;
    }
    async function open() { // one becomes ten
      st.busy = true; const p = st.lamps.pop(); PP.sfx.whoosh();
      for (let i = 0; i < 10; i++) st.flies.push({ x: p.x, y: p.y, wob: i });
      await pause(700); st.busy = false;
    }

    // ----- questions -----
    const button = (cls, label, fn, draw) => {
      const b = el('button', cls, draw ? null : label); b.setAttribute('aria-label', label);
      if (draw) { const c = document.createElement('canvas'); c.width = c.height = 120; const q = c.getContext('2d'); q.scale(2, 2); draw(q); b.append(c); }
      b.onclick = fn; ctl.append(b); return b;
    };
    const answer = (list) => new Promise((ok) => { ctl.innerHTML = ''; for (const n of list) button('tu-num', String(n), () => { PP.sfx.tap(); ok(n); }).dataset.n = n; });
    const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    const was = !!(notes().ten || {}).done;
    function note(skill, first, why) { PP.coins.lesson(first, was); PP.log.answer('t_ten', first, { w: 'ten_' + why }); took.ok[skill][1]++; if (first) took.ok[skill][0]++; else if (why) took.miss[why]++; }
    const near = (n) => shuffle([n, n - 1, n + 1]);

    // How many are here?
    async function howMany(n) {
      st.beat = 'count'; await settle(0, n); say('tu_count');
      const opts = near(n);
      for (let tries = 0; ; tries++) {
        const a = await answer(opts); if (!alive) await never;
        if (!tries) note('count', a === n, 'count');
        if (a === n) { PP.sfx.good(); ctl.innerHTML = ''; await pause(600); return !tries; }
        PP.sfx.nope(); ctl.innerHTML = ''; say('tu_e_count'); // count them together, one by one
        for (st.counted = 1; st.counted <= n; st.counted++) { PP.sfx.up(st.counted); await pause(480); }
        await pause(500); st.counted = 0;
      }
    }
    // How many more until ten?
    async function toTen(n) {
      st.beat = 'toten'; await settle(0, n); say('tu_toten');
      const right = 10 - n, opts = right === 1 ? shuffle([1, 2, 3]) : near(right);
      for (let tries = 0; ; tries++) {
        const a = await answer(opts); if (!alive) await never;
        if (!tries) note('toten', a === right, 'toten');
        ctl.innerHTML = '';
        for (let i = 0; i < Math.min(a, right); i++) { addFly(); await pause(220); }
        if (a === right) { await fuse(); await pause(500); return !tries; }
        await pause(400); PP.sfx.nope();
        if (a > right) { st.extra = a - right; await say('tu_e_more10', true); st.extra = 0; } else { st.need = right - a; await say('tu_e_less10', true); st.need = 0; }
        st.flies.length = n; await pause(300);
      }
    }
    // Make this number. Ten single fireflies turn into a lantern by themselves, so both ways work
    async function build(n, o) {
      st.beat = 'build'; st.flies = []; st.lamps = []; st.target = n; st.plain = !!o.alone; st.live = !!o.live; st.hot = '';
      const T1 = Math.floor(n / 10), O1 = n % 10;
      say(o.first ? ['tu_build', 'n' + n] : 'n' + n);
      for (let tries = 0; ; tries++) {
        await new Promise((ok) => {
          ctl.innerHTML = '';
          button('tu-add', T().addTen, async () => { if (st.busy || st.lamps.length > 3) return; PP.sfx.pop(); st.lamps.push({ x: view.w * 0.2, y: view.h, pop: 1 }); st.hot = ''; }, (q) => lantern(q, 30, 32, 20, 0)).dataset.k = 'ten';
          button('tu-add', T().addOne, async () => { if (st.busy) return; addFly(); st.hot = ''; if (st.flies.length === 10) { if (st.lamps.length > 3) st.flies.pop(); else await fuse(); } }, (q) => firefly(q, 30, 33, 19, 0)).dataset.k = 'one';
          button('tu-undo', T().clear, () => { if (st.busy) return; PP.sfx.tap(); st.flies = []; st.lamps = []; }).textContent = '↺';
          button('tu-ok', T().check, () => { if (!st.busy && st.flies.length + st.lamps.length) ok(); }).textContent = '✓';
        });
        if (!alive) await never;
        const a = st.lamps.length, b = st.flies.length, why = a === T1 && b === O1 ? '' : a === O1 && b === T1 ? 'swap' : a !== T1 ? 'tens' : b < O1 ? 'less' : 'more';
        if (!tries) note('build', !why, why);
        if (!why) { PP.sfx.good(); ctl.innerHTML = ''; st.hot = ''; await pause(900); st.target = 0; st.live = false; return !tries; }
        PP.sfx.nope(); st.plain = false; st.hot = why === 'tens' || why === 'swap' ? 'tens' : 'ones'; st.live = true;
        if (tries >= 2) { // Leo shows how
          ctl.innerHTML = ''; await say('tu_show', true); st.flies = []; st.lamps = []; await pause(300);
          st.hot = 'tens'; for (let i = 0; i < T1; i++) { st.lamps.push({ x: view.w * 0.2, y: view.h, pop: 1 }); PP.sfx.pop(); await pause(800); }
          st.hot = 'ones'; await settle(T1, O1); await pause(1200); st.hot = ''; st.target = 0; st.live = false; return false;
        }
        say('tu_e_' + why);
      }
    }
    // Which number is this?
    async function read(n, first) {
      st.beat = 'read'; st.target = 0; st.live = false; st.flies = []; st.lamps = []; await settle(Math.floor(n / 10), n % 10);
      const t1 = Math.floor(n / 10), o1 = n % 10, opts = shuffle([...new Set([n, o1 * 10 + t1, t1 + o1])]);
      if (first) say('tu_read'); else { say('tu_read'); }
      for (let tries = 0; ; tries++) {
        const a = await answer(opts); if (!alive) await never;
        const why = a === n ? '' : a === t1 + o1 ? 'sum' : 'swap';
        if (!tries) note('read', !why, why);
        ctl.innerHTML = '';
        if (!why) { st.target = n; PP.sfx.good(); await pause(1000); st.target = 0; return !tries; }
        PP.sfx.nope(); st.wrong = a;
        await say('tu_e_' + why, true);
        if (why === 'sum') { // look inside: a lantern is ten, not one
          const kept = st.flies, lamps = st.lamps.length; st.flies = [];
          await open(); for (let i = 1; i <= 10; i++) { st.counted = i; PP.sfx.up(i); await pause(230); }
          st.counted = 0; await fuse(); st.lamps.length = lamps; st.flies = kept;
        }
        st.wrong = 0;
      }
    }

    // ----- the plan of the lesson -----
    async function run() {
      // 1. play first: something surprising happens at ten
      await PP.voiceReady('tutor'); await pause(200);
      st.beat = 'explore'; say('tu_hello');
      await new Promise((ok) => { st.tap = async (x, y) => { if (st.busy || st.flies.length > 9) return; addFly(x, y); st.idle = 0; if (st.flies.length === 10) { st.tap = null; await fuse(); ok(); } }; });
      st.beat = 'wow'; await say('tu_wow', true); await pause(300); st.lamps = [];
      // 2. two quick questions show where to start
      const c = await howMany(6);
      if (!c) await howMany(4);
      const q = await toTen(8);
      st.lamps = [];
      if (!q) { await toTen(9); st.lamps = []; await toTen(7); st.lamps = []; }
      const easy = !c || !q;
      // 3. look inside the lantern
      st.beat = 'open'; st.flies = []; st.lamps = [{ x: view.w * 0.2, y: -60 }]; say('tu_open');
      await new Promise((ok) => { st.tap = async (x, y) => { const p = st.lamps[0]; if (st.busy || !p || Math.hypot(x - p.x, y - p.y) > layout().lr * 2.2) return; st.tap = null; await open(); ok(); }; });
      await say('tu_worth', true); await fuse(); await pause(500);
      // 4. make numbers, then read them; the size follows how it went
      const b1 = await build(easy ? 11 : 13, { first: true, live: true }), b2 = await build(easy ? 12 : 16, {});
      if (!b1 && !b2) await build(easy ? 13 : 14, {});
      const r1 = await read(easy ? 13 : 14, true);
      if (!r1) await read(12);
      // 5. on your own: this decides whether the idea is there
      const strong = !easy && b1 && b2 && r1, set = strong ? [23, 32, 24] : easy ? [12, 14, 13] : [15, 17, 12];
      st.beat = 'alone'; st.lamps = []; st.flies = []; await say('tu_alone', true);
      const last3 = [await read(set[0]), await build(set[1], { alone: true }), await read(set[2])];
      let done = last3.filter(Boolean).length >= 2;
      for (let i = 0; !done && i < 2; i++) { // not yet: a little more, then look again
        if (!i) await say('tu_more', true);
        const x = [14, 13, 16, 12][i * 2], y = [14, 13, 16, 12][i * 2 + 1], a = await build(x, { live: true }), b = await read(y); done = a && b;
      }
      const all = Object.values(took.ok).reduce((s, [a, b]) => [s[0] + a, s[1] + b], [0, 0]), stars = !done ? 1 : all[0] === all[1] ? 3 : 2;
      if (done && !was) PP.coins.lesson(true, false, 3);
      PP.players.taught('ten', { done, ok: took.ok, miss: took.miss, secs: Math.round((Date.now() - t0) / 1000) });
      st.beat = 'end'; st.dance = true; st.target = 0; await settle(2, 9); await say('tu_end', true);
      api.win(stars, 'tu_win');
    }

    // ----- drawing -----
    const onTap = (e) => { if (skip) { PP.hush(); skip(); return; } const r = view.c.getBoundingClientRect(); if (st.tap) st.tap(e.clientX - r.left, e.clientY - r.top); };
    view.c.addEventListener('pointerdown', onTap);
    function frame(ms) {
      const t = ms / 1000, L = layout(); st.idle = (st.idle || 0) + 1 / 60;
      g.clearRect(0, 0, L.w, L.h); night(g, L.w, L.h, t);
      if (st.beat !== 'end') { // the branch with ten places
        const c = L.cell; g.fillStyle = 'rgba(255,255,255,.08)'; const bw = c * (L.cols + 0.1), bh = c * (L.rows + 0.1); PP.roundRect(g, L.fx - bw / 2, L.fy - bh / 2, bw, bh, 26); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; g.stroke();
        for (let i = 0; i < 10; i++) { const p = seat(i, L), miss = st.need && i >= st.flies.length; g.strokeStyle = miss ? '#ff8f8f' : 'rgba(255,255,255,.35)'; g.lineWidth = miss ? 4 : 2; g.beginPath(); g.arc(p.x, p.y, c * 0.4 * (miss ? 1 + 0.08 * Math.sin(t * 8) : 1), 0, 7); g.stroke(); }
      }
      st.flies.forEach((f, i) => {
        const p = f.to || (st.dance ? { x: L.w * (0.5 + 0.42 * Math.cos(t * 0.8 + i * 0.7)), y: L.top + L.H * (0.5 + 0.4 * Math.sin(t * 1.1 + i)) } : seat(i, L));
        f.x += (p.x - f.x) * 0.13; f.y += (p.y - f.y) * 0.13;
        const on = st.counted && i < st.counted;
        firefly(g, f.x + Math.sin(t * 2 + f.wob) * 2, f.y + Math.cos(t * 2.4 + f.wob) * 2, L.cell * 0.32 * (st.counted === i + 1 ? 1.35 : 1), t + f.wob, on ? 2 : 1);
      });
      for (let i = 0; i < (st.extra || 0); i++) firefly(g, L.fx + (i - (st.extra - 1) / 2) * L.cell, L.fy + L.cell * (L.rows / 2 + 0.42) + Math.sin(t * 9 + i) * 8, L.cell * 0.3, t, 0.2); // no place left for these
      st.lamps.forEach((p, i) => { const q = hook(i, st.lamps.length, L); p.x += (q.x - p.x) * 0.14; p.y += (q.y - p.y) * 0.14; p.pop = Math.max(0, (p.pop || 0) - 0.03); lantern(g, p.x, p.y, L.lr * (1 + 0.35 * p.pop), t + i); });
      if (st.counted) numeral(g, st.counted, L.cols === 2 ? L.lx : L.fx, L.cols === 2 ? L.fy : L.fy - L.cell * 1.5, L.cols === 2 ? 96 : Math.min(64, L.cell), true);
      if (st.target) { g.fillStyle = 'rgba(255,255,255,.14)'; PP.roundRect(g, L.w / 2 - 70, L.top - 4, 140, L.card, 20); g.fill(); numeral(g, st.target, L.w / 2, L.top + L.card / 2 - 2, L.card * 0.86, st.plain, st.hot); }
      if (st.live) { const y = L.bottom - 26; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px Fredoka, sans-serif'; g.fillStyle = TEN; g.fillText(String(st.lamps.length), L.lx, y); g.fillStyle = ONE; g.fillText(String(st.flies.length), L.fx, y); }
      if (st.tap && st.idle > 2.5) { const p = st.beat === 'open' && st.lamps[0] ? st.lamps[0] : { x: L.w / 2, y: L.fy }; PP.drawEmoji(g, '👆', p.x + 8, p.y + L.lr * 0.9 + Math.sin(t * 6) * 8, 52); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    run().catch((e) => { if (alive) console.error(e); });
    return {
      stop() { alive = false; clearInterval(mouth); cancelAnimationFrame(raf); timers.forEach(clearTimeout); view.c.removeEventListener('pointerdown', onTap); talk.remove(); ctl.remove(); view.destroy(); },
      repeat() { PP.say(last); },
      _state: st, _notes: took, // for tests
    };
  }

  PP.tutor = {
    id: 'tutor', colors: ['#3b3f8f', '#1b2350'], wide: true,
    done: () => lessons().filter((l) => (notes()[l.id] || {}).done).length,
    next: () => 0, // after a lesson: back to the map, where the next one is marked
    start(stage, api) {
      const n = api.level, l = lessons().find((x) => x.n === n);
      if (n >= ROOM && MODS[n - ROOM]) return PP.freeRoom(stage, n - ROOM, MODS[n - ROOM]);
      if (n === TALK) return PP.talk.room(stage);
      if (n === REVIEW && dueNow().length) return review(stage, api);
      if (n === PLACE) return place(stage, api);
      return l ? (l.id === 'ten' ? tenLesson(stage, api) : lesson(stage, api, l)) : map(stage);
    },
  };
  PP.tutorDraw = { firefly, lantern };
})();
