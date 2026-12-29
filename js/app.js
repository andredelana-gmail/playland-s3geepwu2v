// Leo's Playland: hub, navigation, rewards
{
  const $ = (id) => document.getElementById(id);
  const hub = $('hub'), gameEl = $('game'), stage = $('stage');
  let current = null; // { game, level, inst }
  // ---------- hub ----------
  const cards = [PP.tutor, ...PP.games];
  const earns = (g) => !!g.worth || g === PP.tutor;
  const reached = (g) => PP.levelReached(g.id);
  function progress(g, b) { // how far this player is, in words and as a bar
    const total = g.stages || PP.LESSONS.length, n = g.stages ? Math.min(reached(g), total) : g.done();
    b.querySelector('.lvl b').textContent = `${n}/${total}`;
    b.querySelector('.bar i').style.width = `${Math.max(n ? 3 : 0, n / total * 100)}%`;
  }
  function renderHub() {
    PP.rewards.settle(); const need = PP.rewards.missing();
    const box = $('cards');
    const paid = PP.coins.on(), head = (k) => { const h = document.createElement('h3'); h.className = 'hub-head ' + k; h.innerHTML = k === 'earns' ? '<b>+</b><i>🪙</i><i>🪙</i><i>🪙</i><span></span>' : '<b>−</b><i>🪙</i><span></span>'; h.lastChild.textContent = PP.t(k); return h; };
    const list = cards.map((g, i) => {
      const [title, sub] = PP.t('games')[g.id], b = document.createElement('button');
      b.className = 'gcard' + (g.wide ? ' wide' : ''); b.dataset.game = g.id;
      b.style.setProperty('--c1', g.colors[0]); b.style.setProperty('--c3', g.colors[1]); b.style.setProperty('--n', i);
      b.innerHTML = `<img src="art/key/${g.id}.webp" alt=""><span class="label"><b></b><span></span><span class="bar"><i></i></span></span><span class="lvl">${PP.icon('star')}<b></b></span>`;
      if (paid) b.append(Object.assign(document.createElement('i'), { className: 'pays' + (earns(g) ? '' : ' cost'), textContent: earns(g) ? '+🪙' : '−🪙' }));
      const kind = PP.rewards.partOf(g.id); if (kind >= 0) b.append(Object.assign(document.createElement('i'), { className: 'gpart' + (need.includes(kind) ? ' need' : ''), textContent: PP.rewards.PART[kind] })); // the part this game gives
      b.querySelector('.label b').textContent = title; b.querySelector('.label span').textContent = sub;
      b.addEventListener('click', () => { PP.sfx.tap(); if (g.stages) openMap(g); else startGame(g, 0); });
      return b;
    });
    box.classList.toggle('split', paid); // what gives coins first, then what costs them
    if (paid) { const a = cards.map((g) => earns(g)); box.replaceChildren(head('earns'), ...list.filter((b, i) => a[i]), head('costs'), ...list.filter((b, i) => !a[i])); } else box.replaceChildren(...list);
    refreshHub();
    const me = PP.players.current();
    $('leo-says').textContent = `${PP.t('hi')}, ${me.name}! ${PP.t('pick')}`;
    $('progress-btn').hidden = !PP.adult.isAdult();
    const f = PP.rewards.friends(); $('parade').hidden = !f.length;
    $('parade').replaceChildren(...f.map((ch, i) => { const s = document.createElement('i'); s.textContent = ch; s.style.setProperty('--d', `${-i * 0.35}s`); return s; }));
  }
  function openMap(g) {
    stopGame(); PP.coins.leave();
    if (!back || back.g !== g) back = { g };
    $('win').hidden = true; hub.hidden = true; gameEl.hidden = true;
    if (!history.state || !history.state.inGame) history.pushState({ inGame: true }, '');
    PP.map.open(g); PP.reveal($('map'));
  }

  // ---------- language ----------
  // One big flag per language: the whole game (voice, letters, words) follows it
  function renderFlags() {
    for (const box of document.querySelectorAll('.flags')) {
      box.innerHTML = '';
      for (const l of PP.LANGS) {
        const b = document.createElement('button');
        b.type = 'button'; b.innerHTML = PP.FLAG[l];
        b.setAttribute('aria-label', PP.UI[l].langName);
        b.setAttribute('aria-pressed', String(l === PP.lang()));
        b.onclick = () => {
          PP.audioUnlock(); PP.sfx.tap();
          PP.setLang(l);
          const id = PP.players.currentId();
          if (id && !hub.hidden) PP.players.edit(id, { lang: l });
          renderFlags();
          if (!hub.hidden) renderHub(); else renderPlayers();
        };
        box.appendChild(b);
      }
    }
  }

  // ---------- game lifecycle ----------
  // A group of levels with something new opens with a lesson card, once per player
  function startGame(g, level) {
    PP.audioUnlock();
    if (!PP.coins.enter(g)) return; // no coins left
    const card = g.card && g.card(level), go = () => (g.stages && !g.side && !g.mark && PP.isBoss(level) ? challenge(g, level) : launch(g, level));
    PP.map.close();
    if (!card || !PP.firstTime('card-' + card)) { go(); return; }
    stopGame();
    $('win').hidden = true;
    PP.showCard(card, go);
  }
  // The big challenge says so on the whole screen before it starts. A tap goes on at once
  function challenge(g, level) {
    const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }, over = el('button', 'boss-in'), row = el('span', 'boss-win'); over.type = 'button';
    for (const [k, n] of PP.rewards.gives(g.id, level, 3)) row.append(el('i', '', PP.rewards.PART[k]), el('b', '', '×' + n));
    over.append(el('span', 'rays'), el('span', 'boss-cup', '🏆'), el('b', 'boss-t', PP.t('challenge')), row); 
    let gone = false, timer = 0; const tell = PP.data.opts.voice && PP.firstTime('ch_go');
    const on = () => { if (gone) return; gone = true; launch(g, level); };
    launch(g, level, () => { stage.append(over); return { stop() { gone = true; clearTimeout(timer); } }; }); PP.sfx.fanfare();
    over.onclick = () => { PP.sfx.tap(); on(); };
    if (tell) PP.voiceReady('map', 6000).then(() => { if (gone) return; PP.say('ch_go'); timer = setTimeout(on, PP.sayTime('ch_go') * 1000 + 500); }); else timer = setTimeout(on, 2300);
  }
  // The game to go back to when an expedition ends: { g, level, won }, no level when only its map was open
  let back = null;
  function goBack() {
    const { g, level, won } = back;
    startGame(g, level == null ? PP.levelReached(g.id) : !won ? level : g.next ? g.next(level) : level + 1);
  }
  function launch(g, level, intro) { // intro: something shown on the stage first, instead of the game
    stopGame();
    if (!g.side) back = { g, level };
    $('win').hidden = true;
    hub.hidden = true;
    const fresh = gameEl.hidden;
    gameEl.hidden = false;
    stage.innerHTML = '';
    $('hud-mid').innerHTML = '';
    if (!history.state || !history.state.inGame) history.pushState({ inGame: true }, '');
    const api = {
      level,
      mission: setMission,
      win: (stars, msg) => onWin(g, level, stars, msg),
    };
    if (!intro && (g !== PP.tutor || level)) PP.log.start(g.id, level); // the map of lessons is only a menu
    current = { g, level, inst: intro ? intro() : g.start(stage, api) };
    PP.reveal(fresh ? gameEl : stage);
  }

  function stopGame() {
    if (current && current.inst && current.inst.stop) {
      try { current.inst.stop(); } catch (e) { console.error(e); }
    }
    current = null;
    PP.log.stop();
    PP.closeCard();
    PP.hush();
  }

  function goHome() {
    stopGame(); PP.coins.leave();
    $('win').hidden = true;
    gameEl.hidden = true;
    PP.map.close();
    hub.hidden = false;
    renderHub();
    if (history.state && history.state.inGame) history.back();
    if (!PP.players.currentId()) openPlayers(); // deleted on another device meanwhile
  }

  // Update numbers in place, without rebuilding the cards under a finger
  function refreshHub() {
    const me = PP.players.current();
    $('star-count').textContent = PP.totalStars();
    PP.coins.draw();
    $('who-av').textContent = me.avatar;
    $('who-name').textContent = me.name;
    $('work-dot').hidden = !PP.rewards.waiting();
    for (const b of $('cards').querySelectorAll('.gcard')) progress(cards.find((g) => g.id === b.dataset.game), b);
  }

  window.addEventListener('popstate', () => {
    if (!gameEl.hidden || !$('map').hidden) { stopGame(); PP.coins.leave(); PP.map.close(); $('win').hidden = true; gameEl.hidden = true; hub.hidden = false; renderHub(); }
  });

  // Mission bar: { emoji, text, count }
  function setMission(m) {
    const mid = $('hud-mid');
    mid.innerHTML = '';
    if (!m) return;
    const box = document.createElement('div');
    box.className = 'mission';
    if (m.emoji) { const e = document.createElement('span'); e.className = 'em'; e.textContent = m.emoji; box.appendChild(e); }
    if (m.text) { const t = document.createElement('span'); t.textContent = m.text; box.appendChild(t); }
    if (m.coins != null) { const c = document.createElement('span'); c.className = 'got'; c.textContent = `🪙 ${m.coins}`; box.appendChild(c); }
    if (m.count != null) { const c = document.createElement('span'); c.className = 'count'; c.textContent = m.count; box.appendChild(c); }
    mid.appendChild(box);
  }

  const CHEERS = ['c1', 'c2', 'c3', 'c4'];
  function onWin(g, level, stars, msg) {
    if (!current || current.g !== g) return;
    const stickersBefore = Math.floor(PP.totalStars() / 5), partsBefore = PP.rewards.won(), firstTrip = g === PP.trip && !PP.rewards.tripStars(level);
    PP.setStars(g.id, level, stars);
    if (!g.side) back = { g, level, won: true };
    PP.log.won(stars);
    const stickersAfter = Math.floor(PP.totalStars() / 5);
    const cheer = PP.pick(CHEERS);
    $('win-title').textContent = g.stages && !g.side && PP.isBoss(level) ? PP.t('chWon') : PP.SAY[PP.lang()][cheer];
    $('win-text').textContent = PP.SAY[PP.lang()][msg] || '';
    PP.rewards.showWin(partsBefore);
    if (PP.coins.won()) { const c = document.createElement('div'); c.className = 'won'; c.innerHTML = `<i>🪙</i><b>+${PP.coins.won()}</b>`; $('win-parts').prepend(c); }
    $('win-friend').hidden = !firstTrip;
    if (firstTrip) $('win-friend').replaceChildren(Object.assign(document.createElement('i'), { textContent: PP.trip.friend(level) }), Object.assign(document.createElement('b'), { textContent: PP.t('joined') }));
    const ws = $('win-stars');
    ws.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('i');
      s.innerHTML = PP.icon('star');
      if (i < stars) { s.className = 'on'; setTimeout(() => { if (!$('win').hidden) PP.sfx.coin(i * 2); }, 1050 + i * 260); }
      ws.appendChild(s);
    }
    setTimeout(() => {
      if (!current || current.g !== g) return;
      $('win').hidden = false;
      PP.sfx.fanfare();
      PP.confetti();
      if (stickersAfter > stickersBefore) {
        $('win').classList.add('hold'); // nobody taps past the present
        setTimeout(() => { $('win').classList.remove('hold'); if (current && current.g === g && !$('win').hidden) PP.gift(sticker(stickersAfter - 1)); }, 1700);
      }
    }, 700);
    const trip = g.side && back; // after an expedition, on with the game that was being played
    $('next-btn').hidden = !!g.once && !trip;
    $('next-btn').onclick = () => { PP.sfx.tap(); if (trip) goBack(); else startGame(g, g.next ? g.next(level) : level + 1); };
    $('win-map-btn').hidden = !g.stages || !!g.once;
    $('win-home-btn').hidden = !$('win-map-btn').hidden;
    $('win-map-btn').onclick = () => { PP.sfx.tap(); openMap(g); };
    $('win-next').onclick = () => { PP.sfx.tap(); goHome(); PP.rewards.open(); };
    $('again-btn').onclick = () => { PP.sfx.tap(); startGame(g, level); };
    $('win-home-btn').onclick = () => { PP.sfx.tap(); goHome(); };
  }

  // ---------- sticker book ----------
  const SHEET = PP.STICKERS.length, shiny = (n) => n >= SHEET || n % 10 === 9; // every tenth one shines; after the last one the book fills again, in gold
  function sticker(n) { // the present for a new one
    const next = PP.STICKERS[(n + 1) % SHEET];
    return { pic: PP.STICKERS[n % SHEET], title: PP.t(shiny(n) ? 'shiny' : 'newSticker'), wrap: '🎁', gold: shiny(n), next: `${PP.t('nextStick')}:`, shadow: next, go: { icon: '📒', text: PP.t('stick'), fn: () => openBook(n) } };
  }
  function openBook(fresh) {
    PP.sfx.tap();
    const got = Math.floor(PP.totalStars() / 5);
    const box = $('stickers');
    box.innerHTML = '';
    PP.STICKERS.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'stk ' + (i < got ? 'got' : 'locked') + (i < got && (shiny(i) || i < got - SHEET) ? ' gold' : '') + (i === got % SHEET && i >= got ? ' soon' : '');
      d.textContent = s; // the ones still to win are shadows
      if (i >= got) d.setAttribute('aria-label', '?');
      if (Number.isInteger(fresh) && i === fresh % SHEET) { d.classList.add('fresh'); setTimeout(() => { d.scrollIntoView({ block: 'center', behavior: 'smooth' }); PP.sfx.clang(2); }, 250); }
      d.style.animationDelay = (i * 0.3) + 's';
      box.appendChild(d);
    });
    const toNext = 5 - (PP.totalStars() % 5);
    $('book-text').textContent = PP.t('stickerCount')(got, toNext);
    $('book').hidden = false;
  }

  // ---------- a present on the whole screen: a new sticker, a finished invention ----------
  // It shakes, Leo taps it, and out it comes. { pic, title, text, wrap, gold, next, shadow, go: { icon, text, fn } }
  PP.gift = (o) => {
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const over = el('div', 'gift' + (o.gold ? ' gold' : '')), rays = el('div', 'rays'), wrap = el('button', 'gift-wrap', o.wrap), hint = el('b', 'gift-hint', PP.t('open')); wrap.type = 'button'; wrap.setAttribute('aria-label', PP.t('open'));
    over.append(rays, wrap, hint); document.body.append(over); PP.sfx.up(4); let open = false;
    const off = () => over.remove(); addEventListener('popstate', off, { once: true });
    over.onclick = () => {
      if (open) return; open = true; wrap.classList.add('burst'); hint.remove(); PP.sfx.whoosh();
      setTimeout(() => {
        wrap.remove(); over.classList.add('open'); PP.sfx.fanfare(); PP.confetti(o.gold ? 160 : 110);
        const pic = el('div', 'gift-pic', o.pic), row = el('div', 'row'), ok = el('button', 'big-btn go'), later = el('button', 'big-btn alt'); ok.type = later.type = 'button'; later.setAttribute('aria-label', PP.t('done')); later.textContent = 'OK';
        ok.append(el('i', '', o.go.icon), el('span', '', o.go.text)); ok.onclick = (e) => { e.stopPropagation(); PP.sfx.tap(); off(); o.go.fn(); }; later.onclick = (e) => { e.stopPropagation(); PP.sfx.tap(); off(); };
        over.append(el('h2', '', o.title), pic); if (o.text) over.append(el('p', '', o.text)); if (o.shadow) { const n = el('p', 'gift-next', o.next); n.append(el('i', '', o.shadow)); over.append(n); }
        row.append(ok, later); over.append(row);
      }, 380);
    };
    return over;
  };

  // ---------- wiring ----------
  $('book-btn').onclick = () => openBook();
  $('stars-pill').onclick = () => openBook();
  $('book-close').onclick = () => { PP.sfx.tap(); $('book').hidden = true; };
  $('home-btn').onclick = () => { PP.sfx.tap(); const g = current && current.g; if (g && g.stages && !g.once) openMap(g); else goHome(); };
  $('map-home').onclick = () => { PP.sfx.tap(); goHome(); };
  $('work-btn').onclick = () => { PP.sfx.tap(); PP.rewards.open(); };
  $('map-work').onclick = () => { PP.sfx.tap(); PP.rewards.open(); };
  $('say-btn').onclick = () => {
    PP.sfx.tap();
    if (current && current.inst && current.inst.repeat) current.inst.repeat();
  };
  $('settings-btn').onclick = () => {
    PP.sfx.tap();
    $('opt-sound').checked = PP.data.opts.sound;
    $('opt-voice').checked = PP.data.opts.voice;
    $('sound-say').textContent = ''; soundMode();
    $('settings').hidden = false;
  };
  // Sound test: the same phrase over two outputs. The one pressed last stays in use
  const soundMode = () => { for (const m of 'ab') $('sound-' + m).setAttribute('aria-pressed', String((m === 'b') === !!PP.data.opts.media)); };
  for (const m of 'ab') $('sound-' + m).onclick = async () => {
    PP.data.opts.media = m === 'b'; PP.data.opts.sound = PP.data.opts.voice = $('opt-sound').checked = $('opt-voice').checked = true; PP.save(); soundMode();
    PP.audioFresh(); const a = PP.audioUnlock(); PP.sfx.fanfare(); $('sound-say').textContent = '…';
    await PP.voiceReady('quiz', 15000); const t = a ? a.currentTime : 0; PP.say('cz_go');
    setTimeout(() => { const moves = a && a.currentTime > t; $('sound-say').textContent = `${PP.t('soundTest')[moves ? 1 : 2]} (${m.toUpperCase()} · ${a ? a.state : '-'} · ${a ? a.sampleRate : '-'} · ${PP.voiceFile('cz_go') ? 'ok' : '-'})`; }, 900);
  };
  $('opt-sound').onchange = (e) => { PP.data.opts.sound = e.target.checked; PP.save(); };
  $('opt-voice').onchange = (e) => { PP.data.opts.voice = e.target.checked; PP.save(); if (!e.target.checked) PP.hush(); };
  $('settings-close').onclick = () => { PP.sfx.tap(); $('settings').hidden = true; renderHub(); };

  // ---------- players ----------
  const playersEl = $('players');
  function openPlayers() {
    PP.hush();
    PP.players.choose(null); // a grown-up's profile closes here
    hub.hidden = true;
    playersEl.hidden = false;
    renderPlayers();
  }
  function renderPlayers() {
    const box = $('plist');
    box.innerHTML = '';
    const card = (cls, big, name, sub, fn, locked) => {
      const b = document.createElement('button');
      b.className = 'pcard ' + cls;
      if (locked) b.append(Object.assign(document.createElement('span'), { className: 'lock', textContent: '🔒' }));
      for (const [c, text] of [['av', big], ['nm', name], ['st', sub]]) {
        const s = document.createElement('span'); s.className = c; s.textContent = text; b.appendChild(s);
      }
      b.onclick = () => { PP.sfx.tap(); fn(); };
      box.appendChild(b);
    };
    for (const p of PP.players.list()) card('', p.avatar, p.name, '★ ' + PP.totalStars(p.stars), async () => { if (p.kind !== 'adult' || await PP.adult.ask()) play(p.id); }, p.kind === 'adult');
    card('new', '+', PP.t('newPlayer'), '', () => openEditor(null));
    $('pnote').textContent = PP.t(PP.players.status()) || ''; // empty when all is saved online
  }
  function play(id) {
    back = null;
    PP.players.choose(id);
    const s = PP.players.current().stars; // the Coin Trail became part of the Rescue Show: its stages count there
    for (const [l, n] of Object.entries(s.quiz || {})) if (!(s['rescue-show'] || {})[l]) PP.players.win('rescue-show', +l, n);
    PP.setLang(PP.players.current().lang);
    renderFlags();
    playersEl.hidden = true;
    hub.hidden = false;
    renderHub();
    if (PP.coins.on()) PP.sayOnce('cz_go');
  }

  let editing = null, avatar = '', kind = 'child';
  const setKind = (k) => { kind = k; for (const b of $('kinds').children) b.setAttribute('aria-pressed', String(b.dataset.kind === k)); $('kind-text').textContent = PP.t('adult')[k + 'Text']; };
  for (const b of $('kinds').children) b.onclick = () => { PP.sfx.tap(); setKind(b.dataset.kind); };
  function openEditor(id) {
    editing = id;
    const p = id ? PP.players.get(id) : null;
    for (const b of $('kinds').children) b.lastChild.textContent = PP.t('adult')[b.dataset.kind];
    $('kinds').setAttribute('aria-label', PP.t('adult').kind); setKind(p ? p.kind : 'child');
    const used = PP.players.list().map((x) => x.avatar);
    avatar = p ? p.avatar : PP.players.AVATARS.find((a) => !used.includes(a)) || PP.players.AVATARS[0];
    $('editor-title').textContent = PP.t(p ? 'changePlayer' : 'newPlayer');
    $('player-name').maxLength = PP.players.NAME_MAX;
    $('player-name').placeholder = PP.t('name');
    $('player-name').value = p ? p.name : '';
    const box = $('avatars');
    box.innerHTML = '';
    for (const a of PP.players.AVATARS) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = a;
      b.setAttribute('aria-pressed', String(a === avatar));
      b.onclick = () => {
        PP.sfx.tap(); avatar = a;
        for (const o of box.children) o.setAttribute('aria-pressed', String(o === b));
      };
      box.appendChild(b);
    }
    $('editor').hidden = false;
    if (!p) $('player-name').focus();
  }
  $('editor-cancel').onclick = () => { PP.sfx.tap(); $('editor').hidden = true; };
  $('editor-form').onsubmit = async (e) => {
    e.preventDefault();
    const name = $('player-name').value.trim();
    if (!name) { $('player-name').focus(); PP.toast(PP.t('typeName')); return; }
    $('player-name').blur();
    const second = !editing && PP.coins.cfg().on && PP.players.list().some((p) => p.kind !== 'adult'); // or a new player would mean new coins
    if ((kind === 'adult' || second) && !PP.adult.showing() && !await PP.adult.ask()) return; // a child can't make a grown-up's profile
    $('editor').hidden = true;
    if (editing) { PP.players.edit(editing, { name, avatar, kind }); PP.adult.redraw(); }
    else play(PP.players.add(name, avatar, kind));
  };
  $('who-btn').onclick = () => { PP.sfx.tap(); openPlayers(); };

  // Something arrived from another device
  PP.players.onchange(() => {
    PP.adult.refresh();
    if (!playersEl.hidden) renderPlayers();
    else if (!hub.hidden) {
      if (!PP.players.currentId()) { $('settings').hidden = true; if (!PP.adult.showing()) { $('editor').hidden = true; openPlayers(); } }
      else refreshHub();
    }
  });

  // On every tap: a call or another app can stop the sound, and only a finished tap may start it again
  document.addEventListener('pointerdown', () => PP.audioUnlock(), true);
  document.addEventListener('click', () => PP.audioUnlock(true), true);

  PP.setLang(PP.lang());
  renderFlags();
  openPlayers();
  PP.players.connect();
  document.addEventListener('visibilitychange', () => { if (document.hidden) PP.hush(); });

  // Leaving the grown-ups' page: back to where it was opened
  function fromAdult() { if (PP.players.currentId()) { hub.hidden = false; playersEl.hidden = true; renderHub(); } else openPlayers(); }
  $('adult-btn').onclick = $('progress-btn').onclick = $('set-adult').onclick = async () => { PP.sfx.tap(); $('settings').hidden = true; PP.adult.open(); };

  window.PPApp = { win: (n) => onWin(current.g, current.level, n, 'run_win'), redraw: () => { if (!hub.hidden) renderHub(); }, openMap, openEditor, fromAdult, startGame, goHome, current: () => current }; // handy for testing
}
