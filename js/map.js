// The stage map: a path through 25 worlds of 8 stages. Finished stages show their stars, the next one
// bounces, and the last stage of each world holds a crystal. Stages open one by one, for every player:
// a stage past the first unfinished one stays shut, even if it was won before the map had locks.
PP.map = (() => {
  const $ = (id) => document.getElementById(id), STEP = 104;
  let seen = null, game = null;
  const X = (k) => 50 + 30 * Math.sin((k + 0.5) / PP.GROUP * Math.PI * 2); // where stage k of a world lies, in % of the path
  function open(g) {
    game = g;
    const body = $('map-body'), at = PP.levelReached(g.id), worlds = Math.max(g.stages / PP.GROUP, Math.floor(at / PP.GROUP) + 1);
    $('map-title').textContent = PP.t('games')[g.id][0];
    $('map-count').textContent = PP.t('stages').replace('{a}', Math.min(at, g.stages)).replace('{b}', g.stages);
    if (seen) seen.disconnect();
    seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.style.backgroundImage = `url(art/bg/${e.target.dataset.w}-${innerWidth > innerHeight ? 'wide' : 'tall'}.webp)`; seen.unobserve(e.target); } }, { root: body, rootMargin: '300px' });
    body.replaceChildren();
    let here = null;
    for (let w = 0; w < worlds; w++) {
      const name = PP.worldOf(g.id, w * PP.GROUP), sec = document.createElement('section'), H = STEP * PP.GROUP + 76;
      sec.className = 'world' + (PP.isDark(name) ? ' dark' : ''); sec.dataset.w = name; sec.style.height = H + 'px'; sec.style.backgroundColor = PP.tone(name)[1];
      const flag = document.createElement('div'); flag.className = 'flag'; flag.textContent = PP.t('world').replace('{n}', w + 1); sec.append(flag);
      const path = document.createElement('div'); path.className = 'path';
      const Y = (k) => 76 + STEP * (k + 0.5), pts = []; for (let k = -0.7; k <= PP.GROUP - 0.3; k += 0.1) pts.push(`${X(k).toFixed(1)},${Y(k).toFixed(0)}`);
      path.innerHTML = `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline class="p1" points="${pts.join(' ')}"/><polyline class="p2" points="${pts.join(' ')}"/></svg>`;
      for (let k = 0; k < PP.GROUP; k++) {
        const level = w * PP.GROUP + k, open = level <= at, stars = open ? PP.bestStars(g.id, level) : 0, b = document.createElement('button'), now = level === at, last = k === PP.GROUP - 1;
        b.className = 'node' + (stars ? ' done' : now ? ' now' : ' shut') + (last ? ' gem' : '');
        b.style.left = X(k) + '%'; b.style.top = Y(k) + 'px'; b.dataset.level = level;
        b.setAttribute('aria-label', `${PP.t('level')} ${level + 1}`);
        const face = document.createElement('span'); face.className = 'face';
        if (last && !stars) face.textContent = '💎'; else if (open) face.textContent = level + 1; else face.innerHTML = PP.icon('lock');
        b.append(face);
        const mark = g.mark && g.mark(level); // how hard, and how many coins it holds
        if (mark) { b.classList.add('m-' + mark); if (last && open && !stars) face.textContent = level + 1; if (mark !== 'easy') { const m = document.createElement('span'); m.className = 'mk'; m.textContent = mark === 'super' ? '⚡' : '🔥'; b.append(m); } if (!stars && PP.coins.on()) { const c = document.createElement('span'); c.className = 'worth' + (X(k) > 55 ? ' left' : ''); c.textContent = `🪙 ${g.worth(level)}`; b.append(c); } }
        if (stars) { const s = document.createElement('span'); s.className = 'ns'; for (let i = 0; i < 3; i++) { const q = document.createElement('i'); q.innerHTML = PP.icon('star'); if (i < stars) q.className = 'on'; s.append(q); } b.append(s); }
        if (now) { const me = document.createElement('img'); me.src = 'art/leo.webp'; me.alt = ''; me.className = 'me'; b.append(me); here = b; }
        b.onclick = () => {
          if (open) { PP.sfx.tap(); PPApp.startGame(game, level); return; }
          PP.sfx.nope(); if (b.animate) b.animate([{ translate: '-50% -50%' }, { translate: 'calc(-50% - 7px) -50%' }, { translate: 'calc(-50% + 7px) -50%' }, { translate: '-50% -50%' }], { duration: 220 });
        };
        path.append(b);
      }
      sec.append(path); body.append(sec); seen.observe(sec);
    }
    $('map').hidden = false;
    if (here) body.scrollTop = here.closest('.world').offsetTop + here.offsetTop - body.clientHeight * 0.5;
  }
  function close() { $('map').hidden = true; $('map-body').replaceChildren(); if (seen) seen.disconnect(); seen = null; }
  return { open, close, game: () => game };
})();
