// Rewards. Every star won in a stage is also a part: wood, bolts, paint or a crystal, depending on the game.
// In the workshop the parts become inventions, and every invention opens an expedition: a harder, mixed
// challenge in the Rescue Show. Whoever is rescued there joins the team and walks along on the home screen.
//
// Nothing here can get lost between devices: the parts are counted from the stars, minus what the built
// inventions cost. Only two things are stored, next to the stars: _made (built) and _trip (stars won there).
PP.rewards = (() => {
  const PART = ['🪵', '🔩', '🎨', '💎'];
  const FROM = { 'crowd-run': 0, grow: 0, 'buddy-blocks': 1, 'car-jam': 1, 'letter-pals': 2, 'color-train': 2, 'rescue-show': 3, quiz: 0 };
  // picture, cost in wood, bolts, paint, crystals; who waits to be rescued, and where (a scene of the show)
  const MAKE = [
    ['🛶', [6, 0, 0, 0], '🐧', 'sea'], ['🪁', [4, 0, 5, 0], '🦉', 'balloon'], ['🚲', [0, 9, 4, 0], '🦔', 'dino'], ['⛵', [12, 0, 6, 3], '🐙', 'sea'],
    ['🚗', [0, 16, 8, 4], '🦘', 'pot'], ['🎡', [12, 14, 10, 0], '🦜', 'balloon'], ['🚂', [18, 18, 0, 6], '🦖', 'dino'], ['🚁', [0, 24, 14, 10], '🦅', 'balloon'],
    ['🚢', [30, 20, 10, 8], '🦈', 'sea'], ['🏰', [40, 10, 30, 12], '🐲', 'pot'], ['🛸', [10, 45, 25, 20], '👽', 'space'], ['🚀', [40, 50, 40, 30], '🦄', 'space'],
  ].map(([pic, cost, friend, scene]) => ({ pic, cost, friend, scene }));

  const stars = () => PP.players.current().stars;
  const made = (i) => !!(stars()._made || {})[i];
  const tripStars = (i) => (stars()._trip || {})[i] || 0;
  function won(s = stars()) {
    const out = [0, 0, 0, 0];
    for (const [g, k] of Object.entries(FROM)) for (const [l, n] of Object.entries(s[g] || {})) { out[k] += n; if (+l % PP.GROUP === PP.GROUP - 1) out[3]++; } // the last stage of a world holds a crystal
    return out;
  }
  function have() {
    const p = won();
    MAKE.forEach((m, i) => { if (made(i)) m.cost.forEach((c, k) => { p[k] -= c; }); });
    return p.map((n) => Math.max(0, n));
  }
  const can = (i) => { const h = have(); return !made(i) && MAKE[i].cost.every((c, k) => h[k] >= c); };
  const goal = () => { const i = MAKE.findIndex((m, j) => !made(j)); return i < 0 ? null : i; };
  const built = () => MAKE.filter((m, i) => made(i)).length;
  const friends = () => MAKE.filter((m, i) => tripStars(i)).map((m) => m.friend);

  // ---------- the workshop ----------
  const $ = (id) => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function partsRow(cost, h) { // each part with how many there are of how many are needed
    const row = el('div', 'parts');
    cost.forEach((c, k) => { if (!c) return; const b = el('span', 'part' + (h[k] >= c ? ' ok' : '')); b.append(el('i', '', PART[k]), el('b', '', `${Math.min(h[k], c)}/${c}`)); row.append(b); });
    return row;
  }
  function bag() { const h = have(), row = el('div', 'bag'); h.forEach((n, k) => { const b = el('span', 'part'); b.append(el('i', '', PART[k]), el('b', '', String(n))); row.append(b); }); return row; }
  function open() {
    $('workshop').hidden = false; render();
    const g = goal(), at = g == null ? null : $('work-list').children[g]; if (at) at.scrollIntoView({ block: 'center' });
  }
  function render() {
    const list = $('work-list'), h = have(), next = goal();
    $('work-bag').replaceChildren(bag()); list.replaceChildren();
    MAKE.forEach((m, i) => {
      const done = made(i), ready = can(i), c = el('div', 'inv' + (done ? ' done' : ready ? ' ready' : i === next ? ' next' : ''));
      const pic = el('div', 'inv-pic', m.pic); c.append(pic);
      if (done) {
        const go = el('button', 'big-btn go small'); go.innerHTML = PP.icon('rocket-launch'); go.append(el('span', '', PP.t(tripStars(i) ? 'tripAgain' : 'trip')));
        const who = el('div', 'inv-who' + (tripStars(i) ? ' safe' : ''), m.friend);
        go.onclick = () => { PP.sfx.tap(); $('workshop').hidden = true; PPApp.startGame(PP.trip, i); };
        c.append(who, go);
      } else {
        c.append(partsRow(m.cost, h));
        if (ready) { const b = el('button', 'big-btn sun small'); b.innerHTML = PP.icon('hammer'); b.append(el('span', '', PP.t('build'))); b.onclick = () => hammer(i, c, pic, b); c.append(b); }
      }
      list.append(c);
    });
    const f = friends(); $('work-friends').hidden = !f.length; $('work-friends').replaceChildren(el('b', '', PP.t('friends')), ...f.map((x) => el('i', 'fr', x)));
  }
  // Three taps with the hammer and it is there
  function hammer(i, card, pic, btn) {
    const n = (card.hits = (card.hits || 0) + 1);
    PP.sfx.clang(n);
    if (pic.animate) pic.animate([{ transform: 'scale(1)' }, { transform: `scale(${1.1 + n * 0.08},${0.86 - n * 0.04}) rotate(${n % 2 ? -7 : 7}deg)` }, { transform: 'scale(1)' }], { duration: 260 });
    pic.style.setProperty('--built', `${n * 34}%`);
    if (n < 3) return;
    btn.disabled = true;
    PP.players.win('_made', i, 1); PP.sfx.fanfare(); PP.confetti(90);
    setTimeout(() => { if (!$('workshop').hidden) { render(); const c = $('work-list').children[i]; if (c && c.animate) c.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' }); } }, 500);
  }

  // ---------- after a stage: what was won, and how far it is to the next invention ----------
  function showWin(before) {
    const box = $('win-parts'), now = won(), h = have(); box.replaceChildren();
    now.forEach((n, k) => { const plus = n - before[k]; if (plus <= 0) return; const p = el('div', 'won'); p.append(el('i', '', PART[k]), el('b', '', '+' + plus)); box.append(p); });
    const i = goal(), next = $('win-next'); next.replaceChildren(); next.hidden = i == null;
    if (i == null) return;
    const m = MAKE[i], need = m.cost.reduce((a, b) => a + b, 0), got = m.cost.reduce((a, c, k) => a + Math.min(c, h[k]), 0), ready = got >= need;
    const bar = el('div', 'meter'), fill = el('i'); fill.style.width = '0%'; bar.append(fill);
    next.append(el('i', 'goal' + (ready ? ' ready' : ''), m.pic), bar); next.classList.toggle('ready', ready);
    if (ready) { const s = el('span', 'hammer'); s.innerHTML = PP.icon('hammer'); next.append(s); }
    next.setAttribute('aria-label', PP.t(ready ? 'ready' : 'workshop'));
    setTimeout(() => { fill.style.width = Math.round(got / need * 100) + '%'; }, 900);
  }

  // The expeditions run in the Rescue Show, with their own questions
  PP.trip = { id: '_trip', friend: (i) => MAKE[i].friend, stages: MAKE.length, colors: ['#ff9f3f', '#e8604c'], once: true, start: (stage, api) => PP.show.start(stage, { ...api, trip: MAKE[api.level], tripNo: api.level }) };

  $('work-close').onclick = () => { PP.sfx.tap(); $('workshop').hidden = true; if (window.PPApp) PPApp.redraw(); };
  return { PART, MAKE, won, have, can, goal, made, built, friends, tripStars, open, render, showWin, waiting: () => MAKE.some((m, i) => can(i)) };
})();
