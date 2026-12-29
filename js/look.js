// The look shared by every screen: 3D worlds behind the games, props, icons, panels, particles and movement.
// Worlds, props and cover art were modelled for this game with Three.js; nothing 3D runs on the device.
(() => {
  // ---------- worlds ----------
  // name: [sky colour until the picture has arrived, ground colour]
  const TONE = { meadow: ['#8fd8fb', '#7fdc74'], beach: ['#8fdcf7', '#f7dba0'], snow: ['#b5d3f5', '#f1f7ff'], desert: ['#ffbd80', '#f3bf7c'], candy: ['#ffbcd9', '#ffcfe3'], night: ['#2e2566', '#4d419e'], toys: ['#8f7df0', '#9181f0'], study: ['#ffc06b', '#ffc87f'], town: ['#8bd4f7', '#83d983'], garden: ['#8bdce0', '#8edb74'], space: ['#241f58', '#5c4ca8'], rail: ['#93a2f5', '#83d3a3'], lava: ['#6b2536', '#7d4450'], sea: ['#5fbdf2', '#2f9fe6'], jungle: ['#5cc0a4', '#62c261'], cave: ['#35205a', '#5b4478'] };
  const TOUR = ['meadow', 'toys', 'study', 'town', 'garden', 'rail', 'beach', 'candy', 'snow', 'desert', 'night', 'space'];
  const HOME = { 'crowd-run': 0, 'buddy-blocks': 1, 'letter-pals': 2, 'car-jam': 3, grow: 4, 'color-train': 5, 'rescue-show': 6, quiz: 7 };
  PP.worldOf = (id, level) => TOUR[((HOME[id] || 0) + Math.floor(level / PP.GROUP)) % TOUR.length];
  PP.isDark = (name) => ['night', 'space', 'lava', 'cave'].includes(name);
  const pics = new Map();
  function pic(src) {
    let p = pics.get(src);
    if (!p) { const im = new Image(); p = { im, ready: false, at: 0 }; im.onload = () => { p.ready = true; p.at = performance.now(); }; im.src = src; pics.set(src, p); }
    return p;
  }
  PP.pic = pic;
  function cover(g, p, x, y, w, h, fy = 0.5) { // fills the box, keeping the picture's shape
    const { width: a, height: b } = p.im, k = Math.max(w / a, h / b), W = w / k, H = h / k;
    g.drawImage(p.im, (a - W) / 2, (b - H) * fy, W, H, x, y, w, h);
  }
  // soft = 0..1: a veil over the ground, so a board in front of it stays easy to read
  PP.world = (g, name, w, h, soft = 0) => {
    const [a, b] = TONE[name], p = pic(`art/bg/${name}-${h > w ? 'tall' : 'wide'}.webp`), k = p.ready ? Math.min(1, (performance.now() - p.at) / 300) : 0;
    if (k < 1) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(0.5, a); s.addColorStop(0.62, b); g.fillStyle = s; g.fillRect(0, 0, w, h); }
    if (k) { g.globalAlpha = k; cover(g, p, 0, 0, w, h, 0.75); g.globalAlpha = 1; }
    if (soft) { g.globalAlpha = soft; g.fillStyle = PP.isDark(name) ? '#241c52' : b; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  };
  PP.skyline = (g, name, x, y, w, h) => { // sky and hills only
    const p = pic(`art/bg/${name}-sky.webp`); g.fillStyle = TONE[name][0]; g.fillRect(x, y, w, h); if (p.ready) cover(g, p, x, y, w, h, 1);
  };
  PP.tone = (name) => TONE[name];

  // ---------- props (trees, balloons, houses ...) ----------
  const props = pic('art/props.webp');
  // x = middle, y = where it stands, h = height for a picture as tall as a tree (others keep their own size)
  PP.prop = (g, name, x, y, h, turn = 0) => {
    const q = PP.PROPS[name]; if (!props.ready || !q) return false;
    const k = h / 256, w = q[2] * k, hh = q[3] * k;
    if (turn) { g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(props.im, q[0], q[1], q[2], q[3], -w / 2, -hh, w, hh); g.restore(); } else g.drawImage(props.im, q[0], q[1], q[2], q[3], x - w / 2, y - hh, w, hh);
    return true;
  };

  // ---------- icons ----------
  PP.icon = (name) => `<svg class="ic" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PP.ICONS[name]}</svg>`;
  PP.icons = (root) => root.querySelectorAll('[data-i]').forEach((e) => { if (!e.firstChild) e.innerHTML = PP.icon(e.dataset.i); });
  PP.icons(document);

  // ---------- panels on the canvas ----------
  const shade = (c, k) => '#' + [1, 3, 5].map((i) => { const n = parseInt(c.slice(i, i + 2), 16); return Math.round(k > 0 ? n + (255 - n) * k : n * (1 + k)).toString(16).padStart(2, '0'); }).join('');
  PP.shade = shade;
  // A thick toy board: shadow, rim and a sunken floor
  PP.tray = (g, x, y, w, h, r, rim, floor) => {
    g.save(); g.shadowColor = 'rgba(20,16,60,.35)'; g.shadowBlur = 22; g.shadowOffsetY = 10; g.fillStyle = shade(rim, -0.3); PP.roundRect(g, x, y + 7, w, h, r); g.fill(); g.restore();
    const e = g.createLinearGradient(0, y, 0, y + h); e.addColorStop(0, shade(rim, 0.35)); e.addColorStop(0.12, rim); e.addColorStop(1, shade(rim, -0.08));
    g.fillStyle = e; PP.roundRect(g, x, y, w, h, r); g.fill();
    const m = Math.max(6, r * 0.42), f = g.createLinearGradient(0, y + m, 0, y + h - m); f.addColorStop(0, shade(floor, -0.22)); f.addColorStop(0.08, floor); f.addColorStop(1, shade(floor, 0.07));
    g.fillStyle = f; PP.roundRect(g, x + m, y + m, w - 2 * m, h - 2 * m, r * 0.7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; PP.roundRect(g, x + 2.5, y + 2.5, w - 5, h - 5, r - 2); g.stroke();
  };
  PP.glass = (g, x, y, w, h, r, a = 0.9) => { // a light card
    g.save(); g.shadowColor = 'rgba(20,16,60,.22)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = `rgba(255,255,255,${a})`; PP.roundRect(g, x, y, w, h, r); g.fill(); g.restore();
  };

  // ---------- movement ----------
  const c1 = 1.70158, c3 = c1 + 1;
  PP.ease = { out: (k) => 1 - Math.pow(1 - k, 3), back: (k) => 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2), inOut: (k) => k * k * (3 - 2 * k), bounce: (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; } };
  const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  PP.calm = () => calm.matches;
  let where = [innerWidth / 2, innerHeight / 2]; // the last tap: new screens open from there
  addEventListener('pointerdown', (e) => { where = [e.clientX, e.clientY]; }, true);
  PP.reveal = (el) => {
    if (calm.matches || !el.animate) return;
    const [x, y] = where, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    el.animate([{ clipPath: `circle(24px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 480, easing: 'cubic-bezier(.5,0,.2,1)' });
  };

  // ---------- particles on a game's canvas ----------
  PP.fx = () => {
    let list = [];
    const soft = new Map();
    function glow(c) { let s = soft.get(c); if (!s) { s = document.createElement('canvas'); s.width = s.height = 64; const q = s.getContext('2d'), a = q.createRadialGradient(32, 32, 2, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(0.25, c); a.addColorStop(1, c + '00'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); soft.set(c, s); } return s; }
    const put = (p) => { if (list.length < 260) list.push({ t: 0, vx: 0, vy: 0, g: 0, spin: 0, a: Math.random() * 6, ...p }); };
    return {
      pop(x, y, c = '#ffd23f', n = 10, power = 1) { // chips and sparks fly off, and a ring opens
        put({ k: 'ring', x, y, c, s: 26 * power, life: 0.35 });
        for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.5, v = (110 + Math.random() * 190) * power; put({ k: i % 3 ? 'chip' : 'glow', x, y, c: i % 4 === 1 ? '#ffffff' : c, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 620, s: (4 + Math.random() * 6) * power, spin: 8 - Math.random() * 16, life: 0.45 + Math.random() * 0.3 }); }
      },
      star(x, y, n = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 150; put({ k: 'star', x, y, c: '#ffd23f', vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 260, s: 7 + Math.random() * 8, spin: 5 - Math.random() * 10, life: 0.8 }); } },
      dust(x, y, n = 5, c = '#ffffff') { for (let i = 0; i < n; i++) put({ k: 'puff', x: x + PP.rand(-8, 8), y, c, vx: PP.rand(-60, 60), vy: PP.rand(-50, -8), s: PP.rand(6, 13), life: PP.rand(0.35, 0.6) }); },
      say(x, y, text, c = '#ff8a1e', size = 34) { put({ k: 'text', x, y, text, c, vy: -70, s: size, life: 1 }); },
      draw(g, dt) {
        list = list.filter((p) => (p.t += dt) < p.life);
        for (const p of list) {
          const k = p.t / p.life; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt;
          g.globalAlpha = Math.max(0, 1 - k * k);
          if (p.k === 'ring') { g.strokeStyle = p.c; g.lineWidth = 7 * (1 - k); g.beginPath(); g.arc(p.x, p.y, p.s * (0.6 + 1.5 * PP.ease.out(k)), 0, 7); g.stroke(); }
          else if (p.k === 'glow') g.drawImage(glow(p.c), p.x - p.s * 1.6, p.y - p.s * 1.6, p.s * 3.2, p.s * 3.2);
          else if (p.k === 'puff') { g.globalAlpha *= 0.6; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s * (0.5 + k), 0, 7); g.fill(); }
          else if (p.k === 'text') { const z = p.s * (k < 0.2 ? PP.ease.back(k / 0.2) : 1); g.font = `700 ${Math.max(1, z)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = z * 0.24; g.strokeStyle = '#fff'; g.strokeText(p.text, p.x, p.y); g.fillStyle = p.c; g.fillText(p.text, p.x, p.y); }
          else { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; if (p.k === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? p.s * 0.45 : p.s; g.lineTo(Math.sin(i * 0.628) * r, -Math.cos(i * 0.628) * r); } g.fill(); } else { PP.roundRect(g, -p.s / 2, -p.s / 2, p.s, p.s, p.s * 0.3); g.fill(); } g.restore(); }
          g.globalAlpha = 1;
        }
      },
    };
  };
})();
