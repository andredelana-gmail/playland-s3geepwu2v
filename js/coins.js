// Coins: one coin is one minute of play. Every child gets new coins each day (they don't add up), and can win
// more by learning (Rescue Show, lessons, lab), up to a limit. All of that is free,
// and grown-ups' profiles have coins too, but may go on without. The amounts are set on the grown-ups' page and kept on this device.
PP.coins = (() => {
  const KEY = 'leo-coins-v1', BASE = { on: true, day: 30, earn: 30, keep: false }, MIN = 60, OVER = 300, IDLE = 60000;
  const $ = (id) => document.getElementById(id), T = () => PP.t('coins');
  let all = {}, running = false, over = 0, touched = Date.now(), won = 0, again = 0;
  try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} };
  const cfg = () => ({ ...BASE, ...(PP.data.coins || {}) });
  const set = (o) => { PP.data.coins = { ...cfg(), ...o }; PP.save(); };
  const free = (g) => g === PP.tutor || g.side || g.id === 'rescue-show';
  // Every profile has coins. Only a child has to stop when they are gone; a grown-up can go on and test
  const on = (id = PP.players.currentId()) => !!(id && PP.players.get(id)) && cfg().on;
  const stops = () => PP.players.current().kind !== 'adult';
  function wallet(id = PP.players.currentId()) { // { day, base: today's coins, extra: won or given, won: won today, secs: played of the coin in use, used: seconds played today }
    const day = PP.log.dayOf(new Date()), w = all[id];
    if (w && w.day === day) return w;
    all[id] = { day, base: cfg().day, extra: w && cfg().keep ? w.extra : 0, won: 0, secs: 0, used: 0 }; keep();
    return all[id];
  }
  const left = (id) => { const w = wallet(id); return w.base + w.extra; };
  const room = (id) => Math.max(0, cfg().earn - wallet(id).won); // how many can still be won today
  function earn(n) { // returns how many it really gave
    if (!on()) return 0;
    const w = wallet(), k = Math.min(n, room()); w.extra += k; w.won += k; won += k; keep(); draw(); return k;
  }
  // Lessons: a coin for every answer that is right at once, and three for finishing a new one. A lesson done before pays three at most
  function lesson(right, old, n = 1) {
    if (!right || (old && again >= 3)) return 0; if (old) { n = Math.min(n, 3 - again); again += n; }
    const k = earn(n); if (k) { const e = document.createElement('div'); e.className = 'coin-fly'; e.innerHTML = `<i>🪙</i><b>+${k}</b>`; document.getElementById('game').append(e); setTimeout(() => e.remove(), 1700); setTimeout(() => PP.sfx.coin(2), 250); } return k;
  }
  function draw() {
    const show = on(); for (const e of document.querySelectorAll('.coin-pill')) { e.hidden = !show; if (!show) continue; const b = e.querySelector('b'), n = String(left()); e.classList.toggle('low', left() <= 5); if (b.textContent !== n) { const up = +n > +b.textContent; b.textContent = n; e.classList.remove('up', 'down'); void e.offsetWidth; e.classList.add(up ? 'up' : 'down'); } }
  }
  // Before a stage: true when it may start. Otherwise the panel opens
  function enter(g) {
    running = false; over = 0; won = 0; again = 0; touched = Date.now();
    if (!on() || free(g)) { draw(); return true; }
    if (left() < 1 && stops()) { if (!$('game').hidden) PPApp.goHome(); out(); return false; }
    running = true; draw(); return true;
  }
  function leave() { running = false; keep(); draw(); }
  function out() {
    const can = room() > 0; PP.sfx.tap(); $('no-coins').hidden = false; $('nc-title').textContent = can ? T().out : T().done; $('nc-text').textContent = PP.phrase(can ? 'cz_out' : 'cz_done'); $('nc-pic').textContent = can ? '🪙' : '🌙'; $('nc-win').hidden = $('nc-lesson').hidden = !can;
    PP.say(can ? 'cz_out' : 'cz_done');
  }
  setInterval(() => {
    if (!running || document.hidden || !$('win').hidden || !$('lesson').hidden || Date.now() - touched > IDLE) return;
    if (!on()) { running = false; draw(); return; }
    const w = wallet(); w.used++;
    if (left() > 0) {
      if (++w.secs >= MIN) { w.secs = 0; if (w.base > 0) w.base--; else w.extra--; draw(); if (left() < 1 && stops()) { PP.toast('🪙 ' + PP.phrase('cz_low'), 5000); PP.sayOnce('cz_low'); } }
    } else if (stops() && ++over >= OVER) { running = false; keep(); PPApp.goHome(); out(); return; } // the stage could be finished; now it is enough
    if (w.used % 10 === 0) keep();
  }, 1000);
  addEventListener('pointerdown', () => { touched = Date.now(); }, true);
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); else if (PP.players.currentId()) draw(); }); // it may be a new day

  $('nc-win').onclick = () => { PP.sfx.tap(); PP.hush(); $('no-coins').hidden = true; PPApp.openMap(PP.games.find((g) => g.id === 'rescue-show')); };
  $('nc-lesson').onclick = () => { PP.sfx.tap(); PP.hush(); $('no-coins').hidden = true; PPApp.startGame(PP.tutor, 0); };
  $('nc-home').onclick = () => { PP.sfx.tap(); PP.hush(); $('no-coins').hidden = true; PPApp.goHome(); };

  // For the grown-ups' page
  function panel(who, redraw) {
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }, t = T(), c = cfg(), sec = el('section', 'ad-card'); sec.id = 'coin-card';
    const check = (key, text) => { const l = el('label', 'toggle'), i = el('input'); i.type = 'checkbox'; i.checked = c[key]; i.dataset.c = key; i.onchange = () => { set({ [key]: i.checked }); redraw(); }; l.append(i, el('span', '', text)); return l; };
    const step = (key, text) => { const r = el('div', 'coin-step'), b = (d, s, name) => { const x = el('button', 'arrow', s); x.type = 'button'; x.setAttribute('aria-label', `${name}: ${text}`); x.dataset.c = key + (d > 0 ? '+' : '-'); x.disabled = d < 0 ? c[key] <= 0 : c[key] >= 120; x.onclick = () => { PP.sfx.tap(); const n = PP.clamp(c[key] + d, 0, 120); if (key === 'day') for (const id of Object.keys(all)) if (all[id].day === PP.log.dayOf(new Date())) all[id].base = Math.max(0, all[id].base + n - c.day); set({ [key]: n }); keep(); redraw(); }; return x; }; r.append(el('span', '', text), b(-5, '−', t.less), el('b', '', c[key]), b(5, '+', t.more)); return r; };
    sec.append(el('h2', '', '🪙 ' + t.title), el('p', 'soft', t.text), check('on', t.on));
    if (c.on) {
      sec.append(step('day', t.day), step('earn', t.earn), check('keep', t.keep));
      if (on(who)) { const w = wallet(who), give = el('button', 'big-btn alt small', '🪙 ' + t.give); give.type = 'button'; give.id = 'coin-give'; give.onclick = () => { PP.sfx.coin(); wallet(who).extra += 5; keep(); redraw(); }; sec.append(el('p', 'coin-today', `${PP.players.get(who).name} · ${t.today.replace('{u}', Math.round(w.used / 60)).replace('{w}', w.won).replace('{n}', left(who))}`), give); }
    }
    return sec;
  }
  return { on, left, room, earn, lesson, enter, leave, draw, panel, cfg, set, wallet, won: () => won, forget: (id) => { delete all[id]; keep(); }, _run: () => ({ running, over }) };
})();
