// Lessons with Leo: free play. The things from each module, with no questions and nothing to get wrong.
(() => {
  const { session, grid, shuffle } = PP.lesson, M = PP.mathArt, W = PP.worldArt;
  
  const step = (v, label, fn) => ({ v, label, cls: 'tu-num', fn: () => { PP.sfx.tap(); fn(); } });

  function garden(S) { // tap below to add, tap a thing to send it away
    const list = []; let id = 0;
    S.scene = (g, A) => {
      S.eq = String(list.length); S.box(A.x, A.y, A.w, A.h); if (!list.length) return;
      grid(Math.max(list.length, 5), M.inner(A), 92).slice(0, list.length).forEach((p, i) => { const q = list[i]; S.spr(q.id, q.e, p.x, p.y, p.s, { from: { x: A.cx, y: A.y + A.h + 80 } }); S.hit(q.id, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, () => { list.splice(list.indexOf(q), 1); PP.sfx.whoosh(); }); });
    };
    S.buttons(['🐞', '🍎', '🐟', '⚽'].map((e) => step(e, e, () => { if (list.length < 20) { list.push({ e, id: 'i' + id++ }); PP.sfx.up(list.length); } })));
  }
  function lanterns(S) {
    let n = 0; S.scene = (g, A) => { S.eq = String(n); S.box(A.x, A.y, A.w, A.h, { fill: 'rgba(20,26,64,.45)' }); if (n) M.lamps(S, Math.floor(n / 10), n % 10, M.inner(A)); };
    const add = (k) => () => { const m = PP.clamp(n + k, 0, 99); if (Math.floor(m / 10) !== Math.floor(n / 10)) PP.sfx.good(); n = m; };
    S.buttons([step('+1', '+1', add(1)), step('+10', '+10', add(10)), step('-1', '−1', add(-1)), step('-10', '−10', add(-10))]);
  }
  function plates(S) {
    let k = 2, m = 2; S.scene = (g, A) => { S.eq = `${k} × ${m} = ${k * m}`; M.plates(S, A, k, () => m, '🍓'); };
    S.buttons([step('k+', '🍽️+', () => { k = Math.min(9, k + 1); }), step('k-', '🍽️−', () => { k = Math.max(1, k - 1); }), step('m+', '🍓+', () => { m = Math.min(9, m + 1); }), step('m-', '🍓−', () => { m = Math.max(0, m - 1); })]);
  }
  function sharing(S) {
    let n = 7, k = 2;
    S.scene = (g, A) => {
      const q = Math.floor(n / k), rest = n % k, h = A.h * 0.24, w = A.w / k; S.eq = rest ? `${k} × ${q} + ${rest} = ${n}` : `${n} ÷ ${k} = ${q}`; S.box(A.x, A.y, A.w, h - 8, { fill: 'rgba(255,255,255,.75)' });
      if (rest) grid(rest, M.inner({ x: A.x, y: A.y, w: A.w, h: h - 8 }, 6), 60).forEach((p, i) => S.spr('r' + i, '🍪', p.x, p.y, p.s));
      for (let i = 0; i < k; i++) { const x = A.x + i * w, s = Math.min(w * 0.7, 90, A.h * 0.24); S.box(x + 4, A.y + h, w - 8, A.h - h, { fill: 'rgba(255,255,255,.3)' }); S.spr('pal' + i, M.PALS[i], x + w / 2, A.y + A.h - s * 0.55, s); if (q) grid(q, M.inner({ x: x + 4, y: A.y + h, w: w - 8, h: A.h - h - s }, 6), 56).forEach((p, j) => S.spr(`g${i}-${j}`, '🍪', p.x, p.y, p.s, { from: { x: A.cx, y: A.y } })); }
    };
    S.buttons([step('n+', '🍪+', () => { n = Math.min(24, n + 1); }), step('n-', '🍪−', () => { n = Math.max(0, n - 1); }), step('k+', '🧒+', () => { k = Math.min(5, k + 1); }), step('k-', '🧒−', () => { k = Math.max(1, k - 1); })]);
  }
  function pizza(S) {
    let n = 4; const on = new Set([0]);
    S.scene = (g, A) => { S.eq = `${on.size}/${n}`; const r = Math.min(A.w, A.h) * 0.45, x = A.cx, y = A.y + A.h / 2; M.pie(g, x, y, r, M.even(n), [...on]); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) / n * Math.PI * 2, z = r * Math.min(0.7, 2.2 / n + 0.15); S.hit('s' + i, x + Math.cos(a) * r * 0.62 - z / 2, y + Math.sin(a) * r * 0.62 - z / 2, z, z, () => { if (on.has(i)) on.delete(i); else on.add(i); PP.sfx.tap(); }); } };
    const cut = (d) => () => { n = PP.clamp(n + d, 1, 12); for (const i of [...on]) if (i >= n) on.delete(i); PP.sfx.pop(); };
    S.buttons([step('+', '🍕+', cut(1)), step('-', '🍕−', cut(-1))]);
  }
  function balance(S) {
    let l = 3, r = 1; const tilt = { v: 0 };
    S.scene = (g, A) => { S.eq = `${l} ${l > r ? '>' : l < r ? '<' : '='} ${r}`; M.lean(tilt, l, r); M.scale(S, g, A, [['🍎', l]], [['🍓', r]], tilt); };
    S.buttons([step('l+', '🍎+', () => { l = Math.min(12, l + 1); }), step('l-', '🍎−', () => { l = Math.max(0, l - 1); }), step('r+', '🍓+', () => { r = Math.min(12, r + 1); }), step('r-', '🍓−', () => { r = Math.max(0, r - 1); })]);
  }
  function letters(S) { // every letter with its word
    S.full = true;
    const all = W.abc().slice().sort((a, b) => a[0].localeCompare(b[0])); let now = null;
    S.scene = (g, A) => {
      const top = A.h * 0.36; if (now) { S.spr('p' + now[0], now[1], A.cx, A.y + top * 0.4, top * 0.7); S.text(now[2].toUpperCase(), A.cx, A.y + top * 0.88, Math.min(38, top * 0.2)); }
      grid(all.length, { x: A.x, y: A.y + top, w: A.w, h: A.h - top }, 84).forEach((p, i) => { const e = all[i]; S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { r: 14, on: e === now, fill: 'rgba(255,255,255,.4)' }); S.text(e[0], p.x, p.y + 2, p.s * 0.56); S.hit('l' + e[0], p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, () => { now = e; PP.say(['l_' + e[0], 'w_' + e[0]]); }); });
    };
  }
  async function robots(S) { for (let i = 0; ; i++) { S.reset(); await PP.kits.robot(S, W.maze(Math.min(2, i))); } }
  function water(S) {
    let list = [], id = 0; const bag = () => shuffle([...W.FLOATS.slice(0, 7), ...W.SINKS]).slice(0, 4), deal = (some) => S.buttons([...some.map((e) => step(e, e, () => { const it = { e, id: 'w' + id++, x: 0.1 + Math.random() * 0.8, at: 'air' }; list.push(it); if (list.length > 7) list.shift(); setTimeout(() => { it.at = W.FLOATS.includes(e) ? 'top' : 'bottom'; PP.sfx.whoosh(); }, 350); })), step('new', '🔁', () => deal(bag()))]);
    S.scene = (g, A, t) => W.tub(S, g, A, t, list); deal(['🍃', '🪨', '🍎', '🔑']);
  }
  const ROOMS = [garden, garden, garden, lanterns, plates, sharing, pizza, balance, letters, robots, water];
  PP.freeRoom = (stage, mod, look) => {
    const S = session(stage, look);
    (async () => { await PP.voiceReady(['tutor', 'm' + mod]); S.say('fr_hi'); await ROOMS[mod](S); })().catch((e) => console.error(e));
    return { stop: S.stop, repeat: S.repeat, _S: S };
  };
})();
