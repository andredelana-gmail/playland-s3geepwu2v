// Letter Pals: tap tiles into the tray; three that belong together pop.
(() => {
  // One entry per group of 8 levels. mode = what belongs together:
  // pic: same pictures, up: same big letters, case: A + a, mix: A + a + picture
  // letters = how many letters of the alphabet are in play; groups = fewest and most threes
  // num: number + dots + things, sum: sum + number + dots, less: the same with a subtraction, kind: three of one family, color: three of one
  // colour, same: three words that start alike, all: a bit of everything. n = smallest and biggest number
  const STAGES = [
    { mode: 'pic', letters: 12, groups: [2, 5], layers: 1 },
    { card: 'letters', mode: 'up', letters: 6, groups: [2, 5], layers: 1 },
    { card: 'lpcolor', mode: 'color', groups: [2, 5], layers: 1 },
    { card: 'case', mode: 'case', letters: 6, groups: [2, 5], layers: 2 },
    { card: 'lpnum', mode: 'num', n: [1, 5], groups: [2, 5], layers: 1 },
    { card: 'sound', mode: 'mix', letters: 6, groups: [2, 4], layers: 2 },
    { card: 'lpkind', mode: 'kind', groups: [2, 5], layers: 2 },
    { mode: 'case', letters: 12, groups: [3, 6], layers: 2 },
    { mode: 'num', n: [3, 10], groups: [3, 6], layers: 2 },
    { mode: 'mix', letters: 12, groups: [3, 6], layers: 2 },
    { card: 'lpsame', mode: 'same', groups: [2, 5], layers: 2 },
    { card: 'lpsum', mode: 'sum', n: [2, 6], groups: [2, 5], layers: 2 },
    { card: 'more', mode: 'case', letters: 18, groups: [3, 6], layers: 2, fresh: 12 },
    { mode: 'kind', groups: [4, 8], layers: 3 },
    { mode: 'mix', letters: 18, groups: [3, 6], layers: 3 },
    { mode: 'sum', n: [4, 10], groups: [3, 6], layers: 2 },
    { mode: 'same', groups: [4, 7], layers: 3 },
    { mode: 'mix', letters: 24, groups: [4, 7], layers: 3 },
    { mode: 'sum', n: [6, 15], groups: [3, 7], layers: 3 },
    { card: 'lpall', mode: 'all', letters: 24, n: [3, 12], groups: [4, 8], layers: 3 },
    { card: 'lpless', mode: 'less', n: [1, 7], groups: [2, 6], layers: 2 },
    { mode: 'color', groups: [4, 7], layers: 3 },
    { mode: 'case', letters: 24, groups: [5, 8], layers: 3 },
    { mode: 'less', n: [2, 12], groups: [4, 7], layers: 3 },
    { mode: 'all', letters: 24, n: [5, 15], groups: [5, 8], layers: 3 },
  ];
  const split = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.split(' ')]));
  const KINDS = split({ fruit: '🍎 🍌 🍇 🍓 🍍 🍉', farm: '🐮 🐷 🐔 🐴 🐑', sea: '🐙 🦈 🐳 🐠 🦀', drive: '🚗 🚌 🚂 🚑 🚲', wear: '👕 👖 🧦 🎩 🧤', sky: '☀️ 🌙 ⭐ 🌈 ☁️', music: '🎸 🥁 🎺 🎻 🎹', tool: '🔨 🔧 🪛 🪚', bug: '🐝 🐞 🦋 🐜 🐛', veg: '🥕 🥦 🌽 🍆 🥬' });
  const HUES = split({ red: '🍎 🍓 🍒 🌹 🍅', yellow: '🍋 🍌 ⭐ 🧀 🌽', green: '🥦 🐸 🍀 🥒 🐢', blue: '🐳 👖 💧 🫐 💎', orange: '🍊 🥕 🦊 🎃 🏀', purple: '🍇 🍆 🔮 ☂️', pink: '🐷 🌸 🦩 🧠', brown: '🐻 🥥 🐴 🪵 🐵', white: '🥚 ☁️ 🥛 🦢 🦷' });
  // Three words with the same first sound; only words a small child knows
  const SAME = {
    pt: split({ B: '⚽ 🐋 🍌', C: '🏠 🐶 🐰', P: '🦆 🍿 🐧', M: '🍎 🐵 🍉', A: '🐝 ✈️ 🍍', L: '🦁 🍋 🌙', S: '☀️ 🐸 🍦', T: '🐢 🦈 🍅', F: '🔥 🌸 👻', E: '⭐ 🐘 🪜', G: '🐱 🐔 🎸', R: '🐭 🌹 🤖' }),
    en: split({ B: '🐻 🍌 ⚽', C: '🐱 🚗 🥕', P: '🐷 🐧 🍕', M: '🌙 🐭 🐵', A: '🍎 🐜 🚑', D: '🐶 🦆 🎲', S: '☀️ ⭐ 🐍', T: '🐯 🐢 🌳', F: '🐸 🐟 🦊', H: '🏠 🐴 🎩', L: '🦁 🍋 🐞', R: '🌈 🐰 🤖' }),
    de: split({ B: '🐻 🍌 ⚽', H: '🐶 🏠 🐰', P: '🐧 🍕 🍄', M: '🐭 🌙 🥛', A: '🍎 🐜 🍍', K: '🐱 🐮 👑', S: '☀️ 🧦 🥗', T: '🐯 🍅 ☎️', F: '🐟 🐸 🦊', E: '🐘 🦆 🍓', L: '🦁 🪜 💡', R: '🤖 🌹 🚀' }),
  };
  const THINGS = ['🍎', '⭐', '🐥', '⚽', '🍓', '🐞', '🌸', '🎈'];
  function levelSpec(level) {
    const w = PP.wave(level, STAGES.length), S = STAGES[w.stage];
    return { ...S, step: w.step, d: w.d, groups: S.groups[0] + Math.round((S.groups[1] - S.groups[0]) * w.d) + (w.boss ? 1 : 0), layers: w.d < 0.3 ? Math.max(1, S.layers - 1) : S.layers };
  }

  const TRAY = 7;

  function start(stage, api) {
    const spec = levelSpec(api.level);
    const ABC = PP.ABC[PP.lang()];
    const WORDS = Object.fromEntries(ABC.map(([L, pic, word]) => [L, [pic, word]]));
    const root = document.createElement('div');
    root.className = 'lp'; const world = PP.worldOf('letter-pals', api.level), paint = () => { root.style.backgroundImage = `url(art/bg/${world}-${stage.clientHeight > stage.clientWidth ? 'tall' : 'wide'}.webp)`; root.style.backgroundColor = PP.tone(world)[0]; }; paint();
    const board = document.createElement('div'); board.className = 'lp-board';
    const tray = document.createElement('div'); tray.className = 'lp-tray';
    const undoBtn = document.createElement('button'); undoBtn.className = 'round'; undoBtn.innerHTML = PP.icon('arrow-u-up-left'); undoBtn.setAttribute('aria-label', 'Undo');
    const hintBtn = document.createElement('button'); hintBtn.className = 'round'; hintBtn.innerHTML = PP.icon('lightbulb'); hintBtn.setAttribute('aria-label', 'Hint');
    const bottom = document.createElement('div'); bottom.className = 'lp-bottom';
    bottom.append(undoBtn, tray, hintBtn);
    root.append(board, bottom);
    stage.appendChild(root);

    // ----- build tiles -----
    // 1. lay out blank tiles (random half-grid spots, stacked mahjong-style)
    // 2. find a valid removal order (always take a free tile)
    // 3. give letters along that order in small batches, so every level is solvable
    // Every group gets a name (L) and its three faces: { t: text, c: colour class } | { p: picture } | { n: dots, or n of picture p }
    const cuts = (L) => WORDS[L][0];
    const make = {
      pic: (L) => Array(3).fill({ p: cuts(L) }), up: (L) => Array(3).fill({ t: L, c: 'up' }),
      case: (L) => { const a = { t: L, c: 'up' }, b = { t: L.toLowerCase(), c: 'low' }; return [a, b, PP.pick([a, b])]; },
      mix: (L) => [{ t: L, c: 'up' }, { t: L.toLowerCase(), c: 'low' }, { p: cuts(L) }],
      num: (n) => [{ t: String(n), c: 'up' }, { n: +n }, { n: +n, p: PP.pick(THINGS) }],
      sum: (n) => { const a = PP.randi(1, n - 1); return [{ t: `${a}+${n - a}`, c: 'low' }, { t: String(n), c: 'up' }, { n: +n }]; },
      less: (n) => { const b = PP.randi(1, 4); return [{ t: `${+n + b}−${b}`, c: 'low' }, { t: String(n), c: 'up' }, { n: +n }]; },
      kind: (k) => PP.shuffle(KINDS[k]).slice(0, 3).map((p) => ({ p })), color: (k) => PP.shuffle(HUES[k]).slice(0, 3).map((p) => ({ p })), same: (k) => SAME[PP.lang()][k].map((p) => ({ p })),
    };
    const letters = () => PP.shuffle(ABC.slice(spec.fresh && spec.step < 3 ? spec.fresh : 0, spec.letters).map((e) => e[0]));
    const nums = () => PP.shuffle(Array.from({ length: spec.n[1] - spec.n[0] + 1 }, (_, i) => spec.n[0] + i));
    function plan() { // [name, mode] for each group; no picture twice, so nothing can belong to two groups
      const from = (list, mode) => list.map((k) => [String(k), mode]);
      const list = { num: () => from(nums(), 'num'), sum: () => from(nums(), 'sum'), less: () => from(nums(), 'less'), kind: () => from(PP.shuffle(Object.keys(KINDS)), 'kind'), color: () => from(PP.shuffle(Object.keys(HUES)), 'color'), same: () => from(PP.shuffle(Object.keys(SAME[PP.lang()])), 'same') }[spec.mode];
      if (spec.mode === 'all') { const l = letters(), n = nums(), k = PP.shuffle(Object.keys(KINDS)); return Array.from({ length: spec.groups }, (_, i) => [[l[i], PP.pick(['mix', 'case'])], [String(n[i]), PP.pick(api.level < 160 ? ['sum', 'num'] : ['sum', 'num', 'less'])], [k[i], 'kind']][i % 3]); }
      return list ? list() : from(letters(), spec.mode);
    }
    const pool = [], seen = new Set();
    for (let round = 0; pool.length < spec.groups && round < 40; round++) for (const [L, mode] of plan()) {
      if (pool.length >= spec.groups || pool.some((q) => q.L === L)) continue;
      const faces = make[mode](L), pics = ['kind', 'color', 'same', 'mix'].includes(mode) ? faces.filter((f) => f.p).map((f) => f.p) : [];
      if (pics.some((p) => seen.has(p))) continue;
      pics.forEach((p) => seen.add(p)); pool.push({ L, faces });
    }
    spec.groups = pool.length;
    // portrait screens get a tall grid so tiles stay big
    const tall = stage.clientHeight > stage.clientWidth * 1.2;
    const COLS = tall ? 4 : 5, ROWS = tall ? 5 : 4;
    const N = spec.groups * 3;
    let tiles = [];
    for (let i = 0; i < N; i++) {
      let pos = null;
      for (let tries = 0; tries < 300 && !pos; tries++) {
        const half = tiles.length >= COLS * ROWS * 0.6 || tries > 50;
        const gx = half ? PP.randi(0, (COLS - 1) * 2) / 2 : PP.randi(0, COLS - 1);
        const gy = half ? PP.randi(0, (ROWS - 1) * 2) / 2 : PP.randi(0, ROWS - 1);
        const under = tiles.filter((p) => Math.abs(p.gx - gx) < 1 && Math.abs(p.gy - gy) < 1);
        if (under.some((p) => p.gx === gx && p.gy === gy)) continue;
        const layer = under.length ? Math.max(...under.map((p) => p.layer)) + 1 : 0;
        if (layer >= spec.layers) continue;
        pos = { gx, gy, layer };
      }
      if (!pos) { // crowded: stack on the lowest spot
        const gx = PP.randi(0, COLS - 1), gy = PP.randi(0, ROWS - 1);
        const under = tiles.filter((p) => Math.abs(p.gx - gx) < 1 && Math.abs(p.gy - gy) < 1);
        pos = { gx, gy, layer: under.length ? Math.max(...under.map((p) => p.layer)) + 1 : 0 };
      }
      tiles.push(Object.assign({ id: i, state: 'board' }, pos));
    }
    const covers = (o, t) => o !== t && o.layer > t.layer && Math.abs(o.gx - t.gx) < 1 && Math.abs(o.gy - t.gy) < 1;
    const order = [];
    const left = new Set(tiles);
    while (left.size) {
      const free = [...left].filter((t) => ![...left].some((o) => covers(o, t)));
      const t = PP.pick(free);
      left.delete(t); order.push(t);
    }
    // batches of 6 tiles = 2 letters mixed together (tray never needs more than 5)
    for (let b = 0; b < order.length; b += 6) {
      const batch = order.slice(b, b + 6);
      const slots = PP.shuffle(pool.slice(b / 3, b / 3 + batch.length / 3).flatMap(({ L, faces }) => faces.map((f) => ({ L, f }))));
      batch.forEach((t, i) => Object.assign(t, slots[i], { seq: b + i }));
    }

    let trayTiles = [], history = [], rescues = 0, busy = false, done = false, hinted = null;

    function blocked(t) {
      return tiles.some((o) => o.state === 'board' && o !== t && o.layer > t.layer && Math.abs(o.gx - t.gx) < 1 && Math.abs(o.gy - t.gy) < 1);
    }

    function fillTile(el, { f }) {
      el.className = 'tile ' + (f.c || (f.n ? 'many' : 'pic')); el.innerHTML = '';
      if (f.t) { const b = document.createElement('b'); b.textContent = f.t; el.append(b); if (f.t.length > 1) el.classList.add(['two', 'mid', 'long'][Math.min(2, f.t.length - 2)]); el.setAttribute('aria-label', f.t); return; }
      const s = document.createElement('span'); s.className = f.n ? 'dots' : 'g';
      if (f.n) { s.style.setProperty('--k', f.p ? Math.ceil(Math.sqrt(f.n)) : f.n <= 4 ? 2 : f.n <= 9 ? 3 : 5); for (let i = 0; i < f.n; i++) { const d = document.createElement('i'); if (f.p) { d.textContent = f.p; d.className = 'e'; } s.append(d); } el.setAttribute('aria-label', String(f.n)); }
      else { s.textContent = f.p; el.setAttribute('aria-label', f.p); }
      el.appendChild(s);
    }

    // ----- render board -----
    const els = new Map();
    let shown = false;
    function renderBoard() {
      const r = board.getBoundingClientRect();
      const size = Math.floor(Math.min(r.width / (COLS + 0.3), r.height / (ROWS + 0.4), 120));
      const ox = (r.width - size * COLS) / 2, oy = (r.height - size * ROWS) / 2;
      const sorted = tiles.filter((t) => t.state === 'board').sort((a, b) => a.layer - b.layer);
      for (const t of tiles) {
        let el = els.get(t.id);
        if (t.state !== 'board') { if (el) { el.remove(); els.delete(t.id); } continue; }
        if (!el) {
          el = document.createElement('button');
          fillTile(el, t);
          el.addEventListener('click', () => take(t)); if (!shown && el.animate && !PP.calm()) el.animate([{ transform: 'translateY(-60px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: t.id * 22, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' });
          board.appendChild(el);
          els.set(t.id, el);
        }
        const pad = size * 0.09; // depth nudge below must stay smaller than this gap
        el.style.width = el.style.height = (size - pad) + 'px';
        el.style.left = (ox + t.gx * size - t.layer * size * 0.035) + 'px';
        el.style.top = (oy + t.gy * size - t.layer * size * 0.04) + 'px';
        el.style.fontSize = (size * 0.62) + 'px';
        el.style.zIndex = String(1 + sorted.indexOf(t));
        const b = blocked(t);
        el.classList.toggle('blocked', b);
        el.disabled = b;
        el.setAttribute('aria-disabled', String(b));
      }
      shown = true;
    }

    function renderTray(flyFrom) {
      tray.innerHTML = '';
      for (let i = 0; i < TRAY; i++) {
        const slot = document.createElement('div'); slot.className = 'slot';
        const t = trayTiles[i];
        if (t) {
          const el = document.createElement('div');
          fillTile(el, t);
          el.dataset.id = t.id;
          slot.appendChild(el);
        }
        tray.appendChild(slot);
      }
      if (flyFrom) {
        const el = tray.querySelector(`[data-id="${flyFrom.id}"]`);
        if (el) {
          const to = el.getBoundingClientRect();
          const dx = flyFrom.rect.left - to.left, dy = flyFrom.rect.top - to.top;
          const sc = flyFrom.rect.width / Math.max(1, to.width);
          el.style.transition = 'none';
          el.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
          el.style.zIndex = 50;
          void el.offsetWidth;
          el.style.transition = 'transform .28s cubic-bezier(.3,1.3,.5,1)';
          el.style.transform = '';
        }
      }
    }

    function hud() {
      const left = tiles.filter((t) => t.state !== 'gone').length / 3;
      const [L, pic] = ABC[0], text = { pic: `${pic} ${pic} ${pic}`, up: `${L} ${L} ${L}`, case: `${L} ${L.toLowerCase()}`, mix: `${L} ${L.toLowerCase()} ${pic}`, num: '3 ⚂ 🍎🍎🍎', sum: '2+1 3 ⚂', kind: '🍎 🍌 🍇', color: '🍎 🍓 🌹', same: SAME[PP.lang()][Object.keys(SAME[PP.lang()])[0]].join(' '), all: '3 × ?' }[spec.mode];
      api.mission({ text, count: String(left) });
    }

    function take(t) {
      if (busy || done || t.state !== 'board' || blocked(t)) return;
      const el = els.get(t.id);
      const rect = el.getBoundingClientRect();
      PP.sfx.tap();
      t.state = 'tray';
      // keep same-letter tiles together in the tray
      let idx = -1;
      trayTiles.forEach((o, i) => { if (o.L === t.L) idx = i; });
      if (idx >= 0) trayTiles.splice(idx + 1, 0, t); else trayTiles.push(t);
      history.push(t);
      renderBoard();
      renderTray({ id: t.id, rect });
      check();
    }

    function check() {
      const counts = {};
      for (const o of trayTiles) counts[o.L] = (counts[o.L] || 0) + 1;
      const full = Object.keys(counts).find((L) => counts[L] >= 3);
      if (full) {
        busy = true;
        setTimeout(() => {
          tray.querySelectorAll('.tile').forEach((el) => {
            const tt = trayTiles.find((o) => String(o.id) === el.dataset.id);
            if (tt && tt.L === full) el.classList.add('pop');
          });
          PP.sfx.good();
          const p = tray.querySelector('.pop'); if (p) { const a = p.getBoundingClientRect(), b = sky.c.getBoundingClientRect(); for (let i = 0; i < 3; i++) { fx.pop(a.left - b.left + a.width * (0.5 + i * 1.1), a.top - b.top + a.height / 2, ['#ffd23f', '#ff5d8f', '#6cc6ff'][i], 9); } fx.star(a.left - b.left + a.width * 1.6, a.top - b.top, 9); }
        }, 300);
        setTimeout(() => {
          trayTiles.forEach((o) => { if (o.L === full) o.state = 'gone'; });
          trayTiles = trayTiles.filter((o) => o.state !== 'gone');
          history = history.filter((o) => o.state !== 'gone');
          busy = false;
          renderTray();
          hud();
          if (tiles.every((o) => o.state === 'gone') && !done) {
            done = true;
            const stars = rescues === 0 ? 3 : rescues <= 2 ? 2 : 1;
            setTimeout(() => api.win(stars, 'lp_win'), 700);
          }
        }, 800);
      } else if (trayTiles.length >= TRAY) {
        busy = true;
        rescues++; PP.log.stuck();
        tray.classList.add('tray-warn');
        PP.sfx.nope();
        PP.sayOnce('lp_full');
        setTimeout(() => {
          tray.classList.remove('tray-warn');
          const cnt = (L) => trayTiles.filter((o) => o.L === L).length;
          const backs = [...trayTiles].sort((a, b) => cnt(a.L) - cnt(b.L) || b.seq - a.seq).slice(0, 3);
          for (const back of backs) back.state = 'board';
          trayTiles = trayTiles.filter((o) => !backs.includes(o));
          history = history.filter((o) => !backs.includes(o));
          busy = false;
          renderBoard(); renderTray();
          hinted = showHint();
        }, 1200);
      }
    }

    undoBtn.onclick = () => {
      if (busy || done) return;
      const back = history.pop();
      if (!back) return;
      PP.sfx.whoosh();
      back.state = 'board';
      trayTiles = trayTiles.filter((o) => o !== back);
      renderBoard(); renderTray();
    };
    function showHint() {
      const free = tiles.filter((t) => t.state === 'board' && !blocked(t));
      const inTray = (L) => trayTiles.filter((o) => o.L === L).length;
      free.sort((a, b) => inTray(b.L) - inTray(a.L) || a.seq - b.seq);
      const best = free[0];
      if (!best) return;
      const el = els.get(best.id);
      if (el) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 500, iterations: 3 });
      return best;
    }
    hintBtn.onclick = () => {
      if (busy || done) return;
      PP.sfx.tap();
      showHint();
    };

    // sparks fly on a canvas over the tiles
    const sky = PP.fitCanvas(root), fx = PP.fx(); sky.c.classList.add('lp-sky');
    let raf = 0, last = performance.now();
    const frame = (ms) => { sky.g.clearRect(0, 0, sky.w, sky.h); fx.draw(sky.g, Math.min(0.05, (ms - last) / 1000)); last = ms; raf = requestAnimationFrame(frame); }; raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(() => { paint(); renderBoard(); });
    ro.observe(board);
    renderTray();
    hud();
    const intro = { num: 'k_lpnum', sum: 'k_lpsum', less: 'k_lpless', kind: 'k_lpkind', color: 'k_lpcolor', same: 'k_lpsame', all: 'k_lpall' }[spec.mode] || 'lp_' + spec.mode;
    if (intro.startsWith('lp_')) PP.sayOnce(intro); // the others were just said by the lesson card

    return {
      stop() { cancelAnimationFrame(raf); sky.destroy(); ro.disconnect(); root.remove(); },
      repeat() { PP.say(intro); },
      _state: () => ({ tiles, trayTiles, blocked, take, rescues, hinted }),
    };
  }

  PP.games.push({
    id: 'letter-pals', card: (level) => (level % PP.GROUP ? null : levelSpec(level).card),
    colors: ['#ffb02e', '#d18e00'], start, stages: 200,
    _test: { STAGES, levelSpec, KINDS, HUES, SAME },
  });
})();
