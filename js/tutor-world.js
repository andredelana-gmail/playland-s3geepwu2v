// Lessons with Leo: letters and words, logic, science. Same shape as js/tutor-math.js.
(() => {
  const { grid, shuffle, ri, pick } = PP.lesson, { half, inner } = PP.mathArt, K = PP.kits;
  const D = (d, a, b, c) => [a, b, c][d];
  const abc = () => PP.ABC[PP.lang()], entry = (L) => abc().find((x) => x[0] === L);
  // letters that can sound alike at the start of a word never stand side by side as answers
  const ALIKE = { pt: ['CQ', 'GJ', 'SXZ', 'EI', 'OU'], en: ['CKQ', 'GJ', 'SZ', 'UOA', 'EI', 'YU'], de: ['CKQ', 'FVW', 'SZ', 'DT', 'BP', 'GK'] };
  const clash = (a, b) => ALIKE[PP.lang()].some((g) => g.includes(a) && g.includes(b));
  // the lesson starts with the letters each language teaches first
  const letter = (d) => pick(abc().slice(0, D(d, 6, 12, 22)).filter((e) => !'XQY'.includes(e[0])));
  const others = (e, n) => { const out = []; for (const x of shuffle(abc())) if (out.length < n && x[0] !== e[0] && !clash(x[0], e[0]) && !out.some((o) => clash(o[0], x[0]))) out.push(x); return out; };

  // ---------- words ----------
  K.first = (S, { L, opts }) => { // which letter does this word start with?
    const e = entry(L); S.scene = (g, A) => { const s = Math.min(A.w, A.h) * 0.62; S.box(A.cx - s * 0.65, A.y + A.h / 2 - s * 0.65, s * 1.3, s * 1.3, { fill: 'rgba(255,255,255,.75)', r: 50 }); S.spr('p', e[1], A.cx, A.y + A.h / 2, s, { big: S.mark }); S.hit('word', A.cx - s * 0.65, A.y + A.h / 2 - s * 0.65, s * 1.3, s * 1.3, () => PP.say('w_' + L)); };
    return (async () => { await S.word(L); return S.ask({ q: 'q_first', opts, right: L, why: () => 'e_first', show: async () => { S.eq = L; await S.word(L); S.eq = ''; }, won: () => { S.eq = e[2].toUpperCase(); PP.say('w_' + L); }, rest: 1300 }); })();
  };
  K.starts = (S, { L, opts }) => { // which picture starts with this letter?
    S.eq = L; S.won = '';
    S.scene = (g, A) => grid(opts.length, A, 220).forEach((p, i) => { const o = opts[i]; S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { fill: 'rgba(255,255,255,.75)', on: S.won === 'w' + o || S.mark === i + 1 }); S.spr('w' + o, entry(o)[1], p.x, p.y, p.s * 0.72, { big: S.mark === i + 1 }); S.hit('w' + o, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); });
    const tour = async () => { for (let i = 0; i < opts.length; i++) { S.mark = i + 1; await S.word(opts[i]); } S.mark = 0; };
    return (async () => { S.question(['q_starts', 'l_' + L]); await S.pause(PP.sayTime(['q_starts', 'l_' + L]) * 1000); await tour(); return S.ask({ q: ['q_starts', 'l_' + L], right: 'w' + L, why: () => 'e_starts', show: tour, won: () => { S.won = 'w' + L; PP.say('w_' + L); S.eq = entry(L)[2].toUpperCase(); }, rest: 1300 }); })();
  };
  K.claps = (S, { L }) => { // one drum beat for every part of the word
    const e = entry(L), parts = PP.SYL[PP.lang()][L].split('-'); let n = 0, show = false;
    S.scene = (g, A) => {
      const s = Math.min(A.w * 0.5, A.h * 0.42); S.spr('p', e[1], A.cx, A.y + s * 0.5, s); S.hit('word', A.cx - s / 2, A.y, s, s, () => PP.say('w_' + L));
      const m = show ? parts.length : n, w = Math.min(96, A.w / Math.max(m, 4)); for (let i = 0; i < m; i++) { const x = A.cx + (i - (m - 1) / 2) * w, y = A.y + A.h * 0.55; g.fillStyle = S.mark === i + 1 ? '#ff8a3d' : '#ffd23f'; g.beginPath(); g.arc(x, y, w * 0.36, 0, 7); g.fill(); if (show) S.text(parts[i].toUpperCase(), x, y, Math.min(30, w * 0.34)); }
      const z = Math.min(140, A.h * 0.32); S.spr('drum', '🥁', A.cx, A.y + A.h - z / 2, z, { still: true }); S.hit('drum', A.cx - z, A.y + A.h - z, z * 2, z, () => { if (show || n > 5) return; n++; PP.sfx.chomp(); });
    };
    return (async () => { if (!S.free) await S.word(L); return S.act({ q: 'q_claps', undo: () => { n = 0; }, check: () => (n === parts.length ? '' : 'e_claps'), want: () => (n < parts.length ? 'drum' : n > parts.length ? 'undo' : 'ok'), show: async () => { show = true; PP.say('w_' + L); for (S.mark = 1; S.mark <= parts.length; S.mark++) { PP.sfx.chomp(); await S.pause(550); } S.mark = 0; await S.pause(600); show = false; n = 0; }, rest: 1100 }); })();
  };
  K.spell = (S, { L, extra }) => { // tap the letters in order
    const e = entry(L), word = [...e[2].toUpperCase()], tiles = shuffle([...word.map((c) => ({ c })), ...extra.map((c) => ({ c }))]); let at = 0, bad = -1, first = true, why = '', ok; const finished = new Promise((r) => { ok = r; });
    S.full = true;
    const next = () => tiles.findIndex((x) => x.at == null && x.c === word[at]);
    S.scene = (g, A) => {
      const s = Math.min(A.w * 0.4, A.h * 0.38), w = Math.min(76, A.w / Math.max(word.length, 5)), y = A.y + s + w * 0.55; S.spr('p', e[1], A.cx, A.y + s / 2, s); S.hit('word', A.cx - s / 2, A.y, s, s, () => PP.say('w_' + L));
      const slot = (i) => ({ x: A.cx + (i - (word.length - 1) / 2) * w, y }); word.forEach((c, i) => { const p = slot(i); S.box(p.x - w * 0.44, p.y - w * 0.44, w * 0.88, w * 0.88, { r: 14, on: i === at }); if (S.hint && i >= at) { g.globalAlpha = 0.45; S.text(c, p.x, p.y, w * 0.5); g.globalAlpha = 1; } });
      const rows = grid(tiles.length, { x: A.x, y: y + w * 0.6, w: A.w, h: A.y + A.h - y - w * 0.6 }, 92);
      tiles.forEach((x, i) => { const home = rows[i], p = x.at != null ? slot(x.at) : home; x.x = x.x == null ? p.x : x.x + (p.x - x.x) * 0.2; x.y = x.y == null ? p.y : x.y + (p.y - x.y) * 0.2; const z = Math.min(home.s, w) * 0.9, dx = bad === i ? Math.sin(Date.now() / 30) * 5 : 0; g.fillStyle = x.at != null ? '#7ee0ad' : '#fff'; PP.roundRect(g, x.x - z / 2 + dx, x.y - z / 2, z, z, 14); g.fill(); S.text(x.c, x.x + dx, x.y + 2, z * 0.6, '#ffd23f'); if (x.at == null) S.hit('t' + i, home.x - home.s / 2, home.y - home.s / 2, home.s, home.s, () => tap(i)); });
    };
    let misses = 0;
    const tap = (i) => {
      if (at >= word.length || bad >= 0) return;
      if (tiles[i].c === word[at]) { tiles[i].at = at++; PP.sfx.up(at); if (at === word.length) ok(); return; }
      PP.sfx.nope(); bad = i; setTimeout(() => { bad = -1; }, 450); misses++; if (misses > 1) S.hint = true; if (first && !S.free) { first = false; why = 'e_spell'; S.say('e_spell'); }
    };
    return (async () => { S.want = () => 't' + next(); if (S.free) await S.pause(200); else { await S.word(L); S.question('q_spell'); } await finished; PP.sfx.good(); PP.say('w_' + L); S.hint = false; S.want = null; await S.pause(1300); return { first, why }; })();
  };

  // ---------- logic ----------
  const BEADS = ['🍎', '🍌', '🍇', '⭐', '🌙', '🐞', '🐸', '⚽', '🌻', '🐟'];
  K.pattern = (S, { unit, len, hide }) => {
    const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]); let open = false;
    S.scene = (g, A) => grid(len, A, 104, A.tall ? (unit.length === 3 ? 3 : 4) : Math.min(len, 9)).forEach((p, i) => {
      const u = Math.floor(i / unit.length); S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { r: 18, fill: S.mark ? (u % 2 ? 'rgba(255,179,200,.75)' : 'rgba(169,220,255,.8)') : undefined, on: S.mark === i + 1 });
      if (i === hide && !open) S.text('?', p.x, p.y, p.s * 0.6, '#ffd23f'); else S.spr('b' + i, seq[i], p.x, p.y, p.s * 0.8, { big: S.mark === i + 1 });
    });
    return S.ask({ q: 'q_pattern', opts: shuffle([...new Set([seq[hide], ...unit, pick(BEADS.filter((b) => !unit.includes(b)))])].slice(0, 4)), right: seq[hide], why: () => 'e_pattern', won: () => { open = true; }, show: async () => { for (S.mark = 1; S.mark <= hide; S.mark++) { PP.sfx.up((S.mark - 1) % unit.length * 3); await S.pause(380); } await S.pause(700); S.mark = 0; } });
  };
  const KINDS = { animal: ['🐶', '🐱', '🐰', '🐮', '🐷', '🦁'], fruit: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍒'], ride: ['🚗', '🚌', '🚲', '🚀', '⛵', '🚁'], wear: ['👕', '🧦', '👟', '🎩', '🧤', '🧣'], sea: ['🐟', '🐙', '🦈', '🐳', '🦀', '🐬'], bird: ['🐦', '🐧', '🦆', '🦉', '🐤', '🦜'], round: ['⚽', '🏀', '🎾', '🏐'], tool: ['🔨', '🔧', '🪚', '✂️'] };
  K.odd = (S, { items, odd }) => {
    let look = false; S.won = ''; const right = 'o' + odd;
    S.scene = (g, A) => grid(items.length, A, 200, 2).forEach((p, i) => { S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { on: S.won === 'o' + i, fill: look && i !== odd ? 'rgba(255,240,140,.85)' : undefined }); S.spr('i' + i, items[i], p.x, p.y, p.s * 0.74, { dim: look && i === odd }); S.hit('o' + i, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); });
    return S.ask({ q: 'q_odd', right, why: () => 'e_odd', won: () => { S.won = right; look = true; }, show: async () => { look = true; await S.pause(2300); look = false; } });
  };
  const STEP = { '⬅️': [-1, 0], '⬆️': [0, -1], '⬇️': [0, 1], '➡️': [1, 0] };
  function route(size, from, to, rocks) { // the shortest way, as arrows
    const seen = { [from]: '' }, line = [[from, []]];
    while (line.length) { const [p, way] = line.shift(); if (p[0] === to[0] && p[1] === to[1]) return way; for (const [a, [x, y]] of Object.entries(STEP)) { const q = [p[0] + x, p[1] + y]; if (q[0] < 0 || q[1] < 0 || q[0] >= size || q[1] >= size || q in seen || rocks.some((r) => r[0] === q[0] && r[1] === q[1])) continue; seen[q] = 1; line.push([q, [...way, a]]); } }
    return null;
  }
  function maze(d) {
    const size = d ? 4 : 3; for (;;) { const cell = () => [ri(0, size - 1), ri(0, size - 1)], from = cell(), to = cell(), rocks = Array.from({ length: D(d, 0, 3, 5) }, cell).filter((r) => String(r) !== String(from) && String(r) !== String(to)), way = route(size, from, to, rocks); if (way && way.length >= D(d, 2, 3, 4) && way.length <= D(d, 3, 4, 6)) return { size, from, to, rocks }; }
  }
  K.robot = (S, { size, from, to, rocks }) => {
    let me = [...from], prog = [], now = -1, busy = false; const way = route(size, from, to, rocks);
    S.scene = (g, A) => {
      const strip = Math.min(56, A.h * 0.14), s = Math.min(A.w, A.h - strip - 10) / size, x0 = A.cx - size * s / 2, y0 = A.y + strip + 10, mid = ([x, y]) => [x0 + (x + 0.5) * s, y0 + (y + 0.5) * s];
      S.box(A.cx - Math.min(A.w, 420) / 2, A.y, Math.min(A.w, 420), strip, { r: 16 }); prog.forEach((a, i) => PP.drawEmoji(g, a, A.cx - Math.min(A.w, 420) / 2 + 28 + i * Math.min(46, (Math.min(A.w, 420) - 16) / 8), A.y + strip / 2, now === i ? 46 : 34));
      for (let x = 0; x < size; x++) for (let y = 0; y < size; y++) { g.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.45)'; PP.roundRect(g, x0 + x * s + 2, y0 + y * s + 2, s - 4, s - 4, 12); g.fill(); }
      rocks.forEach((r, i) => S.spr('r' + i, '🪨', ...mid(r), s * 0.8, { still: true })); S.spr('star', '⭐', ...mid(to), s * 0.7); S.spr('bot', '🤖', ...mid(me), s * 0.85);
    };
    const act = async (first) => S.act({ q: 'q_robot', undo: () => { if (!busy) prog = []; }, buttons: Object.keys(STEP).map((a) => ({ v: a, label: a, cls: 'tu-arrow', fn: () => { if (busy || prog.length > 7) return; prog.push(a); PP.sfx.tap(); } })),
      check: () => { let p = [...from]; for (const a of prog) { p = [p[0] + STEP[a][0], p[1] + STEP[a][1]]; if (p[0] < 0 || p[1] < 0 || p[0] >= size || p[1] >= size || rocks.some((r) => String(r) === String(p))) return 'e_crash'; } return String(p) === String(to) ? '' : 'e_far'; },
      show: async () => { await walk(); await S.pause(700); me = [...from]; prog = []; }, want: () => (prog.every((a, i) => a === way[i]) ? way[prog.length] || 'ok' : 'undo'), rest: 200 });
    const walk = async () => { busy = true; for (now = 0; now < prog.length; now++) { const [x, y] = STEP[prog[now]], q = [me[0] + x, me[1] + y]; if (q[0] < 0 || q[1] < 0 || q[0] >= size || q[1] >= size || rocks.some((r) => String(r) === String(q))) { PP.sfx.chomp(); break; } me = q; PP.sfx.up(now); await S.pause(430); } now = -1; busy = false; };
    return act().then(async (r) => { await walk(); PP.sfx.good(); await S.pause(700); return r; });
  };
  // who is it? every clue rules someone out
  const HUE = { y: '#ffd23f', b: '#6cc6ff', p: '#ff5d8f' };
  const fits = (w, c) => ({ y: w.c === 'y', b: w.c === 'b', p: w.c === 'p', ny: w.c !== 'y', nb: w.c !== 'b', np: w.c !== 'p', hat: w.hat, nohat: !w.hat, big: w.big, small: !w.big }[c]);
  function riddle(d) {
    const all = []; for (const c of 'ybp') for (const hat of [0, 1]) for (const big of [0, 1]) all.push({ c, hat, big });
    for (;;) {
      const who = shuffle(all).slice(0, D(d, 3, 4, 6)), me = ri(0, who.length - 1), clues = []; let left = who;
      for (const c of shuffle(['y', 'b', 'p', 'hat', 'nohat', 'big', 'small', ...(d ? ['ny', 'nb', 'np'] : [])])) { if (!fits(who[me], c)) continue; const next = left.filter((w) => fits(w, c)); if (next.length === left.length) continue; clues.push(c); left = next; if (left.length === 1) break; }
      if (left.length === 1 && clues.length >= D(d, 1, 2, 2) && clues.length <= D(d, 1, 2, 3)) return { who, me, clues };
    }
  }
  K.who = (S, { who, me, clues }) => {
    let on = 0; S.won = ''; const right = 'q' + me;
    S.scene = (g, A) => {
      const top = Math.min(78, A.h * 0.2); clues.forEach((c, i) => { const x = A.cx + (i - (clues.length - 1) / 2) * (top + 12), y = A.y + top / 2, no = /^n/.test(c), k = c.replace(/^no?(?=hat)|^n(?=[ybp]$)/, ''); S.box(x - top / 2, A.y, top, top, { r: 18, on: on === i + 1, fill: 'rgba(255,255,255,.8)' });
        if (HUE[k]) { g.fillStyle = HUE[k]; g.beginPath(); g.arc(x, y, top * 0.3, 0, 7); g.fill(); } else if (k === 'hat') PP.drawEmoji(g, '🎩', x, y, top * 0.6); else S.pic('critter#c79bff', x, y, k === 'big' ? top * 0.86 : top * 0.4); if (no) { g.strokeStyle = '#e0342f'; g.lineWidth = 7; g.beginPath(); g.moveTo(x - top * 0.32, y + top * 0.32); g.lineTo(x + top * 0.32, y - top * 0.32); g.stroke(); } });
      grid(who.length, { x: A.x, y: A.y + top + 8, w: A.w, h: A.h - top - 8 }, 200).forEach((p, i) => { const w = who[i], s = p.s * (w.big ? 0.82 : 0.5), out = on && !clues.slice(0, on).every((c) => fits(w, c)); S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { on: S.won === 'q' + i }); S.spr('c' + i, 'critter' + HUE[w.c], p.x, p.y + p.s * 0.06, s, { dim: out }); if (w.hat) { if (out) g.globalAlpha = 0.28; PP.drawEmoji(g, '🎩', p.x, p.y + p.s * 0.06 - s * 0.5, s * 0.5); g.globalAlpha = 1; } S.hit('q' + i, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); });
    };
    const keys = clues.map((c) => 'cl_' + c);
    return S.ask({ q: keys, right, why: () => 'e_who', won: () => { S.won = right; on = clues.length; }, show: async () => { for (on = 1; on <= clues.length; on++) { await S.say(keys[on - 1], true); await S.pause(500); } await S.pause(500); on = 0; }, rest: 1200 });
  };

  // ---------- science ----------
  const LIVE = ['🐶', '🌻', '🐟', '🌳', '🐦', '🐞', '🍄', '👶'], STILL = ['🪨', '🚗', '⚽', '👟', '🔑', '🤖', '🧸', '☁️'];
  K.live = (S, { e, yes }) => {
    let to = ''; const right = yes ? 'live' : 'still';
    S.scene = (g, A) => {
      const h = A.h * 0.42; [['live', '🌱', '#9be8b0'], ['still', '🧱', '#cfd6e2']].forEach(([id, pict, fill], i) => { const w = A.w / 2 - 8, x = A.x + i * (A.w / 2 + 8), y = A.y + A.h - h; S.box(x, y, w, h, { fill, on: to === id }); S.spr(id, pict, x + w / 2, y + h * 0.6, Math.min(w, h) * 0.6, { still: true }); S.hit(id, x, y, w, h); });
      const s = Math.min(A.w * 0.5, A.h * 0.5), x = to ? A.x + A.w * (to === 'live' ? 0.25 : 0.75) : A.cx; S.spr('it', e, x, to ? A.y + A.h - h * 0.95 : A.y + s * 0.5, to ? s * 0.5 : s);
    };
    return S.ask({ q: 'q_live', right, why: () => (yes ? 'e_live' : 'e_still'), won: () => { to = right; } });
  };
  const FLOATS = ['🍃', '⚽', '🍎', '🧊', '⛵', '🦆', '🎈', '🪵'], SINKS = ['🪨', '🔑', '🪙', '⚓', '🔩', '🥄'];
  function tub(S, g, A, t, items) { // items: { e, at: 'air' | 'top' | 'bottom', x }
    const y = A.y + A.h * 0.46, h = A.h * 0.54; g.fillStyle = 'rgba(60,150,230,.55)'; PP.roundRect(g, A.x, y, A.w, h, 28); g.fill();
    items.forEach((q, i) => { const s = Math.min(100, A.h * 0.3); S.spr(q.id || 'it' + i, q.e, A.x + A.w * q.x, q.at === 'air' ? A.y + s * 0.6 : q.at === 'top' ? y - s * 0.12 + Math.sin(t * 2 + i) * 5 : A.y + A.h - s * 0.45, s, { still: true }); });
    g.fillStyle = 'rgba(120,200,255,.35)'; PP.roundRect(g, A.x, y, A.w, h, 28); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
  }
  K.float = (S, { e, up }) => { // guess first, then drop it and see
    const it = { e, x: 0.5, at: 'air' }, right = up ? 'top' : 'bottom'; S.scene = (g, A, t) => tub(S, g, A, t, [it]);
    return (async () => {
      S.want = () => right; S.question('q_float');
      const v = await new Promise((ok) => S.buttons([['top', '⬆️'], ['bottom', '⬇️']].map(([k, label]) => ({ v: k, label, cls: 'tu-num', name: k, fn: () => { PP.sfx.tap(); ok(k); } })))); S.clear(); S.hint = false; S.want = null;
      it.at = right; PP.sfx.whoosh(); await S.pause(1100); const first = v === right; if (first) { PP.sfx.good(); await S.pause(700); } else { PP.sfx.nope(); await S.say(up ? 'e_floats' : 'e_sinks', true); }
      return { first, why: first ? '' : up ? 'e_floats' : 'e_sinks' };
    })();
  };
  const NEED = { water: '💧', sun: '☀️', soil: '🟫' };
  function garden(S, g, A, t, has) {
    const all = Object.values(has).every(Boolean), s = Math.min(A.w * 0.6, A.h * 0.62), y = A.y + A.h * 0.9;
    if (has.sun) S.spr('sun', '☀️', A.x + A.w * 0.16, A.y + A.h * 0.16, s * 0.42); else { g.fillStyle = 'rgba(20,20,60,.45)'; g.fillRect(0, 0, 4000, 4000); }
    if (has.water) for (let i = 0; i < 5; i++) PP.drawEmoji(g, '💧', A.x + A.w * (0.66 + i * 0.07), A.y + A.h * (0.1 + ((t * 0.4 + i * 0.23) % 1) * 0.6), 30);
    if (has.soil) { g.fillStyle = '#7a4a28'; g.beginPath(); g.ellipse(A.cx, y, s * 0.75, s * 0.18, 0, 0, 7); g.fill(); } else { g.fillStyle = '#c9ced8'; PP.roundRect(g, A.cx - s * 0.7, y - 10, s * 1.4, 20, 10); g.fill(); }
    S.spr('plant', all ? '🌻' : '🥀', A.cx, y - s * (all ? 0.45 : 0.35), all ? s : s * 0.7);
  }
  K.plant = (S, { no }) => {
    const has = { water: true, sun: true, soil: true, [no]: false }; S.scene = (g, A, t) => garden(S, g, A, t, has);
    return S.ask({ q: 'q_plant', opts: shuffle([{ v: 'water', label: '💧' }, { v: 'sun', label: '☀️' }, { v: 'soil', label: '🪴' }]), right: no, why: () => 'e_' + no, won: () => { has[no] = true; }, rest: 1500 });
  };
  const LINES = [['🌱', '🌿', '🌳'], ['🥚', '🐣', '🐔'], ['👶', '🧒', '👵'], ['🥚', '🐛', '🦋'], ['🌱', '🌻', '🥀'], ['👶', '🧒', '🧑', '👵'], ['🥚', '🐣', '🐥', '🐔']];
  K.order = (S, { line }) => { // tap what comes first, then next
    const show = shuffle(line.map((_, i) => i)); let at = 0, first = true, why = '', ok, bad = false; S.full = true;
    S.scene = (g, A) => {
      const n = line.length, w = Math.min(130, A.w / n), top = A.y + w / 2;
      for (let i = 0; i < n; i++) { const x = A.cx + (i - (n - 1) / 2) * w; S.box(x - w * 0.46, top - w * 0.46, w * 0.92, w * 0.92, { on: i === at }); S.text(String(i + 1), x, top, w * 0.4, 'rgba(255,255,255,.6)'); }
      const ps = grid(n, { x: A.x, y: A.y + w + 12, w: A.w, h: A.h - w - 12 }, 170); show.forEach((v, i) => { const p = ps[i], set = v < at; S.spr('s' + v, line[v], set ? A.cx + (v - (n - 1) / 2) * w : p.x, set ? top : p.y, (set ? w : p.s) * 0.8, { glow: !set && S.hint && v === at }); if (!set) S.hit('s' + v, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, () => tap(v)); });
    };
    const tap = async (v) => { if (bad || at >= line.length) return; if (v === at) { at++; PP.sfx.up(at * 2); if (at === line.length) ok(); return; } bad = true; PP.sfx.nope(); if (first) { first = false; why = 'e_order'; } S.hint = true; await S.say('e_order', true); bad = false; };
    return (async () => { S.want = () => 's' + at; S.question('q_order'); await new Promise((r) => { ok = r; }); PP.sfx.good(); S.hint = false; S.want = null; await S.pause(1100); return { first, why }; })();
  };

  // ---------- the lessons ----------
  const syl = (d) => { const all = Object.entries(PP.SYL[PP.lang()]).filter(([, w]) => { const n = w.split('-').length; return D(d, n < 3, n < 4, n > 1); }); return pick(all)[0]; };
  const short = (d) => { const all = abc().filter((e) => e[2].length >= 3 && e[2].length <= D(d, 3, 4, 5) && (!d || e[2].length > 3) && !e[2].includes('-')); return pick(all)[0]; };
  const five = (S, list) => S.taps(list.length, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h); grid(list.length, inner(A), 150).slice(0, k).forEach((p, i) => { S.spr('w' + i, list[i][1], p.x, p.y, p.s * 0.85, { big: i === k - 1 }); }); }, async (k) => { const e = list[k - 1]; S.eq = e[0]; await S.word(e[0], true); });
  const isLive = (d) => { const yes = Math.random() < 0.5, l = yes ? LIVE : STILL; return ['live', { yes, e: pick(l.slice(0, D(d, 4, 6, 8))) }]; };
  PP.LESSONS.push(
    { id: 'abca', mod: 8, play: (S) => five(S, abc().slice(0, 4)), gen: (d) => { const e = letter(d); return ['first', { L: e[0], opts: shuffle([e, ...others(e, d ? 2 : 1)].map((x) => x[0])) }]; } },
    { id: 'abcb', mod: 8, play: (S) => five(S, abc().slice(4, 8)), gen: (d) => { const e = letter(d); return ['starts', { L: e[0], opts: shuffle([e, ...others(e, D(d, 1, 2, 3))].map((x) => x[0])) }]; } },
    { id: 'abcc', mod: 8, play: async (S) => { await K.claps(S, { L: { pt: 'T', en: 'O', de: 'E' }[PP.lang()] }); }, gen: (d) => ['claps', { L: syl(d) }] },
    { id: 'abcd', mod: 8, play: async (S) => { await K.spell(S, { L: short(0), extra: [] }); }, gen: (d) => { const L = short(d), w = entry(L)[2].toUpperCase(); return ['spell', { L, extra: shuffle([...'AEIOMSTLR'].filter((c) => !w.includes(c))).slice(0, D(d, 0, 1, 2)) }]; } },

    { id: 'loga', mod: 9, play: (S) => S.taps(6, (g, A, t, k) => grid(6, A, 120, A.tall ? 2 : 6).slice(0, k).forEach((p, i) => S.spr('b' + i, ['⭐', '🌙'][i % 2], p.x, p.y, p.s))), gen: (d) => { const b = shuffle(BEADS), unit = pick(D(d, [[0, 1]], [[0, 1], [0, 0, 1], [0, 1, 1]], [[0, 1, 2], [0, 0, 1], [0, 1, 1, 0]])).map((i) => b[i]), len = Math.max(6, unit.length * 3 - (d === 2 ? 1 : 0)); return ['pattern', { unit, len, hide: d === 2 ? ri(unit.length, len - 1) : len - 1 }]; } },
    { id: 'logb', mod: 9, play: (S) => S.taps(4, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h); grid(4, inner(A), 150, 2).slice(0, k).forEach((p, i) => S.spr('b' + i, ['🍎', '🍌', '🍇', '👟'][i], p.x, p.y, p.s * 0.85, { glow: k === 4 && i < 3 })); }), gen: (d) => { const [a, b] = pick(D(d, [['animal', 'fruit'], ['fruit', 'ride'], ['wear', 'fruit']], [['animal', 'ride'], ['wear', 'tool'], ['ride', 'animal'], ['fruit', 'wear']], [['sea', 'bird'], ['bird', 'animal'], ['round', 'tool'], ['sea', 'animal']])), odd = ri(0, 3), items = shuffle(KINDS[a]).slice(0, 3); items.splice(odd, 0, pick(KINDS[b].filter((x) => !KINDS[a].includes(x)))); return ['odd', { items, odd }]; } },
    { id: 'logc', mod: 9, play: async (S) => { await K.robot(S, { size: 3, from: [0, 1], to: [2, 1], rocks: [] }); }, gen: (d) => ['robot', maze(d)] },
    { id: 'logd', mod: 9, play: (S) => S.taps(2, (g, A, t, k) => grid(3, A, 190).forEach((p, i) => { S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { on: k === 2 && i === 1 }); S.spr('c' + i, 'critter' + ['#ffd23f', '#6cc6ff', '#ff5d8f'][i], p.x, p.y, p.s * 0.8, { dim: (k > 0 && i === 0) || (k > 1 && i === 2) }); }), async () => PP.sfx.whoosh()), gen: (d) => ['who', riddle(d)] },

    { id: 'scia', mod: 10, play: (S) => S.taps(4, (g, A, t, k) => { const s = Math.min(A.w, A.h) * 0.5; S.spr('rock', '🪨', A.x + A.w * 0.28, A.y + A.h * 0.7, s * 0.7, { still: true }); S.spr('g' + k, ['🌱', '🌿', '🌳', '🌳', '🌳'][k], A.x + A.w * 0.7, A.y + A.h * (0.75 - k * 0.05), s * (0.45 + k * 0.2), { from: { x: A.x + A.w * 0.7, y: A.y + A.h * 0.75 } }); }), gen: isLive },
    { id: 'scib', mod: 10, play: (S) => S.taps(4, (g, A, t, k) => tub(S, g, A, t, ['🍃', '🪨', '⚽', '🔑'].map((e, i) => ({ e, x: 0.14 + i * 0.24, at: i >= k ? 'air' : i % 2 ? 'bottom' : 'top' }))), async () => PP.sfx.whoosh()), gen: (d) => { const up = Math.random() < 0.5, l = up ? FLOATS : SINKS; return ['float', { up, e: pick(l.slice(0, D(d, 3, 5, 8))) }]; } },
    { id: 'scic', mod: 10, play: (S) => S.taps(3, (g, A, t, k) => garden(S, g, A, t, { soil: k > 0, water: k > 1, sun: k > 2 }), async (k) => PP.sfx.up(k * 3)), gen: () => ['plant', { no: pick(['water', 'sun', 'soil']) }] },
    { id: 'scid', mod: 10, play: (S) => S.taps(3, (g, A, t, k) => S.spr('g' + k, ['🥚', '🐣', '🐥', '🐔'][k], A.cx, A.y + A.h / 2, Math.min(A.w, A.h) * (0.5 + k * 0.12)), async (k) => PP.sfx.up(k * 3)), gen: (d) => ['order', { line: pick(D(d, LINES.slice(0, 4), LINES.slice(0, 5), LINES.slice(3))) }] },
  );
  // level numbers keep the stars; the tens lesson was the first one made and stays number 3
  let n = 0; PP.LESSONS.forEach((l) => { if (l.id === 'ten') { l.n = 3; return; } n++; if (n === 3) n++; l.n = n; });
  PP.worldArt = { abc, entry, maze, tub, FLOATS, SINKS, STEP };
})();
