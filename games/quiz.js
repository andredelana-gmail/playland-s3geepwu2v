// The questions of the Rescue Show (games/rescue-show.js), from every subject, all spoken, answered with pictures
// or numbers. They get harder from world to world; now and then a stage is hard (coins x2), and the last one of
// each world is super hard (coins x3). Sources: js/quiz-facts.js, js/show-facts.js, the riddles of the show, and
// the sums and memory games made here.
(() => {
  const COINS = { easy: 1, hard: 2, super: 3 }, SEEN = 'leo-quiz-seen';
  const mark = (level) => { const k = level % PP.GROUP; return k === PP.GROUP - 1 ? 'super' : k === 3 ? 'hard' : 'easy'; };
  const showSub = {}; for (const [s, ids] of Object.entries(PP.QUIZ_SHOW)) for (const id of ids.split(' ')) showSub[id] = s;
  const FACTS = {}; // by subject, easy ones first
  for (const f of PP.FACTS) (FACTS[showSub[f.id] || 'n'] = FACTS[showSub[f.id] || 'n'] || []).push({ ...f, key: 'shq_' + f.id, why: 'shw_' + f.id });
  for (const f of PP.QUIZ_FACTS) (FACTS[f.sub] = FACTS[f.sub] || []).push({ id: f.id, right: f.right, wrong: f.wrong, key: 'qzq_' + f.id, why: 'qzw_' + f.id });
  const KINDS = { animal: '🐶 🐱 🐰 🐮 🦁 🐘 🐸 🐵', fruit: '🍎 🍌 🍓 🍇 🍉 🍊 🍍 🍐', ride: '🚗 🚌 🚲 🚂 🚒 🚜 🚁 ⛵', wear: '👕 🧦 🧤 🎩 👟 🧣 👖 🧥', music: '🎸 🎹 🥁 🎺 🎻' };
  const THINGS = '🍎 🚗 🐶 ⭐ 🎈 🌻 🐟 🎁 🔑 🍕 🚀 🦋 ⚽ 🧦 🍌 🐸 ⛵ 🍄 🎩 🌙'.split(' ');

  function levelSpec(level) {
    const w = PP.wave(level, 25), m = mark(level), up = m === 'super' ? 5 : m === 'hard' ? 3 : 0, t = Math.min(28, w.stage + up); // t: how far on the questions are
    return { mark: m, worth: COINS[m], t, choices: PP.clamp(2 + (w.stage > 0 || w.d > 0.3 ? 1 : 0) + (m !== 'easy' || w.stage > 6 ? 1 : 0), 2, 4) };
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
  // ---------- how the questions follow the player ----------
  // Each subject has its own pace: a right first answer makes it a little harder, a wrong one clearly easier, so
  // about three in four are right. A weak subject comes up more often, and a question that went wrong comes back on another day.
  const UP = 0.35, DOWN = 0.95, HOUR = 36e5, now = () => PP.players.current().quiz || { k: 0, sub: {}, miss: {} };
  const skill = (s) => now().sub[s] || { v: 0, k: 0, log: '' }, share = (x) => (x.log.length < 6 ? 0.75 : x.log.split('1').length - 1) / (x.log.length < 6 ? 1 : x.log.length);
  function note(q, right) { // first answers only
    if (!q.sub || q.retry) return; const old = now(), x = skill(q.sub), miss = { ...old.miss }, m = q.fact && miss[q.fact.key];
    if (q.fact) { if (!right) { delete miss[q.fact.key]; miss[q.fact.key] = [0, Date.now() + 16 * HOUR]; } else if (m) { if (m[0] >= 1) delete miss[q.fact.key]; else miss[q.fact.key] = [1, Date.now() + 96 * HOUR]; } }
    PP.players.asked({ k: old.k + 1, miss, sub: { ...old.sub, [q.sub]: { v: PP.clamp(x.v + (right ? UP : -DOWN), -8, 12), k: x.k + 1, log: (x.log + (right ? 1 : 0)).slice(-12) } } });
  }
  function fit(s, spec) { const v = Math.round(skill(s).v); return { ...spec, v, t: PP.clamp(spec.t + v, 0, 28), choices: PP.clamp(spec.choices + (v >= 4 ? 1 : v <= -4 ? -1 : 0), 2, 4) }; }
  const weak = () => Object.keys(now().sub).filter((s) => skill(s).log.length >= 6 && share(skill(s)) < 0.6).sort((a, b) => share(skill(a)) - share(skill(b)));
  const strong = (s) => skill(s).log.length >= 8 && skill(s).v >= 3;
  const due = () => { const l = now().miss; return Object.values(FACTS).flat().filter((f) => l[f.key] && l[f.key][1] <= Date.now()); };

  let seen = {}; try { seen = JSON.parse(localStorage.getItem(SEEN)) || {}; } catch (e) {}
  function fact(sub, spec) { // the one that was asked longest ago, from the first part of the subject at first
    const id = PP.players.currentId() || '-', mine = seen[id] || (seen[id] = []), list = FACTS[sub], pool = list.slice(0, Math.max(5, Math.ceil(list.length * (0.3 + spec.t / 16)))), age = (f) => mine.lastIndexOf(f.key), old = pool.slice().sort((a, b) => age(a) - age(b));
    const fresh = old.filter((x) => age(x) === -1), f = PP.pick((spec.v >= 3 ? fresh.slice(-4) : fresh.slice(0, 4)).concat(age(old[0]) === -1 ? [] : [old[0]])); mine.push(f.key); if (mine.length > 260) mine.splice(0, mine.length - 260); try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {}
    return ask(f, sub, spec);
  }
  const ask = (f, sub, spec) => ({ sub, key: f.key, why: f.why, fact: f, options: opts(PP.pick(f.right), f.wrong, spec.choices) });
  // The subjects of a stage: maths, science and languages in each, and two others that take turns
  const subjects = (level) => { const rest = ['b', 'w', 'v', 'a', 'l', 'g']; return ['m', 'n', level % 2 ? 'f' : 'abc', rest[(level * 2) % 6], rest[(level * 2 + 1 + Math.floor(level / 3) * 2) % 6]]; };
  function asker(spec, level) {
    const list = subjects(level), low = weak().find((s) => s !== 'm' && s !== 'n' && !list.includes(s)); if (low) list[4] = low; // more of what is still hard
    const plan = PP.shuffle(list), again = [], back = PP.shuffle(due())[0]; let i = 0;
    return {
      back: (q) => { if (q.fact) again.push(q); },
      next(retry) {
        if (retry && again.length) { const q = again.shift(); return { ...ask(q.fact, q.sub, fit(q.sub, spec)), retry: true }; }
        if (i === 2 && back && !again.length) { i++; const s = Object.keys(FACTS).find((x) => FACTS[x].includes(back)); return ask(back, s, fit(s, spec)); } // went wrong some days ago
        const s = plan[i++ % plan.length], own = fit(s === 'abc' ? 'l' : s, spec), { choices: n, t } = own;
        if (s === 'm') return { sub: 'm', ...from(MATH, t)(n, t) };
        if (s === 'g') return { sub: 'g', ...from(LOGIC, t)(n, t) };
        if (s === 'f') return foreign(n);
        if (s === 'abc') return { sub: 'l', ...riddle('letter', n) };
        return fact(s, own);
      },
    };
  }

  PP.quiz = { levelSpec, asker, mark, subjects, FACTS, note, skill, share, weak, strong, fit };
})();
