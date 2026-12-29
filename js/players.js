// Leo's Playland: players. Each player has a name, a picture and their own stars.
// Players live in the artifact's shared database, so they follow you to any device where the
// game is opened with an account that may save. A copy stays in this browser, so the game
// still works offline; anything won meanwhile is sent when the database answers again.
//
// Player: { name, avatar, kind: 'child' or 'adult' (opens with the code, js/adult.js), lang, stars: { gameId: { level: 1..3 } }, math, epoch, created }
// math = what the player can already do in the first game (see games/crowd-run.js):
//   { s: step, n: levels played in it, log: last answers as 1 and 0, facts: { '4p3': times right in a row, or -1 }, k: answers so far }
// tutor = notes from the lessons (js/tutor.js), one per lesson:
//   { ten: { done, known, runs, ok: { skill: [right first time, asked] }, miss: { mistake: times }, secs, box, due, at } }
//   known = the level check showed it; box = how often it was remembered later; due = when to ask again
// epoch goes up when progress is reset, so an old copy on another device can't bring stars back.
PP.players = (() => {
  const KEY = 'leo-players-v1';
  const AVATARS = ['🦁', '🐯', '🐼', '🐸', '🦊', '🐰', '🐙', '🦖', '🦄', '🐵', '🐧', '🐝', '🚀', '⚽', '🌟', '🌈'];
  const NAME_MAX = 14;

  const FIELDS = ['name', 'avatar', 'lang', 'kind']; // what the editor changes
  const same = (a, b) => FIELDS.every((f) => a[f] === b[f]);
  const take = (to, from) => { for (const f of FIELDS) to[f] = from[f]; };

  let local = {};         // id -> player, plus { synced, editing } for this device
  const remote = {};      // id -> player as the database last confirmed it
  const wroteAt = {};     // id -> when this page last saved it
  const deleted = new Set();
  const busy = new Set(); // one write at a time per player
  let currentId = null;
  let col = null;         // database collection, once connected
  let status = 'loading'; // loading | cloud | slow | device
  let listener = () => {};

  // ---------- cleaning (stored data is never trusted) ----------
  function cleanStars(s) {
    const out = {};
    if (!s || typeof s !== 'object') return out;
    for (const [g, levels] of Object.entries(s)) {
      if (!levels || typeof levels !== 'object') continue;
      for (const [l, n] of Object.entries(levels)) {
        const v = Math.min(3, Math.floor(Number(n)));
        if (/^\d+$/.test(l) && v > 0) (out[g] || (out[g] = {}))[l] = v;
      }
    }
    return out;
  }
  const cleanMath = (m) => {
    m = m && typeof m === 'object' ? m : {};
    const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
    const facts = {};
    for (const [f, v] of Object.entries(m.facts || {})) if (/^\d{1,2}[pmxd]\d{1,2}$/.test(f)) facts[f] = Math.max(-1, Math.min(9, Math.round(Number(v)) || 0));
    return { s: int(m.s, 99), n: int(m.n, 9999), log: String(m.log || '').replace(/[^01]/g, '').slice(-12), facts, k: int(m.k, 1e9) };
  };
  // quiz = what the player can do in the questions, by subject (games/quiz.js):
  //   { k: answers so far, sub: { m: { v: how much harder (+) or easier (-) than usual, k: answers, log: last ones as 1 and 0 } }, miss: { question: [times right since, ask again after] } }
  const cleanQuiz = (q) => {
    q = q && typeof q === 'object' ? q : {}; const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0)), sub = {}, miss = {};
    for (const [s, x] of Object.entries(q.sub || {})) if (/^[a-z]$/.test(s) && x) sub[s] = { v: Math.round(num(x.v, -8, 12) * 100) / 100, k: Math.floor(num(x.k, 0, 1e6)), log: String(x.log || '').replace(/[^01]/g, '').slice(-12) };
    for (const [key, x] of Object.entries(q.miss || {}).slice(-80)) if (/^[a-z][\w-]{1,40}$/.test(key) && Array.isArray(x)) miss[key] = [Math.floor(num(x[0], 0, 9)), Math.floor(num(x[1], 0, 1e14))];
    return { k: Math.floor(num(q.k, 0, 1e9)), sub, miss };
  };
  function cleanTutor(t) {
    const out = {}, int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
    const entries = (o) => Object.entries((o && typeof o === 'object' && o) || {}).filter(([k]) => /^[a-z][a-z0-9_]{0,15}$/.test(k)).slice(0, 12);
    for (const [id, n] of Object.entries((t && typeof t === 'object' && t) || {})) {
      if (!/^[a-z]{2,12}$/.test(id) || !n || typeof n !== 'object') continue;
      const ok = {}, miss = {};
      for (const [k, v] of entries(n.ok)) ok[k] = [int(v && v[0], 99), int(v && v[1], 99)];
      for (const [k, v] of entries(n.miss)) miss[k] = int(v, 99);
      out[id] = { done: !!n.done, known: !!n.known, runs: int(n.runs, 9999), ok, miss, secs: int(n.secs, 36000), box: int(n.box, 6), due: int(n.due, 1e14), at: int(n.at, 1e14) };
    }
    return out;
  }
  // notes in a that are newer than the ones in b
  function newer(a, b) {
    const out = {};
    for (const [id, n] of Object.entries(a)) if (!b[id] || n.at > b[id].at) out[id] = n;
    return out;
  }
  function clean(p) {
    p = p || {};
    return {
      name: String(p.name || 'Player').slice(0, NAME_MAX),
      avatar: AVATARS.includes(p.avatar) ? p.avatar : AVATARS[0],
      stars: cleanStars(p.stars),
      math: cleanMath(p.math),
      quiz: cleanQuiz(p.quiz),
      tutor: cleanTutor(p.tutor),
      epoch: Number(p.epoch) || 0,
      created: Number(p.created) || 0,
      lang: PP.LANGS.includes(p.lang) ? p.lang : PP.lang(),
      kind: p.kind === 'adult' ? 'adult' : 'child',
    };
  }
  // stars in a that beat the ones in b
  function better(a, b) {
    const out = {};
    for (const [g, levels] of Object.entries(a)) {
      for (const [l, n] of Object.entries(levels)) {
        if (n > ((b[g] || {})[l] || 0)) (out[g] || (out[g] = {}))[l] = n;
      }
    }
    return out;
  }
  const isEmpty = (o) => !Object.keys(o).length;
  function addStars(into, extra) {
    for (const [g, levels] of Object.entries(extra)) Object.assign(into[g] || (into[g] = {}), levels);
  }

  // ---------- this browser's copy ----------
  try {
    for (const [id, p] of Object.entries(JSON.parse(localStorage.getItem(KEY)) || {})) {
      local[id] = Object.assign(clean(p), { synced: !!p.synced, editing: !!p.editing });
    }
  } catch (e) { local = {}; }
  function keep() {
    try { localStorage.setItem(KEY, JSON.stringify(local)); } catch (e) {}
  }

  // ---------- database ----------
  function changed() { keep(); listener(); }
  function setStatus(s) { if (s !== status) { status = s; listener(); } }

  function onRemote(snap) {
    const seen = new Set();
    for (const d of snap.docs) {
      seen.add(d.id);
      if (deleted.has(d.id)) continue;
      const r = clean(d.data());
      if (!d.metadata.hasPendingWrites) remote[d.id] = r;
      const l = local[d.id];
      if (!l) { local[d.id] = Object.assign(clean(r), { synced: true, editing: false }); continue; }
      l.synced = true;
      if (r.epoch > l.epoch) { l.stars = cleanStars(r.stars); l.math = cleanMath(r.math); l.quiz = cleanQuiz(r.quiz); l.tutor = cleanTutor(r.tutor); l.epoch = r.epoch; }
      else if (r.epoch === l.epoch) {
        addStars(l.stars, better(r.stars, l.stars));
        if (r.quiz.k > l.quiz.k) l.quiz = cleanQuiz(r.quiz);
        if (r.math.k > l.math.k) l.math = cleanMath(r.math); // the device with more answers knows best
        Object.assign(l.tutor, cleanTutor(newer(r.tutor, l.tutor)));
      }
      if (!l.editing) take(l, r);
      l.created = r.created || l.created;
    }
    if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) {
      // deleted on another device (ignore players this page saved a moment ago)
      for (const id of Object.keys(local)) {
        if (!seen.has(id) && local[id].synced && !(Date.now() - (wroteAt[id] || 0) < 60000)) {
          delete local[id]; delete remote[id];
        }
      }
      status = 'cloud';
      Object.keys(local).forEach(push);
    }
    changed();
  }

  // Save whatever the database doesn't have yet for this player
  async function push(id) {
    if (!col || busy.has(id)) return;
    busy.add(id);
    let retry = false;
    try {
      while (local[id] && !deleted.has(id)) {
        const l = local[id], r = remote[id];
        const full = clean(l);
        const ref = col.doc(id);
        const wasEditing = l.editing;
        if (!r && l.synced) break; // wait until the database has told us what it holds
        if (!r || l.epoch > r.epoch) {
          await ref.set(full);
          remote[id] = full;
        } else {
          const patch = {};
          const stars = l.epoch === r.epoch ? better(l.stars, r.stars) : {};
          if (!isEmpty(stars)) patch.stars = stars;
          if (l.epoch === r.epoch && l.math.k > r.math.k) patch.math = cleanMath(l.math);
          if (l.epoch === r.epoch && l.quiz.k > r.quiz.k) patch.quiz = cleanQuiz(l.quiz);
          const lessons = l.epoch === r.epoch ? newer(l.tutor, r.tutor) : {};
          if (!isEmpty(lessons)) patch.tutor = cleanTutor(lessons);
          if (l.editing && !same(l, r)) take(patch, l);
          if (isEmpty(patch)) { l.editing = false; break; }
          await ref.update(patch); // merges, so stars won on another device stay
          const next = clean(r);
          addStars(next.stars, cleanStars(patch.stars));
          if (patch.math) next.math = patch.math;
          if (patch.quiz) next.quiz = patch.quiz;
          if (patch.tutor) Object.assign(next.tutor, patch.tutor);
          if (patch.name) take(next, patch);
          remote[id] = next;
        }
        wroteAt[id] = Date.now();
        if (local[id]) {
          local[id].synced = true;
          if (wasEditing && same(local[id], full)) local[id].editing = false;
        }
        keep();
      }
    } catch (e) {
      const code = e && e.code;
      if (code === 'revoked' || code === 'not_granted' || code === 'invalid_argument' || code === 'quota_exceeded') setStatus('device');
      else { setStatus('slow'); retry = true; }
    } finally { busy.delete(id); }
    if (retry) setTimeout(() => push(id), 5000 + Math.random() * 3000);
  }

  async function connect() {
    if (!window.claude || !window.claude.use) { setStatus('device'); return; }
    const slow = setTimeout(() => setStatus('slow'), 10000);
    let db = null;
    try { db = await window.claude.use('db'); } catch (e) {}
    if (!db) { clearTimeout(slow); setStatus('device'); return; }
    PP.log.online(db); PP.adult.online(db);
    col = db.collection('players');
    col.onSnapshot(
      (snap) => { if (!snap.metadata.fromCache) clearTimeout(slow); onRemote(snap); },
      () => { clearTimeout(slow); setStatus('device'); }
    );
    // players made while we were connecting
    Object.keys(local).forEach((id) => { if (!local[id].synced) push(id); });
  }

  // ---------- used by the game ----------
  const DAY = 864e5;
  const NOBODY = { name: '', avatar: '', stars: {}, math: cleanMath(), quiz: cleanQuiz(), tutor: {}, epoch: 0, kind: 'child' };
  const current = () => local[currentId] || NOBODY;
  function touch(id) { changed(); push(id); }

  return {
    AVATARS, NAME_MAX, connect, current,
    currentId: () => (local[currentId] ? currentId : null),
    status: () => status,
    onchange(fn) { listener = fn; },
    list: () => Object.entries(local).map(([id, p]) => ({ id, name: p.name, avatar: p.avatar, kind: p.kind, stars: p.stars, created: p.created }))
      .sort((a, b) => a.created - b.created || (a.id < b.id ? -1 : 1)),
    get: (id) => local[id] || null,
    choose(id) { currentId = local[id] ? id : null; },
    add(name, avatar, kind) {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      local[id] = Object.assign(clean({ name, avatar, kind, lang: PP.lang(), created: Date.now() }), { synced: false, editing: false });
      touch(id);
      return id;
    },
    edit(id, change) { // { name, avatar, lang, kind }
      if (!local[id]) return;
      Object.assign(local[id], change, { editing: true });
      local[id].name = local[id].name.slice(0, NAME_MAX);
      touch(id);
    },
    win(gameId, level, n) {
      const p = local[currentId];
      if (!p) return;
      const g = p.stars[gameId] || (p.stars[gameId] = {});
      if (n > (g[level] || 0)) { g[level] = n; touch(currentId); }
    },
    learned(math) {
      const p = local[currentId];
      if (!p) return;
      p.math = cleanMath(math); touch(currentId);
    },
    asked(quiz) { const p = local[currentId]; if (!p) return; p.quiz = cleanQuiz(quiz); touch(currentId); },
    taught(lesson, note) { // what happened in a lesson
      const p = local[currentId];
      if (!p) return;
      const old = p.tutor[lesson];
      const now = Date.now(), done = note.done || !!(old && old.done), first = done && !(old && old.done);
      Object.assign(p.tutor, cleanTutor({ [lesson]: { ...(old || {}), ...note, done, runs: (old ? old.runs : 0) + 1, box: first ? 1 : old ? old.box : 0, due: first ? now + DAY : old ? old.due : 0, at: now } }));
      touch(currentId);
    },
    known(lessons) { // the level check showed these
      const p = local[currentId];
      if (!p) return;
      for (const id of lessons) Object.assign(p.tutor, cleanTutor({ [id]: { ...(p.tutor[id] || {}), known: true, at: Date.now() } }));
      touch(currentId);
    },
    remembered(lesson, right) { // asked again days later: longer and longer pauses while it goes well
      const p = local[currentId], old = p && p.tutor[lesson];
      if (!old) return;
      const box = right ? Math.min(6, old.box + 1) : 0, now = Date.now();
      Object.assign(p.tutor, cleanTutor({ [lesson]: { ...old, box, due: now + [1, 1, 3, 7, 16, 35, 70][box] * DAY, at: now } }));
      touch(currentId);
    },
    reset(id) {
      if (!local[id]) return;
      local[id].stars = {}; local[id].math = cleanMath(); local[id].quiz = cleanQuiz(); local[id].tutor = {}; local[id].epoch++;
      touch(id);
    },
    remove(id) {
      deleted.add(id);
      delete local[id]; delete remote[id];
      if (currentId === id) currentId = null;
      changed();
      if (col) col.doc(id).delete().catch(() => { deleted.delete(id); setStatus('slow'); });
    },
  };
})();
