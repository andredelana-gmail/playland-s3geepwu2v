// Critter Run: steer a wagon of critters through the gate that makes the EXACT number the boat takes.
// What a child practises follows what they can do: a step opens the next one only when it is mastered,
// sums that went wrong come back, and nothing happens until the child has chosen a gate.
(() => {
  // ---------- sums (no drawing) ----------
  // A fact is { a, t, v }: a critters on the wagon, then +v, -v, xv or ÷v
  const apply = (o, n) => (o.t === '+' ? n + o.v : o.t === '-' ? n - o.v : o.t === '÷' ? n / o.v : n * o.v);
  const SIGN = { '+': '+', '-': '−', x: '×', '÷': '÷' }, CODE = { '+': 'p', '-': 'm', x: 'x', '÷': 'd' };
  const opText = (o) => SIGN[o.t] + o.v;
  const keyOf = (f) => f.a + CODE[f.t] + f.v;
  const result = (f) => apply(f, f.a);

  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  function facts(as, t, vs, ok) {
    const out = [];
    for (const a of as) for (const v of vs) { const f = { a, t, v }, r = result(f); if (Number.isInteger(r) && r >= 1 && r <= 20 && ok(f, r)) out.push(f); }
    return out;
  }
  const yes = () => true;
  // The steps, in the order a child meets them. card = lesson before the step; max = biggest number on the wagon
  const share = (vs, ok = yes) => facts(range(2, 20), '÷', vs, ok);
  const STEPS = [
    { name: 'count', count: true, max: 5, facts: facts([0], '+', range(1, 5), yes) },
    { name: 'next', card: 'plus', max: 5, facts: facts(range(1, 4), '+', [1, 2], (f, r) => r <= 5) },
    { name: 'to5', card: 'zero', zero: true, max: 5, facts: facts(range(0, 5), '+', range(0, 5), (f, r) => r <= 5) },
    { name: 'less', card: 'minus', zero: true, minus: true, max: 5, facts: facts(range(2, 5), '-', range(0, 4), yes) },
    { name: 'count10', count: true, max: 10, facts: facts([0], '+', range(4, 10), yes) },
    { name: 'to7', minus: true, max: 7, facts: [...facts(range(1, 6), '+', range(1, 6), (f, r) => r >= 5 && r <= 7), ...facts([6, 7], '-', range(1, 5), yes)] },
    { name: 'to10', minus: true, max: 10, facts: [...facts(range(1, 9), '+', range(1, 9), (f, r) => r >= 8 && r <= 10), ...facts(range(8, 10), '-', range(1, 9), yes)] },
    { name: 'ten', card: 'ten', minus: true, max: 10, facts: [...facts(range(1, 9), '+', range(1, 9), (f, r) => r === 10), ...facts([10], '-', range(1, 9), yes)] },
    { name: 'double', card: 'times', minus: true, max: 10, facts: facts(range(1, 5), 'x', [2], yes) },
    { name: 'half', card: 'div', minus: true, half: true, max: 10, facts: [...facts([2, 4, 6, 8, 10], '÷', [2], yes), ...facts(range(1, 5), 'x', [2], yes)] },
    { name: 'teens', card: 'teens', minus: true, max: 20, facts: [...facts([10], '+', range(1, 9), yes), ...facts(range(11, 19), '-', range(1, 9), (f, r) => r === 10)] },
    { name: 'to20', minus: true, max: 20, facts: facts(range(2, 15), '+', range(2, 9), (f, r) => r > 10 && f.a !== 10) },
    { name: 'less20', minus: true, max: 20, facts: facts(range(11, 18), '-', range(2, 9), (f, r) => r !== 10) },
    { name: 'double20', minus: true, half: true, max: 20, facts: [...facts(range(4, 10), 'x', [2], yes), ...share([2], (f, r) => r >= 4)] },
    { name: 'groups', card: 'groups', minus: true, half: true, times: [2, 5, 10], max: 20, facts: [...facts(range(1, 10), 'x', [2], yes), ...facts(range(1, 4), 'x', [5], yes), ...facts([1, 2], 'x', [10], yes)] },
    { name: 'three', card: 'three3', minus: true, half: true, times: [2, 3, 5], max: 20, facts: facts(range(1, 6), 'x', [3], yes) },
    { name: 'four', minus: true, half: true, times: [2, 3, 4], max: 20, facts: [...facts(range(1, 5), 'x', [4], yes), ...facts(range(2, 6), 'x', [3], yes)] },
    { name: 'share', card: 'share', minus: true, half: true, times: [2, 3, 5], max: 20, facts: share([2, 5, 10], (f, r) => f.a >= 6) },
    { name: 'share34', minus: true, half: true, times: [2, 3, 4], max: 20, facts: share([3, 4], (f, r) => r >= 1) },
    { name: 'all', minus: true, half: true, times: [2, 3, 4, 5], max: 20, facts: [...facts(range(5, 15), '+', range(4, 9), (f, r) => r > 11), ...facts(range(12, 20), '-', range(4, 9), yes), ...facts(range(2, 6), 'x', [2, 3, 4, 5], yes), ...share([2, 3, 4, 5], (f, r) => r >= 2)] },
    { name: 'big20', minus: true, max: 20, facts: facts(range(7, 17), '+', range(3, 9), (f, r) => r >= 16) },
    { name: 'less17', minus: true, max: 20, facts: facts(range(17, 20), '-', range(3, 9), yes) },
    { name: 'five', minus: true, half: true, times: [2, 5, 10], max: 20, facts: [...facts(range(1, 4), 'x', [5], yes), ...facts([1, 2], 'x', [10], yes), ...share([5, 10], (f, r) => r >= 1)] },
    { name: 'six', minus: true, half: true, times: [2, 3, 6], max: 20, facts: [...facts(range(1, 3), 'x', [6], yes), ...facts([6], 'x', [2, 3], yes), ...share([6], (f, r) => r >= 1), ...facts(range(4, 6), 'x', [3], yes)] },
    { name: 'master', minus: true, half: true, times: [2, 3, 4, 5, 6], max: 20, facts: [...facts(range(6, 16), '+', range(4, 9), (f, r) => r > 13), ...facts(range(13, 20), '-', range(5, 9), yes), ...facts(range(2, 6), 'x', [2, 3, 4, 5, 6], yes), ...share([2, 3, 4, 5, 6], (f, r) => r >= 2)] },
  ];
  const stepOf = (m) => Math.min(m.s, STEPS.length - 1);

  // The other gate: a believable mistake. Its number is bigger as often as smaller, so size alone never tells.
  function decoy(f, step, near) {
    const T = result(f), out = [], kinds = [f.t];
    const S = STEPS[step];
    if (S.minus && (f.t === '+' || f.t === '-')) kinds.push(f.t === '+' ? '-' : '+');
    if (f.t === 'x' || f.t === '÷') kinds.push('+', '-', ...(S.half ? ['x', '÷'] : []));
    for (const t of new Set(kinds)) for (const v of t === 'x' || t === '÷' ? (S.times || [2]) : range(S.zero ? 0 : 1, Math.max(5, S.count ? S.max : Math.min(9, S.max)))) {
      const o = { t, v }, r = apply(o, f.a);
      if (r === T || !Number.isInteger(r) || r < 0 || r > 20 || (t === f.t && v === f.v)) continue;
      out.push({ ...o, d: Math.abs(r - T) });
    }
    // small numbers mostly meet a bigger one and big numbers a smaller one, which evens out
    const vs = STEPS[step].facts.filter((o) => o.t === f.t).map((o) => o.v).sort((p, q) => p - q), mid = vs.length ? vs[vs.length >> 1] : f.v;
    const bigger = Math.random() < (f.v < mid ? 0.85 : f.v > mid ? 0.15 : 0.5), side = out.filter((o) => (bigger ? o.v > f.v : o.v < f.v));
    let from = side.length ? side : out;
    const good = from.filter((o) => (near ? o.d <= 2 : o.d >= 2 && o.d <= 5));
    if (good.length) from = good;
    const { t, v } = PP.pick(from);
    return { t, v };
  }

  // Which sums this level asks: ones that went wrong first, then new ones, then a bit of everything known
  function buildLevel(math, boss = false) { // boss: the big challenge at the end of a world, longer and with closer numbers
    const step = stepOf(math), S = STEPS[step], d = PP.wave(boss ? PP.GROUP - 1 : Math.min(math.n % PP.GROUP, PP.GROUP - 2), 1).d;
    const count = (step < 2 ? 4 : d > 0.6 ? 6 : 5) + (boss ? 1 : 0);
    const known = (f) => math.facts[keyOf(f)];
    const old = STEPS.slice(0, step).flatMap((x) => x.facts), again = [...S.facts, ...old].filter((f) => known(f) < 0), fresh = S.facts.filter((f) => known(f) === undefined);
    const easy = [...S.facts].sort((x, y) => Math.max(x.a, result(x)) - Math.max(y.a, result(y)));
    const pool = d < 0.3 ? easy.slice(0, Math.max(5, Math.ceil(easy.length * 0.6))) : S.facts;
    const asked = [], used = new Set(); // never the same sum twice, and one with zero at most
    const take = (list) => { const zero = asked.some((f) => f.v === 0), l = list.filter((f) => !used.has(keyOf(f)) && !(zero && f.v === 0)); if (!l.length) return false; const f = PP.pick(l); used.add(keyOf(f)); asked.push(f); return true; };
    for (let i = 0; i < count; i++) {
      if (again.length && i % 2 === 1 && take(again)) continue;
      if (step > 1 && i === 2 && take(old.filter((f) => f.a))) continue; // one from before, so nothing is forgotten
      const isNew = fresh.filter((f) => pool.includes(f));
      if (Math.random() < 0.7 && take(isNew)) continue;
      if (!take(pool) && !take(S.facts)) { used.clear(); take(S.facts); }
    }
    return {
      step, d,
      rounds: asked.map((f, i) => {
        const right = { t: f.t, v: f.v }, wrong = decoy(f, step, d > 0.3), left = Math.random() < 0.5;
        return { a: f.a, target: result(f), ops: left ? [right, wrong] : [wrong, right], ok: left ? 0 : 1, key: keyOf(f), isNew: known(f) === undefined || known(f) < 0, dots: !!S.count && i % 2 === 1 };
      }),
    };
  }

  // First answers only. Returns the new record.
  function record(math, key, right) {
    const facts = { ...math.facts, [key]: right ? Math.max(0, math.facts[key] || 0) + 1 : -1 };
    return { ...math, facts, log: (math.log + (right ? '1' : '0')).slice(-12), k: math.k + 1 };
  }
  // After a level: up when the last answers show it (guessing is right only half the time), down when it is too hard
  function levelDone(math) {
    const m = { ...math, n: math.n + 1, k: math.k + 1 }, ones = (s) => s.split('1').length - 1, last8 = m.log.slice(-8);
    const ready = m.n >= 3 && ((last8.length === 8 && ones(last8) === 8) || (m.log.length === 12 && ones(m.log) >= 11));
    if (ready && m.s < STEPS.length - 1) return { ...m, s: m.s + 1, n: 0, log: '' };
    if (m.s > 0 && last8.length === 8 && ones(last8) <= 3) return { ...m, s: m.s - 1, n: 0, log: '' };
    return m;
  }

  // ---------- places ----------
  // things by the road: [prop, height]; road, edge, water and monster colours; fruit to collect
  const PLACES = {
    meadow: { road: '#f7d9b5', edge: '#ff5d8f', water: '#4aa3ff', things: [['tree3', 230], ['bush2', 200], ['pine1', 250], ['flower1', 170]], fruit: '🍓', monster: '#8e5bd6' },
    toys: { road: '#ffe9b8', edge: '#ff8a3d', water: '#4aa3ff', things: [['block1', 210], ['balloon2', 240], ['pencil1', 230], ['balloon5', 240]], fruit: '🍪', monster: '#43c59e' },
    study: { road: '#fff3d6', edge: '#4aa3ff', water: '#4aa3ff', things: [['book1', 210], ['pencil1', 240], ['lamp1', 260], ['block1', 200]], fruit: '🍎', monster: '#2f9e6e' },
    town: { road: '#dfe6f0', edge: '#ff5d8f', water: '#4aa3ff', things: [['house1', 260], ['tree4', 230], ['lamp1', 260], ['house3', 260]], fruit: '🍕', monster: '#e8604c' },
    garden: { road: '#f7d9b5', edge: '#a66cff', water: '#4aa3ff', things: [['flower2', 210], ['mush1', 210], ['bush2', 200], ['flower3', 210]], fruit: '🍇', monster: '#f0803c' },
    rail: { road: '#f0dcc0', edge: '#ff8a3d', water: '#38a8d8', things: [['pine1', 250], ['tree4', 230], ['house3', 250], ['bush2', 190]], fruit: '🍐', monster: '#3f7fd1' },
    beach: { road: '#fff3d6', edge: '#ff8a3d', water: '#22b8cf', things: [['palm1', 270], ['shell1', 170], ['palm1', 250], ['rock1', 170]], fruit: '🍍', monster: '#e8604c' },
    candy: { road: '#fff6d8', edge: '#a66cff', water: '#b06be0', things: [['lolly1', 250], ['cake1', 200], ['lolly2', 250], ['candy1', 190]], fruit: '🍒', monster: '#f0803c' },
    snow: { road: '#cfe0f2', edge: '#4aa3ff', water: '#5b8def', things: [['snowpine1', 250], ['snowman1', 210], ['pine9', 250], ['ice1', 170]], fruit: '🍊', monster: '#3f7fd1' },
    desert: { road: '#fbe3bd', edge: '#c65d2e', water: '#38b6c9', things: [['cactus1', 230], ['rock7', 180], ['cactus1', 260], ['bush2', 150]], fruit: '🍉', monster: '#2f9e6e' },
    night: { road: '#9a8fd6', edge: '#ffd23f', water: '#2b9fd9', things: [['crystal1', 220], ['mush2', 210], ['crystal2', 230], ['pine9', 240]], fruit: '🍌', monster: '#43c59e' },
    space: { road: '#a99fe0', edge: '#ffd23f', water: '#2b9fd9', things: [['planet2', 210], ['crystal1', 220], ['star1', 200], ['crystal2', 220]], fruit: '⭐', monster: '#8e5bd6' },
  };

  // ---------- drawing ----------
  function critter(g, x, y, r, color, t, phase, grumpy) {
    const beat = Math.sin(t * 10 + phase), up = Math.abs(beat) * r * 0.35, squash = t ? 1 + 0.07 * Math.abs(beat) - 0.03 : 1;
    const shut = Math.sin(performance.now() / 700 + phase * 5) > 0.985, w = r * 3 / squash, h = r * 3 * squash;
    g.save(); g.translate(x, y + r * 1.05 - up); g.rotate(beat * (t ? 0.05 : 0));
    const drawn = PP.art(g, 'critter' + color + (shut ? ':shut' : ''), -w / 2, -h * 0.94, w, h) || PP.art(g, 'critter' + color, -w / 2, -h * 0.94, w, h);
    g.restore();
    if (drawn) return;
    const hop = Math.abs(Math.sin(t * 10 + phase)) * r * 0.35;
    y -= hop;
    // feet
    g.fillStyle = grumpy ? '#3a2350' : '#5a3a1a';
    const step = Math.sin(t * 10 + phase) * r * 0.25;
    g.beginPath(); g.ellipse(x - r * 0.4 + step, y + r * 0.9 + hop, r * 0.28, r * 0.16, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + r * 0.4 - step, y + r * 0.9 + hop, r * 0.28, r * 0.16, 0, 0, 7); g.fill();
    // body
    g.fillStyle = color;
    g.beginPath(); g.ellipse(x, y, r, r * 0.95, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.18, -0.5, 0, 7); g.fill();
    // ears / horns
    g.fillStyle = color;
    g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.5); g.lineTo(x - r * 0.55, y - r * 1.25); g.lineTo(x - r * 0.15, y - r * 0.8); g.fill();
    g.beginPath(); g.moveTo(x + r * 0.7, y - r * 0.5); g.lineTo(x + r * 0.55, y - r * 1.25); g.lineTo(x + r * 0.15, y - r * 0.8); g.fill();
    // eyes
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(x - r * 0.33, y - r * 0.1, r * 0.27, 0, 7); g.arc(x + r * 0.33, y - r * 0.1, r * 0.27, 0, 7); g.fill();
    g.fillStyle = '#1d2b36';
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.05, r * 0.14, 0, 7); g.arc(x + r * 0.36, y - r * 0.05, r * 0.14, 0, 7); g.fill();
    if (grumpy) {
      g.strokeStyle = '#1d2b36'; g.lineWidth = Math.max(1, r * 0.12);
      g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.45); g.lineTo(x - r * 0.1, y - r * 0.28);
      g.moveTo(x + r * 0.6, y - r * 0.45); g.lineTo(x + r * 0.1, y - r * 0.28); g.stroke();
    } else {
      g.strokeStyle = '#1d2b36'; g.lineWidth = Math.max(1, r * 0.1); g.lineCap = 'round';
      g.beginPath(); g.arc(x, y + r * 0.25, r * 0.25, 0.2, Math.PI - 0.2); g.stroke();
    }
  }
  function leo(g, x, y, r, t) { // the mascot, pushing the wagon
    y += Math.sin(t * 9) * r * 0.06;
    if (PP.art(g, 'leo:back', x - r * 1.6, y - r * 1.85, r * 3.2, r * 3.2)) return;
    g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y + r * 1.02, r * 0.8, r * 0.14, 0, 0, 7); g.fill();
    g.strokeStyle = '#2bb673'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r * 0.95); g.quadraticCurveTo(x + r * 0.08, y - r * 1.25, x + r * 0.26, y - r * 1.18); g.stroke();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x + r * 0.3, y - r * 1.17, r * 0.11, 0, 7); g.fill();
    g.fillStyle = '#2bb673'; g.beginPath(); g.ellipse(x, y, r, r * 1.02, 0, 0, 7); g.fill();
    for (const s of [-1, 1]) { g.fillStyle = '#1d8a56'; g.beginPath(); g.ellipse(x + s * r * 0.72, y - r * 0.5, r * 0.2, r * 0.32, s * 0.5, 0, 7); g.fill(); } // hands on the bar
    g.strokeStyle = '#7ee0ad'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(x, y, r * 0.78, -2.3, -1.4); g.stroke();
  }

  const tints = new Map(); // lighter (k > 0) or darker colour
  function tint(c, k) {
    const key = c + k; let v = tints.get(key);
    if (!v) { v = '#' + [1, 3, 5].map((i) => { const n = parseInt(c.slice(i, i + 2), 16); return Math.round(k > 0 ? n + (255 - n) * k : n * (1 + k)).toString(16).padStart(2, '0'); }).join(''); tints.set(key, v); }
    return v;
  }
  const halfRoad = (w, h) => Math.min(w * 0.42, 340, h * 0.62);
  function scene(g, w, h, t, camZ, place, items) {
    const horizon = h * 0.3, baseY = h * 0.84, roadHalf = halfRoad(w, h), D = 10;
    const P = (x, z) => {
      const s = D / (D + Math.max(z, -D * 0.6));
      return { x: w / 2 + x * roadHalf * s, y: horizon + (baseY - horizon) * s, s };
    };
    PP.skyline(g, place.world, 0, 0, w, horizon + 2);
    const ground = PP.tone(place.world)[1], land = g.createLinearGradient(0, horizon, 0, h); land.addColorStop(0, tint(ground, 0.3)); land.addColorStop(0.35, ground); land.addColorStop(1, tint(ground, -0.14));
    g.fillStyle = land; g.fillRect(0, horizon, w, h - horizon);
    const far = P(-1, 400), farR = P(1, 400), nearL = P(-1, -5), nearR = P(1, -5);
    const road = g.createLinearGradient(w / 2 - roadHalf, 0, w / 2 + roadHalf, 0); road.addColorStop(0, tint(place.road, -0.1)); road.addColorStop(0.5, tint(place.road, 0.25)); road.addColorStop(1, tint(place.road, -0.1));
    g.fillStyle = road;
    g.beginPath(); g.moveTo(far.x, far.y); g.lineTo(farR.x, farR.y); g.lineTo(nearR.x + 400, nearR.y + 300); g.lineTo(nearL.x - 400, nearL.y + 300); g.fill();
    for (let k = Math.floor(camZ / 4) * 4; k < camZ + 200; k += 4) {
      const z0 = k - camZ, z1 = z0 + 2;
      if (z1 < -6) continue;
      const a = P(-1, z0), b = P(-1, z1), c = P(1, z0), d = P(1, z1);
      g.fillStyle = (k / 4) % 2 ? place.edge : '#fff';
      g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(b.x - 10 * b.s, b.y); g.lineTo(a.x - 10 * a.s, a.y); g.fill();
      g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(d.x, d.y); g.lineTo(d.x + 10 * d.s, d.y); g.lineTo(c.x + 10 * c.s, c.y); g.fill();
    }
    const all = [];
    const [flat, stand] = items(P);
    flat.forEach((f) => f());
    for (let k = Math.floor(camZ / 7) * 7; k < camZ + 90; k += 7) {
      const z = k - camZ, i = Math.abs(k / 7);
      if (z < -4 || (place.wet && place.wet(k))) continue;
      all.push({ z, draw: () => { const p = P((i % 2 ? -1 : 1) * (1.45 + (i * 7 % 5) * 0.09), z), [name, size] = place.things[i % 4]; g.globalAlpha = Math.min(1, (90 - z) / 25 + 0.2); g.fillStyle = 'rgba(20,16,60,.16)'; g.beginPath(); g.ellipse(p.x, p.y, 44 * p.s, 11 * p.s, 0, 0, 7); g.fill(); PP.prop(g, name, p.x, p.y + 6 * p.s, size * p.s); g.globalAlpha = 1; } });
    }
    all.push(...stand);
    all.sort((a, b) => b.z - a.z);
    for (const it of all) it.draw();
    return P;
  }

  const GATE = { '+': ['#4aa3ff', '#2a78c8'], '-': ['#ff8a3d', '#cf5f16'], x: ['#a66cff', '#7a45d0'], '÷': ['#2bb673', '#1d8a56'] };
  function text(g, s, x, y, size, fill, line) {
    g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (line) { g.lineWidth = size * 0.16; g.strokeStyle = line; g.strokeText(s, x, y); }
    g.fillStyle = fill; g.fillText(s, x, y);
  }
  // dots in rows of five
  function dots(g, n, x, y, r, fill) {
    const rows = Math.ceil(n / 5);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5);
      g.fillStyle = fill; g.beginPath(); g.arc(x + (i % 5 - (inRow - 1) / 2) * r * 2.6, y + (row - (rows - 1) / 2) * r * 2.6, r, 0, 7); g.fill();
    }
  }
  function drawGate(g, P, gate, z, t) {
    gate.ops.forEach((op, i) => {
      const x0 = i === 0 ? -0.98 : 0.02, a = P(x0, z), b = P(x0 + 0.96, z), hgt = 185 * a.s, s = a.s, [c1, c2] = GATE[op.t];
      const tried = gate.tried === i, cx = (a.x + b.x) / 2, cy = a.y - hgt * 0.55;
      const main = tried ? '#8b97a3' : c1, dark = tried ? '#6e7c88' : c2, glass = g.createLinearGradient(a.x, a.y - hgt, b.x, a.y);
      glass.addColorStop(0, tint(main, 0.5)); glass.addColorStop(0.45, main); glass.addColorStop(1, tint(main, 0.2));
      g.globalAlpha = tried ? 0.4 : 0.72; g.fillStyle = glass; g.fillRect(a.x, a.y - hgt, b.x - a.x, hgt);
      g.globalAlpha = 0.22; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(a.x + (b.x - a.x) * 0.12, a.y - hgt); g.lineTo(a.x + (b.x - a.x) * 0.36, a.y - hgt); g.lineTo(a.x + (b.x - a.x) * 0.16, a.y); g.lineTo(a.x, a.y); g.lineTo(a.x, a.y - hgt * 0.7); g.fill(); g.globalAlpha = 1;
      const post = (x, y, wd, ht) => { const q = wd < ht ? g.createLinearGradient(x, 0, x + wd, 0) : g.createLinearGradient(0, y, 0, y + ht); q.addColorStop(0, tint(dark, 0.15)); q.addColorStop(0.35, tint(main, 0.55)); q.addColorStop(1, tint(dark, -0.15)); g.fillStyle = q; PP.roundRect(g, x, y, wd, ht, Math.min(wd, ht) / 2); g.fill(); };
      post(a.x - 7 * s, a.y - hgt, 14 * s, hgt + 4 * s); post(b.x - 7 * s, a.y - hgt, 14 * s, hgt + 4 * s); post(a.x - 10 * s, a.y - hgt - 10 * s, b.x - a.x + 20 * s, 20 * s);
      const fs = Math.max(10, 76 * s);
      if (tried) { text(g, gate.tale, cx, cy, Math.min(fs * 0.62, (b.x - a.x) / 4.2), '#fff', '#6e7c88'); return; } // what this gate gave
      if (gate.count) { // step one: a number, or that many critters
        if (gate.dots) text(g, String(op.v), cx, cy, fs * 1.2, '#fff', c2);
        else { const n = op.v, C = n > 6 ? 5 : 3, r = Math.min(17 * s, (b.x - a.x) / (C * 3)); for (let k = 0; k < n; k++) critter(g, cx + (k % C - (Math.min(C, n - Math.floor(k / C) * C) - 1) / 2) * r * 2.5, cy + (Math.floor(k / C) - (n > C ? 0.5 : 0)) * r * 2.6, r, '#ffd23f', t * 0.3, k, false); }
        return;
      }
      const help = (op.t === '+' || op.t === '-') && op.v > 0 && gate.help;
      text(g, opText(op), cx, cy - (help ? fs * 0.18 : 0), fs, '#fff', c2);
      if (help && s > 0.25) dots(g, op.v, cx, cy + fs * (op.v > 5 ? 0.62 : 0.55), Math.min(6.5 * s, (b.x - a.x) / 14), '#fff');
    });
  }
  const boat = (g, x, y, s, t) => { // little boat for the sign
    y += Math.sin(t * 3) * s * 0.04;
    g.fillStyle = '#8a4b2a'; g.beginPath(); g.moveTo(x - s * 0.55, y + s * 0.1); g.lineTo(x + s * 0.55, y + s * 0.1); g.lineTo(x + s * 0.36, y + s * 0.42); g.lineTo(x - s * 0.36, y + s * 0.42); g.fill();
    g.fillRect(x - s * 0.03, y - s * 0.5, s * 0.06, s * 0.6);
    g.fillStyle = '#ff5d8f'; g.beginPath(); g.moveTo(x + s * 0.06, y - s * 0.48); g.lineTo(x + s * 0.42, y - s * 0.02); g.lineTo(x + s * 0.06, y - s * 0.02); g.fill();
  };

  // Where critter number i sits on the wagon: rows of five, so ten is always two full rows
  const seat = (i) => ({ dx: ((i % 5) - 2) * 0.185, dz: Math.floor(i / 5) * 0.95 });
  const CREW = ['#ffd23f', '#ff5d8f', '#6cc6ff', '#7ee0ad', '#ff8a3d', '#c79bff', '#ffd23f', '#ff5d8f', '#6cc6ff', '#7ee0ad'];

  // ---------- the game ----------
  const RUN = 24, THINK = 60, BANK = 15, RIVER = 11; // road before the first gate, road after each river (time to do the sum), gate to river, width of the river
  function start(stage, api) {
    const view = PP.fitCanvas(stage), { g } = view;
    const lv = buildLevel(PP.players.current().math, PP.isBoss(api.level)), world = PP.worldOf('crowd-run', api.level), place = { ...PLACES[world], world }, fx = PP.fx(); let tick = 0;
    // the whole road: for each round some fruit and puddles, a gate and a river
    let z = 6;
    const rounds = lv.rounds.map((r, i) => {
      const from = z, gz = z + (i ? THINK : RUN), things = [];
      if (i) for (let k = 0, at = from + 5; k < 4; k++, at += 3.4) things.push({ z: at, x: PP.pick([-0.55, 0, 0.55]), puddle: k === 2 && lv.d > 0.15, got: 0 });
      z = gz + BANK + RIVER + 2;
      return { ...r, from, gz, bank: gz + BANK, things, help: lv.step < 7 || lv.d < 0.15 || r.isNew, tried: -1, clear: !i, count: !!STEPS[lv.step].count, misses: 0 };
    });
    place.wet = (k) => rounds.some((r) => k > r.bank - 2 && k < r.bank + RIVER + 2);
    const endZ = z + 10;
    const st = { camZ: 0, speed: 0, x: 0, tx: 0, chose: false, at: 0, phase: 'run', t: 0, fruit: 0, misses: 0, wait: 0, hold: 0, riders: [], leavers: [], queue: [], tick: 0, splash: 0, tale: '', fed: 0, meal: 0, flying: [], happy: 0, idle: 0, back: 0 };
    let raf = 0, last = performance.now(), over = false;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const now = () => rounds[st.at];
    const crew = (n) => Array.from({ length: n }, () => ({ c: 0, k: 1, side: 0 }));
    st.riders = crew(rounds[0].a);

    const intro = ['run_boat'];
    PP.sayOnce(intro);
    hud();
    function hud() { api.mission({ emoji: place.fruit, count: String(st.fruit) }); }

    // ----- input: the finger's side is where the wagon goes; at the end a tap throws a fruit -----
    function setTarget(px) {
      const half = halfRoad(view.w, view.h);
      st.tx = PP.clamp((px - view.w / 2) / half, -0.5, 0.5);
      if (Math.abs(st.tx) > 0.12) { st.tx = Math.sign(st.tx) * Math.max(0.3, Math.abs(st.tx)); st.chose = true; }
    }
    let down = false;
    const local = (e) => e.clientX - view.c.getBoundingClientRect().left;
    const onDown = (e) => { if (st.phase === 'feed') { feed(local(e)); return; } down = true; setTarget(local(e)); };
    const onMove = (e) => { if (st.phase !== 'feed' && (down || e.pointerType === 'mouse')) setTarget(local(e)); };
    const onUp = () => { down = false; };
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') { st.tx = -0.5; st.chose = true; }
      if (e.key === 'ArrowRight') { st.tx = 0.5; st.chose = true; }
      if ((e.key === ' ' || e.key === 'Enter') && st.phase === 'feed') feed(view.w / 2);
    };
    view.c.addEventListener('pointerdown', onDown); view.c.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp); window.addEventListener('keydown', onKey);

    // ----- through the gate: critters come or go one by one -----
    function pass(r, i) {
      const op = r.ops[i], n = r.a, res = apply(op, n), right = i === r.ok;
      r.pick = i;
      r.tale = r.count ? String(res) : `${n} ${SIGN[op.t]} ${op.v} = ${res}`;
      st.tale = '';
      st.queue = [];
      const side = i ? 1 : -1;
      if (res > n) for (let k = n; k < res; k++) st.queue.push({ add: true, c: op.t === 'x' ? Math.floor(k / n) % CREW.length : r.count ? 0 : 1, side });
      else for (let k = res; k < n; k++) st.queue.push({ add: false, side });
      st.every = Math.min(0.24, 1.5 / Math.max(1, st.queue.length)); st.tick = 0.1;
      st.phase = 'after';
      if (r.misses === 0) {
        const said = (o) => (r.count ? String(apply(o, n)) : `${n} ${SIGN[o.t]} ${o.v} = ${apply(o, n)}`);
        PP.log.answer('run_' + (r.count ? 'c' : { '+': 'p', '-': 'm', x: 'x', '÷': 'd' }[r.ops[r.ok].t]), right, { a: said(op), r: said(r.ops[r.ok]) });
      }
      if (r.misses === 0) PP.players.learned(record(PP.players.current().math, r.key, right));
      if (!st.queue.length) PP.sfx.good();
    }
    function check(r) {
      if (st.riders.length === r.target) {
        st.phase = 'ride'; PP.sfx.good(); PP.confetti(30); fx.star(view.w / 2, view.h * 0.6, 14);
        return;
      }
      r.misses++; st.misses++;
      st.phase = 'wrong'; st.hold = 2.6;
      PP.sfx.nope(); PP.sayOnce('run_miss');
    }
    function goBack(r) { // same sum again; the gate that was tried shows what it gave
      r.tried = r.pick; r.help = true;
      st.phase = 'back'; st.back = st.camZ; st.tale = ''; PP.sfx.whoosh();
      st.riders = crew(r.a); st.leavers = [];
    }

    // ----- the end: a hungry monster -----
    const MEAL = 5;
    function feed(x) {
      if (st.phase !== 'feed' || st.meal <= 0) return;
      st.meal--; st.idle = 0;
      if (st.fruit > 0) { st.fruit--; hud(); }
      st.flying.push({ x, k: 0 });
      PP.sfx.whoosh();
    }

    function frame(ms) {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      st.t += dt; tick = dt; update(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function update(dt) {
      const r = now();
      st.x += (st.tx - st.x) * Math.min(1, dt * 7);
      st.splash = Math.max(0, st.splash - dt);
      for (const p of st.riders) p.k = Math.min(1, p.k + dt * 3.2);
      st.leavers = st.leavers.filter((p) => (p.k += dt * 1.6) < 1);
      st.waiting = false;
      if (st.phase === 'run') {
        const left = r.gz - st.camZ;
        // no hurry: slow near the gate, and stand still until a side is chosen
        const ready = st.chose && Math.abs(st.x) > 0.15;
        let want = left > 14 ? 9.5 : left > 6 ? 6 : ready ? 7 : 0;
        if (left <= 6 && !ready) { st.waiting = true; st.wait += dt; } else st.wait = 0;
        st.speed += (want - st.speed) * Math.min(1, dt * 6);
        if (want === 0 && st.speed < 0.3) st.speed = 0;
        st.camZ = Math.min(st.camZ + st.speed * dt, ready ? Infinity : r.gz - 4);
        for (const q of r.things) if (!q.got && q.z <= st.camZ + 0.5) {
          q.got = q.z < st.camZ - 1.5 ? -1 : 0;
          if (q.got || Math.abs(q.x - st.x) > 0.34) continue;
          q.got = 1;
          if (q.puddle) { st.splash = 0.7; fx.dust(view.w / 2 + st.x * halfRoad(view.w, view.h), view.h * 0.84, 12, '#8fd0ff'); if (st.fruit) st.fruit--; PP.sfx.down(); } else { st.fruit++; PP.sfx.coin(); fx.pop(view.w / 2 + st.x * halfRoad(view.w, view.h), view.h * 0.72, '#ffd23f', 9); }
          hud();
        }
        // past the last fruit the wagon goes back to the middle, so a side picked for a fruit is not taken as the answer
        if (!r.clear && !down && r.things.every((q) => q.got)) { r.clear = true; st.tx = 0; st.chose = false; }
        if (st.camZ >= r.gz) pass(r, st.x < 0 ? 0 : 1);
      } else if (st.phase === 'after') {
        const left = r.bank - 1.6 - st.camZ;
        st.speed += ((left > 0.05 ? 6.5 : 0) - st.speed) * Math.min(1, dt * 6);
        st.camZ = Math.min(st.camZ + st.speed * dt, r.bank - 1.6);
        st.tx *= 1 - Math.min(1, dt * 3);
        st.tick -= dt;
        if (st.tick <= 0 && st.queue.length) {
          const q = st.queue.shift(); st.tick = st.every;
          if (q.add) { st.riders.push({ c: q.c, k: 0, side: q.side }); PP.sfx.up(st.riders.length); }
          else { const i = st.riders.length - 1; st.riders.pop(); st.leavers.push({ ...seat(i), k: 0, side: q.side }); PP.sfx.up(st.riders.length); }
        }
        if (!st.queue.length) { if (!st.tale) { st.tale = r.tale; st.hold = 0.7; } st.hold -= dt; if (left <= 0.05 && st.hold <= 0) check(r); }
      } else if (st.phase === 'wrong') {
        st.hold -= dt; if (st.hold <= 0) goBack(r);
      } else if (st.phase === 'back') {
        const to = r.gz - 13; st.camZ -= Math.max(4, (st.camZ - to) * 5) * dt; st.tx = 0; st.x = 0;
        if (st.camZ <= to) { st.camZ = to; st.phase = 'run'; st.speed = 0; st.chose = false; st.wait = 0; down = false; }
      } else if (st.phase === 'ride') {
        st.tx = 0; st.speed += (6 - st.speed) * Math.min(1, dt * 3); st.camZ += st.speed * dt;
        if (st.camZ >= r.bank + RIVER + 0.5) { // everyone gets off, new critters get on
          st.riders.forEach((p, i) => st.leavers.push({ ...seat(i), c: p.c, k: 0, side: i % 5 < 2 || (i % 5 === 2 && i % 2) ? -1 : 1 }));
          st.riders = []; st.tale = '';
          PP.sfx.up(6);
          if (++st.at < rounds.length) { st.phase = 'run'; st.chose = false; down = false; const n = now().a; for (let k = 0; k < n; k++) later(() => { st.riders.push({ c: 0, k: 0, side: k % 2 ? 1 : -1 }); }, 500 + k * 70); }
          else { st.at = rounds.length - 1; st.phase = 'end'; }
        }
      } else if (st.phase === 'end') {
        st.speed = 8; st.camZ = Math.min(st.camZ + 8 * dt, endZ - 9);
        if (st.camZ >= endZ - 9) { st.phase = 'feed'; st.meal = st.food = PP.clamp(st.fruit, MEAL, 10); st.idle = 0; PP.sayOnce('run_feed'); }
      } else if (st.phase === 'feed') {
        st.idle += dt;
        if (st.idle > (st.meal === st.food ? 6 : 2.5) && st.meal > 0) { feed(view.w / 2); }
        for (const f of st.flying) if ((f.k += dt * 2.2) >= 1) { st.fed++; st.chomp = 0.3; PP.sfx.chomp(); PP.sfx.up(st.fed * 2); }
        st.flying = st.flying.filter((f) => f.k < 1);
        st.chomp = Math.max(0, (st.chomp || 0) - dt);
        if (st.fed >= st.food && !over) {
          over = true; st.happy = 1; PP.confetti(60);
          PP.players.learned(levelDone(PP.players.current().math));
          later(() => api.win(st.misses === 0 ? 3 : st.misses <= 2 ? 2 : 1, 'run_win'), 1300);
        }
      }
    }

    // ----- the sign: how many we have, how many the boat takes, and the seats -----
    function sign(w, h) {
      const r = now(), have = st.riders.length, T = r.target, wrong = st.phase === 'wrong', okay = st.phase === 'ride';
      const seats = r.help && !(r.dots || (r.count && !r.misses)), W = Math.min(h < 520 ? 270 : 330, w - 24), H = seats ? 108 : 66, short = h < 520, x = short ? 12 : (w - W) / 2, y = 78; // beside the road when the screen is short
      PP.glass(g, x, y, W, H, 24, 0.96); if (okay || wrong) { g.fillStyle = okay ? '#dff7e6' : '#ffe9e0'; PP.roundRect(g, x, y, W, H, 24); g.fill(); }
      const my = y + 33;
      boat(g, x + W - 98, my - 2, 48, st.t);
      if (r.dots && r.count) { g.fillStyle = '#2a78c8'; dots(g, T, x + W - 38, my, 5, '#2a78c8'); } else text(g, String(T), x + W - 40, my + 2, 44, okay ? '#1d8a56' : '#2a78c8');
      if (st.tale) { const size = Math.min(34, (W - 140) / (st.tale.length * 0.52)); text(g, st.tale, x + (W - 130) / 2, my + 2, size, okay ? '#1d8a56' : wrong ? '#c94545' : '#1d2b36'); }
      else if (r.count && st.phase === 'run') text(g, '?', x + 60, my + 2, 40, '#9aa8b4');
      else { critter(g, x + 34, my + 4, 14, '#ffd23f', 0, 0, false); text(g, String(have), x + 78, my + 2, 44, '#1d2b36'); text(g, '➜', x + 128, my + 2, 26, '#9aa8b4'); }
      if (!seats) return;
      const total = Math.max(T, have), per = total > 10 ? 10 : 5, cell = Math.min(per === 5 ? 21 : 17, (W - 30) / Math.max(per, Math.min(total, 10) + 0.4)), one = total <= 10;
      const cols = one ? total : 10, x0 = x + W / 2 - (cols * cell + (cols > 5 ? 7 : 0)) / 2;
      for (let i = 0; i < total; i++) {
        const c = i % 10, cx = x0 + c * cell + (c >= 5 ? 7 : 0) + cell / 2, cy = y + (one ? 86 : 77 + Math.floor(i / 10) * (cell + 1)), extra = i >= T, full = i < have;
        g.fillStyle = extra && wrong ? '#ff6b6b' : full ? CREW[(st.riders[i] || { c: 0 }).c] : '#eef2f5';
        g.beginPath(); g.arc(cx, cy, cell * 0.4 * (wrong && (extra || !full) ? 1 + 0.18 * Math.sin(st.t * 10) : 1), 0, 7); g.fill();
        g.lineWidth = 2; g.strokeStyle = extra ? (wrong ? '#c94545' : '#ff8a3d') : full ? 'rgba(0,0,0,.18)' : wrong ? '#c94545' : '#9aa8b4'; g.stroke();
      }
    }

    function draw() {
      const { w, h } = view;
      g.clearRect(0, 0, w, h);
      const half = halfRoad(w, h), size = half * 0.094, float = st.phase === 'ride' ? Math.sin(st.t * 5) * 4 : 0;
      const P = scene(g, w, h, st.t, st.camZ, place, (P) => {
        const flat = [], stand = [];
        rounds.forEach((r, i) => {
          const a = r.bank - st.camZ, b = a + RIVER;
          if (b > -5 && a < 120) flat.push(() => {
            const ya = P(0, a).y, yb = P(0, Math.max(b, -5)).y;
            const sea = g.createLinearGradient(0, yb, 0, Math.max(yb + 1, ya)); sea.addColorStop(0, tint(place.water, 0.3)); sea.addColorStop(1, tint(place.water, -0.15));
            g.fillStyle = sea; g.fillRect(0, yb, w, Math.max(0, ya - yb)); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, yb - 1, w, Math.max(1, (ya - yb) * 0.03));
            g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.lineCap = 'round';
            for (let k = 0; k < 14; k++) { const zz = a + ((k * 0.79 + st.t * 0.3) % 1) * RIVER; if (zz < -5) continue; const p = P(((k * 37) % 40) / 10 - 2, zz); g.beginPath(); g.moveTo(p.x - 14 * p.s, p.y); g.quadraticCurveTo(p.x, p.y - 6 * p.s, p.x + 14 * p.s, p.y); g.stroke(); }
          });
          // the raft waits at the bank with its number on the sail, then carries the wagon
          const riding = i === st.at && st.phase === 'ride' && st.camZ > r.bank - 1.2, rz = riding ? 0.4 : a + 1.8;
          if (rz > -3 && rz < 90 && !(i < st.at)) flat.push(() => {
            const p1 = P(-0.62, rz - 1.7), p2 = P(0.62, rz - 1.7), p3 = P(0.62, rz + 3.4), p4 = P(-0.62, rz + 3.4), f = riding ? float : Math.sin(st.t * 3) * 2;
            g.fillStyle = '#6b3a1e'; g.beginPath(); g.moveTo(p1.x, p1.y + 12 * p1.s + f); g.lineTo(p2.x, p2.y + 12 * p1.s + f); g.lineTo(p3.x, p3.y + f); g.lineTo(p4.x, p4.y + f); g.fill();
            g.fillStyle = '#b06a3c'; g.beginPath(); g.moveTo(p1.x, p1.y + f); g.lineTo(p2.x, p2.y + f); g.lineTo(p3.x, p3.y + f); g.lineTo(p4.x, p4.y + f); g.fill();
            g.strokeStyle = 'rgba(80,40,15,.45)'; g.lineWidth = 2 * p1.s;
            for (const x of [-0.37, -0.12, 0.12, 0.37]) { const q1 = P(x, rz - 1.7), q2 = P(x, rz + 3.4); g.beginPath(); g.moveTo(q1.x, q1.y + f); g.lineTo(q2.x, q2.y + f); g.stroke(); }
          });
          if (rz > -2 && rz < 90 && !(i < st.at) && !riding) stand.push({ z: rz + 3.2, draw: () => {
            const p = P(0, rz + 3.2), s = p.s, y = p.y;
            g.fillStyle = '#6b3a1e'; g.fillRect(p.x - 5 * s, y - 220 * s, 10 * s, 220 * s); // a tall mast, so the number shows above the wagon
            g.fillStyle = '#fff'; PP.roundRect(g, p.x - 78 * s, y - 300 * s, 156 * s, 116 * s, 22 * s); g.fill(); g.strokeStyle = '#2a78c8'; g.lineWidth = 6 * s; g.stroke();
            if (r.count && r.dots) dots(g, r.target, p.x, y - 242 * s, 11 * s, '#2a78c8'); else text(g, String(r.target), p.x, y - 238 * s, 94 * s, '#2a78c8');
          } });
          const gz = r.gz - st.camZ;
          if (gz >= 0.6 && gz < 95 && i >= st.at) stand.push({ z: gz, draw: () => drawGate(g, P, r, gz, st.t) });
          for (const q of r.things) {
            const qz = q.z - st.camZ;
            if (qz < -1.5 || qz > 90 || q.got === 1) continue;
            if (q.puddle) flat.push(() => { const p = P(q.x, qz); g.fillStyle = 'rgba(90,140,200,.75)'; g.beginPath(); g.ellipse(p.x, p.y, 48 * p.s, 15 * p.s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(p.x - 12 * p.s, p.y - 4 * p.s, 13 * p.s, 4 * p.s, 0, 0, 7); g.fill(); });
            else stand.push({ z: qz, draw: () => { const p = P(q.x, qz); PP.drawEmoji(g, place.fruit, p.x, p.y - (26 + Math.sin(st.t * 4 + q.z) * 5) * p.s, 46 * p.s); } });
          }
        });
        // the monster
        const mz = endZ - st.camZ;
        if (mz < 90) stand.push({ z: mz, draw: () => {
          const p = P(0, mz), R = 95 * p.s * (1 + 0.12 * (st.chomp || 0) / 0.3), y = p.y - R - (st.happy ? Math.abs(Math.sin(st.t * 7)) * 40 : 0);
          const open = st.phase === 'feed' && !st.happy && Math.sin(st.t * 6) > -0.2;
          const drawn = PP.art(g, `monster${place.monster}:${open || st.happy ? 'open' : 'smile'}`, p.x - R * 1.6, y - R * 1.86, R * 3.2, R * 3.2);
          if (!drawn) critter(g, p.x, y, R, place.monster, st.happy ? st.t : 0, 0, false);
          if (!drawn && open) { g.fillStyle = '#1d2b36'; g.beginPath(); g.ellipse(p.x, y + R * 0.38, R * 0.24, R * (0.1 + 0.14 * Math.abs(Math.sin(st.t * 4))), 0, 0, 7); g.fill(); }
          if (st.happy) PP.drawEmoji(g, '💛', p.x + R, y - R * 0.9, R * 0.6);
        } });
        // the wagon with everyone on it
        const X = st.x + (st.splash ? Math.sin(st.t * 40) * 0.03 * st.splash : 0);
        const rows = Math.max(1, Math.ceil(Math.max(now().a, st.riders.length) / 5));
        flat.push(() => {
          const back = (rows - 1) * 0.95 + 0.75, q = [P(X - 0.52, -0.75), P(X + 0.52, -0.75), P(X + 0.52, back), P(X - 0.52, back)];
          if (st.phase !== 'ride') { g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); q.forEach((p, i) => g.lineTo(p.x, p.y + (i < 2 ? 16 : 8))); g.fill(); }
          for (const [i, s] of [[0, -1], [1, 1], [2, 1], [3, -1]]) { g.fillStyle = '#3b2a20'; g.beginPath(); g.ellipse(q[i].x + s * 3, q[i].y + float + (i < 2 ? -4 : 8) * q[i].s, 7 * q[i].s, 14 * q[i].s, 0, 0, 7); g.fill(); }
          g.fillStyle = '#c8451f'; g.beginPath(); q.forEach((p, i) => g.lineTo(p.x, p.y + float + (i < 2 ? 8 : 0))); g.fill();
          const bed = g.createLinearGradient(0, q[2].y, 0, q[0].y); bed.addColorStop(0, '#e8602c'); bed.addColorStop(1, '#ff9a63'); g.fillStyle = bed; g.beginPath(); q.forEach((p) => g.lineTo(p.x, p.y + float)); g.fill(); g.strokeStyle = '#ffc29b'; g.lineWidth = 4; g.lineJoin = 'round'; g.closePath(); g.stroke();
        });
        st.riders.forEach((p, i) => { const s = seat(i), e = p.k * p.k * (3 - 2 * p.k); stand.push({ z: s.dz, draw: () => { const q = P(X + s.dx + (1 - e) * p.side * 0.8, s.dz); critter(g, q.x, q.y + float - size * q.s - Math.sin(e * Math.PI) * 50, size * q.s, CREW[p.c], st.phase === 'wrong' ? 0 : st.t, i * 1.7, false); } }); });
        st.leavers.forEach((p) => stand.push({ z: p.dz, draw: () => { const q = P(X + p.dx + p.k * p.side * 1.6, p.dz); g.globalAlpha = 1 - p.k * p.k; critter(g, q.x, q.y - size - Math.sin(Math.min(1, p.k * 2) * Math.PI) * 34, size * q.s, CREW[p.c || 0], st.t, 1, false); g.globalAlpha = 1; } }));
        stand.push({ z: -1.1, draw: () => { const q = P(X, -1.15); leo(g, q.x, q.y + size * 0.55 + float, size * 1.45, st.phase === 'wrong' || st.waiting ? 0 : st.t); } });
        return [flat, stand];
      });
      if (st.splash) { const p = P(st.x, 0); PP.drawEmoji(g, '💦', p.x, p.y - 20 - (0.7 - st.splash) * 60, 70); }
      fx.draw(g, tick);
      if (['run', 'after', 'wrong', 'back', 'ride'].includes(st.phase)) sign(w, h);
      if (st.waiting && st.wait > 0.8) for (const s of [-1, 1]) { if (now().tried === (s < 0 ? 0 : 1)) continue; const p = P(s * 0.5, 4.5); PP.drawEmoji(g, '👆', p.x, p.y + 10 + Math.sin(st.t * 6) * 8, 46); }
      if (st.phase === 'feed') {
        for (const f of st.flying) { const a = P(0, 0), b = P(0, endZ - st.camZ), y1 = b.y - 80 * b.s; PP.drawEmoji(g, place.fruit, f.x + (b.x - f.x) * f.k, a.y + (y1 - a.y) * f.k - Math.sin(f.k * Math.PI) * 90, 54 - 20 * f.k); }
        // ten frame: count what it has eaten
        const short = h < 520, c = short ? 24 : Math.min(34, (w - 40) / 10), mid = short ? 24 + st.food * c / 2 : w / 2, x0 = mid - st.food * c / 2;
        g.fillStyle = 'rgba(255,255,255,.95)'; PP.roundRect(g, x0 - 12, 82, st.food * c + 24, c + 16, 18); g.fill();
        for (let i = 0; i < st.food; i++) { if (i < st.fed) PP.drawEmoji(g, place.fruit, x0 + (i + 0.5) * c, 90 + c / 2, c * 0.8); else { g.strokeStyle = '#9aa8b4'; g.lineWidth = 2; g.beginPath(); g.arc(x0 + (i + 0.5) * c, 90 + c / 2, c * 0.36, 0, 7); g.stroke(); } }
        if (st.fed) text(g, String(st.fed), mid, 90 + c + 52, 70, '#fff', '#1d2b36');
        if (st.idle > 1 && st.meal > 0) PP.drawEmoji(g, '👆', w / 2 + 20, h * 0.72 + Math.sin(st.t * 6) * 10, 64);
      }
    }

    raf = requestAnimationFrame(frame);
    return {
      stop() {
        cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout);
        view.c.removeEventListener('pointerdown', onDown); view.c.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp); window.removeEventListener('keydown', onKey);
        view.destroy();
      },
      repeat() { PP.say(st.phase === 'feed' ? 'run_feed' : intro); },
      _state: st, _level: { ...lv, rounds }, // for tests
    };
  }

  PP.games.push({
    id: 'crowd-run',
    card: () => STEPS[stepOf(PP.players.current().math)].card, // shown once per player, when the step opens
    colors: ['#4cc77f', '#1d8a56'], start, stages: 200,
    step: (math) => [stepOf(math) + 1, STEPS.length],
    _test: { STEPS, buildLevel, record, levelDone, apply, keyOf },
  });
  PP.critter = critter;
})();
