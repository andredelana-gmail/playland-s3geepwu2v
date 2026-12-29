// Rescue Show: a quiz on a stage. Somebody is in a silly kind of trouble; every right answer helps them out,
// every wrong one makes it worse. Nobody ever loses: when it goes wrong for good, Leo pulls them out and it goes on.
// Right answers at the first try also earn coins (js/coins.js).
// Questions: games/quiz.js. The same show runs the expeditions of the workshop (PP.trip), with mixed questions.
(() => {
  const HEROES = ['🐹', '🐰', '🐼', '🐨', '🦊', '🐸', '🐷', '🐵', '🐥', '🐯', '🐱', '🐶'];
  const SCENES = ['balloon', 'sea', 'dino', 'pot', 'space'];
  const WORLD = { balloon: 'lava', sea: 'beach', dino: 'jungle', pot: 'cave', space: 'space' };
  const ZOO = '🐘 🦒 🐢 🐙 🦆 🐊 🐌 🦋 🦀 🐧 🐴 🐇 🦘 🐬 🦖 🐪'.split(' '), CLOSE = '🍓 🍉 🍕 🐞 🦓 🐸 🌻 🍍 🐝 🦋 🍄 🌈'.split(' ');
  const { FACTS } = PP;

  // ---------- questions (no drawing) ----------
  function levelSpec(level) {
    const w = PP.wave(level, 25);
    return { ...PP.quiz.levelSpec(level), d: w.d, group: w.stage, goal: PP.clamp(4 + Math.round(w.d * 2) + (w.stage > 1 ? 1 : 0), 4, 7), scene: SCENES[(level + Math.floor(level / PP.GROUP)) % SCENES.length], hero: HEROES[(level * 5 + Math.floor(level / PP.GROUP)) % HEROES.length] };
  }
  const some = (list, n) => PP.shuffle([...new Set(list)]).slice(0, n);
  const opts = (right, wrong, n) => PP.shuffle([{ v: right, ok: true }, ...some(wrong.filter((x) => x !== right), n - 1).map((v) => ({ v }))]);
  const near = (n, lo = 0) => [n - 2, n - 1, n + 1, n + 2, n + 3].filter((v) => v >= lo).map(String);
  const make = { // each gives { key, prompt, kind, options }
    fact: (n, f, last) => { const r = PP.pick(f.right.length > 1 ? f.right.filter((x) => x !== last) : f.right); return { key: 'shq_' + f.id, why: 'shw_' + f.id, id: f.id, options: opts(r, f.wrong, n) }; },
    shadow: (n) => { const r = PP.pick(ZOO); return { key: 'shq_shadow', prompt: r, kind: 'shadow', options: opts(r, ZOO, n) }; },
    zoom: (n) => { const r = PP.pick(CLOSE); return { key: 'shq_zoom', prompt: r, kind: 'zoom', options: opts(r, CLOSE, n) }; },
    sum: (n, max) => { const t = PP.randi(3, max), a = PP.randi(1, t - 1), p = PP.pick(['🍎', '⭐', '🐥', '🍓']); return { key: 'shq_sum', prompt: max > 10 ? `${a} + ${t - a}` : `${p.repeat(a)} + ${p.repeat(t - a)}`, kind: max > 10 ? 'big' : 'row', options: opts(String(t), near(t, 1), n) }; },
    less: (n, max) => { const t = PP.randi(4, max), b = PP.randi(1, t - 1); return { key: 'shq_less', prompt: `${t} − ${b}`, kind: 'big', options: opts(String(t - b), near(t - b), n) }; },
    letter: (n) => { const abc = PP.ABC[PP.lang()].slice(0, 18), r = PP.pick(abc); return { key: 'shq_letter', prompt: r[0], kind: 'big', options: opts(r[1], abc.filter((e) => e[0] !== r[0]).map((e) => e[1]), n) }; },
    next: (n, max) => {
      if (Math.random() < 0.4) { const s = PP.pick(max > 10 ? [2, 3, 5] : [1, 2]), a = PP.randi(1, 4); return { key: 'shq_next', prompt: [0, 1, 2].map((i) => a + i * s).join('  ') + '  ?', kind: 'big', options: opts(String(a + 3 * s), near(a + 3 * s), n) }; }
      const [a, b, c, d] = some(['🔴', '🔵', '🟢', '🟡', '🌙', '⭐', '🍎', '🐥'], 4), [pat, r] = PP.pick([[[a, b, a, b, a], b], [[a, a, b, a, a], b], [[a, b, c, a, b], c], [[a, b, b, a, b], b]]);
      return { key: 'shq_next', prompt: pat.join('') + '❓', kind: 'row', options: opts(r, [a, b, c, d], n) };
    },
    more: (n, max) => { const p = PP.pick(['🍓', '🐞', '⭐', '🐟']), m = Math.min(9, PP.randi(4, max)), low = some([1, 2, 3, 4, 5, 6, 7, 8].filter((v) => v < m), n - 1); return { key: 'shq_more', options: PP.shuffle([m, ...low].map((v) => ({ v: p.repeat(v), ok: v === m, many: true }))) }; },
  };
  // The mixed questions of an expedition
  function tripAsker(spec, tripNo) {
    const last = {}, again = [];
    let i = -1, bag = [];
    const from = (list, tag) => { let l = list.filter((f) => !bag.includes(tag + f.id)); if (!l.length) { bag = bag.filter((b) => b[0] !== tag); l = list; } const f = PP.pick(l); bag.push(tag + f.id); return f; };
    const fact = (f) => { const q = make.fact(spec.choices, f, last[f.id]); last[f.id] = q.options.find((o) => o.ok).v; return q; };
    return {
      back: (q) => { const f = FACTS.find((x) => x.id === q.id); if (f) again.push(f); }, // a wrong one comes back
      next(retry) {
        if (retry && again.length) return fact(again.shift());
        i++; const n = spec.choices, max = Math.min(20, 6 + tripNo * 2);
        { const k = ['fact', 'sum', 'letter', 'next', 'shadow', 'fact', 'less', 'more', 'zoom'][(i + tripNo) % 9]; return k === 'fact' ? fact(from(FACTS.slice(0, 12 + tripNo * 4), 'o')) : make[k](n, max); }
      },
    };
  }

  // ---------- drawing ----------
  const mix = (a, b, k) => a + (b - a) * k;
  const tall = (name) => (PP.PROPS[name] ? PP.PROPS[name][3] : 256);
  const prop = (g, name, x, y, h, turn) => PP.prop(g, name, x, y, h * 256 / tall(name), turn); // exactly this tall
  // Whoever is in trouble: the face, little arms that wave, and what they feel
  function hero(g, S, x, y, r, { sx = 1, sy = 1, turn = 0, arms = true } = {}) {
    const fear = S.phase === 'saved' ? 0 : S.danger, shake = S.shock > 0 ? Math.sin(S.t * 60) * r * 0.09 : 0, hop = S.cheer > 0 || S.phase === 'saved' ? Math.abs(Math.sin(S.t * 9)) * r * 0.4 : 0;
    g.save(); g.translate(x + shake, y - hop); g.rotate(turn); g.scale(sx, sy);
    if (arms) { g.strokeStyle = '#8a5a3a'; g.lineWidth = r * 0.17; g.lineCap = 'round'; for (const s of [-1, 1]) { const a = (fear > 0.3 || hop ? -0.9 : 0.35) + Math.sin(S.t * (6 + fear * 9) + s) * 0.35; g.beginPath(); g.moveTo(s * r * 0.75, r * 0.25); g.lineTo(s * r * (0.8 + 0.6 * Math.cos(a)), r * (0.25 + 0.6 * Math.sin(a))); g.stroke(); } }
    PP.drawEmoji(g, S.hero, 0, 0, r * 1.9);
    if (fear > 0.25) for (const s of [-1, 1]) { const k = (S.t * 1.6 + (s > 0 ? 0.5 : 0)) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#6cc6ff'; g.beginPath(); g.ellipse(s * r * (0.9 + k * 0.5), -r * (0.6 + 0.4 * Math.sin(k * 3)), r * 0.09, r * 0.15, s * 0.5, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.restore();
    const say = S.phase === 'saved' ? '🎉' : S.shock > 0 ? '😱' : S.cheer > 0 ? '😄' : null;
    if (say) { const q = r * 0.62, a = x + r * 1.35, b = y - r * 1.3 - hop; g.fillStyle = '#fff'; g.beginPath(); g.arc(a, b, q, 0, 7); g.fill(); g.beginPath(); g.moveTo(a - q * 0.8, b + q * 0.3); g.lineTo(a - q * 1.3, b + q * 1.1); g.lineTo(a - q * 0.2, b + q * 0.95); g.fill(); PP.drawEmoji(g, say, a, b, q * 1.25); }
  }
  function waves(g, x, y, w, h, t, top, low, size = 9) {
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, top); q.addColorStop(1, low); g.fillStyle = q;
    g.beginPath(); g.moveTo(x, y + h); for (let i = 0; i <= 24; i++) g.lineTo(x + w * i / 24, y + Math.sin(i * 0.9 + t * 2) * size * 0.5 + Math.sin(i * 0.43 - t * 1.3) * size * 0.5); g.lineTo(x + w, y + h); g.fill();
  }
  const DRAW = {
    // Balloons over a volcano, and somebody down there is hungry
    balloon(g, B, S) {
      const r = B.u * 0.115, x = B.x + B.w * 0.5 + Math.sin(S.t * 1.1) * B.w * 0.03, y0 = B.y + B.h * 0.7, y1 = B.y + B.h * 0.34, y = mix(y0, y1, S.p) + S.danger * B.h * 0.09 + S.fall * B.h * 0.45, n = 1 + S.safe + (S.phase === 'saved' ? 1 : 0), ly = B.y + B.h * (0.9 - S.danger * 0.06);
      const m = B.u * (0.15 + 0.07 * S.danger); PP.art(g, `monster#e8604c:${S.danger > 0.3 || S.shock > 0 ? 'open' : 'smile'}`, x - m * 1.6, ly - m * (1.5 + 0.5 * S.danger) + Math.sin(S.t * 2) * 5, m * 3.2, m * 3.2);
      waves(g, B.x, ly, B.w, B.bottom - ly, S.t, '#ffb52e', '#e8431f', 12);
      for (let i = 0; i < 6; i++) { const k = (S.t * 0.5 + i * 0.37) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(B.x + B.w * ((i * 0.23 + 0.08) % 1), ly + 26 - k * 46, 4 + 7 * k, 0, 7); g.fill(); } g.globalAlpha = 1;
      const by = y - r * 1.9; for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : (i / (n - 1) - 0.5) * Math.min(1.9, n * 0.36), far = r * (1.55 + (i % 2) * 0.75), bx = x + Math.sin(a) * far * 1.25, yy = by - Math.cos(a) * far * 0.75; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + r * 0.1); g.lineTo(bx, yy); g.stroke(); prop(g, 'balloon' + (i % 6 + 1), bx, yy + r * 0.35, r * 1.75, a * 0.35 + Math.sin(S.t * 2 + i) * 0.05); }
      prop(g, 'basket1', x, y + r * 1.75, r * 1.5); hero(g, S, x, y, r * 0.95);
      if (S.shock > 0 && !S.fall) { const k = 1 - S.shock / 1.2; PP.drawEmoji(g, '🐦', B.x + B.w * k, by - r * 1.3 - Math.sin(k * 3) * 16, r * 1.1); }
    },
    // A bridge of planks to the island. The octopus collects planks
    sea(g, B, S) {
      const y = B.y + B.h * 0.66, r = B.u * 0.1, x0 = B.x + B.w * 0.1, x1 = B.x + B.w * 0.78, step = (x1 - x0) / S.goal, up = S.danger * B.h * 0.09;
      waves(g, B.x, y - B.h * 0.03 - up * 0.4, B.w, B.bottom - y + B.h, S.t, '#7fe0f5', '#1d8fd0', 9);
      prop(g, 'island1', B.x + B.w * 0.88, y + B.h * 0.1, Math.min(B.h * 0.62, B.w * 0.42));
      for (let i = 0; i <= S.safe; i++) { const a = x0 + i * step, dy = Math.sin(S.t * 2 + i) * 3, k = i === S.safe ? PP.clamp(1 - S.cheer / 1.1 + 0.2, 0, 1) : 1; g.save(); g.translate(a, y + dy - (1 - k) * B.h * 0.3); g.rotate(i === 0 ? 0 : Math.sin(i * 7) * 0.05 + (1 - k)); g.fillStyle = '#7a4322'; PP.roundRect(g, -step * 0.47, 0, step * 0.94, r * 0.42, 6); g.fill(); g.fillStyle = '#c98148'; PP.roundRect(g, -step * 0.47, -r * 0.1, step * 0.94, r * 0.36, 6); g.fill(); g.strokeStyle = 'rgba(90,45,15,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-step * 0.3, r * 0.06); g.lineTo(step * 0.26, r * 0.06); g.stroke(); g.restore(); }
      const hx = mix(x0, x1 + (S.phase === 'saved' ? B.w * 0.08 : 0), S.p), sink = S.fall * B.h * 0.3; hero(g, S, hx, y - r * 0.92 + Math.sin(S.t * 2) * 3 + sink, r);
      waves(g, B.x, y + B.h * 0.1 - up, B.w, B.bottom - y, S.t + 2, 'rgba(90,205,240,.85)', '#1b7fc4', 9);
      const o = B.u * (0.2 + 0.06 * S.danger), ox = mix(B.x + B.w * 0.5, hx + step * 0.7, S.danger), oy = y + B.h * 0.24 - S.danger * B.h * 0.12 - (S.shock > 0 ? Math.sin(Math.min(1, S.shock) * 3.14) * B.h * 0.12 : 0); PP.drawEmoji(g, S.hero === '🐙' ? '🦑' : '🐙', ox, oy, o); if (S.shock > 0) prop(g, 'plank1', ox, oy - o * 0.42, o * 0.13, Math.sin(S.t * 9) * 0.3);
    },
    // Tiptoe across a sleeping dinosaur. It wakes up one eye at a time
    dino(g, B, S) {
      const base = B.y + B.h * 0.93, cx = B.x + B.w * 0.52, W = B.w * 0.36, H = Math.min(B.h * 0.42, W * 0.95) + Math.sin(S.t * 1.5) * 4, r = B.u * 0.095, awake = S.fall ? 1 : S.danger;
      g.fillStyle = 'rgba(10,30,20,.3)'; g.beginPath(); g.ellipse(cx, base + 4, W * 1.45, B.h * 0.06, 0, 0, 7); g.fill();
      const skin = g.createLinearGradient(0, base - H, 0, base); skin.addColorStop(0, '#ffb07a'); skin.addColorStop(0.5, '#f0803c'); skin.addColorStop(1, '#c2551c');
      g.fillStyle = '#7a55d6'; for (let i = 0; i < 7; i++) { const a = Math.PI * (0.84 - i * 0.113), px = cx + Math.cos(a) * W, py = base - Math.sin(a) * H; g.beginPath(); g.moveTo(px - r * 0.45, py + 6); g.lineTo(px, py - r * 0.55); g.lineTo(px + r * 0.45, py + 6); g.fill(); }
      g.fillStyle = skin; g.beginPath(); g.moveTo(cx + W * 0.7, base); g.quadraticCurveTo(cx + W * 1.55, base + 4, cx + W * 1.5, base - H * 0.36); g.quadraticCurveTo(cx + W * 1.2, base - H * 0.1, cx + W * 0.8, base - H * 0.5); g.fill(); // tail
      g.beginPath(); g.ellipse(cx, base, W, H, 0, Math.PI, 0); g.fill();
      const hx = cx - W * 1.02, hy = base - B.u * 0.13 - awake * B.h * 0.08, hr = B.u * 0.15; g.beginPath(); g.ellipse(hx, hy, hr * 1.25, hr * 0.95, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(hx - hr * 0.6, hy + hr * 0.25, hr * 0.95, hr * 0.62, 0, 0, 7); g.fill();
      g.fillStyle = '#8a3a10'; g.beginPath(); g.arc(hx - hr * 1.2, hy + hr * 0.02, hr * 0.08, 0, 7); g.arc(hx - hr * 0.9, hy - hr * 0.05, hr * 0.08, 0, 7); g.fill();
      g.strokeStyle = '#8a3a10'; g.lineWidth = hr * 0.08; g.lineCap = 'round'; g.beginPath(); g.arc(hx - hr * 0.7, hy + hr * 0.3, hr * 0.5, 0.35, 2.2); g.stroke();
      const open = awake < 0.15 ? 0 : awake; if (open) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(hx, hy - hr * 0.35, hr * 0.3, hr * 0.3 * open, 0, 0, 7); g.fill(); g.fillStyle = '#1d2b36'; g.beginPath(); g.ellipse(hx + hr * 0.1, hy - hr * 0.35, hr * 0.14, hr * 0.2 * open, 0, 0, 7); g.fill(); } else { g.beginPath(); g.arc(hx, hy - hr * 0.42, hr * 0.26, 0.3, 2.8); g.stroke(); }
      if (awake < 0.4 && S.phase !== 'saved') for (let i = 0; i < 3; i++) { const k = (S.t * 0.35 + i / 3) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#fff'; g.font = `700 ${hr * (0.35 + k * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillText('z', hx - hr * 0.4 - k * hr * 0.9, hy - hr * (1 + k * 1.6)); g.globalAlpha = 1; }
      prop(g, 'house1', B.x + B.w * 0.93, base + 6, Math.min(B.h * 0.42, B.w * 0.34));
      const a = Math.PI * mix(0.86, 0.1, S.p), gone = S.phase === 'saved', X = cx + Math.cos(a) * W * 1.02, Y = base - Math.sin(a) * H - r * 1.3 - S.fall * B.h * 0.3; hero(g, S, X, Y, r, { turn: S.fall * 9 });
      if (S.shock > 0 && !gone) PP.drawEmoji(g, '🦆', X - r, Y + r * 1.4, r * 1.1);
      if (S.fall) PP.drawEmoji(g, '💕', hx, hy - hr * 1.5, hr * 0.8);
    },
    // A bath that gets hotter: ice cools it down, the chef brings carrots
    pot(g, B, S) {
      const cx = B.x + B.w * 0.5, base = B.y + B.h * 0.9, H = Math.min(B.h * 0.56, B.w * 0.5), W = H * 1.12, r = H * 0.27, heat = PP.clamp(0.55 - S.p * 0.55 + S.danger * 0.45, 0, 1), top = base - H * 0.94;
      for (let i = 0; i < 5; i++) { const f = H * (0.16 + heat * 0.3) * (1 + 0.15 * Math.sin(S.t * 11 + i * 2)); if (heat > 0.06) PP.drawEmoji(g, '🔥', cx + (i - 2) * W * 0.2, base + H * 0.05 - f * 0.3, f); }
      const jump = S.fall ? -Math.sin(S.fall * Math.PI) * B.h * 0.45 : S.phase === 'saved' ? -H * 0.32 : 0; hero(g, S, cx, top - r * 0.35 + Math.sin(S.t * 3) * 4 + jump, r, { turn: S.fall * 12.5 });
      if (!prop(g, 'cauldron1', cx, base, H)) { g.fillStyle = '#3b3560'; g.beginPath(); g.ellipse(cx, base - H * 0.45, W / 2, H * 0.45, 0, 0, 7); g.fill(); }
      const soup = heat > 0.5 ? '#ff9a4a' : heat > 0.2 ? '#7fd6c0' : '#a8e6ff'; g.globalAlpha = 0.9; g.fillStyle = soup; for (let i = 0; i < 7; i++) { const k = (S.t * (0.4 + heat) + i * 0.31) % 1; g.beginPath(); g.arc(cx + ((i * 0.37) % 1 - 0.5) * W * 0.66, top + H * 0.1 - k * H * 0.16, H * 0.03 * (1 + k), 0, 7); g.fill(); } g.globalAlpha = 1;
      for (let i = 0; i < S.safe; i++) PP.drawEmoji(g, '🧊', cx + (i - (S.safe - 1) / 2) * W * 0.15, top + H * 0.08 + Math.sin(S.t * 2.4 + i) * 3, H * 0.15);
      const m = H * 0.34, mx = B.x + B.w * 0.87, my = base - m * 0.9; PP.art(g, `monster#8e5bd6:${S.shock > 0 || S.fall ? 'open' : 'smile'}`, mx - m * 1.35, my - m * 1.6 + Math.sin(S.t * 3) * 4, m * 2.7, m * 2.7);
      g.fillStyle = '#fff'; const ty = my - m * 1.25 + Math.sin(S.t * 3) * 4; for (const s of [-0.36, 0, 0.36]) { g.beginPath(); g.arc(mx + s * m, ty - m * 0.3 - (s ? 0 : m * 0.12), m * 0.3, 0, 7); g.fill(); } PP.roundRect(g, mx - m * 0.45, ty - m * 0.25, m * 0.9, m * 0.4, m * 0.08); g.fill();
      if (S.shock > 0) { const k = 1 - S.shock / 1.2; PP.drawEmoji(g, S.wrong % 2 ? '🥕' : '🧅', mix(mx, cx, k), mix(my, top, k) - Math.sin(k * 3.14) * H * 0.5, H * 0.24); }
      if (S.cheer > 0) { const k = 1 - S.cheer / 1.1; if (k < 0.6) PP.drawEmoji(g, '🧊', cx, mix(B.y, top, k / 0.6), H * 0.26); }
      const tx = B.x + B.w * 0.09, th = B.h * 0.5, yy = base - th; g.fillStyle = '#fff'; PP.roundRect(g, tx - 11, yy, 22, th - 8, 11); g.fill(); g.beginPath(); g.arc(tx, base - 6, 18, 0, 7); g.fill(); g.fillStyle = heat > 0.5 ? '#ff4d3d' : heat > 0.2 ? '#ff9a3d' : '#3fb6ff'; g.beginPath(); g.arc(tx, base - 6, 13, 0, 7); g.fill(); PP.roundRect(g, tx - 6, mix(base - 20, yy + 6, heat), 12, Math.max(8, mix(12, th - 14, heat)), 6); g.fill();
    },
    // A black hole that turns everybody into spaghetti
    space(g, B, S) {
      const hx = B.x + B.w * 0.16, hy = B.y + B.h * 0.7, R = B.u * (0.14 + 0.06 * S.danger), r = B.u * 0.1;
      for (let i = 5; i > 0; i--) { g.save(); g.translate(hx, hy); g.rotate(S.t * (0.5 + i * 0.12)); g.strokeStyle = ['', '#ffd23f', '#ff8a3d', '#ff5d8f', '#a66cff', '#6cc6ff'][i]; g.globalAlpha = 0.85 - i * 0.1; g.lineWidth = R * 0.17; g.beginPath(); g.ellipse(0, 0, R * (0.95 + i * 0.2), R * (0.6 + i * 0.15), 0, 0.4 * i, 4.6 + 0.3 * i); g.stroke(); g.restore(); }
      g.fillStyle = '#0c0824'; g.beginPath(); g.arc(hx, hy, R * 0.92, 0, 7); g.fill(); for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(hx + s * R * 0.3, hy - R * 0.12, R * 0.17, 0, 7); g.fill(); g.fillStyle = '#0c0824'; g.beginPath(); g.arc(hx + s * R * 0.3 + R * 0.06, hy - R * 0.12, R * 0.08, 0, 7); g.fill(); } g.strokeStyle = '#fff'; g.lineWidth = R * 0.07; g.beginPath(); g.arc(hx, hy + R * 0.18, R * (0.2 + 0.12 * S.danger), 0.1, 3.04); g.stroke();
      const sx = B.x + B.w * 0.86, sy = B.y + B.h * 0.34 + Math.sin(S.t * 1.3) * 6; prop(g, 'ship1', sx, sy + B.u * 0.17, B.u * 0.34);
      const px = mix(mix(B.x + B.w * 0.4, sx - B.u * 0.12, S.p) - S.danger * B.w * 0.06, hx, S.fall), py = mix(mix(B.y + B.h * 0.62, sy + r * 0.6, S.p), hy, S.fall), a = Math.atan2(hy - py, hx - px), pull = S.phase === 'saved' ? 0 : S.danger;
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo((px + sx) / 2, Math.max(py, sy) + 30, sx - B.u * 0.08, sy); g.stroke(); g.setLineDash([]);
      hero(g, S, px, py, r * (1 - S.fall * 0.7), { turn: pull > 0.05 ? a - Math.PI * Math.sign(a) : Math.sin(S.t) * 0.12, sx: 1 + pull * 1.3 + S.fall, sy: 1 - pull * 0.35, arms: pull < 0.5 });
      if (S.cheer > 0) for (let i = 0; i < 4; i++) { const k = (S.t * 3 + i / 4) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(px - r * (1 + k * 1.6), py + r * 0.5 + (i % 2 ? 5 : -5), r * 0.22 * (1 - k * 0.5), 0, 7); g.fill(); g.globalAlpha = 1; }
    },
  };
  function crowd(g, w, y, r, S) { // the audience, seen from behind
    const cols = ['#ffd23f', '#ff8a3d', '#ff5d8f', '#7ee0ad', '#6cc6ff', '#c79bff'], n = Math.ceil(w / (r * 2.1)) + 1;
    for (let i = 0; i < n; i++) { const up = S.cheer > 0 || S.phase === 'saved' ? Math.abs(Math.sin(S.t * 9 + i * 1.3)) * r * 0.9 : S.shock > 0 ? -r * 0.25 : Math.sin(S.t * 2 + i) * r * 0.06; g.fillStyle = PP.shade(cols[(i * 5) % 6], -0.38); g.beginPath(); g.ellipse(i * r * 2.1, y - up + r * 0.4, r, r * 1.05, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * r * 2.1 + s * r * 0.8, y - up); g.lineTo(i * r * 2.1 + s * r * 0.62, y - up - r * 1.05); g.lineTo(i * r * 2.1 + s * r * 0.1, y - up - r * 0.5); g.fill(); } }
  }
  function curtain(g, w, h, k) { // k = 0 closed .. 1 open
    for (const s of [-1, 1]) {
      const W = mix(w / 2 + 4, Math.min(26, w * 0.05), k), n = 7, x0 = s < 0 ? 0 : w - W;
      for (let i = 0; i < n; i++) { const a = x0 + W * i / n, q = g.createLinearGradient(a, 0, a + W / n, 0); q.addColorStop(0, '#a3123c'); q.addColorStop(0.45, '#f0466b'); q.addColorStop(1, '#8c0d33'); g.fillStyle = q; g.fillRect(a, 0, W / n + 1, h); }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(s < 0 ? W : w - W - 6, 0, 6, h);
    }
    const u = Math.max(24, Math.min(34, h * 0.05)), n = Math.ceil(w / (u * 2)); // the valance with its lamps
    for (let i = 0; i <= n; i++) { g.fillStyle = i % 2 ? '#e23a60' : '#c72650'; g.beginPath(); g.arc(i * u * 2, 0, u, 0, Math.PI); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.stroke(); }
  }

  // ---------- the show ----------
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function start(stage, api) {
    const view = PP.fitCanvas(stage), { g } = view, trip = api.trip || null, tripNo = api.tripNo || 0;
    const spec = trip ? { ...levelSpec(40), d: 0.5, goal: 7 + (tripNo > 5 ? 1 : 0), choices: tripNo < 2 ? 3 : 4, scene: trip.scene, hero: trip.friend, mark: 'easy', worth: 1 } : levelSpec(api.level), ask = trip ? tripAsker(spec, tripNo) : PP.quiz.asker(spec, api.level);
    const pays = PP.coins.on(), worth = trip || !PP.bestStars('rescue-show', api.level) ? spec.worth : 1; // a stage played again pays one coin an answer
    const S = { t: 0, hero: spec.hero, goal: spec.goal, safe: 0, p: 0, bad: 0, danger: 0, wrong: 0, shock: 0, cheer: 0, fall: 0, combo: 0, rescues: 0, phase: 'open', q: null, asked: 0, miss: false, got: 0 }, fx = PP.fx(), world = WORLD[spec.scene], built = PP.rewards ? PP.rewards.built() : 0;
    let raf = 0, last = performance.now(), stopped = false, glass = 1 + Math.floor(built / 3), buoy = 1 + Math.floor((built + 1) / 3), shield = false;
    const timers = new Set(), later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

    const ui = el('div', 'show-ui'), top = el('div', 'show-q'), face = el('i', 'show-leo'), body = el('div', 'show-body'), words = el('p', 'show-text'), prompt = el('div', 'show-prompt'), price = el('div', 'show-price'), foot = el('div', 'show-foot'), grid = el('div', 'show-a'), help = el('div', 'show-help');
    words.setAttribute('aria-live', 'polite');
    const tool = (icon, label, fn) => { const b = el('button', 'show-tool'); b.type = 'button'; b.innerHTML = PP.icon(icon) + '<b></b>'; b.setAttribute('aria-label', PP.t(label)); b.onclick = fn; help.append(b); return b; };
    const bGlass = tool('magnifying-glass', 'helpOne', useGlass), bBuoy = tool('lifebuoy', 'helpSave', useBuoy);
    body.append(words, prompt); top.append(face, body, price); top.onclick = () => repeat(); foot.append(grid, help); ui.append(top, foot); stage.append(ui); ui.classList.add('off');
    function tools() { bGlass.lastChild.textContent = glass; bBuoy.lastChild.textContent = buoy; bGlass.disabled = !glass || S.phase !== 'ask' || grid.querySelectorAll('button:not([disabled])').length < 3; bBuoy.disabled = !buoy || shield || S.phase !== 'ask'; bBuoy.classList.toggle('on', shield); }
    const hud = () => api.mission({ emoji: S.hero, count: `${S.safe}/${S.goal}` });
    const speak = (q) => [q.key, q.tail];
    // The next question is made ahead, so its voice is there when it is asked
    let ahead = null; const files = (q) => [...new Set([...speak(q), q.why, 'qz_go'].filter(Boolean).map(PP.voiceFile))];
    const prepare = () => { if (!ahead) ahead = ask.next(false); return PP.voiceReady(files(ahead), 12000); };
    prepare(); // while the curtain opens
    hud();

    async function next() {
      S.phase = 'load'; const again = S.miss && ask.next(true), turn = (S.turn = (S.turn || 0) + 1);
      let q = again; if (!q) { if (!ahead) prepare(); q = ahead; ahead = null; }
      await PP.voiceReady(files(q), 12000); if (stopped || turn !== S.turn) return; // nobody has to answer a question that was not heard
      S.q = q; S.asked++; const say = [];
      if (S.asked === 1 && PP.data.opts.voice) { if (PP.firstTime(trip ? 'sh_trip' : 'sh_go')) say.push(trip ? 'sh_trip' : 'sh_go'); if (pays && PP.firstTime('qz_go')) say.push('qz_go'); if (spec.mark !== 'easy' && worth > 1 && pays && PP.firstTime('qz_' + spec.mark)) say.push('qz_' + spec.mark); }
      ui.classList.remove('off'); top.className = 'show-q'; price.hidden = !pays; price.className = 'show-price' + (S.miss ? ' gone' : ''); price.replaceChildren(...Array.from({ length: worth }, () => el('i', '', '🪙')));
      setTimeout(() => { if (!stopped) prepare(); }, 900);
      if (!q.look) { put(q, say); return; }
      S.phase = 'look'; grid.replaceChildren(); words.textContent = PP.phrase('qz_look'); prompt.hidden = false; prompt.className = 'show-prompt row look'; prompt.replaceChildren(el('span', '', q.look.join(' '))); PP.say([...say, 'qz_look']);
      later(() => { prompt.hidden = true; later(() => put(q, []), 500); }, Math.max(3200, PP.sayTime([...say, 'qz_look']) * 1000 + 1300) + q.look.length * 300);
    }
    function put(q, say) {
      S.phase = 'ask'; S.since = performance.now(); words.textContent = PP.phrase(q.key);
      prompt.className = 'show-prompt ' + (q.kind || (q.flag ? 'word' : '')); prompt.replaceChildren(); prompt.hidden = !q.prompt && !q.flag;
      if (q.flag) { const f = el('i', 'q-flag'), b = el('span', 'q-hear'); f.innerHTML = PP.FLAG[q.flag]; b.innerHTML = PP.icon('speaker-high'); b.append(el('span', '', q.word)); b.lang = q.flag; b.onclick = (e) => { e.stopPropagation(); PP.say(q.tail); }; prompt.append(f, b); } else if (q.prompt) prompt.append(el('span', '', q.prompt));
      grid.replaceChildren(...q.options.map((o, i) => { const b = el('button', 'show-card' + (/^\d+$/.test(o.v) ? ' num' : '') + (o.many ? ' many' : '')); b.type = 'button'; b.append(el('span', '', o.v)); b.style.setProperty('--i', i); b.dataset.ok = o.ok ? '1' : ''; b.onclick = () => answer(o, b); return b; }));
      grid.style.setProperty('--n', q.options.length); tools(); PP.say([...say, ...speak(q)]);
    }
    function repeat() { if (S.q && S.phase === 'ask') PP.say(speak(S.q)); }
    const mid = () => { const B = box(); return [B.x + B.w / 2, B.y + B.h * 0.5]; };
    function answer(o, b) {
      if (S.phase !== 'ask' || performance.now() - S.since < 500) return;
      const q = S.q, right = q.options.find((x) => x.ok); PP.hush();
      const said = (v) => String(v);
      PP.quiz.note(q, !!o.ok); if (!q.retry) PP.log.answer(q.sub ? 'qz_' + q.sub : 'sh', !!o.ok, { q: PP.phrase(q.key) + (q.word ? ' ' + q.word : q.prompt && q.kind !== 'shadow' && q.kind !== 'zoom' ? ` ${q.prompt}` : ''), a: said(o.v), r: said(right.v) });
      grid.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.dataset.ok) x.classList.add('right'); });
      if (o.ok) {
        S.phase = 'right'; S.combo++; S.safe = Math.min(S.goal, S.safe + 1); S.cheer = 1.1; if (S.bad && S.combo >= 2) { S.bad--; }
        PP.sfx.good(); const [x, y] = mid(); fx.star(x, y, 12); if (S.combo === 3) { S.combo = 0; glass++; fx.say(x, y, '+1 🔍', '#ff8a1e', 40); PP.sfx.coin(); }
        const n = S.miss ? 0 : PP.coins.earn(worth); S.got += n; S.miss = false; if (n) { fx.say(x, y + 54, '+' + n, '#ff9d00', 46); for (let i = 0; i < n; i++) later(() => PP.sfx.coin(i * 2), 300 + i * 140); price.classList.add('won'); }
        hud(); tools(); top.classList.add('yes'); const go = () => (S.safe >= S.goal ? saved() : next());
        if (n && !PP.coins.room() && PP.firstTime('full-' + PP.log.dayOf(new Date()))) { PP.say('qz_full'); PP.toast('🪙 ' + PP.phrase('qz_full'), 5000); later(go, PP.sayTime('qz_full') * 1000 + 500); return; }
        later(go, 1500); return;
      }
      b.classList.add('wrong'); S.combo = 0; S.wrong++; S.miss = true; price.classList.add('gone'); ask.back(q);
      const [x, y] = mid(); let wait = 2400;
      if (shield) { shield = false; S.phase = 'wrong'; fx.pop(x, y, '#ff8a3d', 16, 1.6); PP.sfx.clang(1); } // the lifebuoy takes the hit
      else { S.phase = 'wrong'; S.bad++; S.shock = 1.2; PP.sfx.down(); fx.dust(x, y, 10); }
      top.classList.add('no');
      if (q.why) { words.textContent = PP.phrase(q.why); prompt.hidden = true; PP.say(q.why); wait = Math.max(wait, PP.sayTime(q.why) * 1000 + 900); }
      tools();
      later(() => (S.bad >= 3 ? oops() : next()), wait);
      if (S.bad === 1 && PP.data.opts.voice && (glass || buoy)) S.tell = true;
    }
    function oops() { // it goes wrong for good, in a silly way, and Leo helps
      S.phase = 'fail'; S.rescues++; PP.log.stuck(); ui.classList.add('off'); PP.sfx.nope(); PP.sayOnce('sh_oops');
      later(() => { PP.sfx.whoosh(); const [x, y] = mid(); fx.pop(x, y, '#6cc6ff', 20, 2); }, 1100);
      later(() => { S.bad = 0; S.phase = 'back'; PP.sfx.up(5); }, 1500); later(next, 2600);
    }
    function saved() {
      S.phase = 'saved'; S.bad = 0; ui.classList.add('off'); PP.sfx.fanfare(); PP.confetti(90);
      const [x, y] = mid(); for (let i = 0; i < 4; i++) later(() => fx.pop(x + PP.rand(-140, 140), y + PP.rand(-90, 60), PP.pick(['#ffd23f', '#ff5d8f', '#6cc6ff', '#7ee0ad']), 16, 1.6), i * 330);
      later(() => api.win(S.wrong === 0 ? 3 : S.wrong <= 2 ? 2 : 1, 'sh_win'), 2300);
    }
    function useGlass() { if (!glass || S.phase !== 'ask') return; const w = [...grid.querySelectorAll('button:not([disabled])')].filter((b) => !b.dataset.ok); if (w.length < 2) return; glass--; const b = PP.pick(w); b.disabled = true; b.classList.add('gone'); PP.sfx.pop(); tools(); }
    function useBuoy() { if (!buoy || shield || S.phase !== 'ask') return; buoy--; shield = true; PP.sfx.clang(2); const [x, y] = mid(); fx.star(x, y, 8); tools(); }

    // the scene lives between the question and the answers
    function box() { const { w, h } = view, a = Math.max(84, top.offsetTop + top.offsetHeight), b = foot.offsetHeight ? foot.offsetTop : h * 0.72, y = a + 6, H = Math.max(120, b - y - 26); return { x: 20, y, w: w - 40, h: H, bottom: h, u: Math.min(H * 1.05, (w - 40) * 0.8, 420) }; }
    function frame(ms) {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms; const { w, h } = view;
      S.t += dt; S.shock = Math.max(0, S.shock - dt); S.cheer = Math.max(0, S.cheer - dt);
      S.p += (S.safe / S.goal - S.p) * Math.min(1, dt * 4); S.danger += (Math.min(1, S.bad / 3) - S.danger) * Math.min(1, dt * 5); S.fall = S.phase === 'fail' ? Math.min(1, S.fall + dt * 1.1) : Math.max(0, S.fall - dt * 2.4);
      PP.world(g, world, w, h); const B = box();
      const lamp = g.createRadialGradient(w / 2, B.y + B.h * 0.4, 10, w / 2, B.y + B.h * 0.4, Math.max(w, h) * 0.6); lamp.addColorStop(0, 'rgba(255,246,200,.28)'); lamp.addColorStop(0.55, 'rgba(255,246,200,0)'); lamp.addColorStop(1, 'rgba(20,8,50,.4)'); g.fillStyle = lamp; g.fillRect(0, 0, w, h);
      DRAW[spec.scene](g, B, S);
      if (shield) { g.globalAlpha = 0.9; PP.drawEmoji(g, '🛟', w / 2, B.y + B.h - 18, 54); g.globalAlpha = 1; }
      fx.draw(g, dt); crowd(g, w, B.y + B.h + 30, PP.clamp(w * 0.034, 15, 24), S);
      curtain(g, w, h, PP.calm() ? 1 : PP.ease.inOut(PP.clamp((S.t - 0.5) / 1, 0, 1)));
      if (S.phase === 'open' && S.t < 1) { const k = PP.ease.back(PP.clamp(S.t / 0.4, 0.01, 1)) * PP.clamp((1 - S.t) * 5, 0, 1); PP.art(g, 'leo:wave', w / 2 - 110 * k, h * 0.42 - 110 * k, 220 * k, 220 * k); }
      if (S.phase === 'open' && spec.mark !== 'easy' && S.t > 1) { // a hard one: say so in big
        const m = spec.mark === 'super', q = PP.ease.back(PP.clamp((S.t - 1) / 0.4, 0.01, 1)); PP.drawEmoji(g, m ? '⚡' : '🔥', w / 2, h * 0.3, 120 * q); g.font = `700 ${44 * q}px Fredoka, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = m ? '#6b2fc4' : '#d6431c'; const s = PP.t(m ? 'superhard' : 'hard'); g.strokeText(s, w / 2, h * 0.3 + 104); g.fillStyle = '#fff'; g.fillText(s, w / 2, h * 0.3 + 104);
      }
      if (S.phase === 'open' && S.t > (spec.mark === 'easy' ? 1.7 : 2.7)) next();
      if (S.phase === 'load') { S.wait = (S.wait || 0) + dt; if (S.wait > 0.7) for (let i = 0; i < 3; i++) { g.fillStyle = '#fff'; g.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.sin(S.t * 6 - i)); g.beginPath(); g.arc(w / 2 + (i - 1) * 34, 120, 10, 0, 7); g.fill(); g.globalAlpha = 1; } } else S.wait = 0; // the voice is still on its way
      if (S.tell && S.phase === 'ask') { S.tell = false; if (PP.firstTime('sh_life')) { PP.say(['sh_life', ...speak(S.q)]); help.classList.add('look'); later(() => help.classList.remove('look'), 5000); } }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return {
      stop() { stopped = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); PP.hush(); ui.remove(); view.destroy(); },
      repeat,
      _state: () => ({ S, spec, grid }), // for tests
    };
  }

  PP.show = { start, make };
  PP.games.push({ id: 'rescue-show', card: () => null, colors: ['#ff5d7d', '#c72650'], start, stages: 200, mark: PP.quiz.mark, worth: (level) => { const s = levelSpec(level); return s.goal * s.worth; }, _test: { levelSpec, asker: PP.quiz.asker, tripAsker, make, SCENES } });
})();
