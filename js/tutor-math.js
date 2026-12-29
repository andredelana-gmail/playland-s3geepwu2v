// Lessons with Leo: math. Each kit is one kind of activity; each lesson says which ones it uses,
// how hard they get (d = 0 easy, 1 middle, 2 hard) and what happens when the child plays first.
(() => {
  const { grid, three, shuffle, ri, pick } = PP.lesson, K = PP.kits;
  const FOOD = ['🍎', '🍓', '🍌', '🥕', '🍪', '🍊'], PETS = ['🐞', '🐝', '🐤', '🐟', '🦋', '🐸'], TOYS = ['⚽', '🎈', '🧸', '🎲', '🌻', '🐚'];
  const ANY = [...FOOD, ...PETS, ...TOYS], PALS = ['critter#ffd23f', 'critter#6cc6ff', 'critter#ff5d8f', 'critter#7ee0ad', 'critter#c79bff'];
  const R = '#ffb3c8', B = '#a9dcff';
  const half = (A, i, gap = 14) => (A.tall ? { x: A.x, y: A.y + i * (A.h / 2 + gap / 2), w: A.w, h: A.h / 2 - gap / 2 } : { x: A.x + i * (A.w / 2 + gap / 2), y: A.y, w: A.w / 2 - gap / 2, h: A.h });
  const inner = (b, p = 14) => ({ x: b.x + p, y: b.y + p, w: b.w - 2 * p, h: b.h - 2 * p });
  // a set of things inside a box
  function set(S, id, n, e, b, o = {}) {
    grid(Math.max(n, o.room || 0), b, o.max || 92, o.cols).slice(0, n).forEach((p, i) => { const m = (o.base || 0) + i + 1; S.spr(id + i, e, p.x, p.y, p.s, { big: S.mark === m, glow: S.mark >= m, dim: o.dim && o.dim(i), from: o.from }); });
  }

  // ---------- counting ----------
  K.count = (S, { n, e }) => {
    S.scene = (g, A) => { S.box(A.x, A.y, A.w, A.h); set(S, 'a', n, e, inner(A)); };
    return S.ask({ q: 'q_count', opts: three(n, [], 0), right: n, why: () => 'e_count', show: () => S.count(n) });
  };
  K.collect = (S, { n, e }) => {
    let have = 0; S.eq = String(n);
    S.scene = (g, A) => {
      const s = Math.min(130, A.h * 0.3), b = { x: A.x, y: A.y, w: A.w, h: A.h - s - 12 };
      S.box(b.x, b.y, b.w, b.h); grid(Math.max(have, 5), inner(b), 88).slice(0, have).forEach((p, i) => { S.spr('a' + i, e, p.x, p.y, p.s, { from: { x: A.cx, y: A.y + A.h }, big: S.mark === i + 1, glow: S.mark > i }); });
      if (have) S.hit('out', b.x, b.y, b.w, b.h, () => { if (S.mark) return; have--; PP.sfx.tap(); });
      S.box(A.cx - s, A.y + A.h - s, s * 2, s, { fill: 'rgba(255,255,255,.75)' }); S.spr('src', e, A.cx - s * 0.3, A.y + A.h - s / 2, s * 0.8); S.text('+', A.cx + s * 0.5, A.y + A.h - s / 2, s * 0.6, '#7ee0ad');
      S.hit('src', A.cx - s, A.y + A.h - s, s * 2, s, () => { if (S.mark || have >= 14) return; have++; PP.sfx.up(have); });
    };
    return S.act({ q: 'q_collect', check: () => (have < n ? 'e_less' : have > n ? 'e_more' : ''), show: () => S.count(have, 1, false), want: () => (have < n ? 'src' : have > n ? 'out' : 'ok') });
  };
  K.compare = (S, { a, b, e, less }) => {
    let pair = false; const right = (a > b) === !less ? 'L' : 'R';
    S.scene = (g, A) => {
      if (pair) { // side by side: the ones left over show who has more
        const n = Math.max(a, b), s = Math.min(A.w / n, A.h * 0.36, 90);
        for (const [id, m, y] of [['L', a, -0.55], ['R', b, 0.55]]) for (let i = 0; i < m; i++) S.spr(id + i, e, A.cx + (i - (n - 1) / 2) * s, A.y + A.h / 2 + y * s * 1.2, s * 0.9, { glow: i >= Math.min(a, b) });
        g.strokeStyle = '#fff'; g.lineWidth = 4; for (let i = 0; i < Math.min(a, b); i++) { const x = A.cx + (i - (n - 1) / 2) * s; g.beginPath(); g.moveTo(x, A.y + A.h / 2 - s * 0.16); g.lineTo(x, A.y + A.h / 2 + s * 0.16); g.stroke(); }
        return;
      }
      [['L', a], ['R', b]].forEach(([id, m], i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { on: S.won === id }); S.hit(id, q.x, q.y, q.w, q.h); set(S, id, m, e, inner(q)); });
    };
    S.won = '';
    return S.ask({ q: less ? 'q_fewer' : 'q_more', right, why: () => 'e_pair', won: () => { S.won = right; }, show: async () => { pair = true; await S.pause(2600); pair = false; } });
  };
  // a path of stones; one number hides
  function path(S, nums, hidden, at) {
    S.scene = (g, A, t) => {
      const ps = grid(nums.length, A, 104);
      ps.forEach((p, i) => { g.fillStyle = S.mark === i + 1 ? '#ffe066' : '#e9eef6'; g.beginPath(); g.ellipse(p.x, p.y, p.s * 0.46, p.s * 0.4, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#8fa0bb'; g.stroke(); S.text(i === hidden && !at.open ? '?' : String(nums[i]), p.x, p.y + 2, p.s * 0.42, i === hidden ? '#ffd23f' : '#fff'); });
      if (at.i >= 0) { const p = ps[at.i]; S.spr('leo', '🐸', p.x, p.y - p.s * 0.42, p.s * 0.7); }
    };
  }
  K.next = (S, { from, len, hide, step = 1 }) => {
    const nums = Array.from({ length: len }, (_, i) => from + i * step), at = { i: -1, open: false }; path(S, nums, hide, at);
    return S.ask({ q: 'q_next', opts: three(nums[hide], step > 1 ? [nums[hide] + 1, nums[hide] + step] : [], 0), right: nums[hide], why: () => 'e_path', won: () => { at.open = true; }, rest: 1100,
      show: async () => { for (let i = 0; i <= hide; i++) { at.i = i; S.mark = i + 1; PP.sfx.up(i); if (i === hide) at.open = true; await S.num(nums[i]); } await S.pause(400); at.i = -1; S.mark = 0; at.open = false; } });
  };

  // ---------- putting together ----------
  K.join = (S, { a, b, e, e2 = e }) => {
    let one = false; S.eq = `${a} + ${b} = ?`;
    S.scene = (g, A) => {
      if (one) { S.box(A.x, A.y, A.w, A.h); grid(a + b, inner(A), 92).forEach((p, i) => S.spr((i < a ? 'a' : 'b') + (i < a ? i : i - a), i < a ? e : e2, p.x, p.y, p.s, { big: S.mark === i + 1, glow: S.mark > i })); return; }
      [[a, e, 'a', R], [b, e2, 'b', B]].forEach(([n, x, id, fill], i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { fill }); set(S, id, n, x, inner(q)); });
    };
    return S.ask({ q: 'q_join', opts: three(a + b, [Math.max(a, b)], 0), right: a + b, why: (v) => (v === a || v === b ? 'e_one' : 'e_all'), show: async () => { one = true; await S.pause(500); await S.count(a + b); one = false; }, won: () => { one = true; S.eq = `${a} + ${b} = ${a + b}`; }, rest: 1300 });
  };
  function frameOf(S, total, n, e, extra, e2) { // five places in a row
    S.scene = (g, A) => {
      const cols = A.tall && total > 5 ? 2 : 5, ps = grid(total, A, 104, cols);
      ps.forEach((p, i) => { S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { r: 16, on: extra.miss && i >= n + extra.n }); if (i < n + extra.n) S.spr('f' + i, i < n ? e : e2, p.x, p.y, p.s * 0.9, { from: i < n ? null : { x: A.cx, y: A.y + A.h + 60 }, big: S.mark === i + 1 }); });
      for (let i = 0; i < extra.over; i++) S.spr('o' + i, e2, A.cx + (i - (extra.over - 1) / 2) * 60, A.y + A.h - 4, 52);
    };
  }
  K.bond = (S, { n, total, e, e2 }) => {
    const x = { n: 0, over: 0, miss: false }, right = total - n; S.eq = `${n} + ? = ${total}`; frameOf(S, total, n, e, x, e2);
    const fill = async (v) => { for (let i = 0; i < Math.min(v, right); i++) { x.n++; PP.sfx.up(x.n); await S.pause(200); } x.over = Math.max(0, v - right); x.miss = v < right; };
    return S.ask({ q: 'q_bond', opts: three(right, [n], 0), right, why: (v) => (v === n ? 'e_there' : v < right ? 'e_gap' : 'e_over'), show: async (v) => { await fill(v); await S.pause(1500); x.n = 0; x.over = 0; x.miss = false; }, won: () => { fill(right); S.eq = `${n} + ${right} = ${total}`; }, rest: 1500 });
  };

  // ---------- taking away ----------
  K.take = (S, { a, b, e }) => {
    let gone = 0; S.eq = `${a} − ${b} = ?`;
    S.scene = (g, A) => { S.box(A.x, A.y, A.w, A.h); grid(a, inner(A), 92).forEach((p, i) => { const off = i >= a - gone; S.spr('a' + i, e, off ? p.x + A.w : p.x, off ? p.y - A.h * 0.6 : p.y, p.s, { big: S.mark === i + 1, glow: S.mark > i }); if (off) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([6, 8]); g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, p.s * 0.36, 0, 7); g.stroke(); g.setLineDash([]); } }); };
    return (async () => {
      await S.pause(900); for (let i = 0; i < b; i++) { gone++; PP.sfx.whoosh(); await S.pause(330); }
      return S.ask({ q: 'q_take', opts: three(a - b, [b, a], 0), right: a - b, why: (v) => (v === b ? 'e_gone' : v === a ? 'e_was' : 'e_stay'), show: () => S.count(a - b), won: () => { S.eq = `${a} − ${b} = ${a - b}`; }, rest: 1200 });
    })();
  };
  K.diff = (S, { a, b }) => {
    let from = 0; S.eq = `${a} − ${b} = ?`;
    S.scene = (g, A) => {
      const s = Math.min(A.w / a, A.h * 0.38, 92), y = A.y + A.h / 2;
      for (let i = 0; i < a; i++) S.spr('a' + i, '🐵', A.cx + (i - (a - 1) / 2) * s, y - s * 0.62, s * 0.92, { glow: i >= b && i - b < from, big: S.mark > 0 && S.mark === i - b + 1 });
      for (let i = 0; i < b; i++) S.spr('b' + i, '🍌', A.cx + (i - (a - 1) / 2) * s, y + s * 0.62, s * 0.88);
    };
    return S.ask({ q: 'q_diff', opts: three(a - b, [a, b], 0), right: a - b, why: (v) => (v === a ? 'e_bigger' : 'e_extra'), show: async () => { for (let i = 1; i <= a - b; i++) { S.mark = i; from = i; PP.sfx.up(i); await S.num(i); } await S.pause(500); S.mark = 0; from = 0; }, won: () => { from = 9; S.eq = `${a} − ${b} = ${a - b}`; } });
  };
  K.sign = (S, { a, b, op, e }) => {
    let moved = 0; const plus = op === '+'; S.eq = `${a} ? ${b}`;
    const play = async () => { moved = 0; await S.pause(700); for (let i = 0; i < b; i++) { moved++; PP.sfx[plus ? 'up' : 'whoosh'](i); await S.pause(360); } };
    S.scene = (g, A) => { S.box(A.x, A.y, A.w, A.h); const n = plus ? a + b : a; grid(n, inner(A), 92).forEach((p, i) => { const out = plus ? i >= a + moved : i >= a - moved; S.spr('a' + i, e, out ? (plus ? A.x - 160 : A.x + A.w + 200) : p.x, p.y, p.s); }); };
    return (async () => {
      await play();
      return S.ask({ q: 'q_sign', opts: ['+', '−'].map((v) => ({ v, label: v })), right: plus ? '+' : '−', why: () => (plus ? 'e_plus' : 'e_minus'), show: play, won: () => { S.eq = `${a} ${plus ? '+' : '−'} ${b} = ${plus ? a + b : a - b}`; }, rest: 1300 });
    })();
  };

  // ---------- tens ----------
  function lamps(S, t, o, b, id = 't') { // tens on the left, ones on the right
    const wide = o ? 0.52 : 1, L = { x: b.x, y: b.y, w: b.w * wide, h: b.h };
    if (t) grid(t, inner(L, 4), 112).forEach((p, i) => S.spr(id + i, 'lantern', p.x, p.y, p.s * 0.86, { still: true, big: S.mark === i + 1 }));
    if (o) grid(o, inner({ x: b.x + b.w * wide, y: b.y, w: b.w * (1 - wide), h: b.h }, 4), 76).forEach((p, i) => S.spr(id + 'o' + i, 'fly', p.x, p.y, p.s, {}));
  }
  K.tens = (S, { t, o }) => {
    const n = t * 10 + o; S.scene = (g, A) => { S.box(A.x, A.y, A.w, A.h, { fill: 'rgba(20,26,64,.45)' }); lamps(S, t, o, inner(A)); };
    return S.ask({ q: 'q_tens', opts: three(n, o ? [o * 10 + t, t + o, n + 10] : [t, n + 10], 0), right: n, why: (v) => (v === t + o ? 'e_lamp' : v === o * 10 + t ? 'e_sides' : 'e_tens'), show: () => S.count(t, 10), won: () => { S.eq = String(n); } });
  };
  K.tenmore = (S, { t, o, less }) => {
    const n = t * 10 + o; let on = 0; S.eq = String(n);
    S.scene = (g, A) => { S.box(A.x, A.y, A.w, A.h, { fill: 'rgba(20,26,64,.45)' }); lamps(S, t + on, o, inner(A)); };
    const m = less ? n - 10 : n + 10;
    return (async () => { await S.pause(1100); on = less ? -1 : 1; PP.sfx.pop(); S.eq = `${n} ${less ? '−' : '+'} 10 = ?`;
      return S.ask({ q: 'q_tenmore', opts: three(m, [less ? n - 1 : n + 1, n], 0), right: m, why: () => 'e_tenmore', show: () => S.count(t + on, 10, false), won: () => { S.eq = `${n} ${less ? '−' : '+'} 10 = ${m}`; } }); })();
  };
  K.big = (S, { a, b }) => {
    let open = false; const right = a > b ? 'L' : 'R'; S.won = '';
    S.scene = (g, A) => [['L', a], ['R', b]].forEach(([id, n], i) => {
      const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { fill: 'rgba(20,26,64,.45)', on: S.won === id }); S.hit(id, q.x, q.y, q.w, q.h);
      const k = open ? 0.3 : 1; S.text(String(n), q.x + q.w / 2, q.y + q.h * k / 2, Math.min(110, q.h * k * 0.7)); if (open) lamps(S, Math.floor(n / 10), n % 10, inner({ x: q.x, y: q.y + q.h * 0.3, w: q.w, h: q.h * 0.7 }, 6), id);
    });
    return S.ask({ q: 'q_big', right, why: () => 'e_big', show: async () => { open = true; await S.pause(3200); }, won: () => { S.won = right; open = true; }, rest: 1500 });
  };
  K.addtens = (S, { a, b }) => {
    const n = (a + b) * 10; let one = false; S.eq = `${a * 10} + ${b * 10} = ?`;
    S.scene = (g, A) => { if (one) { S.box(A.x, A.y, A.w, A.h, { fill: 'rgba(20,26,64,.45)' }); lamps(S, a + b, 0, inner(A)); return; } [[a, 'x'], [b, 'y']].forEach(([m, id], i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { fill: 'rgba(20,26,64,.45)' }); lamps(S, m, 0, inner(q), id); }); };
    return S.ask({ q: 'q_join', opts: three(n, [a + b, n - 10, n + 10]), right: n, why: (v) => (v === a + b ? 'e_lamp' : 'e_tens'), show: async () => { one = true; await S.pause(400); await S.count(a + b, 10); one = false; }, won: () => { one = true; S.eq = `${a * 10} + ${b * 10} = ${n}`; }, rest: 1300 });
  };

  // ---------- equal groups ----------
  function plates(S, A, k, each, e, o = {}) { // k plates; each(i) = how many on it
    grid(k, A, 260).forEach((p, i) => {
      const s = p.s; g2(S, p, s, o.on && o.on(i) || S.mark === i + 1); if (o.hit) S.hit('p' + i, p.x - s / 2, p.y - s / 2, s, s, o.hit(i));
      const n = each(i); if (n) grid(n, { x: p.x - s * 0.34, y: p.y - s * 0.34, w: s * 0.68, h: s * 0.68 }, 74).forEach((q, j) => S.spr(`p${i}-${j}`, e, q.x, q.y, q.s, { from: o.from && o.from(A), big: S.mark === i + 1 }));
    });
  }
  const g2 = (S, p, s, on) => S.box(p.x - s / 2, p.y - s / 2, s, s, { r: s / 2, fill: 'rgba(255,255,255,.8)', on });
  K.groups = (S, { k, m, e }) => {
    const n = k * m; S.eq = `${k} × ${m} = ?`; S.scene = (g, A) => plates(S, A, k, () => m, e);
    return S.ask({ q: 'q_join', opts: three(n, [k + m, n + m, n - m], 1), right: n, why: (v) => (v === k + m && v !== n ? 'e_kplusm' : v === m ? 'e_one' : 'e_groups'), show: () => S.count(k, m), won: () => { S.eq = `${k} × ${m} = ${n}`; }, rest: 1200 });
  };
  K.making = (S, { k, m, e }) => {
    const have = Array(k).fill(0); S.eq = `${k} × ${m}`;
    S.scene = (g, A) => plates(S, A, k, (i) => have[i], e, { from: (a) => ({ x: a.cx, y: a.y + a.h + 80 }), hit: (i) => () => { if (have[i] < 9) { have[i]++; PP.sfx.up(have[i]); } } });
    return S.act({ q: 'q_making', undo: () => have.fill(0), check: () => (have.every((v) => v === m) ? '' : have.every((v) => v === have[0]) ? 'e_each' : 'e_uneven'), want: () => { if (have.some((v) => v > m)) return 'undo'; const i = have.findIndex((v) => v < m); return i < 0 ? 'ok' : 'p' + i; } });
  };
  K.rows = (S, { r, c, e, turn }) => {
    let tr = false; const n = r * c; S.eq = `${r} × ${c} = ?`;
    S.scene = (g, A) => {
      const s = Math.min(A.w / Math.max(tr ? r : c, 1), A.h / (tr ? c : r), 92);
      for (let i = 0; i < r; i++) { const on = S.mark === i + 1; if (!tr) S.box(A.cx - c * s / 2 - 4, A.y + A.h / 2 + (i - r / 2) * s + 2, c * s + 8, s - 4, { r: 18, on, fill: on ? 'rgba(255,230,120,.6)' : 'rgba(255,255,255,.2)' }); for (let j = 0; j < c; j++) S.spr(`r${i}-${j}`, e, A.cx + ((tr ? i : j) - ((tr ? r : c) - 1) / 2) * s, A.y + A.h / 2 + ((tr ? j : i) - ((tr ? c : r) - 1) / 2) * s, s * 0.86); }
    };
    return S.ask({ q: 'q_join', opts: three(n, [r + c, n - c, n + c], 1), right: n, why: (v) => (v === r + c && v !== n ? 'e_kplusm' : 'e_rows'), show: () => S.count(r, c), won: () => { S.eq = `${r} × ${c} = ${n}`; if (turn) { tr = true; S.eq = `${r} × ${c} = ${c} × ${r}`; } }, rest: turn ? 2000 : 1200 });
  };
  K.hands = (S, { k, by }) => {
    const n = k * by; S.eq = `${k} × ${by} = ?`;
    S.scene = (g, A) => grid(k, A, 150).forEach((p, i) => S.spr('h' + i, by === 5 ? '🖐️' : 'lantern', p.x, p.y, p.s * 0.9, { big: S.mark === i + 1, glow: by === 5 && S.mark > i }));
    return S.ask({ q: by === 5 ? 'q_fingers' : 'q_tens', opts: three(n, [k, n + by, n - by], 1), right: n, why: (v) => (v === k ? (by === 5 ? 'e_hand' : 'e_lamp') : by === 5 ? 'e_fives' : 'e_tens'), show: () => S.count(k, by), won: () => { S.eq = `${k} × ${by} = ${n}`; } });
  };

  // ---------- sharing ----------
  K.share = (S, { n, k, e, then }) => {
    const have = Array(k).fill(0), left = () => n - have.reduce((a, b) => a + b, 0), each = Math.floor(n / k); S.eq = '';
    S.scene = (g, A) => {
      const h = A.h * 0.34, F = { x: A.x, y: A.y + h, w: A.w, h: A.h - h }; S.box(A.x, A.y, A.w, h - 8, { fill: 'rgba(255,255,255,.75)', on: S.mark < 0 });
      const pile = left(); if (pile) grid(Math.max(pile, 6), inner({ x: A.x, y: A.y, w: A.w, h: h - 8 }, 8), 66).slice(0, pile).forEach((p, i) => S.spr('s' + (n - pile + i), e, p.x, p.y, p.s));
      const w = F.w / k; let c = 0;
      for (let i = 0; i < k; i++) {
        const x = F.x + i * w, s = Math.min(w * 0.7, F.h * 0.42, 110); S.box(x + 4, F.y, w - 8, F.h, { fill: 'rgba(255,255,255,.3)', on: S.mark === i + 1 }); S.spr('pal' + i, PALS[i], x + w / 2, F.y + F.h - s * 0.55, s);
        S.hit('p' + i, x, F.y, w, F.h, () => { if (left() > 0 && !S.mark) { have[i]++; PP.sfx.up(have[i]); } });
        if (have[i]) grid(Math.max(have[i], 2), inner({ x: x + 4, y: F.y, w: w - 8, h: F.h - s }, 6), 58).slice(0, have[i]).forEach((p, j) => S.spr(`g${i}-${j}`, e, p.x, p.y, p.s, { from: { x: A.cx, y: A.y + h / 2 }, big: S.mark === i + 1 }));
      }
    };
    return (async () => {
      const r = await S.act({ q: 'q_share', undo: () => have.fill(0), check: () => (have.some((v) => v !== have[0]) ? 'e_fair' : left() >= k ? 'e_pile' : ''), want: () => { if (have.some((v) => v > each)) return 'undo'; const i = have.findIndex((v) => v < each); return i < 0 ? 'ok' : 'p' + i; } });
      if (!then || S.free) return r;
      const rest = then === 'rest', right = rest ? n % k : each; if (!rest) S.eq = `${n} ÷ ${k} = ?`;
      const r2 = await S.ask({ q: rest ? 'q_rest' : 'q_each', opts: three(right, [rest ? each : n], 0), right, why: (v) => (rest ? 'e_rest' : v === n ? 'e_whole' : 'e_onepal'), show: async () => { S.mark = rest ? -1 : 1; await S.pause(1800); S.mark = 0; }, won: () => { if (!rest) S.eq = `${n} ÷ ${k} = ${each}`; } });
      return { first: r.first && r2.first, why: r.why || r2.why };
    })();
  };
  K.bags = (S, { n, m, e }) => {
    let bags = 0; const k = n / m; S.eq = '';
    S.scene = (g, A) => {
      const h = A.h * 0.42, left = n - bags * m; S.box(A.x, A.y, A.w, h - 8, { fill: 'rgba(255,255,255,.75)' });
      if (left) { grid(left, inner({ x: A.x, y: A.y, w: A.w, h: h - 8 }, 8), 66).forEach((p, i) => S.spr('s' + (bags * m + i), e, p.x, p.y, p.s)); S.hit('pile', A.x, A.y, A.w, h, () => { if (S.mark) return; bags++; PP.sfx.pop(); if (bags === k && waiting) { const f = waiting; waiting = null; f(); } }); }
      if (bags) grid(Math.max(bags, 3), { x: A.x, y: A.y + h, w: A.w, h: A.h - h }, 150).slice(0, bags).forEach((p, i) => { S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { fill: '#d9a066', on: S.mark === i + 1, r: 20 }); grid(m, { x: p.x - p.s * 0.4, y: p.y - p.s * 0.4, w: p.s * 0.8, h: p.s * 0.8 }, 60).forEach((q, j) => S.spr('s' + (i * m + j), e, q.x, q.y, q.s)); });
    };
    let waiting = null;
    return (async () => {
      S.want = () => 'pile'; S.question(m === 2 ? 'q_bag2' : m === 3 ? 'q_bag3' : m === 4 ? 'q_bag4' : 'q_bag5');
      await new Promise((ok) => { waiting = ok; }); await S.pause(500); if (S.free) return { first: true, why: '' };
      S.eq = `${n} ÷ ${m} = ?`;
      return S.ask({ q: 'q_bags', opts: three(k, [m, n], 1), right: k, why: (v) => (v === m ? 'e_inbag' : 'e_bags'), show: () => S.count(k, 1, false), won: () => { S.eq = `${n} ÷ ${m} = ${k}`; } });
    })();
  };

  // ---------- parts of a whole ----------
  const TAU = Math.PI * 2;
  function pie(g, x, y, r, cuts, on = [], o = {}) { // cuts = where each piece starts, 0..1; on = colored pieces
    cuts.forEach((c, i) => {
      const a = -Math.PI / 2 + c * TAU, b = -Math.PI / 2 + (i + 1 < cuts.length ? cuts[i + 1] : 1 + cuts[0]) * TAU, gap = cuts.length > 1 ? r * 0.03 : 0, m = (a + b) / 2, hot = on === true || on.includes(i);
      g.fillStyle = hot ? '#ffb02e' : '#fff3dc'; g.strokeStyle = '#b5651d'; g.lineWidth = Math.max(3, r * 0.05); g.lineJoin = 'round';
      g.beginPath(); if (cuts.length > 1) g.moveTo(x + Math.cos(m) * gap, y + Math.sin(m) * gap); g.arc(x + Math.cos(m) * gap, y + Math.sin(m) * gap, r, a, b); g.closePath(); g.fill(); g.stroke();
      if (hot) for (let j = 0; j < 3; j++) { const q = a + (b - a) * (0.25 + j * 0.25), rr = r * (j % 2 ? 0.42 : 0.72); g.fillStyle = '#d8402f'; g.beginPath(); g.arc(x + Math.cos(q) * rr, y + Math.sin(q) * rr, r * 0.075, 0, 7); g.fill(); }
      if (o.mark === i + 1) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a, b); g.fill(); }
    });
  }
  const even = (n) => Array.from({ length: n }, (_, i) => i / n);
  K.fair = (S, { n, list }) => { // which one is cut into equal parts?
    let show = 0; const cuts = list.map((ok) => (ok ? even(n) : n === 2 ? [0, pick([0.28, 0.72])] : n === 3 ? [0, 0.2, 0.42] : [0, 0.12, 0.5, 0.7]));
    const right = 'c' + list.indexOf(1);
    S.scene = (g, A) => grid(list.length, A, 230).forEach((p, i) => { S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { on: S.won === 'c' + i }); pie(g, p.x, p.y, p.s * 0.4, cuts[i], true, { mark: show }); S.hit('c' + i, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); });
    S.won = '';
    return S.ask({ q: 'q_fair', right, why: () => 'e_unequal', won: () => { S.won = right; }, show: async () => { for (show = 1; show <= n; show++) { PP.sfx.up(show); await S.pause(550); } show = 0; } });
  };
  K.cut = (S, { e = 0 }) => { // move the scissors to the middle
    let at = pick([0.16, 0.84]), cut = false;
    S.scene = (g, A) => {
      const w = Math.min(A.w * 0.9, 520), h = Math.min(A.h * 0.5, 180), x = A.cx - w / 2, y = A.y + A.h / 2 - h / 2;
      for (const [a, b, c] of [[0, at, 0], [at, 1, 1]]) { const d = cut ? (c ? 14 : -14) : 0; g.fillStyle = ['#8a4b2a', '#e8604c', '#43a86b'][e]; PP.roundRect(g, x + a * w + d, y, Math.max(4, (b - a) * w), h, 14); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; g.stroke(); if (cut) S.text(at === 0.5 ? '½' : '', x + (a + b) / 2 * w + d, y + h / 2, h * 0.5); }
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(x + at * w, y - 24); g.lineTo(x + at * w, y + h + 24); g.stroke(); g.setLineDash([]); S.spr('scissors', '✂️', x + at * w + 6, y - 40, 74, { fast: true });
      for (let i = 0; i <= 20; i++) S.hit('k' + i, x + (i / 20 - 0.025) * w, y - 70, w / 20, h + 140, () => { if (cut) return; at = PP.clamp(i / 20, 0.05, 0.95); PP.sfx.tap(); });
    };
    return S.act({ q: 'q_cut', check: () => { cut = true; PP.sfx.pop(); return at === 0.5 ? '' : 'e_uncut'; }, show: async () => { await S.pause(500); cut = false; }, want: () => (at === 0.5 ? 'ok' : 'k10'), rest: 1300 });
  };
  K.part = (S, { q, list }) => { // which picture shows a half, a quarter...? list = [colored, parts]
    let show = -1; const right = 'c' + list.findIndex(([a, b]) => a * q === b); S.won = ''; S.eq = q === 2 ? '½' : q === 3 ? '⅓' : '¼';
    S.scene = (g, A) => grid(list.length, A, 230).forEach((p, i) => { S.box(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, { on: S.won === 'c' + i }); pie(g, p.x, p.y, p.s * 0.4, even(list[i][1]), Array.from({ length: list[i][0] }, (_, j) => j), { mark: show }); S.hit('c' + i, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); });
    return S.ask({ q: q === 2 ? 'q_half' : q === 3 ? 'q_third' : 'q_quarter', right, why: () => (q === 2 ? 'e_half' : 'e_parts'), won: () => { S.won = right; }, show: async () => { for (show = 1; show <= q; show++) { PP.sfx.up(show); await S.pause(500); } show = -1; } });
  };
  K.slice = (S, { a, b }) => { // one of 2 parts or one of 4: which piece is bigger?
    let whole = false; const right = a < b ? 'L' : 'R'; S.won = '';
    S.scene = (g, A) => [['L', a], ['R', b]].forEach(([id, n], i) => {
      const q = half(A, i), r = Math.min(q.w, q.h) * 0.4, x = q.x + q.w / 2, y = q.y + q.h / 2; S.box(q.x, q.y, q.w, q.h, { on: S.won === id }); S.hit(id, q.x, q.y, q.w, q.h);
      if (whole) pie(g, x, y, r, even(n), [0]); else { g.save(); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 1.2, -Math.PI / 2 - 0.05, -Math.PI / 2 + TAU / n + 0.05); g.clip(); pie(g, x, y, r, even(n), [0]); g.restore(); } S.text('1/' + n, q.x + 42, q.y + 28, 30);
    });
    return S.ask({ q: 'q_slice', right, why: () => 'e_slice', show: async () => { whole = true; await S.pause(2600); whole = false; }, won: () => { S.won = right; whole = true; }, rest: 1500 });
  };
  K.color = (S, { a, b }) => { // color a of b parts
    const on = new Set(); S.eq = `${a}/${b}`;
    S.scene = (g, A) => { const r = Math.min(A.w, A.h) * 0.44, x = A.cx, y = A.y + A.h / 2; pie(g, x, y, r, even(b), [...on]); for (let i = 0; i < b; i++) { const q = -Math.PI / 2 + (i + 0.5) / b * TAU; S.hit('s' + i, x + Math.cos(q) * r * 0.55 - r * 0.3, y + Math.sin(q) * r * 0.55 - r * 0.3, r * 0.6, r * 0.6, () => { if (on.has(i)) on.delete(i); else on.add(i); PP.sfx.tap(); }); } };
    return S.act({ q: 'q_color', check: () => (on.size === a ? '' : 'e_color'), want: () => { if (on.size > a) return 's' + [...on][0]; for (let i = 0; i < b; i++) if (on.size < a && !on.has(i)) return 's' + i; return 'ok'; } });
  };

  // ---------- the balance: both sides worth the same ----------
  function scale(S, g, A, L, Rr, tilt, onRight) { // L, Rr = lists of [picture, how many]
    const x = A.cx, w = Math.min(A.w * 0.46, 260), y = A.y + A.h * 0.52, a = tilt.v;
    g.strokeStyle = '#8a5a2a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, A.y + A.h * 0.96); g.moveTo(x - 60, A.y + A.h * 0.96); g.lineTo(x + 60, A.y + A.h * 0.96); g.stroke();
    const dy = a * A.h * 0.13; g.beginPath(); g.moveTo(x - w, y + dy); g.lineTo(x + w, y - dy); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();
    [[-1, L, dy], [1, Rr, -dy]].forEach(([s, list, d]) => {
      const px = x + s * w * 0.62, py = y + d * 0.62 - 12, pw = w * 0.74, all = list.flatMap(([e, n]) => Array(n).fill(e));
      g.fillStyle = '#ffd98a'; PP.roundRect(g, px - pw / 2, py - 6, pw, 16, 8); g.fill();
      const cols = Math.max(2, Math.ceil(Math.sqrt(all.length * 1.4))), z = Math.min(pw / cols, (py - A.y) / Math.max(1, Math.ceil(all.length / cols)), 64);
      all.forEach((e, i) => S.spr(`w${s}${i}`, e, px + (i % cols - (Math.min(cols, all.length) - 1) / 2) * z, py - z * (0.5 + Math.floor(i / cols)), z * 0.95, { still: true }));
      if (s > 0 && onRight) S.hit('pan', px - pw / 2, A.y, pw, A.h, onRight);
    });
  }
  const lean = (tilt, l, r) => { tilt.v += (PP.clamp((l - r) / 3, -1, 1) - tilt.v) * 0.08; };
  K.same = (S, { n, e, e2 }) => {
    let have = 0; const tilt = { v: 1 };
    S.scene = (g, A) => { lean(tilt, n, have); scale(S, g, A, [[e, n]], [[e2, have]], tilt, () => { if (have < 14) { have++; PP.sfx.up(have); } }); };
    return S.act({ q: 'q_same', undo: () => { have = Math.max(0, have - 1); }, check: () => (have === n ? '' : have < n ? 'e_light' : 'e_heavy'), want: () => (have < n ? 'pan' : have > n ? 'undo' : 'ok') });
  };
  K.missing = (S, { left, add, box }) => { // left = [a] or [a, b]; the right side is add + ?
    const total = left.reduce((a, b) => a + b, 0), right = total - add, tilt = { v: 0 }; let put = box ? right : 0, open = false;
    const eq = (v) => (box ? `${v} + ${add} = ${total}` : `${left.join(' + ')} = ${add} + ${v}`); S.eq = eq(box ? '🎁' : '?'); if (box) S.eq = eq('?');
    S.scene = (g, A) => { lean(tilt, total, add + put); scale(S, g, A, left.map((n, i) => [i ? '🍊' : '🍎', n]), [['🍎', add], ...(box && !open ? [['🎁', 1]] : [['🍓', put]])], tilt); };
    return S.ask({ q: box ? 'q_box' : 'q_missing', opts: three(right, [total, add], 0), right, why: (v) => (v === total ? 'e_total' : 'e_tip'), show: async (v) => { put = v; open = true; await S.pause(2300); open = false; put = box ? right : 0; }, won: () => { put = right; open = true; S.eq = eq(right); }, rest: 1500 });
  };

  // ---------- the lessons ----------
  const things = () => { const a = pick(ANY); return { e: a }; };
  // tap to bring n things, counted out loud
  const bring = (n, e, room) => (S) => S.taps(n, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h); set(S, 'a', k, e, inner(A), { room: room || n, from: { x: A.cx, y: A.y + A.h + 80 } }); }, async (k) => { S.eq = String(k); PP.sfx.up(k); });
  const kitPlay = (name, args) => (S) => K[name](S, args);
  const D = (d, a, b, c) => [a, b, c][d];

  PP.LESSONS = [
    { id: 'numa', mod: 0, play: bring(5, '🐞'), gen: (d) => pick([['count', { n: ri(...D(d, [1, 3], [2, 5], [3, 5])), ...things() }], ['collect', { n: ri(...D(d, [1, 3], [2, 5], [3, 5])), ...things() }]]) },
    { id: 'numb', mod: 0, play: bring(10, '🐤'), gen: (d) => pick([['count', { n: ri(...D(d, [3, 6], [5, 8], [7, 10])), ...things() }], ['collect', { n: ri(...D(d, [3, 6], [5, 8], [7, 10])), ...things() }]]) },
    { id: 'numc', mod: 0, play: (S) => S.taps(5, (g, A, t, k) => [[k, '🍎', 'a'], [2, '🍎', 'b']].forEach(([n, e, id], i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { on: i ? k < 2 : k > 2 }); set(S, id, n, e, inner(q), { room: 5 }); })),
      gen: (d) => { const b = ri(...D(d, [1, 3], [2, 6], [4, 8])), gap = D(d, 3, 2, 1), v = Math.random() < 0.5; return ['compare', { a: v ? b + gap : b, b: v ? b : b + gap, ...things(), less: d > 0 && Math.random() < 0.4 }]; } },
    { id: 'numd', mod: 0, play: (S) => { const at = { i: -1, open: true }; path(S, [1, 2, 3, 4, 5], -1, at); const f = S.scene; return S.taps(5, (g, A, t) => f(g, A, t), async (k) => { at.i = k - 1; S.mark = k; PP.sfx.up(k); }); },
      gen: (d) => { const len = 5, from = D(d, 1, ri(2, 6), ri(6, 15)); return ['next', { from, len, hide: d ? ri(1, 4) : ri(3, 4) }]; } },

    { id: 'suma', mod: 1, play: (S) => S.taps(1, (g, A, t, k) => { if (!k) [[3, 'a', R], [2, 'b', B]].forEach(([n, id, fill], i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { fill }); set(S, id, n, '🐸', inner(q)); }); else { S.box(A.x, A.y, A.w, A.h); grid(5, inner(A), 92).forEach((p, i) => S.spr(i < 3 ? 'a' + i : 'b' + (i - 3), '🐸', p.x, p.y, p.s, { glow: S.mark > i, big: S.mark === i + 1 })); } }, async () => { PP.sfx.whoosh(); await S.pause(600); await S.count(5); }),
      gen: (d) => { const n = ri(...D(d, [2, 3], [3, 5], [4, 5])), a = ri(1, n - 1); return ['join', { a, b: n - a, ...things() }]; } },
    { id: 'sumb', mod: 1, play: (S) => S.taps(4, (g, A, t, k) => { S.eq = `5 + ${k}`; const [q, r] = [half(A, 0), half(A, 1)]; S.box(q.x, q.y, q.w, q.h, { fill: R }); S.box(r.x, r.y, r.w, r.h, { fill: B }); set(S, 'a', 5, '🍓', inner(q)); set(S, 'b', k, '🍓', inner(r), { room: 5 }); }),
      gen: (d) => { const n = ri(...D(d, [4, 6], [6, 8], [8, 10])), a = ri(d ? 2 : 1, n - 1); return ['join', { a, b: n - a, ...things() }]; } },
    { id: 'sumc', mod: 1, play: async (S) => { const x = { n: 0, over: 0 }; frameOf(S, 10, 6, '🐞', x, '🐝'); const f = S.scene; await S.taps(4, (g, A, t) => f(g, A, t), async (k) => { x.n = k; PP.sfx.up(k); }); },
      gen: (d) => { const total = d ? 10 : 5; return ['bond', { total, n: d ? ri(d === 1 ? 5 : 2, 9) : ri(1, 4), e: '🐞', e2: '🐝' }]; } },
    { id: 'sumd', mod: 1, play: (S) => S.taps(4, (g, A, t, k) => { S.eq = k ? `${k} + ${k} = ${2 * k}` : ''; [0, 1].forEach((i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { fill: i ? B : R }); set(S, 'ab'[i], k, '🦋', inner(q), { room: 4 }); }); }),
      gen: (d) => { const a = ri(...D(d, [1, 3], [2, 5], [4, 8])); return ['join', { a, b: a, ...things() }]; } },

    { id: 'suba', mod: 2, play: (S) => S.taps(3, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h); grid(5, inner(A), 110).forEach((p, i) => S.spr('a' + i, '🎈', p.x, i >= 5 - k ? A.y - 400 : p.y, p.s)); }, async (k) => { S.eq = String(5 - k); PP.sfx.whoosh(); }),
      gen: (d) => { const a = ri(...D(d, [2, 3], [3, 5], [4, 5])); return ['take', { a, b: ri(1, a - 1), ...things() }]; } },
    { id: 'subb', mod: 2, play: (S) => S.taps(4, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h); grid(10, inner(A), 92).forEach((p, i) => S.spr('a' + i, '🐦', i >= 10 - k ? A.x + A.w + 300 : p.x, p.y, p.s)); }, async (k) => { S.eq = String(10 - k); PP.sfx.whoosh(); }),
      gen: (d) => { const a = ri(...D(d, [4, 6], [6, 8], [8, 10])); return ['take', { a, b: ri(d ? 2 : 1, d === 2 ? a - 1 : 3), ...things() }]; } },
    { id: 'subc', mod: 2, play: (S) => S.taps(3, (g, A, t, k) => { const s = Math.min(A.w / 5, A.h * 0.38, 92), y = A.y + A.h / 2; for (let i = 0; i < 5; i++) S.spr('a' + i, '🐵', A.cx + (i - 2) * s, y - s * 0.6, s * 0.92, { glow: k === 3 && i > 2 }); for (let i = 0; i < k; i++) S.spr('b' + i, '🍌', A.cx + (i - 2) * s, y + s * 0.6, s * 0.88, { from: { x: A.cx, y: A.y + A.h + 80 } }); }),
      gen: (d) => { const a = ri(...D(d, [3, 4], [4, 6], [6, 9])); return ['diff', { a, b: ri(1, a - 1) }]; } },
    { id: 'subd', mod: 2, play: async (S) => { let n = 3, c = 0; const go = (v) => { if (n + v < 0 || n + v > 9) return; n += v; c++; PP.sfx[v > 0 ? 'up' : 'whoosh'](n); }; S.scene = (g, A) => { S.eq = String(n); S.box(A.x, A.y, A.w, A.h); set(S, 'a', n, '🐟', inner(A), { room: 9, from: { x: A.x - 100, y: A.y } }); }; S.want = () => '+'; await new Promise((ok) => S.buttons(['+', '−'].map((v) => ({ v, label: v, fn: () => { go(v === '+' ? 1 : -1); if (c === 6) ok(); } })))); S.clear(); await S.pause(700); },
      gen: (d) => { const op = pick(['+', '−']), b = ri(1, D(d, 2, 3, 4)); return ['sign', { op, a: op === '+' ? ri(1, D(d, 3, 5, 6)) : b + ri(1, D(d, 2, 4, 5)), b, ...things() }]; } },

    { id: 'ten', mod: 3, gen: (d) => ['tens', { t: D(d, 1, 1, ri(2, 3)), o: ri(2, D(d, 4, 9, 9)) }] }, // has its own lesson in js/tutor.js
    { id: 'tena', mod: 3, play: (S) => S.taps(5, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h, { fill: 'rgba(20,26,64,.45)' }); if (k) lamps(S, k, 0, inner(A)); }, async (k) => { S.eq = String(k * 10); PP.sfx.up(k); await S.num(k * 10); }),
      gen: (d) => (d === 2 ? ['tens', { t: ri(2, 5), o: ri(1, 9) }] : ['tens', { t: ri(...D(d, [1, 3], [3, 6])), o: 0 }]) },
    { id: 'tenb', mod: 3, play: (S) => S.taps(2, (g, A, t, k) => [31, 19].forEach((n, i) => { const q = half(A, i); S.box(q.x, q.y, q.w, q.h, { fill: 'rgba(20,26,64,.45)' }); const f = k > i ? 0.3 : 1; S.text(String(n), q.x + q.w / 2, q.y + q.h * f / 2, Math.min(100, q.h * f * 0.7)); if (k > i) lamps(S, Math.floor(n / 10), n % 10, inner({ x: q.x, y: q.y + q.h * 0.3, w: q.w, h: q.h * 0.7 }, 6), 'z' + i); })),
      gen: (d) => { let a, b; do { a = ri(...D(d, [5, 19], [11, 39], [21, 69])); b = d === 2 && a % 11 ? (a % 10) * 10 + Math.floor(a / 10) : ri(...D(d, [5, 19], [11, 39], [21, 69])); } while (a === b || b < 5 || b > 69 || (!d && Math.abs(a - b) < 5)); return ['big', { a, b }]; } },
    { id: 'tenc', mod: 3, play: (S) => S.taps(4, (g, A, t, k) => { S.box(A.x, A.y, A.w, A.h, { fill: 'rgba(20,26,64,.45)' }); lamps(S, k, 3, inner(A)); }, async (k) => { S.eq = String(k * 10 + 3); PP.sfx.pop(); }),
      gen: (d) => (Math.random() < 0.5 ? ['addtens', { a: ri(1, D(d, 1, 2, 3)), b: ri(1, D(d, 2, 3, 3)) }] : ['tenmore', { t: ri(1, D(d, 2, 4, 5)), o: D(d, 0, ri(1, 5), ri(1, 9)), less: d === 2 && Math.random() < 0.5 }]) },

    { id: 'mula', mod: 4, play: (S) => S.taps(3, (g, A, t, k) => plates(S, A, 3, (i) => (i < k ? 2 : 0), '🍓'), async (k) => { S.eq = String(k * 2); PP.sfx.up(k); }),
      gen: (d) => { const k = ri(2, D(d, 2, 3, 4)), m = ri(2, D(d, 3, 4, 5)); return [pick(['making', 'groups']), { k, m, e: pick(FOOD) }]; } },
    { id: 'mulb', mod: 4, play: (S) => S.taps(5, (g, A, t, k) => { grid(5, A, 150).slice(0, k).forEach((p, i) => S.spr('p' + i, '👟', p.x, p.y, p.s)); }, async (k) => { S.eq = String(k * 2); PP.sfx.up(k); await S.num(k * 2); }),
      gen: (d) => { const k = ri(...D(d, [2, 3], [3, 5], [5, 8])); return d && Math.random() < 0.35 ? ['next', { from: 2, len: 5, hide: ri(2, 4), step: 2 }] : ['groups', { k, m: 2, e: pick(['🧦', '👟', '🍒', '🧤']) }]; } },
    { id: 'mulc', mod: 4, play: (S) => S.taps(4, (g, A, t, k) => { const s = Math.min(A.w / 3, A.h / 4, 92); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = A.cx + (j - 1) * s, y = A.y + A.h / 2 + (i - 1.5) * s; g.fillStyle = 'rgba(90,50,20,.45)'; g.beginPath(); g.ellipse(x, y + s * 0.2, s * 0.4, s * 0.2, 0, 0, 7); g.fill(); if (i < k) S.spr(`r${i}-${j}`, '🌻', x, y, s * 0.86); } }, async (k) => { S.eq = String(k * 3); PP.sfx.up(k); }),
      gen: (d) => ['rows', { r: ri(2, D(d, 2, 3, 4)), c: ri(2, D(d, 3, 4, 5)), e: pick(['🌻', '🥕', '🍓', '⭐']), turn: d > 0 }] },
    { id: 'muld', mod: 4, play: (S) => S.taps(4, (g, A, t, k) => grid(4, A, 150).slice(0, k).forEach((p, i) => S.spr('h' + i, '🖐️', p.x, p.y, p.s)), async (k) => { S.eq = String(k * 5); PP.sfx.up(k); await S.num(k * 5); }),
      gen: (d) => { const by = d && Math.random() < 0.5 ? 10 : 5; return d === 2 && Math.random() < 0.35 ? ['next', { from: 5, len: 5, hide: ri(2, 4), step: 5 }] : ['hands', { by, k: ri(...D(d, [1, 3], [2, 5], [4, 6])) }]; } },

    { id: 'diva', mod: 5, play: kitPlay('share', { n: 4, k: 2, e: '🍪' }), gen: (d) => { const k = ri(2, D(d, 2, 3, 4)); return ['share', { k, n: k * ri(...D(d, [2, 3], [2, 3], [2, 4])), e: pick(FOOD), then: d ? 'each' : '' }]; } },
    { id: 'divb', mod: 5, play: kitPlay('bags', { n: 6, m: 2, e: '🍊' }), gen: (d) => { const m = ri(2, D(d, 2, 4, 5)); return ['bags', { m, n: m * ri(2, D(d, 3, 4, 4)), e: pick(FOOD) }]; } },
    { id: 'divc', mod: 5, play: kitPlay('share', { n: 5, k: 2, e: '🍓' }), gen: (d) => { const k = ri(2, D(d, 2, 3, 4)), q = ri(1, D(d, 2, 3, 3)); return ['share', { k, n: k * q + ri(d === 2 ? 0 : 1, k - 1), e: pick(FOOD), then: 'rest' }]; } },
    { id: 'divd', mod: 5, play: kitPlay('share', { n: 8, k: 2, e: '🍎' }), gen: (d) => ['share', { k: 2, n: 2 * ri(...D(d, [1, 3], [2, 5], [4, 7])), e: pick(FOOD), then: 'each' }] },

    { id: 'fraa', mod: 6, play: kitPlay('cut', { e: 0 }), gen: (d) => (d < 2 && Math.random() < 0.3 ? ['cut', { e: ri(0, 2) }] : ['fair', { n: D(d, 2, pick([2, 4]), pick([3, 4])), list: shuffle(d ? [1, 0, 0] : [1, 0]) }]) },
    { id: 'frab', mod: 6, play: kitPlay('cut', { e: 1 }), gen: (d) => (!d && Math.random() < 0.4 ? ['cut', { e: 2 }] : ['part', { q: 2, list: shuffle([D(d, [1, 2], [1, 2], [2, 4]), D(d, [2, 2], [1, 4], [1, 4]), ...(d ? [D(d, 0, [2, 3], [3, 4])] : [])]) }]) },
    { id: 'frac', mod: 6, play: (S) => S.taps(4, (g, A, t, k) => { pie(g, A.cx, A.y + A.h / 2, Math.min(A.w, A.h) * 0.44, k < 2 ? [0] : k < 4 ? even(2) : even(4), true); }, async (k) => PP.sfx[k % 2 ? 'tap' : 'pop'](k)),
      gen: (d) => (d === 2 && Math.random() < 0.5 ? ['color', { a: ri(1, 3), b: 4 }] : d === 0 && Math.random() < 0.5 ? ['color', { a: 1, b: 4 }] : ['part', { q: d === 2 ? pick([3, 4]) : 4, list: d === 2 ? shuffle([[1, 3], [1, 4], [1, 2]]) : shuffle([[1, 4], [1, 2], ...(d ? [[3, 4]] : [])]) }]) },
    { id: 'frad', mod: 6, play: (S) => S.taps(3, (g, A, t, k) => { const n = [1, 2, 4, 8][k]; pie(g, A.cx, A.y + A.h / 2, Math.min(A.w, A.h) * 0.44, even(n), [0]); }, async (k) => PP.sfx.pop(k)),
      gen: (d) => { const [a, b] = pick(D(d, [[2, 4], [2, 8]], [[2, 3], [2, 4], [4, 8]], [[3, 4], [2, 3], [4, 6], [6, 8]])), v = Math.random() < 0.5; return ['slice', v ? { a, b } : { a: b, b: a }]; } },

    { id: 'bala', mod: 7, play: kitPlay('same', { n: 2, e: '🍎', e2: '🍊' }), gen: (d) => ['same', { n: ri(...D(d, [1, 3], [3, 6], [6, 10])), e: '🍎', e2: pick(['🍊', '🍓']) }] },
    { id: 'balb', mod: 7, play: kitPlay('same', { n: 4, e: '🍎', e2: '🍓' }), gen: (d) => { const n = ri(...D(d, [2, 4], [4, 6], [6, 10])); return ['missing', { left: [n], add: ri(1, n - 1) }]; } },
    { id: 'balc', mod: 7, play: (S) => { const tilt = { v: 0 }; return S.taps(1, (g, A, t, k) => { lean(tilt, 5, 5); scale(S, g, A, [['🍎', 5]], [['🍎', 2], k ? ['🍓', 3] : ['🎁', 1]], tilt); }, async () => { PP.sfx.pop(); }); }, gen: (d) => { const n = ri(...D(d, [3, 4], [4, 7], [7, 10])); return ['missing', { left: [n], add: ri(1, n - 1), box: true }]; } },
    { id: 'bald', mod: 7, play: (S) => { const tilt = { v: 0 }; return S.taps(3, (g, A, t, k) => { S.eq = k ? `5 = ${k} + ${5 - k}` : '5'; lean(tilt, 5, 5); scale(S, g, A, [['🍎', 5]], [['🍎', k], ['🍓', 5 - k]], tilt); }); }, gen: (d) => { const n = ri(...D(d, [3, 4], [5, 7], [7, 10])), a = ri(1, n - 1); let c; do c = ri(1, n - 1); while (c === a && n > 2); return ['missing', { left: [a, n - a], add: c }]; } },
  ];
  // shared with the free play rooms
  PP.mathArt = { set, half, inner, lamps, plates, pie, even, scale, lean, PALS, ANY };
})();
