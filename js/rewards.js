// Rewards. Every star won in a stage is also a part, and every game gives its own kind: wood, bolts, wheels ...
// In the workshop the parts become inventions, built in four steps. A finished one opens its lab (games/lab.js:
// how it works, with special coins) and an expedition: a harder, mixed challenge in the Rescue Show. Whoever is rescued there joins the team and walks along on the home screen.
//
// Nothing here can get lost between devices: the parts are counted from the stars, minus what the built
// inventions cost. Stored next to the stars: _step (parts built), _made (built before there were parts), _trip and _lab (stars).
PP.rewards = (() => {
  const PART = ['🪵', '🔩', '🎨', '💎', '🛞', '🧵', '🔋'];
  // Every game gives its own kind of part, so an invention needs several games. GAMES is in a fixed order: it is stored
  const GAMES = ['crowd-run', 'buddy-blocks', 'letter-pals', 'rescue-show', 'car-jam', 'grow', 'color-train'];
  const giver = (k) => GAMES[k], partOf = (g) => GAMES.indexOf(g);
  const FROM = { 'crowd-run': 0, grow: 0, 'buddy-blocks': 1, 'car-jam': 1, 'letter-pals': 2, 'color-train': 2, 'rescue-show': 3, quiz: 0 }; // what the games gave at first. Stages won then stay worth that
  // picture, what it cost before it was built in parts (whoever built it then keeps it, at that price), who waits
  // to be rescued and where (a scene of the show), the first prices of the four parts (for the ones built then)
  // and today's: a letter for the kind, see PART, and how many
  const MAKE = [
    ['🛶', [6, 0, 0, 0], '🐧', 'sea', 'a6', 'a8', 'c6', 'a10',
      'a6', 'b4 f3', 'c6', 'a5 f3'], ['🪁', [4, 0, 5, 0], '🦉', 'balloon', 'a8', 'c10', 'c8 a4', 'c12 d1',
      'f8', 'a6 b2', 'c8 f3', 'c5 f5 d1'],
    ['🚲', [0, 9, 4, 0], '🦔', 'dino', 'b12', 'b12', 'c8', 'b10 d2',
      'b10', 'e10', 'c6 b5', 'f5 g4 a4 d1'], ['⛵', [12, 0, 6, 3], '🐙', 'sea', 'a16', 'a12', 'c14', 'a10 d4',
      'a14', 'f12', 'c8 b6', 'a6 e4 g4 d3'],
    ['🚗', [0, 16, 8, 4], '🦘', 'pot', 'b18', 'b16', 'c16', 'b14 d5',
      'b14', 'e14', 'c10 f6', 'g10 a4 d4'], ['🎡', [12, 14, 10, 0], '🦜', 'balloon', 'a20', 'b20', 'c18', 'a16 b16',
      'a12 b8', 'e16', 'c12 f6', 'g14 b6 d2'],
    ['🚂', [18, 18, 0, 6], '🦖', 'dino', 'b22', 'a22', 'b20', 'a16 d8',
      'b16 a6', 'e18', 'c12 a8', 'g10 f6 d6'], ['🚁', [0, 24, 14, 10], '🦅', 'balloon', 'b24', 'b22', 'c22', 'b20 d10',
      'b16 e6', 'g8 f12', 'c14 a8', 'g14 b8 d8'],
    ['🚢', [30, 20, 10, 8], '🦈', 'sea', 'a30', 'a26', 'b24', 'c24 d10',
      'b20 a8', 'a16 e8', 'c16 f12', 'g16 b8 d8'], ['🏰', [40, 10, 30, 12], '🐲', 'pot', 'a34', 'a30', 'c32', 'b24 d12',
      'a24 b8', 'b16 e10', 'f16 c14', 'g12 c14 d10'],
    ['🛸', [10, 45, 25, 20], '👽', 'space', 'b36', 'b34', 'c32', 'a20 d18',
      'b22 e10', 'g22 c8', 'f16 a12', 'c16 g12 d14'], ['🚀', [40, 50, 40, 30], '🦄', 'space', 'a40', 'b44', 'c40', 'b40 d30',
      'b26 a10', 'e16 f16', 'g26 c12', 'a16 b16 d24'],
  ].map(([pic, old, friend, scene, ...parts]) => { const cost = parts.map((t) => { const c = PART.map(() => 0); for (const x of t.split(' ')) c['abcdefg'.indexOf(x[0])] = +x.slice(1); return c; }); return { pic, old, friend, scene, first: cost.slice(0, 4), parts: cost.slice(4) }; });
  const PARTS = 4, OPEN = 2; // how many inventions can be worked on at the same time

  const stars = () => PP.players.current().stars;
  // _made: built in one go, before there were parts. _step: the parts built, numbered 4 * invention + part
  const old = (i) => !!(stars()._made || {})[i];
  const has = (i, p) => old(i) || !!(stars()._step || {})[i * PARTS + p];
  const steps = (i) => [0, 1, 2, 3].filter((p) => has(i, p)).length;
  const made = (i) => steps(i) === PARTS;
  const tripStars = (i) => (stars()._trip || {})[i] || 0, labStars = (i) => (stars()._lab || {})[i] || 0;
  // Stages before this one were won when the games still gave the first kinds. Stored once as _from: { 10000 * game + stage: 1 }
  const since = (g, s) => Object.keys(s._from || {}).reduce((m, k) => (Math.floor(k / 10000) === partOf(g) ? Math.max(m, k % 10000) : m), -1);
  function settle() {
    if (!PP.players.currentId()) return; const s = stars();
    for (const g of GAMES) if (since(g, s) < 0) PP.players.win('_from', partOf(g) * 10000 + Object.keys(s[g] || {}).reduce((m, l) => Math.max(m, +l + 1), 0), 1);
  }
  // What a stage gives for n stars: [kind, how many] twice at most
  function gives(g, level, n, from = since(g, stars())) {
    const boss = PP.isBoss(level), old = level < from, k = old ? FROM[g] : partOf(g), out = [[k, n * (boss && !old && !(g === 'rescue-show') ? 2 : 1)]];
    if (boss && n) { if (k === 3) out[0][1]++; else out.push([3, 1]); } // the last stage of a world holds a crystal
    return out;
  }
  function won(s = stars()) {
    const out = PART.map(() => 0);
    for (const [g, levels] of Object.entries(s)) { if (!(g in FROM)) continue; const from = g === 'quiz' ? 1e9 : since(g, s); for (const [l, n] of Object.entries(levels)) for (const [k, c] of gives(g, +l, n, from < 0 ? 1e9 : from)) out[k] += c; }
    return out;
  }
  const paid = (i, n) => ((stars()._step || {})[i * PARTS + n] === 1 ? MAKE[i].first : MAKE[i].parts)[n]; // 1: built at the first price, 2: at today's
  function have() {
    const p = won();
    MAKE.forEach((m, i) => { if (old(i)) m.old.forEach((c, k) => { p[k] -= c; }); else m.parts.forEach((x, n) => { if (has(i, n)) paid(i, n).forEach((c, k) => { p[k] -= c; }); }); });
    return p.map((n) => Math.max(0, n));
  }
  const nextPart = (i) => [0, 1, 2, 3].findIndex((p) => !has(i, p));
  const todo = () => MAKE.map((m, i) => i).filter((i) => !made(i)).slice(0, OPEN);
  const can = (i) => { const n = nextPart(i), h = have(); return n >= 0 && todo().includes(i) && MAKE[i].parts[n].every((c, k) => h[k] >= c); };
  const goal = () => { const l = todo(); return !l.length ? null : steps(l[1]) > steps(l[0]) ? l[1] : l[0]; }; // the one that is further along
  const built = () => MAKE.filter((m, i) => made(i)).length;
  const friends = () => MAKE.filter((m, i) => tripStars(i)).map((m) => m.friend);

  // ---------- the workshop ----------
  const $ = (id) => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function source(part, k) { // a part that is still missing: a tap goes to the game that gives it
    const g = PP.games.find((x) => x.id === giver(k)), b = el('button', 'src'), img = el('img'); b.type = 'button'; b.dataset.src = g.id; img.src = `art/key/${g.id}.webp`; img.alt = '';
    b.setAttribute('aria-label', `${PP.t('partNames')[k]}: ${PP.t('games')[g.id][0]}`); b.append(part, el('i', 'to', '▶'), img); b.onclick = () => { PP.sfx.tap(); PP.hush(); $('workshop').hidden = true; PPApp.openMap(g); }; return b;
  }
  const missing = () => { const i = goal(); if (i == null) return []; const h = have(); return MAKE[i].parts[nextPart(i)].map((c, k) => (c > h[k] ? k : -1)).filter((k) => k >= 0); };
  function partsRow(cost, h) { // each part with how many there are of how many are needed
    const row = el('div', 'parts');
    cost.forEach((c, k) => { if (!c) return; const b = el('span', 'part' + (h[k] >= c ? ' ok' : '')); b.append(el('i', '', PART[k]), el('b', '', `${Math.min(h[k], c)}/${c}`)); row.append(h[k] >= c ? b : source(b, k)); });
    return row;
  }
  function bag() { const h = have(), row = el('div', 'bag'); h.forEach((n, k) => { const b = el('span', 'part'); b.append(el('i', '', PART[k]), el('b', '', String(n))); row.append(b); }); return row; }
  function open(at = goal()) {
    $('workshop').hidden = false; render(); if (todo().length) { const l = ['wk_go', 'wk_from'].filter((k) => PP.data.opts.voice && PP.firstTime(k)); if (l.length) PP.say(l); }
    const c = at == null ? null : $('work-list').children[at]; if (c) c.scrollIntoView({ block: 'center' });
  }
  // The invention as a puzzle of four parts: built ones in colour, the others as a blueprint
  function puzzle(i) {
    const m = MAKE[i], box = el('div', 'puz'), n = nextPart(i);
    for (let p = 0; p < PARTS; p++) box.append(el('span', `pz p${p}` + (has(i, p) ? ' on' : p === n && todo().includes(i) ? ' now' : ''), m.pic));
    return box;
  }
  function render() {
    const list = $('work-list'), h = have(), next = goal(), open = todo();
    $('work-bag').replaceChildren(bag()); list.replaceChildren();
    MAKE.forEach((m, i) => {
      const done = made(i), ready = can(i), c = el('div', 'inv' + (done ? ' done' : !open.includes(i) ? ' shut' : ready ? ' ready' : i === next ? ' next' : ''));
      if (done) {
        c.append(el('div', 'inv-pic', m.pic));
        const side = (cls, icon, text, g) => { const b = el('button', 'big-btn small ' + cls); if (icon.length > 3) b.innerHTML = PP.icon(icon); else b.append(el('i', '', icon)); b.append(el('span', '', text)); b.onclick = () => { PP.sfx.tap(); PP.hush(); $('workshop').hidden = true; PPApp.startGame(g, i); }; return b; };
        const lab = side('sun', '💡', PP.t('lab'), PP.lab); lab.dataset.lab = i; if (!labStars(i)) lab.classList.add('new'); if (PP.coins.on()) lab.append(el('i', 'pay', '🪙'));
        c.append(el('div', 'inv-who' + (tripStars(i) ? ' safe' : ''), m.friend), lab, side('go', 'rocket-launch', PP.t(tripStars(i) ? 'tripAgain' : 'trip'), PP.trip));
      } else {
        c.append(puzzle(i));
        if (!open.includes(i)) c.append(el('i', 'inv-lock', '🔒'));
        else {
          c.append(partsRow(m.parts[nextPart(i)], h));
          if (ready) { const b = el('button', 'big-btn sun small'); b.innerHTML = PP.icon('hammer'); b.append(el('span', '', PP.t('build'))); b.onclick = () => build(i, c, b); c.append(b); }
        }
      }
      list.append(c);
    });
    const f = friends(); $('work-friends').hidden = !f.length; $('work-friends').replaceChildren(el('b', '', PP.t('friends')), ...f.map((x) => el('i', 'fr', x)));
  }
  // One tap puts one part in its place. The last one finishes the invention and opens its lab
  function build(i, card, btn) {
    if (!can(i)) return; const p = nextPart(i), at = card.querySelector('.p' + p); btn.disabled = true;
    PP.players.win('_step', i * PARTS + p, 2); PP.sfx.clang(p + 1); at.classList.remove('now'); at.classList.add('on');
    if (at.animate) at.animate([{ transform: `translate(${p % 2 ? 60 : -60}px, ${p < 2 ? 50 : -50}px) scale(1.7) rotate(${p % 2 ? 40 : -40}deg)`, opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 520, easing: 'ease-in' });
    setTimeout(() => PP.sfx.clang(3), 420);
    setTimeout(() => {
      if ($('workshop').hidden) return; render();
      if (made(i)) PP.gift({ pic: MAKE[i].pic, title: PP.t('labNew'), text: PP.t('labOpen'), wrap: '🛠️', go: { icon: '💡', text: PP.t('lab'), fn: () => { $('workshop').hidden = true; PPApp.startGame(PP.lab, i); } } });
    }, 800);
  }

  // ---------- after a stage: what was won, and how far it is to the next invention ----------
  function showWin(before) {
    const box = $('win-parts'), now = won(), h = have(); box.replaceChildren();
    now.forEach((n, k) => { const plus = n - before[k]; if (plus <= 0) return; const p = el('div', 'won'); p.append(el('i', '', PART[k]), el('b', '', '+' + plus)); box.append(p); });
    const i = goal(), next = $('win-next'); next.replaceChildren(); next.hidden = i == null;
    if (i == null) return;
    const m = MAKE[i], part = m.parts[nextPart(i)], need = part.reduce((a, b) => a + b, 0), got = part.reduce((a, c, k) => a + Math.min(c, h[k]), 0), ready = got >= need;
    const bar = el('div', 'meter'), fill = el('i'); fill.style.width = '0%'; bar.append(fill);
    next.append(puzzle(i), bar); next.classList.toggle('ready', ready);
    if (ready) { const s = el('span', 'hammer'); s.innerHTML = PP.icon('hammer'); next.append(s); }
    next.setAttribute('aria-label', PP.t(ready ? 'ready' : 'workshop'));
    setTimeout(() => { fill.style.width = Math.round(got / need * 100) + '%'; }, 900);
  }

  // The expeditions run in the Rescue Show, with their own questions
  PP.trip = { id: '_trip', side: true, friend: (i) => MAKE[i].friend, stages: MAKE.length, colors: ['#ff9f3f', '#e8604c'], once: true, start: (stage, api) => PP.show.start(stage, { ...api, trip: MAKE[api.level], tripNo: api.level }) };

  $('work-close').onclick = () => { PP.sfx.tap(); $('workshop').hidden = true; if (window.PPApp) PPApp.redraw(); };
  return { PART, MAKE, GAMES, partOf, gives, settle, missing, won, have, can, goal, made, built, steps, friends, tripStars, labStars, open, render, showWin, waiting: () => MAKE.some((m, i) => can(i)) };
})();
