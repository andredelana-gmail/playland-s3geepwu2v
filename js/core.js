// Leo's Playland: shared helpers (sound, voice, storage, confetti, math)
window.PP = (() => {
  const games = [];

  // ---------- storage ----------
  const KEY = 'leo-playland-v1';
  let data = { opts: { sound: true, voice: true } }; // settings of this device; stars belong to players (players.js)
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) data = Object.assign(data, JSON.parse(raw));
  } catch (e) { /* storage unavailable: play without saving */ }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  const myStars = () => PP.players.current().stars;
  function bestStars(gameId, level) { return (myStars()[gameId] || {})[level] || 0; }
  function setStars(gameId, level, n) {
    const before = totalStars();
    PP.players.win(gameId, level, n);
    return totalStars() - before; // newly earned
  }
  function totalStars(stars = myStars()) {
    let t = 0;
    for (const [id, g] of Object.entries(stars)) if (id[0] !== '_') for (const n of Object.values(g)) t += n; // _made and _trip: see rewards.js
    return t;
  }
  function levelReached(gameId) {
    const g = myStars()[gameId] || {};
    let l = 0;
    while (g[l]) l++;
    return l; // first level not finished yet
  }

  // ---------- sound (synthesised, no files) ----------
  // The sound output can go silent without an error: after a call, another app, or a change of speaker, it may
  // stand still or keep playing to a place nobody hears. So a new one is made after every return to the game and
  // whenever its clock stops. In mode B (settings, sound test) it plays as media, through an <audio> element.
  let ac = null, old = false, media = null, watch = 0;
  function drop() { const a = ac; ac = null; old = false; if (media) { media.el.pause(); media.el.srcObject = null; media = null; } if (a) a.close().catch(() => {}); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) old = true; });
  try { navigator.mediaDevices.addEventListener('devicechange', () => { old = true; }); } catch (e) {}
  function check() { // is the clock of the sound moving?
    if (watch || !ac) return;
    const a = ac, t = a.currentTime; watch = setTimeout(() => { watch = 0; if (a === ac && !document.hidden && a.currentTime === t) old = true; }, 700); // the next tap makes a new one
  }
  function out() {
    const a = ctx(); if (!a || !data.opts.media) return a && a.destination;
    if (!media) { const node = a.createMediaStreamDestination(), el = new Audio(); el.srcObject = node.stream; media = { node, el }; }
    if (media.el.paused) media.el.play().catch(() => {});
    return media.node;
  }
  function ctx(tap) {
    if (tap && old) drop();
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      // iPhone: keep talking even when the ringer switch is on silent
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (tap) check();
    return ac;
  }
  function tone(freq, dur, type = 'sine', vol = 0.18, when = 0, slide = 0) {
    if (!data.opts.sound) return;
    const a = ctx(); if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out());
    o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    tap() { tone(660, 0.08, 'triangle', 0.15); },
    pop() { tone(500, 0.12, 'sine', 0.22, 0, 500); },
    good() { tone(660, 0.1, 'triangle', 0.18); tone(880, 0.12, 'triangle', 0.18, 0.08); tone(1320, 0.16, 'triangle', 0.15, 0.16); },
    chomp() { tone(220, 0.09, 'square', 0.08, 0, -120); tone(330, 0.12, 'sine', 0.2, 0.06, 300); },
    nope() { tone(300, 0.16, 'sawtooth', 0.07, 0, -140); tone(220, 0.2, 'sawtooth', 0.07, 0.12, -100); },
    whoosh() { tone(900, 0.25, 'sine', 0.08, 0, -700); },
    up(n = 0) { tone(440 * Math.pow(2, Math.min(n, 14) / 12), 0.1, 'triangle', 0.14); },
    down() { tone(400, 0.18, 'triangle', 0.12, 0, -200); },
    clang(n = 1) { tone(900 + n * 220, 0.16, 'square', 0.05, 0, -300); tone(1800 + n * 300, 0.3, 'triangle', 0.12, 0.01); tone(180, 0.08, 'sine', 0.25); },
    coin(n = 0) { tone(988 + n * 60, 0.08, 'triangle', 0.13); tone(1319 + n * 60, 0.22, 'triangle', 0.13, 0.07); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.5 : 0.16, 'triangle', 0.18, i * 0.14)); },
  };

  // ---------- confetti ----------
  const cv = document.getElementById('confetti');
  const cx = cv.getContext('2d');
  let bits = [], confRaf = 0;
  function confetti(n = 120) {
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#ff5d8f', '#ffd23f', '#2bb673', '#4aa3ff', '#a66cff', '#ff8a3d'];
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, power = Math.min(26, 13 + innerHeight / 70) * (0.55 + Math.random() * 0.6), a = 0.95 + Math.random() * 0.45; // two cannons, one in each corner
      bits.push({
        x: side > 0 ? -10 : innerWidth + 10, y: innerHeight * 0.92,
        vx: side * Math.cos(a) * power, vy: -Math.sin(a) * power,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, flip: Math.random() * 6, k: i % 3,
        s: 8 + Math.random() * 8, c: cols[i % cols.length], life: 0,
      });
    }
    if (!confRaf) confRaf = requestAnimationFrame(confTick);
  }
  function confTick() {
    cx.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter((b) => b.y < cv.height + 30 && b.life < 400);
    for (const b of bits) {
      b.vy += 0.36; b.vx *= 0.985; b.vy *= 0.985; b.flip += 0.16; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life++;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r);
      cx.scale(1, Math.max(0.12, Math.abs(Math.cos(b.flip)))); cx.fillStyle = b.c; cx.beginPath();
      if (b.k === 0) cx.arc(0, 0, b.s * 0.42, 0, 7); else cx.roundRect ? cx.roundRect(-b.s / 2, -b.s * (b.k === 1 ? 0.5 : 0.24), b.s, b.s * (b.k === 1 ? 1 : 0.48), 2.5) : cx.rect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      cx.fill();
      cx.restore();
    }
    confRaf = bits.length ? requestAnimationFrame(confTick) : 0;
    if (!confRaf) cx.clearRect(0, 0, cv.width, cv.height);
  }

  // ---------- toast ----------
  let toastT = 0;
  function toast(text, ms = 1600) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(toastT);
    toastT = setTimeout(() => { el.hidden = true; }, ms);
  }

  // ---------- canvas helper: fills its parent, handles DPR ----------
  function fitCanvas(parent) {
    const c = document.createElement('canvas');
    parent.appendChild(c);
    const g = c.getContext('2d');
    const view = { c, g, w: 0, h: 0, dpr: 1 };
    function resize() {
      const r = parent.getBoundingClientRect();
      view.dpr = Math.min(window.devicePixelRatio || 1, 2);
      view.w = Math.max(1, r.width); view.h = Math.max(1, r.height);
      c.width = Math.round(view.w * view.dpr); c.height = Math.round(view.h * view.dpr);
      g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      if (view.onResize) view.onResize();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();
    view.destroy = () => { ro.disconnect(); c.remove(); };
    return view;
  }

  // ---------- small utils ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  // Emoji as cached bitmaps (fast to draw many times).
  const emojiCache = new Map();
  function emoji(ch, size) {
    const s = Math.max(8, Math.round(size));
    const key = ch + '|' + s;
    let c = emojiCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = Math.ceil(s * 1.3);
      const g = c.getContext('2d');
      g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ch, c.width / 2, c.height / 2 + s * 0.06);
      emojiCache.set(key, c);
    }
    return c;
  }
  function drawEmoji(g, ch, x, y, size) {
    const c = emoji(ch, size * 1.4 > 160 ? size : size * 1.4); // render a bit larger for crisp DPR
    g.drawImage(c, x - size * 0.65, y - size * 0.65, size * 1.3, size * 1.3);
  }

  const STICKERS = ['🦄', '🦖', '🚀', '🐙', '🌈', '🦁', '🍦', '🐢', '🏰', '🐬', '🦋', '🚂', '🐼', '🌻', '🛸', '🐯', '🍩', '🦒', '⚽', '🐧', '🎸', '🦕', '🐳', '🌋', '🧁', '🦊', '🏎️', '🦜', '🪐', '👑', '🐉', '🍓', '🎡', '🦉', '🚁', '🐨', '🍉', '🥁', '🦈', '🌵', '🚒', '🐸', '🍕', '🎺', '🦩', '⛵', '🐰', '🍄', '🤖', '🦚', '🎈', '🐘', '🍪', '🎻', '🦔', '🚜', '🌞', '🐝', '🍭', '🧸', '🦓', '🪁', '🍍', '🐌', '🎠', '🦦', '🚲', '🌙', '🐞', '🍒', '🎩', '🦘', '🚢', '🌸', '🐊', '🍔', '🎯', '🦭', '🛹', '❄️', '🦀', '🥨', '💎', '🦥', '🛶', '🌳', '🐿️', '🍯', '🎨', '🐲'];

  return {
    games, data, save, bestStars, setStars, totalStars, levelReached,
    sfx, confetti, toast, fitCanvas,
    rand, randi, pick, shuffle, clamp, roundRect, drawEmoji, STICKERS,
    audioUnlock: ctx, audioOut: out, audioFresh: drop,
  };
})();
