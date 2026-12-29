// Buddy Blocks: drag blocks onto the board. A full line pops, frees the buddies in it and
// shows the sum that filled it ("3 + 2 = 5"). A block's colour always means its size.
(() => {
  const COLORS = { 1: ['#ffc928', '#d99a00'], 2: ['#ff8a3d', '#cf5f16'], 3: ['#2bb673', '#1d8a56'], 4: ['#4aa3ff', '#2a78c8'], 5: ['#a66cff', '#7a45d0'] };
  const BUDDIES = ['🐶', '🐱', '🐰', '🐸', '🐵', '🐷', '🐼', '🦊', '🐥', '🐨'];

  // shapes as [row, col] cells
  const line = (n) => Array.from({ length: n }, (_, i) => [0, i]);
  const turn = (s) => s.map(([r, c]) => [c, r]);
  const EASY = [line(1), line(2), turn(line(2)), line(3), turn(line(3))];
  const MORE = [line(4), turn(line(4)), [[0, 0], [0, 1], [1, 0], [1, 1]]];
  const CORNERS = [[[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]]];
  const TWISTY = [[[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], line(5), turn(line(5))];

  // One entry per group of 8 levels. buddies = fewest and most animals; help = how often a useful block comes
  // cut = the board has another outline (lines are then of different lengths, so the sums change from
  // line to line); ice = that many animals are frozen and need two lines
  const A = [...EASY, ...MORE], B = [...A, ...CORNERS], C = [...B, ...TWISTY];
  const STAGES = [
    { card: 'fit5', size: 5, buddies: [1, 3], shapes: EASY, help: 1 },
    { size: 5, buddies: [2, 4], shapes: A, help: 0.95 },
    { card: 'fit6', size: 6, buddies: [2, 4], shapes: A, help: 0.95 },
    { card: 'corner', size: 6, buddies: [2, 5], shapes: B, help: 0.9 },
    { card: 'cut', size: 6, buddies: [2, 4], shapes: A, help: 0.95, cut: ['plus', 'frame'] },
    { card: 'ice', size: 5, buddies: [2, 3], shapes: A, help: 0.95, ice: [1, 2] },
    { card: 'fit7', size: 7, buddies: [2, 5], shapes: B, help: 0.88 },
    { size: 7, buddies: [2, 5], shapes: B, help: 0.9, cut: ['heart', 'diamond', 'plus'] },
    { size: 6, buddies: [2, 4], shapes: B, help: 0.9, ice: [1, 3] },
    { size: 7, buddies: [3, 5], shapes: C, help: 0.84 },
    { card: 'fit8', size: 8, buddies: [3, 6], shapes: B, help: 0.84 },
    { size: 7, buddies: [3, 4], shapes: B, help: 0.9, cut: ['frame', 'steps'], ice: [1, 2] },
    { size: 8, buddies: [3, 6], shapes: B, help: 0.88, cut: ['diamond', 'heart', 'steps'] },
    { size: 7, buddies: [3, 5], shapes: C, help: 0.86, ice: [2, 3] },
    { card: 'fit9', size: 9, buddies: [3, 6], shapes: B, help: 0.84 },
    { size: 8, buddies: [3, 5], shapes: C, help: 0.84, cut: ['plus', 'frame', 'heart'] },
    { size: 8, buddies: [3, 6], shapes: C, help: 0.82, ice: [2, 4] },
    { size: 9, buddies: [4, 7], shapes: C, help: 0.82, cut: ['diamond', 'plus', 'steps'] },
    { size: 9, buddies: [4, 7], shapes: C, help: 0.8, ice: [2, 4] },
    { size: 9, buddies: [4, 7], shapes: C, help: 0.82, cut: ['heart', 'frame', 'steps'], ice: [2, 3] },
    { card: 'fit10', size: 10, buddies: [4, 7], shapes: C, help: 0.84 },
    { size: 8, buddies: [3, 6], shapes: C, help: 0.84, cut: ['diamond', 'steps', 'heart'], ice: [2, 3] },
    { size: 10, buddies: [4, 7], shapes: C, help: 0.82, cut: ['heart', 'diamond', 'plus'] },
    { size: 9, buddies: [5, 8], shapes: C, help: 0.82, ice: [3, 5] },
    { size: 10, buddies: [5, 8], shapes: C, help: 0.82, cut: ['steps', 'frame', 'heart'], ice: [2, 4] },
  ];
  // Is this square cut off the board?
  const CUT = {
    plus: (r, c, n) => { const k = Math.floor(n / 4); return (r < k || r >= n - k) && (c < k || c >= n - k); },
    frame: (r, c, n) => { const a = Math.floor((n - 1) / 2), b = Math.ceil((n - 1) / 2); return r >= a && r <= b && c >= a && c <= b; },
    diamond: (r, c, n) => { const m = (n - 1) / 2; return Math.abs(r - m) + Math.abs(c - m) > m + 1.1; },
    steps: (r, c, n) => { const k = Math.floor(n / 3); return (r + (n - 1 - c) < k) || ((n - 1 - r) + c < k); },
    heart: (r, c, n) => { const m = (n - 1) / 2, x = Math.abs(c - m); return (r === 0 && (x < 1 || x > m - 0.6)) || (r > m && x + (r - m) > m + 0.6); },
  };
  function levelSpec(level) {
    const w = PP.wave(level, STAGES.length), S = STAGES[w.stage];
    return { ...S, d: w.d, buddies: Math.min(S.size, S.buddies[0] + Math.round((S.buddies[1] - S.buddies[0]) * w.d) + (w.boss ? 1 : 0)), help: S.help - 0.3 * w.d, cut: S.cut && S.cut[level % S.cut.length], ice: S.ice ? S.ice[0] + Math.round((S.ice[1] - S.ice[0]) * w.d) : 0 };
  }

  // ---------- board rules (no drawing) ----------
  // A cell is null, { hole } where the board is cut away, or { id, n, buddy?, ice? }: id = the block it came from,
  // n = that block's size
  const fits = (grid, shape, r, c) => shape.every(([dr, dc]) => grid[r + dr] && grid[r + dr][c + dc] === null);
  const copy = (grid) => grid.map((row) => row.slice());
  function put(grid, shape, r, c, id) { for (const [dr, dc] of shape) grid[r + dr][c + dc] = { id, n: shape.length }; }
  function lineCells(size, l) { return Array.from({ length: size }, (_, i) => (l.row ? [l.at, i] : [i, l.at])); }
  const real = (grid, l) => lineCells(grid.length, l).filter(([r, c]) => !(grid[r][c] && grid[r][c].hole)); // squares of a line that exist
  function allLines(size) {
    const out = [];
    for (let at = 0; at < size; at++) out.push({ row: true, at }, { row: false, at });
    return out;
  }
  const fullLines = (grid) => allLines(grid.length).filter((l) => { const cells = real(grid, l); return cells.length > 1 && cells.every(([r, c]) => grid[r][c]); });
  function clearLines(grid, lines) {
    const freed = [];
    const melt = new Set();
    for (const l of lines) for (const [r, c] of real(grid, l)) {
      const cell = grid[r][c];
      if (cell && cell.ice) { melt.add(cell); continue; } // the first line only melts the ice
      if (cell && cell.buddy) freed.push([r, c]);
      grid[r][c] = null;
    }
    melt.forEach((cell) => { cell.ice = 0; });
    return freed;
  }
  // the sum that filled a line: neighbours from the same block count together
  function sumOf(grid, l) {
    const parts = [];
    let last = null;
    for (const [r, c] of real(grid, l)) {
      const id = grid[r][c].id;
      if (id === last) parts[parts.length - 1]++; else parts.push(1);
      last = id;
    }
    return parts;
  }
  const hasBuddy = (grid, l) => lineCells(grid.length, l).some(([r, c]) => grid[r][c] && grid[r][c].buddy);

  function score(grid, shape, r, c) {
    const g = copy(grid);
    put(g, shape, r, c, -1);
    const lines = fullLines(g), cold = lines.reduce((a, l) => a + real(g, l).filter(([y, x]) => g[y][x].ice).length, 0);
    let s = lines.length * (grid.some((row) => row.some((v) => v && v.hole)) ? 1 : 6) + cold * 14 + clearLines(g.map((row) => row.map((v) => v && { ...v })), lines).length * 20;
    for (const [dr, dc] of shape) {
      const y = r + dr, x = c + dc;
      if (hasBuddy(grid, { row: true, at: y })) s += 1.3;
      if (hasBuddy(grid, { row: false, at: x })) s += 1.1;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!grid[y + a] || grid[y + a][x + b] !== null) s += 0.12;
    }
    return s;
  }
  function bestSpot(grid, shape) {
    let best = null;
    for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid.length; c++) {
      if (!fits(grid, shape, r, c)) continue;
      const s = score(grid, shape, r, c);
      if (!best || s > best.s) best = { r, c, s };
    }
    return best;
  }
  // Three blocks that can all be placed one after the other. "help" = how often a block is a useful one.
  function deal(grid, spec) {
    const g = copy(grid), out = [];
    for (let i = 0; i < 3; i++) {
      const options = PP.shuffle(spec.shapes).map((shape) => ({ shape, spot: bestSpot(g, shape) })).filter((o) => o.spot);
      if (!options.length) { out.push(line(1)); continue; }
      let pick = options[0];
      if (Math.random() < spec.help) for (const o of options) if (o.spot.s > pick.spot.s) pick = o;
      put(g, pick.shape, pick.spot.r, pick.spot.c, -1 - i);
      g.forEach((row, y) => row.forEach((v, x) => { if (v && v.ice) g[y][x] = { ...v }; }));
      clearLines(g, fullLines(g));
      out.push(pick.shape);
    }
    return PP.shuffle(out);
  }
  function newBoard(spec) {
    const n = spec.size;
    const grid = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (spec.cut && CUT[spec.cut](r, c, n) ? { hole: true, id: -1, n: 1 } : null)));
    const rows = PP.shuffle([...Array(n).keys()]), cols = PP.shuffle([...Array(n).keys()]);
    const faces = PP.shuffle(BUDDIES);
    let id = -100;
    for (let i = 0; i < spec.buddies; i++) { // one per row and column; where the board is cut away, on another square of the row
      if (grid[rows[i]][cols[i]]) { const k = cols.findIndex((c, j) => j > i && !grid[rows[i]][c]); if (k > 0) [cols[i], cols[k]] = [cols[k], cols[i]]; else cols[i] = PP.pick([...Array(n).keys()].filter((c) => !grid[rows[i]][c])); }
      grid[rows[i]][cols[i]] = { id: id--, n: 1, buddy: faces[i % faces.length], ice: i < spec.ice ? 1 : 0 };
    }
    // some rows start partly filled, so the first pop comes quickly
    for (let i = 0; i < Math.ceil(spec.buddies / 2); i++) {
      const r = rows[i], c = cols[i] >= 2 ? cols[i] - 2 : cols[i] + 1;
      if (fits(grid, line(2), r, c)) put(grid, line(2), r, c, id--);
    }
    return grid;
  }

  // ---------- drawing ----------
  function block(g, x, y, s, colors, face, t) {
    const p = s * 0.04, r = s * 0.22, drawn = PP.art(g, 'block' + colors[0], x, y, s, s);
    if (!drawn) {
    g.fillStyle = colors[1]; PP.roundRect(g, x + p, y + p, s - p * 2, s - p * 2, r); g.fill();
    g.fillStyle = colors[0]; PP.roundRect(g, x + p, y + p, s - p * 2, s * 0.84, r); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; PP.roundRect(g, x + s * 0.16, y + s * 0.12, s * 0.42, s * 0.12, s * 0.06); g.fill();
    }
    if (!face) return;
    const shut = Math.sin(t * 1.4 + x) > 0.985;
    for (const d of [-1, 1]) {
      const ex = x + s * (0.5 + d * 0.17), ey = y + s * 0.42;
      g.fillStyle = 'rgba(255,90,130,.4)'; g.beginPath(); g.ellipse(x + s * (0.5 + d * 0.31), y + s * 0.6, s * 0.08, s * 0.05, 0, 0, 7); g.fill();
      g.fillStyle = '#21161f'; g.beginPath(); g.ellipse(ex, ey, s * 0.095, shut ? s * 0.015 : s * 0.13, 0, 0, 7); g.fill();
      if (!shut) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + s * 0.03, ey - s * 0.05, s * 0.037, 0, 7); g.arc(ex - s * 0.03, ey + s * 0.05, s * 0.018, 0, 7); g.fill(); }
    }
    g.strokeStyle = '#1d2b36'; g.lineWidth = Math.max(1.5, s * 0.05); g.lineCap = 'round';
    g.beginPath(); g.arc(x + s * 0.5, y + s * 0.58, s * 0.13, 0.3, Math.PI - 0.3); g.stroke();
  }
  function buddyCell(g, x, y, s, ch, t) {
    if (!PP.art(g, 'tile', x, y, s, s)) { g.fillStyle = '#fff'; PP.roundRect(g, x + s * 0.04, y + s * 0.04, s * 0.92, s * 0.92, s * 0.22); g.fill(); }
    PP.roundRect(g, x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88, s * 0.2); g.strokeStyle = '#ff5d8f'; g.lineWidth = Math.max(2, s * 0.05); g.stroke();
    PP.drawEmoji(g, ch, x + s / 2, y + s / 2 + Math.sin(t * 4 + x) * s * 0.03, s * 0.68);
  }
  PP.drawIce = iceOver;
  function drawShape(g, shape, x, y, s, t) {
    shape.forEach(([r, c], i) => block(g, x + c * s, y + r * s, s, COLORS[shape.length], i === 0, t));
  }
  const dims = (shape) => ({ h: Math.max(...shape.map((p) => p[0])) + 1, w: Math.max(...shape.map((p) => p[1])) + 1 });
  function badge(g, x, y, r, text, bg) {
    g.fillStyle = 'rgba(15,10,50,.3)'; g.beginPath(); g.arc(x, y + r * 0.22, r * 1.12, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * 1.16, 0, 7); g.fill();
    g.fillStyle = bg; g.beginPath(); g.arc(x, y, r * 0.94, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `700 ${r * 1.35}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, x, y + r * 0.08);
  }
  // The board: a thick toy tray. A cut board is built from its squares, so the rim follows the outline
  function drawBoard(g, grid, x, y, s) {
    const n = grid.length, cut = grid.some((row) => row.some((v) => v && v.hole)), m = Math.max(8, s * 0.2);
    if (!cut) PP.tray(g, x - m, y - m, s * n + 2 * m, s * n + 2 * m, s * 0.42, '#7a66f0', '#2f2873');
    else {
      const each = (fn) => grid.forEach((row, r) => row.forEach((v, c) => { if (!(v && v.hole)) fn(x + c * s, y + r * s); }));
      g.save(); g.shadowColor = 'rgba(20,16,60,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 9; g.fillStyle = '#4c3bb8'; each((a, b) => { PP.roundRect(g, a - m, b - m + 6, s + 2 * m, s + 2 * m, s * 0.36); g.fill(); }); g.restore();
      g.fillStyle = '#7a66f0'; each((a, b) => { PP.roundRect(g, a - m, b - m, s + 2 * m, s + 2 * m, s * 0.36); g.fill(); });
      g.fillStyle = '#2f2873'; each((a, b) => { PP.roundRect(g, a - 3, b - 3, s + 6, s + 6, s * 0.2); g.fill(); });
    }
    grid.forEach((row, r) => row.forEach((v, c) => {
      if (v && v.hole) return;
      const a = x + c * s + 2, b = y + r * s + 2, z = s - 4;
      g.fillStyle = 'rgba(0,0,20,.28)'; PP.roundRect(g, a, b, z, z, s * 0.2); g.fill();
      g.fillStyle = '#453b9c'; PP.roundRect(g, a, b + s * 0.05, z, z - s * 0.05, s * 0.2); g.fill();
    }));
  }
  function iceOver(g, x, y, s, t) { // a frozen square
    const m = s * 0.02, q = g.createLinearGradient(x, y, x + s, y + s); q.addColorStop(0, 'rgba(235,252,255,.92)'); q.addColorStop(0.45, 'rgba(130,214,255,.55)'); q.addColorStop(1, 'rgba(80,170,240,.75)');
    g.fillStyle = q; PP.roundRect(g, x + m, y + m, s - 2 * m, s - 2 * m, s * 0.2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = Math.max(2, s * 0.05); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = s * 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + s * 0.2, y + s * 0.42); g.lineTo(x + s * 0.42, y + s * 0.2); g.moveTo(x + s * 0.24, y + s * 0.6); g.lineTo(x + s * 0.34, y + s * 0.5); g.stroke();
    const k = (t * 0.7 + x * 0.01) % 2; if (k < 1) { g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 0.74, y + s * 0.26, s * 0.06, 0, 7); g.fill(); g.globalAlpha = 1; }
  }

  // ---------- the game ----------
  function start(stage, api) {
    const view = PP.fitCanvas(stage);
    const { g, c: canvas } = view;
    const spec = levelSpec(api.level), N = spec.size;
    let grid = newBoard(spec);
    let tray = deal(grid, spec).map((shape) => ({ shape, back: 1 }));
    let nextId = 1, left = spec.buddies, rescues = 0, t = 0, idle = 0, busy = false, done = false, raf = 0;
    const world = PP.worldOf('buddy-blocks', api.level), fx = PP.fx(), landed = new Map();
    let step = 0, drag = null, pops = [], fliers = [], sum = null, shake = 0, hint = null;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

    const intro = 'bl_go';
    PP.sayOnce(intro);
    hud();
    function hud() { api.mission({ emoji: '🐾', count: String(left) }); }

    function layout() {
      const { w, h } = view, top = 84, tall = h > w;
      const cell = Math.floor(tall ? Math.min((w - 16) / (N + 0.8), (h - top - 14) / (N + 0.8 + 3.2)) : Math.min((h - top - 14) / (N + 1), (w - 40) / (N + 0.8 + 5)));
      const bw = cell * N;
      const L = { cell, tall, bx: 0, by: top, slots: [], fit: null };
      if (tall) {
        L.bx = (w - bw - cell * 0.7) / 2;
        const ty = top + bw + cell * 0.8, th = h - ty - 8, sw = w / 3;
        L.fit = (d) => Math.min(cell * 0.95, (sw - 30) / d.w, (th - 24) / d.h);
        for (let i = 0; i < 3; i++) L.slots.push({ x: i * sw, y: ty, w: sw, h: th });
      } else {
        const tw = Math.min(cell * 5, w * 0.36);
        L.bx = (w - bw - cell * 0.8 - tw) / 2;
        const tx = L.bx + bw + cell * 0.8, sh = (h - top - 8) / 3;
        L.fit = (d) => Math.min(cell * 0.95, (tw - 30) / d.w, (sh - 18) / d.h);
        for (let i = 0; i < 3; i++) L.slots.push({ x: tx, y: top + i * sh, w: tw, h: sh });
      }
      return L;
    }

    // ----- dragging -----
    const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function onDown(e) {
      if (busy || done || drag) return;
      const p = at(e), L = layout();
      const i = L.slots.findIndex((s) => p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h);
      if (i < 0 || !tray[i]) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      idle = 0; hint = null;
      // a finger hides what is under it, so the block floats above
      drag = { i, id: e.pointerId, x: p.x, y: p.y, lift: e.pointerType === 'mouse' ? 0 : 1, spot: null };
      PP.sfx.tap();
      aim();
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const p = at(e); drag.x = p.x; drag.y = p.y; idle = 0;
      aim();
    }
    function dragOrigin(L) {
      const d = dims(tray[drag.i].shape);
      return { x: drag.x - d.w * L.cell / 2, y: drag.y - d.h * L.cell / 2 - drag.lift * L.cell * (0.9 + d.h / 2) };
    }
    function aim() {
      const L = layout(), o = dragOrigin(L), { shape } = tray[drag.i];
      const fr = (o.y - L.by) / L.cell, fc = (o.x - L.bx) / L.cell;
      drag.spot = null;
      let best = 1.0; // forgiving: snaps to the nearest place that fits, up to one square away
      for (let r = Math.floor(fr) - 1; r <= Math.ceil(fr) + 1; r++) for (let c = Math.floor(fc) - 1; c <= Math.ceil(fc) + 1; c++) {
        const d = Math.hypot(r - fr, c - fc);
        if (d < best && fits(grid, shape, r, c)) { best = d; drag.spot = { r, c }; }
      }
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const { i, spot } = drag;
      drag = null;
      if (spot && e.type === 'pointerup') drop(i, spot.r, spot.c);
      else if (tray[i]) { tray[i].back = 0; PP.sfx.whoosh(); }
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    // ----- rules -----
    function drop(i, r, c) {
      const { shape } = tray[i];
      if (busy || done || !fits(grid, shape, r, c)) return false;
      put(grid, shape, r, c, nextId++);
      for (const [dr, dc] of shape) landed.set((r + dr) * N + c + dc, t);
      const L = layout(); fx.dust(L.bx + (c + dims(shape).w / 2) * L.cell, L.by + (r + dims(shape).h) * L.cell, 6);
      tray[i] = null;
      idle = 0; hint = null;
      PP.sfx.pop();
      const lines = fullLines(grid);
      if (lines.length) blast(lines); else after();
      return true;
    }
    function blast(lines) {
      busy = true;
      const L = layout();
      const main = lines.find((l) => hasBuddy(grid, l)) || lines[0];
      const parts = sumOf(grid, main);
      sum = { parts, life: 2.5 };
      const seen = new Set();
      for (const l of lines) real(grid, l).forEach(([r, c], k) => {
        if (seen.has(r * N + c)) return;
        seen.add(r * N + c);
        const cell = grid[r][c];
        const px = L.bx + (c + 0.5) * L.cell, py = L.by + (r + 0.5) * L.cell;
        later(() => { fx.pop(px, py, cell.ice ? '#8fe0ff' : cell.buddy ? '#ff7da0' : COLORS[cell.n][0], cell.ice ? 12 : 7, L.cell / 60); if (cell.buddy && !cell.ice) fx.star(px, py, 7); }, k * 50);
        if (cell.ice) { PP.sfx.clang(1); return; }
        pops.push({ r, c, cell, wait: k * 0.05, life: 0.35 });
        if (cell.buddy) fliers.push({ ch: cell.buddy, x: L.bx + (c + 0.5) * L.cell, y: L.by + (r + 0.5) * L.cell, wait: k * 0.05, life: 1.3, s: L.cell });
        PP.sfx.up(k);
      });
      const freed = clearLines(grid, lines); left -= freed.length;
      hud();
      if (lines.length > 1) { shake = 0.4; PP.confetti(40); }
      later(() => { busy = false; PP.sfx.good(); after(); }, 550);
    }
    function after() {
      if (left <= 0) {
        done = true;
        const stars = rescues === 0 ? 3 : rescues <= 2 ? 2 : 1;
        later(() => api.win(stars, 'bl_win'), 900);
        return;
      }
      if (tray.every((p) => !p)) tray = deal(grid, spec).map((shape) => ({ shape, back: 0 }));
      if (!tray.some((p) => p && bestSpot(grid, p.shape))) makeRoom();
    }
    // Nothing fits: never "game over", Leo clears the blocks (buddies stay) and we go on
    function makeRoom() {
      busy = true; rescues++; PP.log.stuck();
      PP.sfx.nope();
      PP.sayOnce('bl_room');
      PP.toast(PP.t('room') + ' 💨');
      later(() => {
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const cell = grid[r][c];
          if (cell && !cell.buddy && !cell.hole) { pops.push({ r, c, cell, wait: c * 0.05, life: 0.35 }); grid[r][c] = null; }
        }
        PP.sfx.whoosh();
        busy = false;
        after();
      }, 1100);
    }
    function findHint() {
      let best = null;
      tray.forEach((p, i) => { const s = p && bestSpot(grid, p.shape); if (s && (!best || s.s > best.s)) best = { i, ...s }; });
      return best;
    }

    // ----- loop -----
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      t += dt; step = dt;
      if (!drag && !busy && !done) idle += dt;
      if (idle > 7 && !hint) hint = findHint();
      shake = Math.max(0, shake - dt);
      for (const p of tray) if (p) p.back = Math.min(1, p.back + dt * 5);
      for (const list of [pops, fliers]) for (const p of list) { if (p.wait > 0) p.wait -= dt; else p.life -= dt; }
      pops = pops.filter((p) => p.life > 0);
      fliers = fliers.filter((p) => p.life > 0);
      if (sum && (sum.life -= dt) <= 0) sum = null;
      draw();
      raf = requestAnimationFrame(frame);
    }

    function draw() {
      const { w, h } = view, L = layout(), s = L.cell;
      PP.world(g, world, w, h);
      g.save();
      if (shake) g.translate(Math.sin(t * 70) * shake * 14, 0);
      const X = (c) => L.bx + c * s, Y = (r) => L.by + r * s;
      drawBoard(g, grid, L.bx, L.by, s);
      const spot = drag && drag.spot, shape = drag && tray[drag.i].shape;
      let glow = [];
      if (spot) { const test = copy(grid); put(test, shape, spot.r, spot.c, -1); glow = fullLines(test); }
      const faces = new Set();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cell = grid[r][c];
        if (!cell || cell.hole) continue;
        if (cell.buddy) { buddyCell(g, X(c), Y(r), s, cell.buddy, cell.ice ? 0 : t); if (cell.ice) iceOver(g, X(c), Y(r), s, t); continue; }
        const k = Math.min(1, (t - (landed.get(r * N + c) ?? -9)) / 0.28), z = k < 1 ? s * (0.82 + 0.18 * PP.ease.back(k)) : s; // lands with a small bounce
        block(g, X(c) + (s - z) / 2, Y(r) + (s - z) / 2, z, COLORS[cell.n], !faces.has(cell.id), t); faces.add(cell.id);
      }
      for (const l of glow) for (const [r, c] of real(grid, l)) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.15 * Math.sin(t * 12)})`; PP.roundRect(g, X(c) + 1, Y(r) + 1, s - 2, s - 2, s * 0.2); g.fill(); }
      const ghost = (sh, r, c, a) => { g.globalAlpha = a; sh.forEach(([dr, dc]) => block(g, X(c + dc), Y(r + dr), s, COLORS[sh.length], false, t)); g.globalAlpha = 1; };
      if (spot) ghost(shape, spot.r, spot.c, 0.5);
      if (hint && tray[hint.i]) ghost(tray[hint.i].shape, hint.r, hint.c, 0.25 + 0.2 * Math.sin(t * 5));

      // how many more each buddy's line needs
      for (const l of allLines(N)) {
        if (!hasBuddy(grid, l)) continue;
        const cells = real(grid, l), need = cells.filter(([r, c]) => !grid[r][c]).length; if (cells.length < 2) continue;
        const x = l.row ? X(N) + s * 0.5 : X(l.at) + s / 2, y = l.row ? Y(l.at) + s / 2 : Y(N) + s * 0.5;
        badge(g, x, y, s * 0.27, String(need), need && need <= 5 ? COLORS[need][1] : '#5a568f');
      }
      for (const p of pops) {
        const k = p.wait > 0 ? 1 : p.life / 0.35, z = s * k;
        g.globalAlpha = Math.max(0, k);
        if (!p.cell.buddy) block(g, X(p.c) + (s - z) / 2, Y(p.r) + (s - z) / 2, Math.max(1, z), p.wait > 0 ? COLORS[p.cell.n] : ['#fff', '#ffe066'], false, t);
        g.globalAlpha = 1;
      }
      g.restore();

      // tray: the three blocks lie on a light shelf
      { const a = L.slots[0], b = L.slots[2], x = a.x + 6, y = a.y + (L.tall ? 16 : 4); PP.glass(g, x, y, b.x + b.w - 6 - x, b.y + b.h - 6 - y, 26, 0.32); }
      tray.forEach((p, i) => {
        if (!p) return;
        const sl = L.slots[i];
        const wig = hint && hint.i === i ? Math.sin(t * 9) * 5 : 0;
        if (drag && drag.i === i) return;
        const d = dims(p.shape), z = L.fit(d) * (0.7 + 0.3 * p.back);
        const x = sl.x + (sl.w - d.w * z) / 2 + wig, y = sl.y + (sl.h - d.h * z) / 2;
        drawShape(g, p.shape, x, y, z, t);
        badge(g, x + d.w * z + 2, y - 2, Math.max(11, Math.min(17, z * 0.32)), String(p.shape.length), '#1d2b36');
      });
      if (drag) { const o = dragOrigin(L); g.globalAlpha = 0.92; drawShape(g, shape, o.x, o.y, s, t); g.globalAlpha = 1; }

      for (const f of fliers) {
        const k = 1 - f.life / 1.3;
        g.globalAlpha = Math.min(1, f.life * 2);
        PP.drawEmoji(g, f.ch, f.x + Math.sin(k * 9) * 14, f.y - k * 150, f.s * (0.8 + k * 0.7));
        PP.drawEmoji(g, '💛', f.x + 26, f.y - k * 190, f.s * 0.35);
        g.globalAlpha = 1;
      }
      fx.draw(g, step);
      if (sum) drawSum(L);
    }
    // "3 + 2 = 5", each number in its block's colour
    function drawSum(L) {
      const bw = L.cell * N, items = [];
      sum.parts.forEach((n, i) => { if (i) items.push(['+', '#1d2b36']); items.push([String(n), (COLORS[n] || COLORS[5])[1]]); });
      items.push(['=', '#1d2b36'], [String(sum.parts.reduce((a, b) => a + b, 0)), '#e0336b']);
      let fs = Math.min(64, bw / 4.5);
      const width = () => { g.font = `700 ${fs}px Fredoka, sans-serif`; return items.reduce((a, [s]) => a + g.measureText(s).width + fs * 0.22, 0); };
      while (width() > bw * 0.9 && fs > 14) fs -= 2;
      const W = width(), cx = L.bx + bw / 2, cy = L.by + bw / 2;
      const pop = Math.max(0.01, PP.ease.back(Math.min(1, (2.5 - sum.life) * 3.4)));
      g.save(); g.globalAlpha = Math.min(1, sum.life * 3); g.translate(cx, cy); g.scale(pop, pop);
      PP.glass(g, -W / 2 - fs * 0.4, -fs * 0.8, W + fs * 0.8, fs * 1.6, fs * 0.5, 1);
      g.textAlign = 'left'; g.textBaseline = 'middle';
      let x = -W / 2 + fs * 0.11;
      for (const [s, col] of items) { g.fillStyle = col; g.fillText(s, x, fs * 0.06); x += g.measureText(s).width + fs * 0.22; }
      g.restore();
    }

    raf = requestAnimationFrame(frame);
    return {
      stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); view.destroy(); },
      repeat() { PP.say(intro); hint = findHint(); },
      _state: () => ({ grid, tray, left, rescues, busy, done, layout, findHint, drop, makeRoom, set: (gr, tr) => { grid = gr; tray = tr.map((shape) => shape && { shape, back: 1 }); } }), // for tests
    };
  }

  PP.games.push({
    id: 'buddy-blocks', card: (level) => (level % PP.GROUP ? null : levelSpec(level).card),
    colors: ['#6a5be0', '#4438a8'], start, stages: 200,
    _test: { STAGES, levelSpec, newBoard, deal, bestSpot, put, fullLines, clearLines, copy, fits, sumOf, real, CUT },
  });
  PP.blockColor = (n) => COLORS[n][1];
  PP.drawBlocks = (g, n, x, y, s, t, color = n) => { for (let i = 0; i < n; i++) block(g, x + i * s, y, s, COLORS[color], i === 0, t); };
})();
