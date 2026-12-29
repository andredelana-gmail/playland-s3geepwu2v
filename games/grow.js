// Grow!: drop things into the jar. Two of a kind that touch turn into the next one in the chain.
// Every chain is a piece of science: how living things grow, or things in order of size.
(() => {
  // [picture, disc colour]; pictures starting with * are drawn below
  const NUM = ['#ffd23f', '#ff8a3d', '#ff5d8f', '#a66cff', '#4aa3ff', '#2bb673', '#ff5d5d'];
  const CHAINS = {
    plant: [['🌰', '#f2c48d'], ['🌱', '#d9f2b4'], ['🌿', '#b4e6a0'], ['🌳', '#8fd6c0'], ['🌸', '#ffd0e0'], ['🍎', '#ffc2b8']],
    chick: [['🥚', '#ffe9c9'], ['🐣', '#ffe08a'], ['🐥', '#ffd23f'], ['🐔', '#ffb9a3']],
    butterfly: [['*eggs', '#cdeeb0'], ['🐛', '#b4e6a0'], ['*cocoon', '#e6d3b0'], ['🦋', '#bfe0ff']],
    size: [['🐜', '#ffd9b8'], ['🐸', '#cdeeb0'], ['🐰', '#f3dcff'], ['🐶', '#ffe08a'], ['🐴', '#f2c48d'], ['🐘', '#c9d6e3'], ['🐋', '#a9dcff']],
    frog: [['*spawn', '#cfe9ff'], ['*tadpole', '#a9dcff'], ['*froglet', '#b8ecd0'], ['🐸', '#cdeeb0']],
    double: [1, 2, 4, 8, 16, 32, 64].map((n, i) => ['#' + n, NUM[i]]),
    fives: [5, 10, 20, 40, 80, 160].map((n, i) => ['#' + n, NUM[i]]),
    abc: [...'ABCDEFGH'].map((n, i) => ['#' + n, NUM[i % 7]]),
    shapes: [3, 4, 5, 6, 7, 8].map((n, i) => ['@' + n, '#ffffff', NUM[i]]),
    human: [['👶', '#ffe9c9'], ['🧒', '#ffe08a'], ['🧑', '#bfe0ff'], ['🧓', '#e6dcff']],
    speed: [['🐌', '#ffe9c9'], ['🐢', '#cdeeb0'], ['🐰', '#f3dcff'], ['🐎', '#f2c48d'], ['🚗', '#ffc2b8'], ['✈️', '#bfe0ff'], ['🚀', '#d9d3ff']],
    moon: [['🌑', '#cfd6e6'], ['🌒', '#cfd6e6'], ['🌓', '#cfd6e6'], ['🌔', '#cfd6e6'], ['🌕', '#ffe9a8']],
    bread: [['🌾', '#ffe9a8'], ['*flour', '#e9eef6'], ['🍞', '#f2c48d'], ['🥪', '#cdeeb0']],
    water: [['💧', '#cfe9ff'], ['☁️', '#a9c9ea'], ['🌧️', '#d9d3ff'], ['🌈', '#fff1b8']],
    planets: ['moon', 'mercury', 'mars', 'venus', 'earth', 'neptune', 'uranus', 'saturn', 'jupiter', 'sun'].map((p) => ['*' + p, '']),
  };
  // One entry per group of 8 levels. from = where in the chain the smallest piece is;
  // goal = nearest and farthest piece to reach, counted from there; times = how many to make
  // pegs = little pins inside the jar that the pieces bounce off
  const STAGES = [
    { card: 'plant', chain: 'plant', from: 0, goal: [2, 4], times: [1, 1] },
    { card: 'chick', chain: 'chick', from: 0, goal: [3, 3], times: [1, 3] },
    { chain: 'plant', from: 0, goal: [3, 5], times: [1, 1] },
    { card: 'butterfly', chain: 'butterfly', from: 0, goal: [3, 3], times: [1, 4] },
    { card: 'double', chain: 'double', from: 0, goal: [2, 4], times: [1, 1] },
    { card: 'size', chain: 'size', from: 0, goal: [3, 5], times: [1, 1] },
    { card: 'frog', chain: 'frog', from: 0, goal: [3, 3], times: [1, 4], pegs: 1 },
    { card: 'planets', chain: 'planets', from: 0, goal: [3, 5], times: [1, 1] },
    { card: 'shapes', chain: 'shapes', from: 0, goal: [3, 5], times: [1, 1] },
    { card: 'human', chain: 'human', from: 0, goal: [3, 3], times: [2, 4], pegs: 2 },
    { card: 'speed', chain: 'speed', from: 0, goal: [3, 6], times: [1, 1] },
    { card: 'moon', chain: 'moon', from: 0, goal: [4, 4], times: [1, 2] },
    { chain: 'size', from: 0, goal: [4, 6], times: [1, 1], pegs: 1 },
    { card: 'bread', chain: 'bread', from: 0, goal: [3, 3], times: [2, 5], pegs: 2 },
    { chain: 'planets', from: 4, goal: [4, 5], times: [1, 2] },
    { chain: 'double', from: 0, goal: [4, 6], times: [1, 1], pegs: 1 },
    { card: 'grabc', chain: 'abc', from: 0, goal: [4, 6], times: [1, 1] },
    { chain: 'speed', from: 0, goal: [5, 6], times: [1, 1], pegs: 1 },
    { card: 'fives', chain: 'fives', from: 0, goal: [3, 5], times: [1, 1], pegs: 1 },
    { chain: 'planets', from: 3, goal: [5, 6], times: [1, 1], pegs: 1 },
    { card: 'water', chain: 'water', from: 0, goal: [3, 3], times: [1, 4], pegs: 1 },
    { chain: 'shapes', from: 0, goal: [4, 5], times: [1, 1], pegs: 1 },
    { chain: 'butterfly', from: 0, goal: [3, 3], times: [2, 5], pegs: 2 },
    { chain: 'abc', from: 2, goal: [4, 5], times: [1, 1], pegs: 1 },
    { chain: 'size', from: 0, goal: [5, 6], times: [1, 1], pegs: 1 },
  ];
  function levelSpec(level) {
    const w = PP.wave(level, STAGES.length), S = STAGES[w.stage], at = ([a, b]) => a + Math.round((b - a) * w.d);
    const goal = at(S.goal);
    return { ...S, d: w.d, goal, times: at(S.times) + (w.boss && goal < 5 ? 1 : 0), drops: goal < 4 ? 2 : 3, items: CHAINS[S.chain].slice(S.from, S.from + goal + 1) };
  }

  // ---------- drawing ----------
  const PLANET = { moon: ['#e3e6ea', '#b9bfc7'], mercury: ['#c9b6a4', '#97836f'], mars: ['#f08a5d', '#c0532c'], venus: ['#f7d08a', '#d79a3f'], earth: ['#57b4f2', '#2a78c8'], neptune: ['#5b7cf0', '#3450bd'], uranus: ['#a6ecec', '#63bfc4'], saturn: ['#f5d9a0', '#cfa65c'], jupiter: ['#f0c39a', '#c98d5e'], sun: ['#ffe066', '#ffab1a'] };
  function planet(g, name, x, y, r, t) {
    const [a, b] = PLANET[name];
    if (name === 'sun') { g.fillStyle = 'rgba(255,190,40,.4)'; g.beginPath(); for (let i = 0; i < 32; i++) { const q = r * (i % 2 ? 0.93 : 1.13 + 0.03 * Math.sin(t * 4)), z = i / 32 * Math.PI * 2 + t * 0.2; g.lineTo(x + Math.cos(z) * q, y + Math.sin(z) * q); } g.fill(); }
    const s = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    s.addColorStop(0, a); s.addColorStop(1, b);
    g.save(); g.fillStyle = s; g.beginPath(); g.arc(x, y, r * 0.97, 0, 7); g.fill(); g.clip();
    const spot = (dx, dy, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + dx * r, y + dy * r, q * r, 0, 7); g.fill(); };
    const band = (dy, q, c) => { g.fillStyle = c; g.fillRect(x - r, y + dy * r, r * 2, q * r); };
    if (name === 'moon' || name === 'mercury') { spot(-0.3, 0.3, 0.2, 'rgba(0,0,0,.12)'); spot(0.4, -0.3, 0.16, 'rgba(0,0,0,.12)'); spot(0.35, 0.5, 0.12, 'rgba(0,0,0,.12)'); }
    if (name === 'mars') { spot(0.45, 0.35, 0.22, 'rgba(120,40,10,.2)'); g.fillStyle = '#fff3ea'; g.beginPath(); g.ellipse(x, y - r * 0.95, r * 0.4, r * 0.18, 0, 0, 7); g.fill(); }
    if (name === 'venus') { band(-0.45, 0.14, 'rgba(255,255,255,.25)'); band(0.35, 0.16, 'rgba(160,90,20,.15)'); }
    if (name === 'earth') { spot(-0.45, -0.2, 0.34, '#5cc46a'); spot(-0.2, -0.45, 0.24, '#5cc46a'); spot(0.45, 0.4, 0.34, '#5cc46a'); band(-1, 0.16, '#fff'); band(0.86, 0.2, '#fff'); }
    if (name === 'jupiter') { band(-0.55, 0.16, 'rgba(150,80,40,.35)'); band(-0.1, 0.2, 'rgba(150,80,40,.35)'); band(0.5, 0.14, 'rgba(150,80,40,.35)'); g.fillStyle = '#d9593d'; g.beginPath(); g.ellipse(x + r * 0.4, y + r * 0.28, r * 0.2, r * 0.13, 0, 0, 7); g.fill(); }
    if (name === 'saturn') band(-0.3, 0.14, 'rgba(150,100,40,.25)');
    g.restore();
    if (name === 'saturn') { g.strokeStyle = '#b98d4f'; g.lineWidth = r * 0.13; g.beginPath(); g.ellipse(x, y, r * 1.12, r * 0.3, -0.3, -0.35, Math.PI + 0.35); g.stroke(); }
  }
  function drawItem(g, item, x, y, r, t) {
    const [pic, disc] = item;
    if (!disc) { planet(g, pic.slice(1), x, y, r, t); return; }
    const ball = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r); ball.addColorStop(0, '#fff'); ball.addColorStop(0.45, disc); ball.addColorStop(1, disc);
    g.fillStyle = ball; g.beginPath(); g.arc(x, y, r * 0.97, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = Math.max(1.5, r * 0.07); g.stroke();
    if (pic === '*eggs') {
      g.fillStyle = '#5cb85c'; g.beginPath(); g.ellipse(x, y + r * 0.1, r * 0.72, r * 0.38, -0.4, 0, 7); g.fill();
      g.fillStyle = '#fffbe6'; for (const [a, b] of [[-0.25, 0.1], [0.05, -0.05], [0.3, -0.1]]) { g.beginPath(); g.arc(x + a * r, y + b * r, r * 0.13, 0, 7); g.fill(); }
    } else if (pic === '*cocoon') {
      g.strokeStyle = '#7a5230'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.6); g.lineTo(x + r * 0.6, y - r * 0.68); g.stroke();
      g.fillStyle = '#6fae4e'; g.beginPath(); g.moveTo(x, y - r * 0.64); g.quadraticCurveTo(x + r * 0.62, y - r * 0.1, x, y + r * 0.78); g.quadraticCurveTo(x - r * 0.62, y - r * 0.1, x, y - r * 0.64); g.fill();
      g.strokeStyle = 'rgba(0,60,0,.35)'; g.lineWidth = r * 0.06; for (const d of [-0.2, 0.08, 0.34]) { g.beginPath(); g.moveTo(x - r * 0.26, y + d * r); g.quadraticCurveTo(x, y + (d + 0.12) * r, x + r * 0.26, y + d * r); g.stroke(); }
    } else if (pic === '*spawn') {
      for (const [a, b] of [[-0.35, 0.2], [0.1, 0.34], [0.38, -0.02], [-0.08, -0.12], [-0.42, -0.26], [0.2, -0.42]]) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x + a * r, y + b * r, r * 0.25, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,130,190,.5)'; g.lineWidth = r * 0.04; g.stroke(); g.fillStyle = '#2f3b4a'; g.beginPath(); g.arc(x + a * r + r * 0.03 * Math.sin(t * 3 + a * 9), y + b * r, r * 0.1, 0, 7); g.fill(); }
    } else if (pic === '*tadpole' || pic === '*froglet') {
      const big = pic === '*froglet', c = big ? '#4fae4b' : '#4b5a63', wag = Math.sin(t * 7) * r * 0.12;
      g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = r * (big ? 0.16 : 0.22); g.beginPath(); g.moveTo(x + r * 0.1, y); g.quadraticCurveTo(x + r * 0.42, y - wag, x + r * (big ? 0.55 : 0.76), y + wag); g.stroke();
      if (big) { g.lineWidth = r * 0.13; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x + r * 0.1, y + s * r * 0.2); g.lineTo(x + r * 0.34, y + s * r * 0.56); g.lineTo(x + r * 0.08, y + s * r * 0.68); } g.stroke(); }
      g.fillStyle = c; g.beginPath(); g.ellipse(x - r * 0.18, y, r * 0.44, r * 0.35, 0, 0, 7); g.fill();
      for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.38, y + s * r * 0.17, r * 0.11, 0, 7); g.fill(); g.fillStyle = '#1d2b36'; g.beginPath(); g.arc(x - r * 0.41, y + s * r * 0.17, r * 0.06, 0, 7); g.fill(); }
    } else if (pic === '*flour') {
      g.fillStyle = '#d9b98a'; PP.roundRect(g, x - r * 0.44, y - r * 0.38, r * 0.88, r * 0.98, r * 0.2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - r * 0.38, r * 0.42, r * 0.22, 0, 0, 7); g.fill(); g.fillStyle = '#c39a62'; g.fillRect(x - r * 0.44, y - r * 0.3, r * 0.88, r * 0.08); PP.drawEmoji(g, '🌾', x, y + r * 0.2, r * 0.52);
    } else if (pic[0] === '#') {
      const s = pic.slice(1), z = r * (s.length > 2 ? 0.78 : s.length > 1 ? 1 : 1.25); g.font = `700 ${z}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = z * 0.2; g.strokeStyle = 'rgba(40,20,80,.55)'; g.strokeText(s, x, y + z * 0.05); g.fillStyle = '#fff'; g.fillText(s, x, y + z * 0.05);
    } else if (pic[0] === '@') { // a shape with this many sides
      const n = +pic[1], q = r * 0.74, dy = n === 3 ? r * 0.12 : 0; g.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n) + i / n * Math.PI * 2; g.lineTo(x + Math.cos(a) * q, y + dy + Math.sin(a) * q); } g.closePath();
      g.lineJoin = 'round'; g.lineWidth = r * 0.16; g.strokeStyle = g.fillStyle = item[2]; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n) + (i + 0.5) / n * Math.PI * 2, d = q * Math.cos(Math.PI / n) * 0.78; g.beginPath(); g.arc(x + Math.cos(a) * d, y + dy + Math.sin(a) * d, r * 0.06, 0, 7); g.fill(); }
    } else PP.drawEmoji(g, pic, x, y, r * 1.32);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = r * 0.09; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * 0.8, -2.6, -1.9); g.stroke(); // shine
  }

  // ---------- jar physics: round things that fall, push each other and settle ----------
  // The jar is 1 wide and jar.h tall; y grows downwards. Pieces remember where they were (px, py).
  const radius = (i, n) => 0.072 + (n > 1 ? i / (n - 1) : 0) * (n > 5 ? 0.135 : 0.105);
  function step(jar, dt) {
    const { balls } = jar;
    for (const b of balls) {
      const vx = PP.clamp((b.x - b.px) * 0.985, -0.03, 0.03), vy = PP.clamp((b.y - b.py) * 0.985, -0.03, 0.03);
      b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 4.2 * dt * dt; b.age += dt;
    }
    const made = [];
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j];
        if (a.gone || b.gone) continue;
        const dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d = Math.hypot(dx, dy) || 1e-6;
        if (d >= min + 0.004) continue;
        if (a.i === b.i && a.i < jar.goal) { // two of a kind
          a.gone = b.gone = true;
          made.push({ i: a.i + 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
          continue;
        }
        if (d >= min) continue;
        const ma = a.r * a.r, mb = b.r * b.r, k = (min - d) / d * 0.8 / (ma + mb);
        a.x -= dx * k * mb; a.y -= dy * k * mb; b.x += dx * k * ma; b.y += dy * k * ma;
      }
      for (const b of balls) {
        for (const p of jar.pegs || []) { const dx = b.x - p.x || 1e-3, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1e-6, m = b.r + p.r; if (d < m) { b.x += dx / d * (m - d); b.y += dy / d * (m - d); } }
        if (b.x < b.r) b.x = b.r; if (b.x > 1 - b.r) b.x = 1 - b.r;
        if (b.y > jar.h - b.r) { b.y = jar.h - b.r; b.px += (b.x - b.px) * 0.15; }
      }
    }
    if (made.length) {
      jar.balls = balls.filter((b) => !b.gone);
      for (const m of made) add(jar, m.i, m.x, m.y);
    }
    return made;
  }
  function add(jar, i, x, y) {
    const r = radius(i, jar.goal + 1), b = { i, r, x: PP.clamp(x, r, 1 - r), y: Math.min(y, jar.h - r), age: 0 };
    b.px = b.x; b.py = b.y;
    jar.balls.push(b);
    return b;
  }
  // pins, clear of the walls so that the biggest piece can still pass
  const PEGS = [[], [[0.5, 0.62]], [[0.24, 0.6], [0.76, 0.6]]];
  const pegsOf = (n) => PEGS[n || 0].map(([x, y]) => ({ x, y, r: 0.028 }));
  const LINE = 0.2; // pieces that rest above this line mean the jar is full
  const tooFull = (jar) => jar.balls.some((b) => b.age > 1.2 && b.y - b.r < LINE);
  function makeRoom(jar) { // the smallest pieces go
    const out = [...jar.balls].sort((a, b) => a.i - b.i).slice(0, Math.ceil(jar.balls.length / 2));
    jar.balls = jar.balls.filter((b) => !out.includes(b));
    return out;
  }

  // ---------- the game ----------
  function start(stage, api) {
    const view = PP.fitCanvas(stage);
    const { g, c: canvas } = view;
    const spec = levelSpec(api.level), { items } = spec, jar = { h: 1.25, goal: spec.goal, balls: [], pegs: pegsOf(spec.pegs) }, world = spec.chain === 'planets' || spec.chain === 'moon' ? 'space' : PP.worldOf('grow', api.level), dark = PP.isDark(world), fx = PP.fx();
    let x = 0.5, now = 0, next = roll(), wait = 0, made = 0, rescues = 0, t = 0, acc = 0, high = 0, done = false, busy = false, drops = 0, raf = 0, best = 0;
    let puffs = [], prizes = [], tick = 0;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    // the smallest pieces come most often
    function roll() { return Math.min(PP.randi(0, spec.drops - 1), PP.randi(0, spec.drops - 1)); }

    PP.sayOnce('gr_go');
    hud();
    function hud() { api.mission({ emoji: '🎯', count: spec.times > 1 ? `${made}/${spec.times}` : null, text: spec.times > 1 ? '' : '1' }); }

    function layout() {
      const { w, h } = view, top = 84, strip = PP.clamp(h * 0.085, 40, 64);
      const jh = h - top - strip - 20, W = Math.min(w - 46, jh / 1.05, 520);
      jar.h = PP.clamp(jh / W, 1.05, 1.5);
      return { w, h, W, x: (w - W) / 2, y: top + strip + 6 + (jh - jar.h * W) / 2, strip, sy: top + strip / 2 };
    }
    layout();

    const aim = (e) => { const L = layout(); x = (e.clientX - canvas.getBoundingClientRect().left - L.x) / L.W; };
    let down = false;
    const onDown = (e) => { down = true; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} aim(e); };
    const onMove = (e) => { if (down || e.pointerType === 'mouse') aim(e); };
    const onUp = (e) => { if (!down) return; down = false; if (e.type === 'pointerup') { aim(e); drop(); } };
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);

    function drop(at = x) {
      if (wait > 0 || done || busy) return false;
      const r = radius(now, spec.goal + 1);
      add(jar, now, PP.clamp(at, r, 1 - r) + PP.rand(-0.002, 0.002), LINE * 0.45);
      now = next; next = roll(); wait = 0.55; drops++;
      PP.sfx.tap();
      return true;
    }
    function born(m) {
      { const L = layout(), r = radius(m.i, spec.goal + 1); fx.pop(L.x + m.x * L.W, L.y + m.y * L.W, items[m.i][1] || '#ffe066', 8 + m.i * 2, r * L.W / 34); if (m.i > 1) fx.star(L.x + m.x * L.W, L.y + m.y * L.W, 3 + m.i); }
      PP.sfx.up(m.i * 3);
      if (m.i > best) { best = m.i; if (m.i > 1) PP.confetti(18); }
      if (m.i !== spec.goal) return;
      later(() => { // the finished piece leaves the jar
        const b = jar.balls.find((q) => q.i === spec.goal && !q.prize);
        if (!b) return;
        jar.balls = jar.balls.filter((q) => q !== b);
        prizes.push({ x: b.x, y: b.y, r: b.r, life: 1 });
        made++; hud(); PP.sfx.good();
        if (made >= spec.times && !done) { done = true; later(() => api.win(rescues === 0 ? 3 : rescues === 1 ? 2 : 1, 'gr_win'), 600); }
      }, 650);
    }
    function help() {
      busy = true; rescues++; high = 0; PP.log.stuck();
      PP.sfx.nope(); PP.sayOnce('gr_full'); PP.toast(PP.t('room') + ' 💨');
      later(() => { makeRoom(jar).forEach((b) => puffs.push({ x: b.x, y: b.y, r: b.r, life: 0.45 })); PP.sfx.whoosh(); busy = false; }, 1000);
    }

    let last = performance.now();
    function frame(ms) {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      t += dt; tick = dt; wait = Math.max(0, wait - dt); acc += dt;
      while (acc >= 1 / 120) { acc -= 1 / 120; step(jar, 1 / 120).forEach(born); }
      if (!busy && !done) { high = tooFull(jar) ? high + dt : 0; if (high > 1.3) help(); }
      puffs = puffs.filter((p) => (p.life -= dt) > 0); prizes = prizes.filter((p) => (p.life -= dt) > 0);
      draw();
      raf = requestAnimationFrame(frame);
    }

    function draw() {
      const L = layout(), { W } = L, X = (v) => L.x + v * W, Y = (v) => L.y + v * W, space = dark;
      PP.world(g, world, L.w, L.h);
      strip(L);
      // a glass jar on the ground
      const jy = Y(LINE * 0.2), jh = (jar.h - LINE * 0.2) * W + 8, jx = L.x - 8, jw = W + 16, warn = high > 0.2;
      g.fillStyle = 'rgba(20,16,60,.25)'; g.beginPath(); g.ellipse(L.w / 2, jy + jh + 6, jw * 0.52, 12, 0, 0, 7); g.fill();
      const gl = g.createLinearGradient(jx, 0, jx + jw, 0), k0 = dark ? '30,24,84' : '236,248,255'; gl.addColorStop(0, `rgba(${k0},.86)`); gl.addColorStop(0.5, `rgba(${k0},.6)`); gl.addColorStop(1, `rgba(${k0},.86)`);
      g.fillStyle = gl; PP.roundRect(g, jx, jy, jw, jh, 34); g.fill();
      g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = dark ? 'rgba(160,150,255,.6)' : 'rgba(90,150,200,.45)'; PP.roundRect(g, jx + 4, jy + 4, jw - 8, jh - 8, 30); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.5)'; PP.roundRect(g, jx + 11, jy + jh * 0.16, 7, jh * 0.36, 4); g.fill(); PP.roundRect(g, jx + 11, jy + jh * 0.55, 7, jh * 0.08, 4); g.fill();
      PP.tray(g, jx - 8, jy - 10, jw + 16, 26, 13, dark ? '#8f7df0' : '#ffb03a', dark ? '#8f7df0' : '#ffb03a');
      g.strokeStyle = warn ? `rgba(255,80,80,${0.6 + 0.4 * Math.sin(t * 14)})` : dark ? 'rgba(255,255,255,.35)' : 'rgba(80,140,170,.35)';
      g.lineWidth = warn ? 5 : 3; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(X(0.02), Y(LINE)); g.lineTo(X(0.98), Y(LINE)); g.stroke(); g.setLineDash([]);
      for (const p of jar.pegs) { const r = p.r * W, x0 = X(p.x), y0 = Y(p.y), q = g.createRadialGradient(x0 - r * 0.4, y0 - r * 0.4, 1, x0, y0, r); q.addColorStop(0, '#fff'); q.addColorStop(0.4, '#ff8fb5'); q.addColorStop(1, '#d93b74'); g.fillStyle = 'rgba(20,16,60,.2)'; g.beginPath(); g.arc(x0, y0 + 4, r, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x0, y0, r, 0, 7); g.fill(); }
      // the piece about to fall, with a guide
      if (!done && !busy) {
        const r = radius(now, spec.goal + 1), px = PP.clamp(x, r, 1 - r), grow = wait > 0 ? Math.max(0, 1 - wait / 0.35) : 1;
        g.strokeStyle = space ? 'rgba(255,255,255,.35)' : 'rgba(60,110,140,.3)'; g.lineWidth = 3; g.setLineDash([4, 10]); g.beginPath(); g.moveTo(X(px), Y(LINE * 0.45 + r)); g.lineTo(X(px), Y(jar.h)); g.stroke(); g.setLineDash([]);
        if (grow > 0) drawItem(g, items[now], X(px), Y(LINE * 0.45), r * W * grow, t);
        if (drops === 0) PP.drawEmoji(g, '👆', X(px) + 10, Y(0.55) + Math.sin(t * 4) * 10, 54);
      }
      for (const b of jar.balls) {
        const k = b.age < 0.3 && b.i ? 0.5 + 0.5 * PP.ease.back(b.age / 0.3) : 1;
        drawItem(g, items[b.i], X(b.x), Y(b.y), b.r * W * k, t);
      }
      for (const p of puffs) { g.strokeStyle = `rgba(255,255,255,${p.life * 2})`; g.lineWidth = 8 * p.life * 2; g.beginPath(); g.arc(X(p.x), Y(p.y), p.r * W * (1.7 - p.life), 0, 7); g.stroke(); }
      fx.draw(g, tick);
      for (const p of prizes) { const e = 1 - p.life, s = e * e; drawItem(g, items[spec.goal], X(p.x) + (L.w / 2 - X(p.x)) * s, Y(p.y) + (40 - Y(p.y)) * s, p.r * W * (1 + 0.4 * Math.sin(e * Math.PI)) * (1 - 0.6 * s), t); }
    }
    // the whole chain in order; the last one, in gold, is what we want to reach
    function strip(L) {
      const n = items.length, gap = Math.min(L.strip * 1.25, (L.w - 20) / n), r = Math.min(L.strip * 0.42, gap * 0.37), x0 = L.w / 2 - gap * (n - 1) / 2;
      PP.glass(g, x0 - gap / 2 - 2, L.sy - L.strip / 2, gap * n + 4, L.strip, L.strip / 2, 0.92);
      items.forEach((it, i) => {
        const cx = x0 + i * gap;
        if (i) { g.fillStyle = '#1d2b36'; const a = cx - gap / 2; g.beginPath(); g.moveTo(a + r * 0.22, L.sy); g.lineTo(a - r * 0.18, L.sy - r * 0.3); g.lineTo(a - r * 0.18, L.sy + r * 0.3); g.fill(); }
        if (i === n - 1) { g.fillStyle = '#ffb400'; g.beginPath(); g.arc(cx, L.sy, r * (1.17 + 0.06 * Math.sin(t * 5)), 0, 7); g.fill(); }
        drawItem(g, it, cx, L.sy, r, t);
      });
    }

    raf = requestAnimationFrame(frame);
    return {
      stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); view.destroy(); },
      repeat() { PP.say('gr_go'); },
      _state: () => ({ jar, drop, now, next, wait, made, rescues, drops, done, busy, spec, help }), // for tests
    };
  }

  PP.games.push({
    id: 'grow', card: (level) => (level % PP.GROUP ? null : levelSpec(level).card),
    colors: ['#6a58c8', '#40338f'], start, stages: 200,
    _test: { STAGES, CHAINS, levelSpec, step, add, tooFull, makeRoom, radius, LINE, pegsOf },
  });
  PP.CHAINS = CHAINS;
  PP.drawItem = drawItem;
})();
