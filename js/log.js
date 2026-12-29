// The diary: what each player did on each day, for the grown-ups' page (js/adult.js).
// One document per player, day and device in the collection "days", so two devices never write the
// same one; the page adds them up. A copy stays in this browser until it has been sent.
//
// Day: { p: player, epoch, day: '2026-12-22', dev,
//   l: [{ g: game, l: level, at, s: seconds, st: stars (0 = left early), ok, n: right first time of asked, x: times stuck }],
//   t: { topic: [right first time, asked] },          topic = run_p run_m run_x run_d run_c (sums in the first game) or t_<lesson>
//   e: [{ at, k: topic, qk: question, q: sum, a: chosen, r: right, w: reason }] }
PP.log = (() => {
  const KEY = 'leo-days-v1', IDLE = 60000, MAX = 150;
  let mine = {}, dev = '', col = null, run = null, touched = Date.now(), tick = 0;
  const busy = new Set();
  try { const s = JSON.parse(localStorage.getItem(KEY)) || {}; mine = s.days || {}; dev = s.dev || ''; } catch (e) {}
  if (!/^[a-z0-9]{4,12}$/.test(dev)) dev = Math.random().toString(36).slice(2, 10).padEnd(4, '0');
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ dev, days: mine })); } catch (e) {} };
  const two = (n) => String(n).padStart(2, '0');
  const dayOf = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const short = (v) => (v == null ? '' : String(v).slice(0, 40));
  const plain = ({ dirty, ...d }) => JSON.parse(JSON.stringify(d));

  function today() { // this player's page of the diary, on this device
    const p = PP.players.currentId(); if (!p) return null;
    const epoch = PP.players.current().epoch, day = dayOf(new Date()), id = `${p}_${day}_${epoch}_${dev}`;
    return mine[id] || (mine[id] = { p, epoch, day, dev, l: [], t: {}, e: [], dirty: true });
  }
  const page = () => (run ? run.page : today());
  function open() { // a visit counts once something happened in it
    if (!run || run.on) return;
    run.on = true; run.page.l.push(run.s); if (run.page.l.length > MAX) run.page.l.shift();
  }
  function changed(send) { const d = page(); if (d) d.dirty = true; keep(); if (send) sendAll(); }

  async function send(id) {
    const d = mine[id]; if (!col || !d || !d.dirty || busy.has(id)) return;
    busy.add(id); d.dirty = false;
    try {
      await col.doc(id).set(plain(d));
      if (d.day < dayOf(new Date(Date.now() - 7 * 864e5)) && !d.dirty) delete mine[id]; // safe online
    } catch (e) { d.dirty = true; }
    busy.delete(id); keep();
  }
  const sendAll = () => Object.keys(mine).forEach(send);

  setInterval(() => {
    if (!run || run.over || document.hidden || Date.now() - touched > IDLE) return;
    run.s.s++; if (run.s.s >= 5) open();
    if (run.on && ++tick % 20 === 0) changed(true);
  }, 1000);
  setInterval(sendAll, 15000); // whatever could not be sent before
  addEventListener('pointerdown', () => { touched = Date.now(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden && run && run.on) changed(true); });

  return {
    dayOf, dev: () => dev,
    online(db) { col = db.collection('days'); sendAll(); },
    start(g, level) {
      this.stop();
      const d = today(); if (!d) return;
      touched = Date.now(); run = { page: d, on: false, over: false, s: { g, l: level, at: Date.now(), s: 0, st: 0, ok: 0, n: 0, x: 0 } };
    },
    won(stars) { if (!run) return; open(); run.s.st = stars; run.over = true; changed(true); },
    stop() { if (run && run.on) changed(true); run = null; },
    answer(topic, right, info = {}) { // only the first try of a question
      const d = page(); if (!d) return;
      const t = d.t[topic] || (d.t[topic] = [0, 0]); t[1]++; if (right) t[0]++;
      if (run) { open(); run.s.n++; if (right) run.s.ok++; }
      if (!right) { d.e.push({ at: Date.now(), k: topic, qk: short(info.qk), q: short(info.q), a: short(info.a), r: short(info.r), w: short(info.w) }); if (d.e.length > MAX) d.e.shift(); }
      changed(false);
    },
    stuck() { if (!run) return; open(); run.s.x++; changed(false); },
    // Every page of one player: the ones online, and this device's own, which are newer. Returns a way to stop
    watch(p, epoch, fn) {
      let far = {}, off = null, alive = true;
      const tell = (state) => { const all = { ...far }; for (const [id, d] of Object.entries(mine)) if (d.p === p) all[id] = plain(d); fn(Object.values(all).filter((d) => d && d.p === p && (Number(d.epoch) || 0) === epoch), state); };
      tell(col ? 'loading' : 'device');
      if (col) off = col.where('p', '==', p).onSnapshot((snap) => { if (!alive) return; far = {}; for (const d of snap.docs) far[d.id] = d.data(); tell(snap.metadata.fromCache ? 'loading' : 'ok'); }, () => alive && tell('slow'));
      return () => { alive = false; if (typeof off === 'function') off(); };
    },
    async forget(p) { // the player was deleted
      if (run && run.page.p === p) run = null;
      for (const id of Object.keys(mine)) if (mine[id].p === p) delete mine[id];
      keep(); if (!col) return;
      try { const snap = await col.where('p', '==', p).get(); for (const d of snap.docs) await col.doc(d.id).delete(); } catch (e) {}
    },
  };
})();
