// The coin trail: questions about every subject, all spoken, answered with pictures or numbers. Leo hops from
// stone to stone; every answer that is right at the first try picks up the coins lying there. Now and then a stage
// is hard (coins x2), and the last one of each world is super hard (coins x3). Questions: js/quiz-facts.js and
// js/show-facts.js, the riddles of the Rescue Show, and the sums and memory games made here.
(() => {
  const COINS = { easy: 1, hard: 2, super: 3 }, N = 5, SEEN = 'leo-quiz-seen';
  const mark = (level) => { const k = level % PP.GROUP; return k === PP.GROUP - 1 ? 'super' : k === 3 ? 'hard' : 'easy'; };
  const showSub = {}; for (const [s, ids] of Object.entries(PP.QUIZ_SHOW)) for (const id of ids.split(' ')) showSub[id] = s;
  const FACTS = {}; // by subject, easy ones first
  for (const f of PP.FACTS) (FACTS[showSub[f.id] || 'n'] = FACTS[showSub[f.id] || 'n'] || []).push({ ...f, key: 'shq_' + f.id, why: 'shw_' + f.id });
  for (const f of PP.QUIZ_FACTS) (FACTS[f.sub] = FACTS[f.sub] || []).push({ id: f.id, right: f.right, wrong: f.wrong, key: 'qzq_' + f.id, why: 'qzw_' + f.id });
  const KINDS = { animal: '🐶 🐱 🐰 🐮 🦁 🐘 🐸 🐵', fruit: '🍎 🍌 🍓 🍇 🍉 🍊 🍍 🍐', ride: '🚗 🚌 🚲 🚂 🚒 🚜 🚁 ⛵', wear: '👕 🧦 🧤 🎩 👟 🧣 👖 🧥', music: '🎸 🎹 🥁 🎺 🎻' };
  const THINGS = '🍎 🚗 🐶 ⭐ 🎈 🌻 🐟 🎁 🔑 🍕 🚀 🦋 ⚽ 🧦 🍌 🐸 ⛵ 🍄 🎩 🌙'.split(' ');

  function levelSpec(level) {
    const w = PP.wave(level, 25), m = mark(level), up = m === 'super' ? 5 : m === 'hard' ? 3 : 0, t = Math.min(28, w.stage + up); // t: how far on the questions are
    return { mark: m, worth: COINS[m], t, goal: N, choices: PP.clamp(2 + (w.stage > 0 || w.d > 0.3 ? 1 : 0) + (m !== 'easy' || w.stage > 6 ? 1 : 0), 2, 4) };
  }

  // ---------- questions (no drawing) ----------
  const some = (list, n) => PP.shuffle([...new Set(list)]).slice(0, n);
  const opts = (right, wrong, n) => PP.shuffle([{ v: String(right), ok: true }, ...some(wrong.map(String).filter((x) => x !== String(right)), n - 1).map((v) => ({ v }))]);
  const near = (n, lo = 0) => [n - 2, n - 1, n + 1, n + 2, n + 3].filter((v) => v >= lo);
  const riddle = (name, ...a) => PP.show.make[name](...a);
  const words = () => PP.PICS.filter((p) => p.pic !== '🌳'); // the forest has two trees with the same name
  const MATH = {
    count: [0, (n, t) => { const k = PP.randi(3, Math.min(12, 5 + t)), p = PP.pick(['🍎', '⭐', '🐥', '🍓', '🐞']); return { key: 'qz_count', prompt: p.repeat(k), kind: 'row', options: opts(k, near(k, 1), n) }; }],
    big: [0, (n, t) => { const top = t < 3 ? 10 : t < 9 ? 20 : 100, l = some(Array.from({ length: top }, (_, i) => i + 1), n), r = Math.max(...l); return { key: 'qz_big', options: PP.shuffle(l.map((v) => ({ v: String(v), ok: v === r }))) }; }],
    little: [1, (n, t) => { const top = t < 4 ? 10 : t < 10 ? 20 : 100, l = some(Array.from({ length: top }, (_, i) => i + 1), n), r = Math.min(...l); return { key: 'qz_little', options: PP.shuffle(l.map((v) => ({ v: String(v), ok: v === r }))) }; }],
    sum: [0, (n, t) => { const max = t < 2 ? 5 : t < 6 ? 10 : t < 13 ? 20 : 50, r = PP.randi(3, max), a = PP.randi(1, r - 1), p = PP.pick(['🍎', '⭐', '🐥', '🍓']); return { key: 'qz_sum', prompt: t < 3 ? `${p.repeat(a)} + ${p.repeat(r - a)}` : `${a} + ${r - a}`, kind: t < 3 ? 'row' : 'big', options: opts(r, near(r, 1), n) }; }],
    gap: [2, (n, t) => { const s = t < 6 ? 1 : PP.pick([1, 2, 5, 10]), a = PP.randi(1, t < 6 ? 6 : 4) * (s > 2 ? s : 1), at = PP.randi(1, 2); return { key: 'qz_gap', prompt: [0, 1, 2, 3].map((i) => (i === at ? '?' : a + i * s)).join('  '), kind: 'big', options: opts(a + at * s, [...near(a + at * s, 1), a + 4 * s], n) }; }],
    less: [3, (n, t) => { const max = t < 8 ? 10 : t < 14 ? 20 : 40, a = PP.randi(4, max), b = PP.randi(1, Math.min(a - 1, 10)); return { key: 'qz_sum', prompt: `${a} − ${b}`, kind: 'big', options: opts(a - b, near(a - b), n) }; }],
    double: [5, (n, t) => { const a = PP.randi(1, t < 11 ? 5 : 10); return { key: 'qz_double', prompt: String(a), kind: 'big', options: opts(a * 2, [...near(a * 2, 1), a], n) }; }],
    groups: [8, (n, t) => { const g = PP.randi(2, t < 14 ? 3 : 5), k = PP.randi(2, t < 14 ? 3 : 4), p = PP.pick(['🍎', '🐟', '⭐', '🍓']); return { key: 'qz_groups', prompt: Array(g).fill(p.repeat(k)).join('  '), kind: 'row', options: opts(g * k, [...near(g * k, 1), g + k], n) }; }],
    half: [11, (n, t) => { const a = PP.randi(1, t < 17 ? 5 : 10); return { key: 'qz_half', prompt: String(a * 2), kind: 'big', options: opts(a, [...near(a, 1), a * 2], n) }; }],
  };
  const LOGIC = {
    odd: [0, (n) => { const [a, b] = some(Object.keys(KINDS), 2), r = PP.pick(KINDS[b].split(' ')); return { key: 'qz_odd', options: PP.shuffle([{ v: r, ok: true }, ...some(KINDS[a].split(' '), Math.max(2, n - 1)).map((v) => ({ v }))]) }; }],
    next: [0, (n, t) => ({ ...riddle('next', n, t < 8 ? 8 : 20) })],
    shadow: [0, (n) => riddle('shadow', n)], zoom: [1, (n) => riddle('zoom', n)],
    memory: [2, (n, t) => { const l = some(THINGS, t < 6 ? 3 : t < 14 ? 4 : 5), r = PP.pick(l), rest = THINGS.filter((x) => !l.includes(x)); return { key: 'qz_gone', look: l, prompt: l.map((x) => (x === r ? '❓' : x)).join(' '), kind: 'row', options: opts(r, some(rest, 5), n) }; }],
  };
  const from = (list, t) => { const l = Object.values(list).filter(([at]) => at <= t); const k = l.length; return l[Math.max(0, k - 1 - Math.floor(Math.random() ** 1.3 * k))][1]; }; // mostly the newer kinds
  function foreign(n) {
    const other = PP.pick(PP.LANGS.filter((l) => l !== PP.lang())), [r, ...rest] = some(words(), n); return { sub: 'f', key: 'qz_' + other, tail: `${other}:pw_${r.i}`, flag: other, word: PP.SAY[other]['pw_' + r.i], options: opts(r.pic, rest.map((x) => x.pic), n) };
  }
  let seen = {}; try { seen = JSON.parse(localStorage.getItem(SEEN)) || {}; } catch (e) {}
  function fact(sub, spec) { // the one that was asked longest ago, from the first part of the subject at first
    const id = PP.players.currentId() || '-', mine = seen[id] || (seen[id] = []), list = FACTS[sub], pool = list.slice(0, Math.max(5, Math.ceil(list.length * (0.3 + spec.t / 16)))), age = (f) => mine.lastIndexOf(f.key), old = pool.slice().sort((a, b) => age(a) - age(b));
    const f = PP.pick(old.filter((x) => age(x) === -1).slice(0, 4).concat(age(old[0]) === -1 ? [] : [old[0]])); mine.push(f.key); if (mine.length > 260) mine.splice(0, mine.length - 260); try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {}
    return ask(f, sub, spec);
  }
  const ask = (f, sub, spec) => ({ sub, key: f.key, why: f.why, fact: f, options: opts(PP.pick(f.right), f.wrong, spec.choices) });
  // Five subjects for a stage: maths, science and languages in each, and two others that take turns
  const subjects = (level) => { const rest = ['b', 'w', 'v', 'a', 'l', 'g']; return ['m', 'n', level % 2 ? 'f' : 'abc', rest[(level * 2) % 6], rest[(level * 2 + 1 + Math.floor(level / 3) * 2) % 6]]; };
  function asker(spec, level) {
    const plan = PP.shuffle(subjects(level)), again = []; let i = 0;
    return {
      back: (q) => { if (q.fact) again.push(q); },
      next(retry) {
        if (retry && again.length) { const q = again.shift(); return ask(q.fact, q.sub, spec); }
        const s = plan[i++ % plan.length], { choices: n, t } = spec;
        if (s === 'm') return { sub: 'm', ...from(MATH, t)(n, t) };
        if (s === 'g') return { sub: 'g', ...from(LOGIC, t)(n, t) };
        if (s === 'f') return foreign(n);
        if (s === 'abc') return { sub: 'l', ...riddle('letter', n) };
        return fact(s, spec);
      },
    };
  }

  // ---------- drawing ----------
  function coin(g, x, y, r, t) { // a turning coin
    const k = Math.cos(t), w = Math.max(0.12, Math.abs(k)) * r; g.fillStyle = '#b97700'; g.beginPath(); g.ellipse(x + r * 0.1, y + r * 0.07, w, r, 0, 0, 7); g.fill();
    const q = g.createLinearGradient(x - w, y - r, x + w, y + r); q.addColorStop(0, '#fff3a6'); q.addColorStop(0.5, '#ffc928'); q.addColorStop(1, '#f09a08'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, w, r, 0, 0, 7); g.fill();
    g.strokeStyle = '#e08e00'; g.lineWidth = r * 0.1; g.beginPath(); g.ellipse(x, y, w * 0.72, r * 0.72, 0, 0, 7); g.stroke(); if (w > r * 0.45) { g.fillStyle = '#e08e00'; PP.roundRect(g, x - w * 0.12, y - r * 0.38, w * 0.24, r * 0.76, r * 0.08); g.fill(); }
  }
  function chest(g, x, y, s, open, t) {
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(10,20,50,.28)'; g.beginPath(); g.ellipse(0, s * 0.42, s * 0.72, s * 0.15, 0, 0, 7); g.fill();
    if (open > 0) { const q = g.createRadialGradient(0, -s * 0.2, 4, 0, -s * 0.2, s * 1.3); q.addColorStop(0, `rgba(255,240,150,${0.9 * open})`); q.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = q; g.fillRect(-s * 1.4, -s * 1.6, s * 2.8, s * 2.8); }
    g.save(); g.translate(0, -s * 0.1); g.transform(1, 0, 0, 1 - open * 0.35, 0, -open * s * 0.34); wood(g, -s * 0.6, -s * 0.42, s * 1.2, s * 0.46, s * 0.24, '#b8672c', '#8c4717'); g.fillStyle = '#ffc928'; for (const a of [-0.46, 0.34]) g.fillRect(a * s, -s * 0.42, s * 0.12, s * 0.46); g.restore();
    if (open > 0) for (let i = 0; i < 6; i++) coin(g, (i - 2.5) * s * 0.18, -s * 0.1 - Math.abs(Math.sin(t * 2 + i)) * s * 0.05, s * 0.13, i);
    wood(g, -s * 0.6, -s * 0.08, s * 1.2, s * 0.54, s * 0.09, '#c9793a', '#93501f'); g.fillStyle = '#ffc928'; for (const a of [-0.46, 0.34]) g.fillRect(a * s, -s * 0.08, s * 0.12, s * 0.54); g.fillStyle = '#ffd95a'; PP.roundRect(g, -s * 0.11, -s * 0.02, s * 0.22, s * 0.24, s * 0.05); g.fill(); g.fillStyle = '#7a4a00'; g.beginPath(); g.arc(0, s * 0.08, s * 0.04, 0, 7); g.fill(); g.restore();
  }
  function wood(g, x, y, w, h, r, a, b) { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; PP.roundRect(g, x, y, w, h, r); g.fill(); }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function start(stage, api) {
    const view = PP.fitCanvas(stage), { g } = view, spec = levelSpec(api.level), first = !PP.bestStars('quiz', api.level), worth = first ? spec.worth : 1, ask1 = asker(spec, api.level), pays = PP.coins.on();
    const S = { t: 0, at: 0, x: 0, hop: 0, got: 0, wrong: 0, miss: false, phase: 'open', q: null, asked: 0, taken: [] }, fx = PP.fx(), world = PP.worldOf('quiz', api.level);
    let raf = 0, last = performance.now(); const timers = new Set(), later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const ui = el('div', 'show-ui quiz-ui'), top = el('div', 'show-q'), face = el('i', 'show-leo'), body = el('div', 'show-body'), text = el('p', 'show-text'), prompt = el('div', 'show-prompt'), foot = el('div', 'show-foot'), grid = el('div', 'show-a');
    text.setAttribute('aria-live', 'polite'); body.append(text, prompt); top.append(face, body); foot.append(grid); ui.append(top, foot); stage.append(ui); ui.classList.add('off');
    const hud = () => api.mission(pays ? { emoji: '🪙', count: '+' + S.got } : { emoji: '⭐', count: `${S.at}/${spec.goal}` }); hud();
    const speak = (q) => [q.key, q.tail];

    function next() {
      const q = (S.q = ask1.next(S.miss)); S.asked++; ui.classList.remove('off'); top.className = 'show-q';
      const say = []; if (S.asked === 1) { if (PP.firstTime('qz_go')) say.push('qz_go'); if (spec.mark !== 'easy' && first && pays && PP.firstTime('qz_' + spec.mark)) say.push('qz_' + spec.mark); }
      if (!q.look) { put(q, say); return; }
      S.phase = 'look'; grid.replaceChildren(); text.textContent = PP.phrase('qz_look'); prompt.hidden = false; prompt.className = 'show-prompt row look'; prompt.replaceChildren(el('span', '', q.look.join(' '))); PP.say([...say, 'qz_look']);
      later(() => { prompt.hidden = true; later(() => put(q, []), 500); }, Math.max(3200, PP.sayTime([...say, 'qz_look']) * 1000 + 1300) + q.look.length * 300);
    }
    function put(q, say) {
      S.phase = 'ask'; S.since = performance.now(); text.textContent = PP.phrase(q.key); prompt.className = 'show-prompt ' + (q.kind || (q.flag ? 'word' : '')); prompt.replaceChildren(); prompt.hidden = !q.prompt && !q.flag;
      if (q.flag) { const f = el('i', 'q-flag'), b = el('button', 'q-hear'); f.innerHTML = PP.FLAG[q.flag]; b.type = 'button'; b.innerHTML = PP.icon('speaker-high'); b.append(el('span', '', q.word)); b.lang = q.flag; b.onclick = () => PP.say(q.tail); prompt.append(f, b); } else if (q.prompt) prompt.append(el('span', '', q.prompt));
      grid.replaceChildren(...q.options.map((o, i) => { const b = el('button', 'show-card' + (/^\d+$/.test(o.v) ? ' num' : '')); b.type = 'button'; b.append(el('span', '', o.v)); b.style.setProperty('--i', i); b.dataset.ok = o.ok ? '1' : ''; b.onclick = () => answer(o, b); return b; }));
      grid.style.setProperty('--n', q.options.length); PP.say([...say, ...speak(q)]);
    }
    function answer(o, b) {
      if (S.phase !== 'ask' || performance.now() - S.since < 500) return;
      const q = S.q, right = q.options.find((x) => x.ok); PP.hush();
      PP.log.answer('qz_' + q.sub, !!o.ok, { q: `${PP.phrase(q.key)} ${q.word || (['shadow', 'zoom'].includes(q.kind) ? '' : q.prompt || '')}`.trim(), a: o.v, r: right.v });
      grid.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.dataset.ok) x.classList.add('right'); });
      const [x, y] = spot(S.at + 1);
      if (o.ok) {
        const n = S.miss ? 0 : PP.coins.earn(worth); S.phase = 'right'; S.hop = 1; S.taken[S.at + 1] = true; S.got += n; S.at++; S.miss = false; top.classList.add('yes'); PP.sfx.good();
        later(() => { fx.star(x, y, 12); if (n) { fx.say(x, y - 50, '+' + n, '#ff9d00', 46); for (let i = 0; i < n; i++) later(() => PP.sfx.coin(i * 2), i * 130); } hud(); }, 420);
        if (n && !PP.coins.room() && PP.firstTime('full-' + PP.log.dayOf(new Date()))) { PP.say('qz_full'); PP.toast('🪙 ' + PP.phrase('qz_full'), 5000); later(on, PP.sayTime('qz_full') * 1000 + 500); return; }
        later(on, 1500); return;
      }
      b.classList.add('wrong'); S.phase = 'wrong'; S.wrong++; ask1.back(q); top.classList.add('no'); PP.sfx.nope();
      if (!S.miss) { S.miss = true; fx.dust(x, y - 30, 12); } // the coins of this stone are gone
      let wait = 2000; if (q.why) { text.textContent = PP.phrase(q.why); prompt.hidden = true; PP.say(q.why); wait = Math.max(wait, PP.sayTime(q.why) * 1000 + 900); }
      later(next, wait);
    }
    function on() {
      if (S.at < spec.goal) { next(); return; }
      S.phase = 'end'; ui.classList.add('off'); S.at = spec.goal + 1; S.hop = 1; PP.sfx.fanfare(); const [x, y] = spot(spec.goal + 1);
      for (let i = 0; i < 5; i++) later(() => fx.pop(x + PP.rand(-70, 70), y - PP.rand(20, 130), PP.pick(['#ffd23f', '#ffc928', '#ff8a3d', '#6cc6ff']), 14, 1.5), 500 + i * 260);
      later(() => api.win(S.wrong === 0 ? 3 : S.wrong <= 2 ? 2 : 1, 'qz_win'), 2300);
    }
    function box() { const { w, h } = view, a = Math.max(84, top.offsetTop + top.offsetHeight), b = foot.offsetHeight ? foot.offsetTop : h * 0.72; return { y: a, h: Math.max(110, b - a), w }; }
    let B = null;
    function spot(i) { const M = Math.min(B.w - 40, 900), k = i / (spec.goal + 1); return [B.w / 2 + (k - 0.5) * (M - Math.min(90, M * 0.2)), B.y + B.h * 0.64 + Math.min(B.h * 0.13, B.w * 0.08) * Math.sin(i * 1.9 + 0.6)]; }
    function frame(ms) {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms; S.t += dt; const { w, h } = view, want = box();
      B = B && B.w === w ? { w, y: B.y + (want.y - B.y) * Math.min(1, dt * 6), h: B.h + (want.h - B.h) * Math.min(1, dt * 6) } : want;
      PP.world(g, world, w, h); const u = PP.clamp(Math.min(w / 9, B.h / 3.4), 26, 84), P = Array.from({ length: spec.goal + 2 }, (_, i) => spot(i));
      g.lineCap = g.lineJoin = 'round'; for (const [c, z] of [['rgba(20,30,70,.22)', 0.62], ['rgba(255,255,255,.75)', 0.42]]) { g.strokeStyle = c; g.lineWidth = u * z; g.beginPath(); P.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y + u * 0.2); return; } const [a, b] = P[i - 1]; g.bezierCurveTo((a + x) / 2, b + u * 0.2, (a + x) / 2, y + u * 0.2, x, y + u * 0.2); }); g.stroke(); }
      P.forEach(([x, y], i) => {
        if (i === spec.goal + 1) { chest(g, x, y - u * 0.15, u * 1.15, S.at > spec.goal ? Math.min(1, (S.open = (S.open || 0) + dt * 2)) : 0, S.t); return; }
        const done = i <= S.at; g.fillStyle = done ? '#1b8a49' : '#8290aa'; g.beginPath(); g.ellipse(x, y + u * 0.32, u * 0.52, u * 0.27, 0, 0, 7); g.fill(); g.fillStyle = done ? '#5fd487' : '#e6ecf6'; g.beginPath(); g.ellipse(x, y + u * 0.2, u * 0.52, u * 0.27, 0, 0, 7); g.fill();
        if (!i || S.taken[i] || (i === S.at + 1 && S.miss)) return;
        const c = pays ? worth : 1; for (let j = 0; j < c; j++) { const cx = x + (j - (c - 1) / 2) * u * 0.42, cy = y - u * 0.5 + Math.sin(S.t * 2.4 + i + j) * u * 0.05; if (pays) coin(g, cx, cy, u * 0.27, S.t * 1.6 + i + j * 0.5); else PP.drawEmoji(g, '⭐', cx, cy, u * 0.6); }
      });
      S.hop = Math.max(0, S.hop - dt * 1.7); const [tx, ty] = P[Math.min(S.at, spec.goal + 1)], [fx0, fy0] = P[Math.max(0, S.at - 1)], k = 1 - S.hop, lift = Math.sin(k * Math.PI) * u * 1.3 * (S.hop ? 1 : 0), side = S.at > spec.goal ? -u * 1.1 : 0, lx = fx0 + (tx + side - fx0) * k, ly = fy0 + (ty - fy0) * k - lift, z = u * 2.1, sad = S.phase === 'wrong';
      PP.art(g, S.phase === 'right' || S.phase === 'end' ? 'leo:wave' : sad ? 'leo:talk' : 'leo:smile', lx - z / 2, ly - z * 0.84 + Math.sin(S.t * 3) * 2, z, z); fx.draw(g, dt);
      if (S.phase === 'open') { const m = spec.mark; if (m !== 'easy' && S.t < 1.7) { const q = PP.ease.back(PP.clamp(S.t / 0.4, 0.01, 1)); PP.drawEmoji(g, m === 'super' ? '⚡' : '🔥', w / 2, h * 0.3, 120 * q); g.font = `700 ${44 * q}px Fredoka, sans-serif`; g.textAlign = 'center'; g.lineWidth = 12; g.strokeStyle = m === 'super' ? '#6b2fc4' : '#d6431c'; const s = PP.t(m === 'super' ? 'superhard' : 'hard'); g.strokeText(s, w / 2, h * 0.3 + 104); g.fillStyle = '#fff'; g.fillText(s, w / 2, h * 0.3 + 104); } if (S.t > (m === 'easy' ? 0.6 : 1.8)) { S.phase = 'go'; next(); } }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); PP.hush(); ui.remove(); view.destroy(); }, repeat() { if (S.phase === 'ask') PP.say(speak(S.q)); }, _state: () => ({ S, spec, grid }) };
  }
  PP.games.push({ id: 'quiz', card: () => null, colors: ['#ffb22e', '#c26a00'], start, stages: 200, mark, worth: (level) => N * COINS[mark(level)], _test: { levelSpec, asker, subjects, FACTS } });
})();
