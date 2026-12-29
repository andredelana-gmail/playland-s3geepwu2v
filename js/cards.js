// Lesson cards: a short spoken cartoon before a group of levels that brings something new.
(() => {
  const ease = (x) => { x = PP.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const COL = { plus: '#2a78c8', minus: '#c94545', times: '#7a45d0', div: '#1d8a56' };

  function ground(g, w, h, c1, c2) {
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    g.fillStyle = c2; g.beginPath(); g.ellipse(w / 2, h * 1.02, w * 0.75, h * 0.52, 0, 0, 7); g.fill();
  }
  function critters(g, n, x, y, r, t, from = 0) {
    const cols = ['#ffd23f', '#ff8a3d', '#ff5d8f', '#7ee0ad', '#6cc6ff', '#ffd23f'];
    for (let i = 0; i < n; i++) PP.critter(g, x + (i - (n - 1) / 2) * r * 2.3, y, r, cols[(i + from) % 6], t, i, false);
  }
  function words(g, items, x, y, size) { // items: [text, colour, visible 0..1]
    g.font = `700 ${size}px Fredoka, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center';
    const total = () => items.reduce((a, [s]) => a + g.measureText(s).width + size * 0.28, 0);
    if (total() > x * 1.9) { size *= x * 1.9 / total(); g.font = `700 ${size}px Fredoka, sans-serif`; } // always fits the card
    const gap = size * 0.28, ws = items.map(([s]) => g.measureText(s).width);
    let at = x - (ws.reduce((a, b) => a + b + gap, -gap)) / 2;
    items.forEach(([s, c, v = 1], i) => {
      if (v > 0) {
        g.save(); g.translate(at + ws[i] / 2, y); g.scale(0.4 + 0.6 * ease(v), 0.4 + 0.6 * ease(v)); g.globalAlpha = ease(v);
        g.lineWidth = size * 0.16; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.strokeText(s, 0, 0);
        g.fillStyle = c; g.fillText(s, 0, 0); g.restore();
      }
      at += ws[i] + gap;
    });
  }
  function sign(g, s, c, x, y, size, k) {
    const z = size * (1 + 0.08 * Math.sin(k * 30));
    g.fillStyle = c; g.beginPath(); g.arc(x, y, z * 0.62, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `700 ${z}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + z * 0.05);
  }
  // blocks filling a line: a + b = n
  const fill = (a, b) => (g, w, h, k, t) => {
    ground(g, w, h, '#6a5be0', '#4a3fb8');
    const n = a + b, s = Math.min((w - 30) / n, h * 0.3), x = (w - s * n) / 2, y = h * 0.3;
    g.fillStyle = '#2c2a72'; PP.roundRect(g, x - 6, y - 6, s * n + 12, s + 12, 14); g.fill();
    for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255,255,255,.14)'; PP.roundRect(g, x + i * s + 2, y + 2, s - 4, s - 4, s * 0.18); g.fill(); }
    const p1 = ease((k - 0.25) / 0.12), p2 = ease((k - 0.42) / 0.12);
    if (p1 > 0) PP.drawBlocks(g, a, x, y - (1 - p1) * h * 0.4, s, t);
    if (p2 > 0) PP.drawBlocks(g, b, x + a * s, y - (1 - p2) * h * 0.4, s, t);
    words(g, [[String(a), PP.blockColor(a), (k - 0.62) * 10], ['+', '#1d2b36', (k - 0.66) * 10], [String(b), PP.blockColor(b), (k - 0.7) * 10], ['=', '#1d2b36', (k - 0.78) * 10], [String(n), '#e0336b', (k - 0.84) * 10]], w / 2, h * 0.8, h * 0.24);
  };
  function tile(g, x, y, s, ch, col, size = 0.7) {
    g.fillStyle = '#d8c3a5'; PP.roundRect(g, x - s / 2, y - s / 2 + 6, s, s, s * 0.18); g.fill();
    g.fillStyle = '#fff'; PP.roundRect(g, x - s / 2, y - s / 2, s, s, s * 0.18); g.fill();
    if (col) { g.fillStyle = col; g.font = `700 ${s * size}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, x, y + s * 0.04); }
    else PP.drawEmoji(g, ch, x, y, s * 0.66);
  }

  // three cars side by side drive off one after the other, in the order of their signs
  const line = (signs) => (g, w, h, k, t) => {
    ground(g, w, h, '#bfeaff', '#7fd48b'); const s = Math.min(w * 0.17, h * 0.22);
    signs.forEach((sign, i) => { const y = h * (0.2 + 0.3 * [1, 0, 2][i]), p = PP.clamp((k - 0.34 - i * 0.19) / 0.17, 0, 1); g.fillStyle = 'rgba(80,95,115,.25)'; PP.roundRect(g, w * 0.04, y - s * 0.55, w * 0.92, s * 1.1, 14); g.fill(); PP.drawCar(g, w * 0.32 + p * p * w * 1.1, y, s * (p === 0 && k > 0.3 + i * 0.19 ? 1.08 : 1), { len: 2, col: [0, 1, 2][i], dir: 1, sign }, t); });
  };
  // three tiles that belong together: '#text', ':dots', 'picture' or 'picture*n'
  const three = (list, col, top) => (g, w, h, k, t) => {
    ground(g, w, h, '#ffe9a8', '#f7b35c'); const s = Math.min(w * 0.24, h * 0.42), near = ease((k - 0.68) / 0.12);
    list().forEach((it, i) => {
      const p = ease((k - 0.08 - i * 0.17) / 0.1); if (p <= 0) return;
      const x = w / 2 + (i - 1) * s * (1.25 - near * 0.2), y = h * (top ? 0.62 : 0.5) + Math.sin(t * 3 + i) * 4, z = s * (0.5 + 0.5 * p) * (1 + near * 0.05 * Math.sin(t * 9)), n = it[0] === ':' ? +it[1] : +(it.split('*')[1] || 0);
      if (it[0] === '#') tile(g, x, y, z, it.slice(1), col, it.length > 2 ? 0.42 : 0.7); else if (!n) tile(g, x, y, z, it);
      else { tile(g, x, y, z, ' ', col); for (let j = 0; j < n; j++) { const a = x + (j - (n - 1) / 2) * z * 0.27; if (it[0] === ':') { g.fillStyle = '#2f7de1'; g.beginPath(); g.arc(a, y, z * 0.1, 0, 7); g.fill(); } else PP.drawEmoji(g, it.split('*')[0], a, y, z * 0.28); } }
    });
    if (top) words(g, [[top, '#e8445a', k * 8]], w / 2, h * 0.2, h * 0.28);
  };

  // science: the pieces of a chain, one after the other, joined by arrows (sizes: by how big they are)
  const chain = (name, ids, [c1, c2], at, sizes) => (g, w, h, k, t) => {
    ground(g, w, h, c1, c2);
    const n = ids.length, rel = sizes || ids.map(() => 1), sum = rel.reduce((a, b) => a + b, 0);
    const base = sizes ? h * 0.5 : h * 0.8;
    if (!sizes) { // the one Leo is talking about, big
      const i = PP.clamp(Math.floor(k / 0.95 * n), 0, n - 1), p = ease((k - i / n * 0.95) / 0.06);
      PP.drawItem(g, PP.CHAINS[name][ids[i]], w / 2, h * 0.34 + Math.sin(t * 3) * 4, Math.min(h * 0.27, w * 0.24) * (0.5 + 0.5 * p), t);
    }
    const r = Math.min((w - 20) / (sum * 2 + (n - 1) * (sizes ? 0.25 : 0.8)), h * (sizes ? 0.42 : 0.15) / Math.max(...rel)), gap = r * (sizes ? 0.25 : 0.8);
    let x = (w - (sum * 2 * r + (n - 1) * gap)) / 2;
    ids.forEach((id, i) => {
      const from = at ? at[i] : i / n * 0.95, p = ease((k - from) / 0.08), q = rel[i] * r;
      if (i && p > 0 && !sizes) { g.fillStyle = '#1d2b36'; const a = x - gap / 2, z = gap * 0.32; g.beginPath(); g.moveTo(a + z, base); g.lineTo(a - z * 0.8, base - z * 1.1); g.lineTo(a - z * 0.8, base + z * 1.1); g.fill(); }
      if (p > 0) PP.drawItem(g, PP.CHAINS[name][id], x + q, base + Math.sin(t * 3 + i) * (sizes ? 4 : 2), q * (0.4 + 0.6 * p), t);
      x += q * 2 + gap;
    });
  };

  // each: say = what Leo says, draw(g, w, h, k, t): k runs 0..1 along with the voice
  const CARDS = {
    plus: { say: () => 'k_plus', draw(g, w, h, k, t) {
      ground(g, w, h, '#bfeaff', '#4cc77f');
      const r = Math.min(w / 14, h / 9), in3 = ease((k - 0.55) / 0.2);
      if (k > 0.33) critters(g, 2, w * 0.5 - r * 1.15, h * 0.42, r, t);
      if (k > 0.5) critters(g, 1, w * 0.5 + r * 2.3 + (1 - in3) * w * 0.4, h * 0.42, r, t, 2);
      if (k < 0.33) sign(g, '+', COL.plus, w / 2, h * 0.4, h * 0.36, k);
      else words(g, [['2', '#1d2b36', (k - 0.36) * 10], ['+', COL.plus, (k - 0.48) * 10], ['1', '#1d2b36', (k - 0.56) * 10], ['=', '#1d2b36', (k - 0.72) * 10], ['3', '#e0336b', (k - 0.82) * 10]], w / 2, h * 0.78, h * 0.26);
    } },
    minus: { say: () => 'k_minus', draw(g, w, h, k, t) {
      ground(g, w, h, '#ffe3d6', '#4cc77f');
      const r = Math.min(w / 15, h / 9), go = ease((k - 0.62) / 0.2);
      if (k < 0.36) return sign(g, '−', COL.minus, w / 2, h * 0.4, h * 0.36, k);
      critters(g, 3, w * 0.5 - r * 2.3, h * 0.42, r, t);
      g.globalAlpha = 1 - go; critters(g, 2, w * 0.5 + r * 3.45 + go * w * 0.4, h * 0.42, r, t, 3); g.globalAlpha = 1;
      words(g, [['5', '#1d2b36', (k - 0.4) * 10], ['−', COL.minus, (k - 0.58) * 10], ['2', '#1d2b36', (k - 0.62) * 10], ['=', '#1d2b36', (k - 0.8) * 10], ['3', '#e0336b', (k - 0.86) * 10]], w / 2, h * 0.78, h * 0.26);
    } },
    times: { say: () => 'k_times', draw(g, w, h, k, t) {
      ground(g, w, h, '#e9dcff', '#4cc77f');
      const r = Math.min(w / 19, h / 9);
      if (k < 0.3) return sign(g, '×', COL.times, w / 2, h * 0.4, h * 0.36, k);
      const two = ease((k - 0.68) / 0.12);
      for (const [x, v, f] of [[w * 0.26, 1, 0], [w * 0.74, two, 0]]) {
        g.globalAlpha = v; g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x, h * 0.42, r * 4.1, r * 2.2, 0, 0, 7); g.fill();
        critters(g, 3, x, h * 0.42, r, t, f); g.globalAlpha = 1;
      }
      words(g, [['3', '#1d2b36', (k - 0.4) * 10], ['×', COL.times, (k - 0.48) * 10], ['2', '#1d2b36', (k - 0.54) * 10], ['=', '#1d2b36', (k - 0.8) * 10], ['6', '#e0336b', (k - 0.88) * 10]], w / 2, h * 0.79, h * 0.25);
    } },
    zero: { say: () => 'k_zero', draw(g, w, h, k, t) {
      ground(g, w, h, '#fff3c9', '#4cc77f');
      const r = Math.min(w / 13, h / 9);
      if (k < 0.42) { // an empty wagon: nobody there
        words(g, [['0', '#e0336b']], w / 2, h * 0.32, h * 0.42);
        g.fillStyle = '#ff7a45'; PP.roundRect(g, w / 2 - r * 3, h * 0.62, r * 6, r * 1.1, r * 0.3); g.fill();
        g.fillStyle = '#3b2a20'; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * r * 2, h * 0.62 + r * 1.2, r * 0.45, 0, 7); g.fill(); }
        return;
      }
      critters(g, 3, w / 2, h * 0.42, r, t);
      words(g, [['3', '#1d2b36', (k - 0.44) * 10], ['+', COL.plus, (k - 0.58) * 10], ['0', '#1d2b36', (k - 0.64) * 10], ['=', '#1d2b36', (k - 0.76) * 10], ['3', '#e0336b', (k - 0.86) * 10]], w / 2, h * 0.78, h * 0.26);
    } },
    ten: { say: () => 'k_ten', draw(g, w, h, k, t) { // two rows of five seats
      ground(g, w, h, '#d5f0ff', '#4cc77f');
      const c = Math.min((w - 30) / 5, h * 0.26), x = w / 2 - c * 2.5, y = h * 0.07;
      for (let i = 0; i < 10; i++) {
        const cx = x + (i % 5 + 0.5) * c, cy = y + (Math.floor(i / 5) + 0.5) * c, p = i < 7 ? ease((k - 0.28 - i * 0.02) / 0.05) : ease((k - 0.66 - (i - 7) * 0.05) / 0.06);
        g.fillStyle = '#fff'; g.strokeStyle = i >= 7 && k > 0.55 && p < 1 ? '#c94545' : '#9cc3da'; g.lineWidth = 3; PP.roundRect(g, cx - c * 0.45, cy - c * 0.45, c * 0.9, c * 0.9, c * 0.2); g.fill(); g.stroke();
        if (p > 0) PP.critter(g, cx, cy + c * 0.04, c * 0.27 * p, i < 7 ? '#ffd23f' : '#ff5d8f', t, i, false);
      }
      words(g, [['7', '#1d2b36', (k - 0.4) * 10], ['+', COL.plus, (k - 0.66) * 10], ['3', '#e0336b', (k - 0.7) * 10], ['=', '#1d2b36', (k - 0.82) * 10], ['10', '#1d2b36', (k - 0.88) * 10]], w / 2, h * 0.8, h * 0.25);
    } },
    groups: { say: () => 'k_groups', draw(g, w, h, k, t) {
      ground(g, w, h, '#e9dcff', '#4cc77f');
      const r = Math.min(w / 32, h / 10);
      for (let i = 0; i < 5; i++) {
        const p = ease((k - 0.12 - i * 0.05) / 0.06), x = w * (0.1 + 0.2 * i), full = ease((k - 0.5 - i * 0.05) / 0.06);
        if (p <= 0) continue;
        g.globalAlpha = p; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x, h * 0.36, r * 2.9, r * 2.5, 0, 0, 7); g.fill(); g.globalAlpha = 1;
        if (full > 0) critters(g, 2, x, h * 0.36, r * full, t);
      }
      words(g, [['2', '#1d2b36', (k - 0.46) * 10], ['×', COL.times, (k - 0.6) * 10], ['5', '#1d2b36', (k - 0.66) * 10], ['=', '#1d2b36', (k - 0.8) * 10], ['10', '#e0336b', (k - 0.87) * 10]], w / 2, h * 0.79, h * 0.25);
    } },
    div: { say: () => 'k_div', draw(g, w, h, k, t) {
      ground(g, w, h, '#d5f5e3', '#4cc77f');
      const r = Math.min(w / 19, h / 9);
      if (k < 0.22) return sign(g, '÷', COL.div, w / 2, h * 0.4, h * 0.36, k);
      const apart = ease((k - 0.5) / 0.15), left = ease((k - 0.85) / 0.12);
      critters(g, 3, w * 0.5 - r * 3.45 - apart * r * 1.6, h * 0.42, r, t);
      g.globalAlpha = 1 - left * 0.75; critters(g, 3, w * 0.5 + r * 3.45 + apart * r * 1.6, h * 0.42, r, t, 3); g.globalAlpha = 1;
      if (apart > 0) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(w / 2, h * 0.24); g.lineTo(w / 2, h * (0.24 + 0.36 * apart)); g.stroke(); g.setLineDash([]); }
      words(g, [['6', '#1d2b36', (k - 0.3) * 10], ['÷', COL.div, (k - 0.38) * 10], ['2', '#1d2b36', (k - 0.44) * 10], ['=', '#1d2b36', (k - 0.62) * 10], ['3', '#e0336b', (k - 0.7) * 10]], w / 2, h * 0.79, h * 0.25);
    } },
    fit5: { say: () => 'k_fit5', draw: fill(3, 2) }, fit6: { say: () => 'k_fit6', draw: fill(4, 2) },
    fit7: { say: () => 'k_fit7', draw: fill(4, 3) }, fit8: { say: () => 'k_fit8', draw: fill(4, 4) },
    corner: { say: () => 'k_corner', draw(g, w, h, k, t) {
      ground(g, w, h, '#6a5be0', '#4a3fb8');
      const s = Math.min(h * 0.24, w * 0.16), x = w / 2 - s * 1.5, y = h / 2 - s * 1.5, d = (1 - ease(k / 0.25)) * h * 0.4;
      for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(20,16,80,.45)'; PP.roundRect(g, x + (i % 3) * s + 2, y + Math.floor(i / 3) * s + 2, s - 4, s - 4, s * 0.18); g.fill(); }
      const glow = 0.3 + 0.2 * Math.sin(t * 8);
      for (const [c, r] of [[0, 1], [0, 2], [1, 2]]) PP.drawBlocks(g, 1, x + c * s, y + r * s - d, s, t, 3);
      g.fillStyle = `rgba(255,255,255,${glow})`;
      if (k > 0.45 && k < 0.75) { PP.roundRect(g, x, y + 2 * s, s * 3, s, s * 0.2); g.fill(); }
      if (k > 0.7) { PP.roundRect(g, x, y, s, s * 3, s * 0.2); g.fill(); }
    } },
    queue: { say: () => 'k_queue', draw(g, w, h, k, t) {
      ground(g, w, h, '#bfeaff', '#7fd48b');
      const r = Math.min(w / 17, h / 11), s = Math.min(w * 0.2, h * 0.3), cols = [0, 0, 1, 1], inn = [0.5, 0.58, 0.8, 0.88];
      const cars = [[w * 0.28, 0], [w * 0.72, 1]];
      for (const [x, col] of cars) PP.drawCar(g, x, h * 0.72, s, { len: 2, col, dir: 1, driver: col ? '🐱' : '🐶' }, t);
      cols.forEach((col, i) => {
        const p = ease((k - inn[i]) / 0.08), gone = inn.filter((v) => k > v + 0.04).length;
        if (p >= 1) return;
        const x0 = w * 0.3 + (i - Math.min(gone, i)) * r * 2.6, x1 = cars[col][0];
        PP.critter(g, x0 + (x1 - x0) * p, h * 0.28 + (h * 0.44) * p - Math.sin(p * Math.PI) * h * 0.12, r, PP.CAR_COLORS[col][0], t * 0.5, i, false);
      });
    } },
    key: { say: () => 'k_key', draw(g, w, h, k, t) {
      ground(g, w, h, '#bfeaff', '#7fd48b');
      const s = Math.min(w * 0.2, h * 0.3), go = k > 0.62 ? Math.pow((k - 0.62) / 0.16, 2) * w * 0.8 : 0, open = k > 0.8, drive = k > 0.88 ? Math.pow((k - 0.88) / 0.12, 2) * w * 0.8 : 0;
      const shake = k < 0.45 ? Math.max(0, Math.sin(k * 40)) * Math.sin(t * 50) * 4 : 0;
      PP.drawCar(g, w * 0.5 + shake + drive, h * 0.33, s, { len: 2, col: 1, dir: 1, driver: '🐱', lock: !open }, t);
      PP.drawCar(g, w * 0.5 + go, h * 0.72, s, { len: 2, col: 2, dir: 1, driver: '🐶', key: true }, t);
    } },
    plant: { say: () => 'k_plant', draw: chain('plant', [0, 1, 3, 4, 5], ['#bfeaff', '#4cc77f']) },
    chick: { say: () => 'k_chick', draw: chain('chick', [3, 0, 1, 2, 3], ['#fff0c2', '#8fd66b']) },
    butterfly: { say: () => 'k_butterfly', draw: chain('butterfly', [3, 0, 1, 2, 3], ['#dff3ff', '#6cc070']) },
    size: { say: () => 'k_size', draw: chain('size', [0, 5, 6], ['#bfeaff', '#4cc77f'], [0.04, 0.52, 0.76], [0.45, 1.05, 1.5]) },
    planets: { say: () => 'k_planets', draw: chain('planets', [0, 4, 8, 9], ['#1c1f4d', '#4a3a8c'], [0.04, 0.42, 0.6, 0.8], [0.4, 0.65, 1.05, 1.5]) },
    // --- blocks: boards with a shape of their own, frozen animals ---
    fit9: { say: () => 'k_fit9', draw: fill(5, 4) }, fit10: { say: () => 'k_fit10', draw: fill(5, 5) },
    cut: { say: () => 'k_cut', draw(g, w, h, k, t) { // a heart: every line has its own length
      ground(g, w, h, '#6a5be0', '#4a3fb8');
      const rows = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'], s = Math.min(h * 0.135, w * 0.1), x = w / 2 - s * 3.5, y = h * 0.1, on = [1, 3, 4][Math.min(2, Math.floor(k * 3.2))];
      rows.forEach((row, r) => [...row].forEach((c, i) => { if (c !== 'x') return; g.fillStyle = r === on && k > 0.12 ? `rgba(255,225,90,${0.7 + 0.3 * Math.sin(t * 6)})` : 'rgba(20,16,80,.5)'; PP.roundRect(g, x + i * s + 1.5, y + r * s + 1.5, s - 3, s - 3, s * 0.2); g.fill(); }));
      const n = rows[on].replace(/\./g, '').length; if (k > 0.12) words(g, [[String(n), '#ffb400']], x + s * 7.9, y + (on + 0.5) * s, s * 1.5);
    } },
    ice: { say: () => 'k_ice', draw(g, w, h, k, t) { // the first line melts the ice, the second one frees the animal
      ground(g, w, h, '#bfe6ff', '#8fc6ee');
      const s = Math.min(w * 0.17, h * 0.3), x = w / 2 - s * 2, y = h * 0.34, frozen = k < 0.5, free = k > 0.85, fly = free ? ease((k - 0.85) / 0.15) : 0;
      g.fillStyle = '#2f2873'; PP.roundRect(g, x - 7, y - 7, s * 4 + 14, s + 14, 16); g.fill();
      const drop = frozen ? ease((k - 0.2) / 0.12) : ease((k - 0.62) / 0.12), gone = (k > 0.44 && frozen) || free; if (drop > 0 && !gone) PP.drawBlocks(g, 3, x, y - (1 - drop) * h * 0.4, s, t);
      PP.drawEmoji(g, '🐻', x + s * 3.5, y + s / 2 - fly * h * 0.4, s * (0.8 + fly * 0.4)); if (frozen) PP.drawIce(g, x + s * 3, y, s, t);
    } },
    // --- cars that leave in order ---
    order: { say: () => 'k_order', draw: line(['1', '2', '3']) }, back: { say: () => 'k_back', draw: line(['3', '2', '1']) }, two: { say: () => 'k_two', draw: line(['2', '4', '6']) },
    abc: { say: () => 'k_abc', draw: line(['A', 'B', 'C']) }, sums: { say: () => 'k_sums', draw: line(['1+1', '2+1', '2+2']) }, tens: { say: () => 'k_tens', draw: line(['10', '20', '30']) },
    threes: { say: () => 'k_threes', draw: line(['3', '6', '9']) }, fivecount: { say: () => 'k_fivecount', draw: line(['5', '10', '15']) }, lesscars: { say: () => 'k_lesscars', draw: line(['3−2', '4−2', '5−2']) },
    // --- tiles: what belongs together ---
    lpcolor: { say: () => 'k_lpcolor', draw: three(() => ['🍎', '🍓', '🌹'], '#e8445a') }, lpkind: { say: () => 'k_lpkind', draw: three(() => ['🐮', '🐷', '🐔'], '#1d8a56') },
    lpsame: { say: () => 'k_lpsame', draw: three(() => PP.games.find((x) => x.id === 'letter-pals')._test.SAME[PP.lang()].B, '#2f7de1', 'B') },
    lpnum: { say: () => 'k_lpnum', draw: three(() => ['#3', ':3', '🍎*3'], '#e8445a') }, lpsum: { say: () => 'k_lpsum', draw: three(() => ['#2+1', '#3', ':3'], '#e8445a') }, lpless: { say: () => 'k_lpless', draw: three(() => ['#5−2', '#3', ':3'], '#e8445a') },
    lpall: { say: () => 'k_lpall', draw(g, w, h, k, t) { [three(() => ['#A', '#a', PP.ABC[PP.lang()][0][1]], '#e8445a'), three(() => ['#2+1', '#3', ':3'], '#2f7de1'), three(() => ['🍎', '🍌', '🍇'], '#1d8a56')][Math.min(2, Math.floor(k * 3))](g, w, h, (k * 3) % 1, t); } },
    // --- more chains ---
    water: { say: () => 'k_water', draw: chain('water', [0, 1, 2, 3], ['#dff3ff', '#7fb8ea']) },
    frog: { say: () => 'k_frog', draw: chain('frog', [0, 1, 2, 3], ['#bfeaff', '#5cbf9a']) }, human: { say: () => 'k_human', draw: chain('human', [0, 1, 2, 3], ['#ffe9c9', '#ffb86b']) },
    moon: { say: () => 'k_moon', draw: chain('moon', [0, 1, 2, 3, 4], ['#1c1f4d', '#4a3a8c']) }, bread: { say: () => 'k_bread', draw: chain('bread', [0, 1, 2, 3], ['#fff0c2', '#f3c56b']) },
    shapes: { say: () => 'k_shapes', draw: chain('shapes', [0, 1, 2, 3], ['#e4dcff', '#a99cf2']) }, speed: { say: () => 'k_speed', draw: chain('speed', [0, 2, 4, 6], ['#bfeaff', '#4cc77f']) },
    double: { say: () => 'k_double', draw: chain('double', [0, 1, 2, 3], ['#ffe3d6', '#ffb08a']) }, fives: { say: () => 'k_fives', draw: chain('fives', [0, 1, 2, 3], ['#d5f0ff', '#7fc4f0']) }, grabc: { say: () => 'k_grabc', draw: chain('abc', [0, 1, 2, 3, 4], ['#ffe9a8', '#f7b35c']) },
    // --- sums ---
    three: { say: () => 'k_three', draw(g, w, h, k, t) { // two, two more, and one more
      ground(g, w, h, '#bfeaff', '#4cc77f'); const r = Math.min(w / 17, h / 9);
      [[2, 0.14, 0], [2, 0.34, 2], [1, 0.54, 4]].forEach(([n, at, c], i) => { const p = ease((k - at) / 0.1); if (p > 0) critters(g, n, w / 2 + (i - 0.8) * r * 5.4, h * 0.42 - (1 - p) * h * 0.4, r, t, c); });
      words(g, [['2', '#1d2b36', (k - 0.2) * 10], ['+', COL.plus, (k - 0.34) * 10], ['2', '#1d2b36', (k - 0.4) * 10], ['+', COL.plus, (k - 0.54) * 10], ['1', '#1d2b36', (k - 0.6) * 10], ['=', '#1d2b36', (k - 0.76) * 10], ['5', '#e0336b', (k - 0.84) * 10]], w / 2, h * 0.78, h * 0.25);
    } },
    teens: { say: () => 'k_teens', draw(g, w, h, k, t) { // a full ten and three more
      ground(g, w, h, '#d5f0ff', '#4cc77f'); const c = Math.min((w - 40) / 9.4, h * 0.21), x = w / 2 - c * 4.6, y = h * 0.12;
      g.fillStyle = '#fff'; PP.roundRect(g, x - 6, y - 6, c * 5 + 12, c * 2 + 12, 14); g.fill();
      for (let i = 0; i < 10; i++) if (k > 0.06 + i * 0.02) PP.critter(g, x + (i % 5 + 0.5) * c, y + (Math.floor(i / 5) + 0.54) * c, c * 0.29, '#ffd23f', t, i, false);
      for (let i = 0; i < 3; i++) { const p = ease((k - 0.42 - i * 0.05) / 0.08); if (p > 0) PP.critter(g, x + (6 + i * 1.15) * c + (1 - p) * w * 0.4, y + c * 1.1, c * 0.29, '#ff5d8f', t, i, false); }
      words(g, [['10', '#1d2b36', (k - 0.3) * 10], ['+', COL.plus, (k - 0.42) * 10], ['3', '#1d2b36', (k - 0.48) * 10], ['=', '#1d2b36', (k - 0.7) * 10], ['13', '#e0336b', (k - 0.78) * 10]], w / 2, h * 0.79, h * 0.25);
    } },
    three3: { say: () => 'k_three3', draw(g, w, h, k, t) { // three groups of four
      ground(g, w, h, '#e9dcff', '#4cc77f'); const r = Math.min(w / 34, h / 11);
      for (let i = 0; i < 3; i++) { const p = ease((k - 0.18 - i * 0.13) / 0.08); if (p <= 0) continue; const x = w * (0.18 + 0.32 * i); g.globalAlpha = p; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x, h * 0.38, r * 5.2, r * 2.7, 0, 0, 7); g.fill(); critters(g, 4, x, h * 0.38, r * p, t, i); g.globalAlpha = 1; }
      words(g, [['4', '#1d2b36', (k - 0.3) * 10], ['×', COL.times, (k - 0.56) * 10], ['3', '#1d2b36', (k - 0.6) * 10], ['=', '#1d2b36', (k - 0.76) * 10], ['12', '#e0336b', (k - 0.84) * 10]], w / 2, h * 0.79, h * 0.25);
    } },
    share: { say: () => 'k_share', draw(g, w, h, k, t) { // ten cookies on five plates
      ground(g, w, h, '#d5f5e3', '#4cc77f'); const n = Math.floor(PP.clamp((k - 0.28) / 0.4, 0, 1) * 10), z = Math.min(w * 0.17, h * 0.3), px = (i) => w * (0.12 + 0.19 * i);
      for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.ellipse(px(i), h * 0.55, z * 0.5, z * 0.19, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(px(i), h * 0.53, z * 0.5, z * 0.19, 0, 0, 7); g.fill(); }
      for (let i = 9; i >= 0; i--) { if (i < n) PP.drawEmoji(g, '🍪', px(i % 5) + (i < 5 ? -1 : 1) * z * 0.17, h * 0.49 - (i < 5 ? 0 : z * 0.05), z * 0.38); else PP.drawEmoji(g, '🍪', w * (0.14 + 0.08 * i), h * 0.17, z * 0.38); }
      words(g, [['10', '#1d2b36', (k - 0.12) * 10], ['÷', COL.div, (k - 0.24) * 10], ['5', '#1d2b36', (k - 0.3) * 10], ['=', '#1d2b36', (k - 0.72) * 10], ['2', '#e0336b', (k - 0.8) * 10]], w / 2, h * 0.8, h * 0.24);
    } },
    letters: { say: () => 'k_letters', draw(g, w, h, k, t) {
      ground(g, w, h, '#ffe9a8', '#f7b35c');
      const cols = ['#e8445a', '#2f7de1', '#1d8a56', '#a66cff', '#d9700a'], s = Math.min(w / 6.2, h * 0.4);
      PP.ABC[PP.lang()].slice(0, 5).forEach(([L], i) => { if (k > i * 0.1) tile(g, w / 2 + (i - 2) * s * 1.15, h * 0.5 + Math.sin(t * 3 + i) * 8, s, L, cols[i]); });
    } },
    case: { say: () => 'k_case', draw(g, w, h, k, t) {
      ground(g, w, h, '#ffe9a8', '#f7b35c');
      const L = PP.ABC[PP.lang()][k < 0.55 ? 0 : 1][0], near = ease((k - 0.55) / 0.3), s = Math.min(w * 0.3, h * 0.52);
      tile(g, w / 2 - s * (0.95 - near * 0.4), h * 0.5, s * (1 + 0.04 * Math.sin(t * 5)), L, '#e8445a');
      if (k > 0.3) tile(g, w / 2 + s * (0.95 - near * 0.4), h * 0.5, s * 0.8 * (1 + 0.04 * Math.cos(t * 5)), L.toLowerCase(), '#2f7de1');
    } },
    sound: { say: () => ['k_sound', ...PP.ABC[PP.lang()].slice(0, 2).flatMap(([L]) => ['l_' + L, 'isfor', 'w_' + L])], draw(g, w, h, k, t) { sounds(g, w, h, k, t, PP.ABC[PP.lang()].slice(0, 2), 0.5); } },
    more: { say: () => 'k_more', min: 6, draw(g, w, h, k, t) { sounds(g, w, h, k, t, fresh(), 0.25); } },
  };
  const fresh = () => PP.ABC[PP.lang()].slice(12, 15);
  function sounds(g, w, h, k, t, list, from) { // one letter after the other, with its picture
    ground(g, w, h, '#ffe9a8', '#f7b35c');
    const i = PP.clamp(Math.floor((k - from) / (1 - from) * list.length), 0, list.length - 1), [L, pic] = list[i];
    const s = Math.min(w * 0.25, h * 0.46);
    tile(g, w / 2 - s * 1.12, h * 0.5, s, L, '#e8445a'); tile(g, w / 2, h * 0.5, s, L.toLowerCase(), '#2f7de1');
    tile(g, w / 2 + s * 1.12, h * 0.5 + Math.sin(t * 6) * 5, s, pic);
  }

  let stop = null;
  PP.showCard = (id, done) => {
    const card = CARDS[id], box = document.getElementById('lesson'), stage = document.getElementById('lesson-stage');
    if (stop) stop();
    box.hidden = false;
    const view = PP.fitCanvas(stage);
    let t0 = performance.now(), raf = 0;
    const begin = () => { t0 = performance.now(); PP.say(card.say()); };
    const frame = (now) => {
      const t = (now - t0) / 1000, len = Math.max(card.min || 3, PP.sayTime(card.say()));
      view.g.clearRect(0, 0, view.w, view.h);
      card.draw(view.g, view.w, view.h, PP.clamp(t / len, 0, 1), t);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    begin();
    stop = () => { cancelAnimationFrame(raf); view.destroy(); box.hidden = true; stop = null; };
    document.getElementById('lesson-again').onclick = () => { PP.sfx.tap(); begin(); };
    document.getElementById('lesson-go').onclick = () => { PP.sfx.tap(); PP.hush(); stop(); done(); };
  };
  PP.closeCard = () => { if (stop) stop(); };
  PP.CARDS = CARDS;
})();
