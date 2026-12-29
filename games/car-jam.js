// Critter Traffic: tap a car and it drives straight out, but only when its way is clear.
// Later the cars also pick up a queue of critters by colour, and a key car opens locked ones.
(() => {
  const COLORS = [['#ff5d5d', '#c93636'], ['#4aa3ff', '#2a78c8'], ['#ffc928', '#d99a00'], ['#2bb673', '#1d8a56'], ['#a66cff', '#7a45d0']];
  const LENS = [2, 2, 3, 2, 3]; // a colour always means the same size, so every car of a colour has the same seats
  const DRIVERS = ['🐶', '🐱', '🐰', '🐸', '🐵', '🐷', '🐼', '🦊', '🐨', '🐯', '🐮', '🐔'];
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left

  // One entry per group of 8 levels. cars = fewest and most; colors > 0 means there is a queue to pick up;
  // mix = how much the queue differs from the order in which the cars can leave
  // order = cars with signs leave in that order (see SIGNS); posts = flower beds that stand in the lot
  const STAGES = [
    { size: 4, cars: [3, 5] },
    { size: 5, cars: [5, 8] },
    { card: 'queue', size: 5, cars: [3, 6], colors: 3, spots: 4, mix: 0 },
    { card: 'order', size: 5, cars: [4, 6], order: 'n' },
    { size: 6, cars: [5, 9], colors: 4, spots: 4, mix: 2 },
    { card: 'key', size: 5, cars: [4, 7], keys: 1 },
    { size: 6, cars: [7, 10], posts: 3 },
    { card: 'back', size: 6, cars: [5, 8], order: 'back' },
    { size: 6, cars: [6, 9], colors: 4, spots: 4, mix: 2, keys: 1 },
    { card: 'two', size: 6, cars: [5, 8], order: 'two' },
    { size: 7, cars: [9, 12], posts: 4 },
    { size: 6, cars: [7, 11], colors: 5, spots: 3, mix: 3, keys: 2 },
    { card: 'abc', size: 6, cars: [6, 9], order: 'abc' },
    { size: 7, cars: [8, 11], colors: 4, spots: 4, mix: 3, posts: 3 },
    { card: 'sums', size: 6, cars: [6, 9], order: 'sum' },
    { size: 7, cars: [9, 13], keys: 3 },
    { size: 7, cars: [8, 11], colors: 5, spots: 4, mix: 3, keys: 2 },
    { card: 'tens', size: 7, cars: [7, 10], order: 'ten', keys: 1 },
    { size: 8, cars: [11, 15], posts: 5, keys: 2 },
    { size: 7, cars: [9, 12], colors: 5, spots: 3, mix: 3, keys: 2, posts: 3 },
    { card: 'threes', size: 6, cars: [6, 9], order: 'three' },
    { size: 8, cars: [11, 14], colors: 5, spots: 4, mix: 3, posts: 4 },
    { card: 'fivecount', size: 7, cars: [7, 10], order: 'five', posts: 3 },
    { card: 'lesscars', size: 7, cars: [8, 11], order: 'less' },
    { size: 8, cars: [12, 15], keys: 3, posts: 5 },
  ];
  // What the signs say: car number i (from 0) of n
  const SIGNS = {
    n: (i) => String(i + 1), back: (i, n) => String(n - i), two: (i) => String(2 * i + 2), three: (i) => String(3 * i + 3), five: (i) => String(5 * i + 5), ten: (i) => String(10 * i + 10), abc: (i) => 'ABCDEFGHIJKLMNOP'[i],
    sum: (i) => { const v = i + 2, a = PP.randi(1, v - 1); return `${a}+${v - a}`; },
    less: (i) => { const b = PP.randi(1, 5); return `${i + 1 + b}−${b}`; },
  };
  function levelSpec(level) {
    const w = PP.wave(level, STAGES.length), S = STAGES[w.stage];
    return { ...S, d: w.d, cars: S.cars[0] + Math.round((S.cars[1] - S.cars[0]) * w.d) + (w.boss ? 2 : 0) };
  }

  // ---------- rules (no drawing) ----------
  // r, c = top left cell of the car
  const cellsOf = (k) => Array.from({ length: k.len }, (_, i) => (k.dir % 2 ? [k.r, k.c + i] : [k.r + i, k.c]));
  function ahead(k, n) { // cells between the car's nose and the edge, nearest first
    const [dr, dc] = DIRS[k.dir], out = [];
    let r = k.dir === 2 ? k.r + k.len : k.r + dr, c = k.dir === 1 ? k.c + k.len : k.c + dc;
    for (; r >= 0 && c >= 0 && r < n && c < n; r += dr, c += dc) out.push([r, c]);
    return out;
  }
  const has = (cells, others) => cells.some(([r, c]) => others.some(([a, b]) => a === r && b === c));
  const blocks = (a, b, n) => has(ahead(b, n), cellsOf(a)); // a stands in b's way

  // Which car to send next so that everyone still gets away? null = no way.
  // parked: [{ col, len, got }], queue: colours in order, opened: the key car has left
  function solve(cars, n, queue, parked, spots, opened) {
    const N = cars.length, full = (1 << N) - 1;
    const need = cars.map((b) => cars.reduce((m, a, i) => (a !== b && blocks(a, b, n) ? m | (1 << i) : m), 0));
    const keyBit = opened ? 0 : cars.reduce((m, a, i) => (a.key ? m | (1 << i) : m), 0);
    cars.forEach((k, i) => { if (k.lock) need[i] |= keyBit; if (k.sign) cars.forEach((o, j) => { if (o.sign && o.no < k.no) need[i] |= 1 << j; }); });
    const waiting = (mask) => { // cars left in the parking spots, or -1 when the queue is done
      const seats = {}, got = {}, count = {};
      const add = (col, len, have) => { seats[col] = (seats[col] || 0) + len - have; got[col] = (got[col] || 0) + have; count[col] = (count[col] || 0) + 1; };
      parked.forEach((p) => add(p.col, p.len, p.got));
      cars.forEach((k, i) => { if (mask & (1 << i)) add(k.col, k.len, 0); });
      let q = 0;
      while (q < queue.length && seats[queue[q]] > 0) { seats[queue[q]]--; got[queue[q]]++; q++; }
      return Object.keys(count).reduce((a, c) => a + count[c] - Math.floor(got[c] / LENS[c]), 0);
    };
    const dead = new Set();
    const go = (mask) => {
      if (mask === full) return [];
      if (dead.has(mask)) return null;
      if (!spots || waiting(mask) < spots) for (let i = 0; i < N; i++) {
        if (mask & (1 << i) || (need[i] & mask) !== need[i]) continue;
        const rest = go(mask | (1 << i));
        if (rest) return [i, ...rest];
      }
      dead.add(mask);
      return null;
    };
    const way = go(0);
    return way && way.length ? cars[way[0]] : null;
  }

  // Cars are parked in reverse: each new one could drive out right away, so there is always a way out.
  function tryBuild(spec, count) {
    const n = spec.size, cars = [];
    const colors = spec.colors || COLORS.length, posts = [];
    for (let i = 0; i < (spec.posts || 0); i++) { const p = [PP.randi(1, n - 2), PP.randi(1, n - 2)]; if (!has([p], posts)) posts.push(p); }
    for (let i = 0; i < count; i++) {
      const taken = [...cars.flatMap(cellsOf), ...posts], col = spec.colors ? i % colors : PP.randi(0, colors - 1), len = LENS[col];
      let best = null;
      for (let dir = 0; dir < 4; dir++) for (let r = 0; r <= n - (dir % 2 ? 1 : len); r++) for (let c = 0; c <= n - (dir % 2 ? len : 1); c++) {
        const k = { r, c, dir, len, col };
        if (has(cellsOf(k), taken) || has(ahead(k, n), taken)) continue;
        // good places stand in the way of cars that are still free
        const s = cars.reduce((a, b) => a + (blocks(k, b, n) ? (cars.some((x) => x !== b && blocks(x, b, n)) ? 1 : 3) : 0), 0) + Math.random() * 2.5;
        if (!best || s > best.s) best = { k, s };
      }
      if (!best) return null;
      cars.push(best.k);
    }
    const order = [...cars].reverse(); // one order that works
    if (!cars.some((b) => cars.some((a) => a !== b && blocks(a, b, n)))) return null;
    if (spec.keys) {
      const at = PP.randi(0, Math.floor(order.length / 2) - 1);
      order[at].key = true;
      const later = order.slice(at + 1).sort((a, b) => cars.filter((x) => blocks(x, a, n)).length - cars.filter((x) => blocks(x, b, n)).length);
      later.slice(0, spec.keys).forEach((k) => { k.lock = true; });
    }
    if (spec.order) order.forEach((k, i) => { k.no = i; k.sign = SIGNS[spec.order](i, order.length); });
    let queue = [];
    if (spec.colors) for (let mix = spec.mix; mix >= 0; mix--) {
      const line = [...order];
      for (let i = 0; i < mix; i++) { const j = PP.randi(0, line.length - 2); [line[j], line[j + 1]] = [line[j + 1], line[j]]; }
      queue = line.flatMap((k) => Array(k.len).fill(k.col));
      if (solve(cars, n, queue, [], spec.spots, false)) break;
    }
    return { cars, queue, posts };
  }
  function buildLevel(level) {
    const spec = levelSpec(level);
    const stuck = (b) => b.cars.filter((k) => k.lock || b.cars.some((o) => o !== k && blocks(o, k, spec.size))).length;
    const boards = 1 + Math.round(spec.d * 14); // harder levels: the best jam out of many
    for (let count = spec.cars; ; count--) {
      const found = [];
      for (let i = 0; i < 40 && found.length < boards; i++) { const b = tryBuild(spec, Math.max(2, count)); if (b) found.push(b); }
      if (found.length) return { ...found.sort((x, y) => stuck(y) - stuck(x))[0], spec };
    }
  }

  // ---------- drawing ----------
  // A car seen from above, centred on x, y; its nose points to dir
  function drawCar(g, x, y, s, k, t, turn = k.dir) {
    const [c1, c2] = COLORS[k.col], L = k.len * s * 0.94, W = s * 0.8;
    g.save(); g.translate(x, y); g.rotate((turn - 1) * Math.PI / 2); // drawn facing right
    g.fillStyle = 'rgba(0,0,0,.25)'; PP.roundRect(g, -L / 2 + 2, -W / 2 + s * 0.08, L, W, s * 0.24); g.fill();
    if (!PP.art(g, `car${c1}:${k.len}`, -k.len * s / 2, -s / 2, k.len * s, s)) {
    g.fillStyle = '#23303a';
    for (const a of [-1, 1]) for (const b of [-1, 1]) { PP.roundRect(g, a * L * 0.29 - s * 0.13, b * W * 0.5 - s * 0.07, s * 0.26, s * 0.14, s * 0.05); g.fill(); }
    g.fillStyle = c2; PP.roundRect(g, -L / 2, -W / 2, L, W, s * 0.24); g.fill();
    g.fillStyle = c1; PP.roundRect(g, -L / 2 + s * 0.05, -W / 2 + s * 0.05, L - s * 0.1, W - s * 0.1, s * 0.2); g.fill();
    g.fillStyle = '#d8f3ff'; PP.roundRect(g, L / 2 - s * 0.48, -W * 0.36, s * 0.18, W * 0.72, s * 0.08); g.fill();
    g.fillStyle = '#fff6b0'; for (const b of [-1, 1]) { g.beginPath(); g.arc(L / 2 - s * 0.1, b * W * 0.3, s * 0.08, 0, 7); g.fill(); }
    }
    // big white arrow: where this car wants to go
    g.fillStyle = '#fff'; g.beginPath();
    const a = -L / 2 + s * 0.12, z = s * 0.2;
    g.moveTo(a + z * 1.9, 0); g.lineTo(a + z * 0.7, -z * 1.15); g.lineTo(a + z * 0.7, -z * 0.45); g.lineTo(a, -z * 0.45); g.lineTo(a, z * 0.45); g.lineTo(a + z * 0.7, z * 0.45); g.lineTo(a + z * 0.7, z * 1.15); g.closePath(); g.fill();
    g.restore();
    const along = [Math.cos((turn - 1) * Math.PI / 2), Math.sin((turn - 1) * Math.PI / 2)], f = k.len > 2 ? 0.1 : 0.06;
    const hx = x + along[0] * s * f, hy = y + along[1] * s * f;
    if (k.lock) { g.fillStyle = 'rgba(20,30,40,.45)'; g.beginPath(); g.arc(hx, hy, s * 0.34, 0, 7); g.fill(); PP.drawEmoji(g, '🔒', hx, hy, s * 0.42); }
    else if (k.sign) { // a round sign with its number
      const r = s * 0.31; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(hx, hy + r * 0.14, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill(); g.strokeStyle = c2; g.lineWidth = s * 0.05; g.stroke();
      g.fillStyle = '#1d2b36'; g.font = `700 ${r * (k.sign.length > 2 ? 0.86 : k.sign.length > 1 ? 1.12 : 1.4)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k.sign, hx, hy + r * 0.07);
    } else PP.drawEmoji(g, k.driver, hx, hy, s * 0.42);
    if (k.key) PP.drawEmoji(g, '🔑', hx + s * 0.24, hy - s * 0.26 + Math.sin(t * 5) * 2, s * 0.38);
  }
  function lot(g, x, y, size, n) {
    const s = size / n, m = Math.max(10, s * 0.2);
    PP.tray(g, x - m, y - m, size + 2 * m, size + 2 * m, 24, '#dfe6f0', '#59667a');
    g.fillStyle = 'rgba(255,255,255,.055)'; for (let r = 0; r < n; r++) for (let c = r % 2; c < n; c += 2) { PP.roundRect(g, x + c * s + 1, y + r * s + 1, s - 2, s - 2, s * 0.12); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = Math.max(2, s * 0.045); g.lineCap = 'round'; g.beginPath(); // small crosses mark the corners of the places
    for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) { const a = x + c * s, b = y + r * s, q = s * 0.07; g.moveTo(a - q, b); g.lineTo(a + q, b); g.moveTo(a, b - q); g.lineTo(a, b + q); }
    g.stroke();
  }
  function bed(g, x, y, s, i) { // a flower bed
    g.fillStyle = 'rgba(0,0,0,.25)'; PP.roundRect(g, x + s * 0.07, y + s * 0.14, s * 0.86, s * 0.84, s * 0.24); g.fill();
    g.fillStyle = '#e9eef6'; PP.roundRect(g, x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.86, s * 0.24); g.fill();
    g.fillStyle = '#57b95f'; PP.roundRect(g, x + s * 0.14, y + s * 0.14, s * 0.72, s * 0.7, s * 0.18); g.fill();
    PP.prop(g, ['bush2', 'flower1', 'mush1', 'flower2', 'cactus1'][i % 5], x + s / 2, y + s * 0.76, s * [1.5, 2, 1.7, 2, 0.95][i % 5]);
  }

  // ---------- the game ----------
  function start(stage, api) {
    const view = PP.fitCanvas(stage);
    const { g, c: canvas } = view;
    const lv = buildLevel(api.level), { spec } = lv, n = spec.size, picks = !!spec.colors;
    const drivers = PP.shuffle(DRIVERS);
    // at: in the lot -> out (driving off) -> spot (driving to its place) -> parked -> away -> gone
    const cars = lv.cars.map((k, i) => ({ ...k, driver: drivers[i % drivers.length], at: 'lot', p: 0, bump: 0, got: 0, spot: -1 }));
    let queue = lv.queue, bumps = 0, rescues = 0, t = 0, idle = 0, hint = null, done = false, helping = 0, boardT = 0, full = 0, raf = 0;
    let fliers = [], step = 0;
    const world = PP.worldOf('car-jam', api.level), fx = PP.fx(), posts = lv.posts;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

    const rule = picks ? 'k_queue' : spec.order ? 'k_' + { n: 'order', back: 'back', two: 'two', abc: 'abc', sum: 'sums', ten: 'tens' }[spec.order] : spec.keys ? 'k_key' : 'jm_go';
    PP.sayOnce('jm_go');
    hud();
    function hud() {
      api.mission(picks ? { emoji: '🐾', count: String(queue.length) } : { emoji: '🚗', count: String(cars.filter((k) => k.at === 'lot').length) });
    }

    const inLot = () => cars.filter((k) => k.at === 'lot');
    const holding = () => cars.filter((k) => ['out', 'spot', 'parked'].includes(k.at)).length;
    const opened = () => !cars.some((k) => k.key && k.at === 'lot');
    const inWay = (k) => { // the nearest car ahead, and how many cells are free before it
      const path = ahead(k, n);
      for (let i = 0; i < path.length; i++) { const o = inLot().find((x) => x !== k && has(cellsOf(x), [path[i]])); if (o) return { o, gap: i }; }
      return null;
    };
    const nextMove = () => solve(inLot(), n, queue, cars.filter((k) => k.spot >= 0 && ['out', 'spot', 'parked'].includes(k.at)), picks ? spec.spots : 0, opened());

    function layout() {
      const { w, h } = view, top = 88, tall = h > w * 0.95;
      const pw = !picks ? 0 : tall ? Math.min(w - 20, 560) : Math.min(w * 0.42, 460), ph = !picks ? 0 : tall ? PP.clamp(h - top - 26 - (w - 34), 130, 230) : Math.min(260, h - top - 20);
      const s = Math.floor(tall ? Math.min((w - 34) / n, (h - top - ph - 26) / n, 120) : Math.min((h - top - 24) / n, (w - pw - 60) / n, 120));
      const size = s * n;
      const bx = tall ? (w - size) / 2 : picks ? pw + 20 + (w - pw - 20 - size) / 2 : (w - size) / 2;
      const by = tall ? top + ph + (h - top - ph - size) / 2 : top + (h - top - size) / 2;
      const px = tall ? (w - pw) / 2 : 16, py = tall ? top + Math.max(0, (by - top - ph) / 3) : top + (h - top - ph) / 2;
      const sw = pw / (spec.spots || 1), cs = Math.min(sw * 0.8, ph * 0.62 / 3.1, s); // cs: size of a parked car's cell
      return { s, bx, by, size, px, py, pw, ph, sw, cs, qy: py + ph * 0.15, sy: py + ph * 0.65 };
    }
    const middle = (k, L) => { const v = k.dir % 2; return [L.bx + (k.c + (v ? k.len / 2 : 0.5)) * L.s, L.by + (k.r + (v ? 0.5 : k.len / 2)) * L.s]; };

    function onDown(e) {
      if (done || helping) return;
      const b = canvas.getBoundingClientRect(), L = layout();
      const c = Math.floor((e.clientX - b.left - L.bx) / L.s), r = Math.floor((e.clientY - b.top - L.by) / L.s);
      const k = inLot().find((x) => has(cellsOf(x), [[r, c]]));
      if (k) tap(k);
    }
    canvas.addEventListener('pointerdown', onDown);

    function tap(k) {
      if (k.at !== 'lot' || k.bump > 0 || done || helping) return false;
      idle = 0; hint = null;
      if (picks && holding() >= spec.spots) { full = 0.5; PP.sfx.nope(); return false; } // wait for a free place
      const first = k.sign && inLot().find((x) => x.sign && x.no < k.no && !inLot().some((y) => y.sign && y.no < x.no));
      if (first) { k.bump = 0.5; k.gap = 0; first.show = 1.2; bumps++; PP.sfx.nope(); return false; } // the one whose turn it is jumps
      if (k.lock && !opened()) { k.bump = 0.5; k.gap = 0; bumps++; PP.sfx.nope(); return false; }
      const way = inWay(k);
      if (way) { // drives up to the car in front, and back again
        k.bump = 0.5; k.gap = way.gap; way.o.hit = 0.5; bumps++;
        PP.sfx.nope();
        return false;
      }
      k.at = 'out'; k.p = 0;
      { const L = layout(), [mx, my] = middle(k, L), [dr, dc] = DIRS[k.dir]; for (let i = 0; i < 3; i++) later(() => fx.dust(mx - dc * k.len * L.s * 0.45, my - dr * k.len * L.s * 0.45, 4, '#e8edf5'), i * 70); }
      if (picks) { const used = cars.filter((x) => x !== k && ['out', 'spot', 'parked'].includes(x.at)).map((x) => x.spot); k.spot = [...Array(spec.spots).keys()].find((i) => !used.includes(i)); }
      PP.sfx.whoosh();
      if (k.key && cars.some((x) => x.lock)) later(() => { cars.forEach((x) => { if (x.lock) { x.lock = false; x.hit = 0.5; } }); PP.sfx.good(); PP.confetti(25); }, 350);
      hud();
      return true;
    }

    // Every place is taken and nobody can get in: Leo brings the critters of the first car
    function help() {
      helping = 1; rescues++; PP.log.stuck();
      PP.sfx.nope(); PP.sayOnce('jm_full'); PP.toast(PP.t('room') + ' 💨');
      later(() => {
        const k = cars.filter((x) => x.at === 'parked').sort((a, b) => queue.indexOf(a.col) - queue.indexOf(b.col))[0];
        while (k.got < k.len) board(k, queue.indexOf(k.col));
        helping = 0;
      }, 1100);
    }
    function board(k, i) {
      const L = layout();
      queue.splice(i, 1); k.got++;
      fliers.push({ col: k.col, x0: L.px + 24 + i * 26, y0: L.qy, x1: L.px + (k.spot + 0.5) * L.sw, y1: L.sy, life: 0.35 });
      PP.sfx.up(k.got * 3);
      hud();
      if (k.got === k.len) later(() => { k.at = 'away'; k.p = 0; PP.sfx.pop(); fx.star(L.px + (k.spot + 0.5) * L.sw, L.sy, 7); }, 380);
    }

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      t += dt; step = dt; update(dt); draw();
      raf = requestAnimationFrame(frame);
    }
    function update(dt) {
      full = Math.max(0, full - dt);
      for (const k of cars) {
        k.bump = Math.max(0, k.bump - dt); k.hit = Math.max(0, (k.hit || 0) - dt); k.show = Math.max(0, (k.show || 0) - dt);
        if (k.at === 'out' || k.at === 'spot' || k.at === 'away') {
          k.p += dt / (k.at === 'out' ? 0.55 : k.at === 'spot' ? 0.4 : 0.5);
          if (k.p >= 1) { k.p = 0; k.at = k.at === 'out' && picks ? 'spot' : k.at === 'spot' ? 'parked' : 'gone'; }
        }
      }
      fliers = fliers.filter((f) => (f.life -= dt) > 0);
      boardT -= dt;
      if (picks && !helping && boardT <= 0 && queue.length) {
        const k = cars.find((x) => x.at === 'parked' && x.col === queue[0] && x.got < x.len);
        if (k) { board(k, 0); boardT = 0.16; } else {
          const here = cars.filter((x) => x.at === 'parked');
          if (here.length >= spec.spots && here.every((x) => x.got < x.len)) help();
        }
      }
      if (!done && cars.every((k) => k.at === 'gone')) {
        done = true;
        PP.confetti(40);
        api.win(rescues === 0 && bumps <= 2 ? 3 : rescues <= 1 && bumps <= 6 ? 2 : 1, 'jm_win');
      }
      if (!done && inLot().length && !helping && cars.every((k) => ['lot', 'parked', 'gone'].includes(k.at))) {
        idle += dt;
        if (idle > 9 && !hint) hint = nextMove() || inLot().find((k) => !inWay(k) && !k.lock && !k.sign);
      }
    }

    function draw() {
      const { w, h } = view, L = layout();
      PP.world(g, world, w, h);
      lot(g, L.bx, L.by, L.size, n);
      posts.forEach(([r, c], i) => bed(g, L.bx + c * L.s, L.by + r * L.s, L.s, i + api.level));
      if (picks) {
        const shakeX = full ? Math.sin(t * 60) * full * 10 : 0;
        // waiting critters, first one on the left
        const r = Math.min(L.ph * 0.09, 17), step = r * 2.35, show = Math.min(queue.length, Math.floor((L.pw - 16) / step));
        PP.glass(g, L.px, L.qy - r * 1.9, L.pw, r * 3.8, r * 1.4, 0.92);
        for (let i = show - 1; i >= 0; i--) PP.critter(g, L.px + 12 + r + i * step, L.qy + r * 0.15, r * (i ? 0.9 : 1.12), COLORS[queue[i]][0], i ? 0 : t * 0.5, i, false);
        for (let i = 0; i < spec.spots; i++) {
          const x = L.px + i * L.sw + shakeX;
          PP.tray(g, x + 4, L.sy - L.cs * 1.65, L.sw - 8, L.cs * 3.3, 16, '#dfe6f0', '#59667a');
        }
      }
      for (const k of cars) {
        const [mx, my] = middle(k, L), [dr, dc] = DIRS[k.dir];
        const sx = L.px + (k.spot + 0.5) * L.sw, far = (n + k.len) * L.s;
        const ease = (p) => p * p * (3 - 2 * p);
        if (k.at === 'gone') continue;
        if (k.at === 'lot') {
          const b = k.bump > 0 ? Math.sin((1 - k.bump / 0.5) * Math.PI) * ((k.gap || 0) + 0.12) * L.s : 0;
          const jump = k.show > 0 ? Math.abs(Math.sin(k.show * 8)) * L.s * 0.16 : 0, wob = (k.hit > 0 ? Math.sin(t * 60) * k.hit * 8 : 0) + (hint === k ? Math.sin(t * 9) * 4 : 0) + (k.lock && k.bump ? Math.sin(t * 60) * k.bump * 8 : 0);
          drawCar(g, mx + dc * b + wob * (dr ? 1 : 0.6), my + dr * b + wob * (dc ? 1 : 0.6) - jump, L.s * (1 + jump / L.s * 0.5), k, t);
          if (k.bump > 0.2 && !k.lock) PP.drawEmoji(g, '💥', mx + dc * (b + k.len * L.s / 2), my + dr * (b + k.len * L.s / 2), L.s * 0.5);
          if (hint === k) PP.drawEmoji(g, '👆', mx + L.s * 0.2, my + L.s * 0.55 + Math.sin(t * 6) * 6, L.s * 0.6);
        } else if (k.at === 'out') { const p = k.p * k.p * (1.7 * k.p - 0.7) * far * (picks ? 0.75 : 1.3); drawCar(g, mx + dc * p, my + dr * p, L.s, k, t); }
        else if (k.at === 'spot') { const p = far * 0.75, e = ease(k.p), x0 = PP.clamp(mx + dc * p, -60, w + 60), y0 = PP.clamp(my + dr * p, 0, h + 60); drawCar(g, x0 + (sx - x0) * e, y0 + (L.sy - y0) * e, L.s + (L.cs - L.s) * e, k, t, k.dir + ((k.dir === 3 ? 4 : 0) - k.dir) * e); }
        else {
          const x = sx + (k.at === 'away' ? k.p * k.p * (w + 120) : 0) + (full ? Math.sin(t * 60) * full * 10 : 0);
          drawCar(g, x, L.sy, L.cs, k, t, k.at === 'away' ? Math.min(1, k.p * 4) : 0);
          if (k.at === 'parked') for (let i = 0; i < k.len; i++) { g.fillStyle = i < k.got ? '#fff' : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x + (i - (k.len - 1) / 2) * 13, L.sy + L.cs * 1.75, 5, 0, 7); g.fill(); }
        }
      }
      fx.draw(g, step);
      for (const f of fliers) { const e = 1 - f.life / 0.35; PP.critter(g, f.x0 + (f.x1 - f.x0) * e, f.y0 + (f.y1 - f.y0) * e - Math.sin(e * Math.PI) * 24, 13, COLORS[f.col][0], t, 0, false); }
    }

    raf = requestAnimationFrame(frame);
    return {
      stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); view.destroy(); },
      repeat() { PP.say(rule); hint = nextMove(); },
      _state: () => ({ cars, queue, bumps, rescues, done, tap, nextMove, layout, middle, holding, helping, spec }), // for tests
    };
  }

  PP.games.push({
    id: 'car-jam', card: (level) => (level % PP.GROUP ? null : levelSpec(level).card),
    colors: ['#5fc47a', '#2f8f4c'], start, stages: 200,
    _test: { STAGES, levelSpec, buildLevel, solve, blocks, ahead, cellsOf },
  });
  PP.drawCar = drawCar;
  PP.CAR_COLORS = COLORS;
})();
