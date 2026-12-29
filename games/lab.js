// The inventor's lab: every finished invention of the workshop opens one. First a curiosity, then three
// experiments with the invention itself (choose how much, watch what happens, choose better), then what is
// behind it, and two questions. Right answers pay special coins, inside the limit of the day (js/coins.js).
(() => {
  // kind: what is watched. amount: what is chosen, 1 to 5. rounds: what changes and how much is just right
  const LAB = [
    { kind: 'go', amount: '💪', world: 'beach', water: true, rounds: [{ load: '🐭', need: 2 }, { load: '🐻', need: 3 }, { load: '🐘', need: 5 }] },
    { kind: 'up', amount: '💨', world: 'meadow', rounds: [{ need: 2 }, { load: '🧦', need: 3 }, { load: '🦉', need: 5 }] },
    { kind: 'go', amount: '💪', world: 'garden', rounds: [{ slope: 0, need: 2 }, { slope: 0.14, need: 3 }, { slope: 0.3, need: 5 }] },
    { kind: 'go', amount: '⛵', world: 'beach', water: true, wind: true, rounds: [{ wind: 3, need: 1 }, { wind: 2, need: 3 }, { wind: 1, need: 5 }] },
    { kind: 'go', amount: '💪', world: 'town', rounds: [{ ground: 'ice', need: 1 }, { ground: 'road', need: 3 }, { ground: 'sand', need: 5 }] },
    { kind: 'even', amount: '🐭', world: 'candy', rounds: [{ left: 2, need: 2 }, { left: 4, need: 4 }, { left: 3, need: 3 }] },
    { kind: 'go', amount: '🔥', world: 'rail', station: true, rounds: [{ cars: 1, need: 2 }, { cars: 2, need: 3 }, { cars: 4, need: 5 }] },
    { kind: 'up', amount: '🌀', world: 'town', spin: true, rounds: [{ need: 2 }, { load: '🐻', need: 3 }, { load: '🐘', need: 5 }] },
    { kind: 'sink', amount: '📦', world: 'beach', water: true, rounds: [{ size: 0.7, need: 2 }, { size: 1, need: 3 }, { size: 1.4, need: 5 }] },
    { kind: 'tower', amount: '🧱', world: 'desert', rounds: [{ tall: 2, need: 2 }, { tall: 3, need: 3 }, { tall: 5, need: 5 }] },
    { kind: 'up', amount: '🦵', world: 'space', jump: true, rounds: [{ ground: '🌙', need: 1 }, { ground: '🌍', need: 3 }, { ground: '🪐', need: 5 }] },
    { kind: 'up', amount: '⛽', world: 'space', far: true, rounds: [{ goal: '🌙', need: 2 }, { goal: '🔴', need: 4 }, { goal: '🪐', need: 5 }] },
  ];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const mix = (a, b, k) => a + (b - a) * k;

  function start(stage, api) {
    const no = api.level, spec = LAB[no], fact = PP.LAB[no], pic = PP.rewards.MAKE[no].pic, friend = PP.rewards.MAKE[no].friend;
    const view = PP.fitCanvas(stage), { g } = view, fx = PP.fx(), pays = PP.coins.on(), worth = PP.bestStars('_lab', no) ? 1 : 3;
    const rounds = worth === 1 ? PP.shuffle(spec.rounds) : spec.rounds, S = { t: 0, phase: 'load', r: 0, at: 0, to: 0, from: 0, k: 1, pick: 0, tries: 0, wrong: 0, got: 0, q: -1, shown: 0, since: 0 };
    const key = (k) => `lb_${fact.id}_${k}`;
    let raf = 0, last = performance.now(), stopped = false;
    const timers = new Set(), later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!stopped) fn(); }, ms); timers.add(id); };
    const ui = el('div', 'show-ui lab-ui'), top = el('div', 'show-q'), face = el('i', 'show-leo'), body = el('div', 'show-body'), words = el('p', 'show-text'), price = el('div', 'show-price'), foot = el('div', 'show-foot'), grid = el('div', 'show-a');
    words.setAttribute('aria-live', 'polite'); body.append(words); top.append(face, body, price); foot.append(grid); ui.append(top, foot); stage.append(ui); ui.classList.add('off');
    const steps = 3 + fact.qs.length, hud = (n) => api.mission({ emoji: pic, count: `${n}/${steps}` });
    let said = []; const speak = (...k) => { said = k; words.textContent = PP.phrase(k[k.length - 1]); PP.say(k); };
    top.onclick = () => repeat(); const repeat = () => { if (said.length) PP.say(said[said.length - 1]); };
    const coins = (on) => { price.hidden = !pays || !on; price.className = 'show-price'; price.replaceChildren(...Array.from({ length: worth }, () => el('i', '', '🪙'))); };
    const mid = () => { const B = box(); return [B.x + B.w / 2, B.y + B.h * 0.45]; };
    function pay(ok) { if (!ok) return; const n = PP.coins.earn(worth), [x, y] = mid(); S.got += n; if (!n) return; fx.say(x, y + 54, '+' + n, '#ff9d00', 48); for (let i = 0; i < n; i++) later(() => PP.sfx.coin(i * 2), 200 + i * 140); price.classList.add('won'); }

    hud(0);
    PP.voiceReady(['lab', PP.voiceFile(key('fact'))].map((f) => f || 'lab'), 12000).then(() => { if (!stopped) curious(); });
    function button(label) { grid.style.setProperty('--n', 1); const b = el('button', 'big-btn go lab-go'); b.type = 'button'; b.innerHTML = PP.icon('play'); b.setAttribute('aria-label', PP.t(label)); grid.replaceChildren(b); return b; }
    function curious() {
      S.phase = 'fact'; ui.classList.remove('off'); coins(false); PP.sfx.fanfare(); const [x, y] = mid(); fx.star(x, y, 14);
      if (PP.data.opts.voice && PP.firstTime('lab_go')) speak('lab_go', key('fact')); else speak(key('fact'));
      button('next').onclick = () => { PP.sfx.tap(); round(); };
    }
    // ---------- the experiments ----------
    function round() {
      S.phase = 'choose'; S.R = rounds[S.r]; S.tries = 0; S.pick = 0; S.at = 0; S.to = 0; S.k = 1; hud(S.r); coins(true); top.className = 'show-q';
      if (S.r === 0) speak(key('task')); else { PP.hush(); said = [key('task')]; words.textContent = PP.phrase(key('task')); }
      grid.style.setProperty('--n', 5);
      grid.replaceChildren(...[1, 2, 3, 4, 5].map((n) => { const b = el('button', 'show-card lab-knob'), p = el('span', '', spec.amount), d = el('i', 'dots'); b.type = 'button'; b.dataset.n = n; b.setAttribute('aria-label', String(n)); p.style.fontSize = `${0.45 + n * 0.11}em`; for (let i = 0; i < n; i++) d.append(el('u')); b.append(p, d); b.style.setProperty('--i', n - 1); b.onclick = () => choose(n, b); return b; }));
    }
    function choose(n, b) {
      if (S.phase !== 'choose') return; PP.hush(); PP.sfx.whoosh(); S.phase = 'run'; S.pick = n; S.tries++; S.from = S.at = 0; S.to = n; S.k = 0;
      grid.querySelectorAll('button').forEach((x) => { x.disabled = true; }); b.classList.add('chosen');
      later(() => judge(n, b), 2100);
    }
    function judge(n, b) {
      const d = n - S.R.need, [x, y] = mid(); b.classList.remove('chosen');
      if (!d) {
        S.phase = 'hit'; b.classList.add('right'); top.classList.add('yes'); PP.sfx.good(); fx.star(x, y, 14); fx.pop(x, y, '#ffd23f', 16, 1.6);
        const first = S.tries <= 2; if (!first) S.wrong++; pay(first); PP.log.answer('lab', first, { q: PP.phrase(key('task')), a: String(S.tries), r: '1-2' }); // to try once and then correct it is how experiments work
        S.r++; hud(S.r); later(() => (S.r < rounds.length ? round() : why()), 1700); return;
      }
      S.phase = 'miss'; PP.sfx.down(); b.classList.add('tried'); if (S.tries === 2) price.classList.add('gone');
      S.sign = d < 0 ? 1 : -1; const k = d < 0 ? 'lab_less' : 'lab_more'; words.textContent = PP.phrase(k); if (PP.firstTime(k)) PP.say(k);
      later(() => { S.phase = 'choose'; S.sign = 0; S.at = S.to = 0; S.pick = 0; S.k = 1; words.textContent = PP.phrase(key('task')); grid.querySelectorAll('button').forEach((x) => { x.disabled = x.classList.contains('tried'); }); }, 1900);
    }
    function why() { S.phase = 'why'; coins(false); top.className = 'show-q'; speak(key('why')); button('next').onclick = () => { PP.sfx.tap(); ask(0); }; }
    // ---------- the questions ----------
    function ask(i) {
      if (i >= fact.qs.length) { finish(); return; }
      S.phase = 'ask'; S.q = i; S.since = performance.now(); let miss = false; const [right, wrong] = fact.qs[i], all = PP.shuffle([right, ...PP.shuffle(wrong.split(' ')).slice(0, worth === 3 ? 2 : 3)]);
      hud(3 + i); coins(true); top.className = 'show-q'; speak(key('q' + i)); grid.style.setProperty('--n', all.length);
      grid.replaceChildren(...all.map((v, n) => { const b = el('button', 'show-card'); b.type = 'button'; b.append(el('span', '', v)); b.style.setProperty('--i', n); b.dataset.ok = v === right ? '1' : ''; b.onclick = () => {
        if (S.phase !== 'ask' || performance.now() - S.since < 500) return;
        if (!miss) PP.log.answer('lab', v === right, { q: PP.phrase(key('q' + i)), a: v, r: right });
        if (v === right) { S.phase = 'yes'; PP.hush(); b.classList.add('right'); top.classList.add('yes'); PP.sfx.good(); const [x, y] = mid(); fx.star(x, y, 12); pay(!miss); hud(4 + i); later(() => ask(i + 1), 1700); }
        else { miss = true; S.wrong++; b.disabled = true; b.classList.add('wrong'); price.classList.add('gone'); PP.sfx.down(); }
      }; return b; }));
    }
    function finish() { S.phase = 'end'; ui.classList.add('off'); PP.hush(); PP.sfx.fanfare(); PP.confetti(90); later(() => api.win(S.wrong === 0 ? 3 : S.wrong <= 2 ? 2 : 1, 'lab_win'), 2300); }

    // ---------- drawing ----------
    function box() { const { w, h } = view, a = Math.max(84, top.offsetTop + top.offsetHeight), b = foot.offsetHeight ? foot.offsetTop : h * 0.75, y = a + 8, H = Math.max(130, b - y - 14); return { x: 16, y, w: w - 32, h: H, bottom: h, u: Math.min(H, (w - 32) * 0.75, 460) }; }
    const flip = (ch, x, y, s, turn = 0, back = true) => { g.save(); g.translate(x, y); g.rotate(turn); if (back) g.scale(-1, 1); PP.drawEmoji(g, ch, 0, 0, s); g.restore(); };
    const flag = (x, y, s) => { g.strokeStyle = '#fff'; g.lineWidth = Math.max(4, s * 0.09); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 1.5); g.stroke(); g.fillStyle = '#ff4d6d'; g.beginPath(); g.moveTo(x, y - s * 1.5); g.quadraticCurveTo(x + s * 0.5, y - s * (1.5 + 0.12 * Math.sin(S.t * 5)), x + s * 0.95, y - s * 1.16); g.lineTo(x, y - s * 0.82); g.fill(); };
    // How far the thing got, in steps from the goal: 0 is just right. Before the choice it waits at the start
    const DRAW = {
      go(B, R) {
        const u = B.u, x0 = B.x + u * 0.16 + (R.cars || 0) * u * 0.13, xg = B.x + B.w * 0.7, step = (xg - x0) / 5.4, y0 = B.y + B.h * 0.8, tilt = R.slope || 0, yAt = (x) => y0 - (x - x0) * tilt, s = u * 0.3;
        const xe = S.pick ? PP.clamp(xg + (S.pick - R.need) * step, x0 + step * 0.4, B.x + B.w - s * 0.4) : x0, x = mix(x0, xe, S.at), y = yAt(x), moving = S.phase === 'run' && S.at < 0.98;
        if (spec.water) { const q = g.createLinearGradient(0, y0, 0, B.bottom); q.addColorStop(0, '#6fd8f2'); q.addColorStop(1, '#1b84c8'); g.fillStyle = q; g.beginPath(); g.moveTo(0, B.bottom); for (let i = 0; i <= 30; i++) g.lineTo(view.w * i / 30, y0 + Math.sin(i * 0.9 + S.t * 2) * 5); g.lineTo(view.w, B.bottom); g.fill(); }
        else { const c = { ice: ['#dff6ff', '#9ad4f2'], sand: ['#ffdf95', '#e0ab51'], road: ['#7c86a0', '#565f78'] }[R.ground || 'road']; const q = g.createLinearGradient(0, y0 - u * 0.2, 0, B.bottom); q.addColorStop(0, tilt || !R.ground ? '#a9e07e' : c[0]); q.addColorStop(1, tilt || !R.ground ? '#5aa74a' : c[1]); g.fillStyle = q; g.beginPath(); g.moveTo(0, B.bottom); g.lineTo(0, yAt(x0)); g.lineTo(x0, yAt(x0)); g.lineTo(view.w, yAt(view.w)); g.lineTo(view.w, B.bottom); g.fill();
          if (R.ground === 'ice') { g.strokeStyle = '#fff'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = view.w * (i + 0.3) / 7; g.beginPath(); g.moveTo(a, y0 + 16); g.lineTo(a + 26, y0 + 10); g.stroke(); } }
          if (R.ground === 'sand') { g.fillStyle = 'rgba(160,100,30,.4)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 97) % view.w, y0 + 8 + (i * 31) % 40, 2, 0, 7); g.fill(); } }
          if (R.ground === 'road') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) g.fillRect(i * 70 + 10, y0 + 16, 36, 5); } }
        if (spec.station) PP.drawEmoji(g, '🏠', xg + s * 0.1, yAt(xg) - s * 0.95, s * 1.2);
        flag(xg + s * 0.5, yAt(xg + s * 0.5) + 2, s * 0.62);
        if (spec.wind) for (let i = 0; i < R.wind * 3; i++) { const k = (S.t * (0.25 + R.wind * 0.22) + i * 0.29) % 1, yy = B.y + B.h * (0.1 + ((i * 0.37) % 1) * 0.45); g.globalAlpha = Math.sin(k * 3.14) * 0.9; g.strokeStyle = '#fff'; g.lineWidth = 2 + R.wind * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(k * view.w - 40, yy); g.quadraticCurveTo(k * view.w - 10, yy - 9, k * view.w + 20 + R.wind * 12, yy); g.stroke(); g.globalAlpha = 1; }
        const bob = spec.water ? Math.sin(S.t * 2.4) * 4 : moving ? Math.abs(Math.sin(S.t * 18)) * 3 : 0, big = spec.wind ? s * (S.pick ? 0.75 + S.pick * 0.16 : 1) : s;
        for (let i = 0; i < (R.cars || 0); i++) PP.drawEmoji(g, '🚃', x - s * (0.86 + i * 0.6), y - s * 0.32 - bob, s * 0.66);
        if (R.load) PP.drawEmoji(g, R.load, x, y - big * 0.62 - bob, s * 0.72);
        flip(pic, x, y - big * (spec.water ? 0.24 : 0.42) - bob, big, -Math.atan(tilt));
        if (moving) { fx.dust(x - big * 0.5, y, 1, spec.water ? '#ffffff' : R.ground === 'sand' ? '#f2c46e' : '#ffffff'); if (spec.amount === '🔥' && Math.random() < 0.4) fx.dust(x + s * 0.2, y - s * 0.9, 1); }
      },
      up(B, R) {
        const u = B.u, x = B.x + B.w / 2, y0 = B.y + B.h * (spec.jump ? 0.66 : 0.88), yg = B.y + B.h * (spec.jump ? 0.2 : 0.3), step = (y0 - yg) / 5.4, s = u * 0.24, goalY = yg;
        const ye = S.pick ? PP.clamp(yg - (S.pick - R.need) * step * 0.8, B.y + s * 0.2, y0 - step * 0.5) : y0; let k = S.at; if (spec.jump) k = S.phase === 'hit' ? 1 : Math.sin(Math.min(1, S.k * 1.02) * (S.pick === R.need ? 1.571 : 3.14)); const y = S.pick ? mix(y0, ye, k) : y0;
        if (spec.jump) { g.save(); g.beginPath(); g.rect(0, 0, view.w, foot.offsetTop); g.clip(); PP.drawEmoji(g, R.ground, x, y0 + s * 0.42 + u * 0.27, u * 0.6); g.restore(); PP.drawEmoji(g, pic, x + B.w * 0.3, B.y + B.h * 0.2 + Math.sin(S.t * 1.6) * 8, s * 1.2); }
        else if (!spec.far) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x, y0 + s * 0.42, s * 1.1, s * 0.2, 0, 0, 7); g.fill(); }
        else PP.drawEmoji(g, '🌍', x, y0 + u * 0.42, u * 0.85);
        const gs = spec.far ? s * 1.5 : s * 0.85, gx = spec.far || spec.jump ? x : x; g.globalAlpha = 0.35 + 0.25 * Math.sin(S.t * 4); g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(gx, goalY, gs * 0.85, 0, 7); g.fill(); g.globalAlpha = 1; PP.drawEmoji(g, R.goal || '⭐', gx, goalY, gs);
        if (spec.amount === '💨') { const n = S.pick || 1; for (let i = 0; i < n * 3; i++) { const q = (S.t * (0.2 + n * 0.12) + i * 0.31) % 1; g.globalAlpha = Math.sin(q * 3.14) * 0.85; g.strokeStyle = '#fff'; g.lineWidth = 2 + n; g.lineCap = 'round'; const yy = B.y + B.h * (0.12 + ((i * 0.41) % 1) * 0.7); g.beginPath(); g.moveTo(q * view.w - 30, yy); g.quadraticCurveTo(q * view.w, yy - 10, q * view.w + 40, yy); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(B.x + 30, y0 + 10); g.quadraticCurveTo(x - 60, y0, x, y); g.stroke(); }
        const me = spec.jump ? friend : pic, wob = Math.sin(S.t * 3) * (S.pick ? 5 : 0);
        if (R.load) { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + wob, y); g.lineTo(x + wob, y + s * 0.75); g.stroke(); PP.drawEmoji(g, R.load, x + wob, y + s * 0.95, s * 0.68); }
        if (spec.far && S.phase === 'run') { PP.drawEmoji(g, '🔥', x, y + s * 0.75, s * (0.5 + 0.15 * Math.sin(S.t * 30))); fx.dust(x, y + s, 1); }
        flip(me, x + wob, y, s, spec.far ? -0.785 : 0, false);
        if (spec.spin && S.pick) { g.globalAlpha = 0.5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + wob, y - s * 0.46, s * 0.75 * Math.abs(Math.cos(S.t * (6 + S.pick * 5))), s * 0.06, 0, 0, 7); g.fill(); g.globalAlpha = 1; for (let i = 0; i < S.pick; i++) { const q = (S.t * 1.4 + i / S.pick) % 1; g.strokeStyle = `rgba(255,255,255,${1 - q})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x - s * 0.4 + i * s * 0.2, y + s * (0.6 + q * 0.6)); g.lineTo(x - s * 0.4 + i * s * 0.2, y + s * (0.75 + q * 0.6)); g.stroke(); } }
      },
      even(B, R) { // the big wheel as a pair of scales
        const u = B.u, cx = B.x + B.w / 2, cy = B.y + B.h * 0.5, r = u * 0.36, right = S.pick ? S.pick * S.at : 0, a = PP.clamp((right - R.left) * -0.13, -0.6, 0.6);
        g.strokeStyle = '#7a4bd0'; g.lineWidth = u * 0.035; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - r * 0.6, B.y + B.h * 0.97); g.lineTo(cx, cy); g.lineTo(cx + r * 0.6, B.y + B.h * 0.97); g.stroke();
        g.save(); g.translate(cx, cy); g.rotate(-a); g.strokeStyle = '#ff5d8f'; g.lineWidth = u * 0.03; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = u * 0.012; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * 1.047) * r, Math.sin(i * 1.047) * r); g.stroke(); } g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, u * 0.045, 0, 7); g.fill(); g.restore();
        for (const s of [-1, 1]) { const x = cx + s * Math.cos(a) * r, y = cy - s * Math.sin(a) * r, n = s < 0 ? R.left : Math.round(right), W = u * 0.3; g.fillStyle = s < 0 ? '#ffb52e' : '#4cc3ff'; for (let i = 0; i < n; i++) PP.drawEmoji(g, '🐭', x + (i - (Math.min(n, 5) - 1) / 2) * u * 0.062, y + u * 0.055, u * 0.085); PP.roundRect(g, x - W / 2, y + u * 0.085, W, u * 0.085, u * 0.03); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - W / 2, y + u * 0.09); g.lineTo(x, y - u * 0.02); g.lineTo(x + W / 2, y + u * 0.09); g.stroke(); }
      },
      sink(B, R) {
        const u = B.u, x = B.x + B.w / 2, yw = B.y + B.h * 0.7, W = u * 0.6 * R.size, H = u * 0.34 * (0.75 + R.size * 0.25), n = S.pick ? Math.round(S.pick * S.at) : 0, load = S.pick ? S.pick * S.at : 0, d = H * 0.55 + (load - R.need) * H * 0.17, y = yw - H + d + Math.sin(S.t * 2) * 3; // y = deck
        for (let i = 0; i < n; i++) PP.drawEmoji(g, '📦', x + (i - (S.pick - 1) / 2) * u * 0.105 * R.size + u * 0.02, y - u * 0.05, u * 0.12);
        PP.drawEmoji(g, friend, x - W * 0.42, y - u * 0.06, u * 0.12);
        const q = g.createLinearGradient(0, y, 0, y + H); q.addColorStop(0, '#5a86d8'); q.addColorStop(1, '#2c4a94'); g.fillStyle = q; g.beginPath(); g.moveTo(x - W * 0.62, y); g.lineTo(x + W * 0.62, y); g.lineTo(x + W * 0.46, y + H); g.lineTo(x - W * 0.46, y + H); g.fill();
        g.fillStyle = '#fff'; g.fillRect(x - W * 0.6, y + 4, W * 1.2, 5); g.strokeStyle = '#ff3b4e'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - W * 0.54, y + H * 0.45); g.lineTo(x + W * 0.54, y + H * 0.45); g.stroke();
        const w = g.createLinearGradient(0, yw, 0, B.bottom); w.addColorStop(0, 'rgba(90,205,240,.72)'); w.addColorStop(1, '#1b7fc4'); g.fillStyle = w; g.beginPath(); g.moveTo(0, B.bottom); for (let i = 0; i <= 30; i++) g.lineTo(view.w * i / 30, yw + Math.sin(i * 0.9 + S.t * 2) * 3); g.lineTo(view.w, B.bottom); g.fill();
      },
      tower(B, R) { // too narrow: it falls. Too wide: no stones left for the top
        const u = B.u, x = B.x + B.w / 2, y0 = B.y + B.h * 0.93, s = Math.min(u * 0.125, B.h * 0.8 / 6.4), n = S.pick, d = n - R.need, tall = n ? Math.max(1, R.tall - Math.max(0, d)) : 0, grown = Math.min(tall, Math.ceil(S.k * 1.9 * tall)), fall = n && d < 0 ? PP.clamp((S.k - 0.6) / 0.4, 0, 1) : 0;
        g.globalAlpha = 0.8; g.strokeStyle = '#fff'; g.setLineDash([8, 8]); g.lineWidth = 4; g.beginPath(); g.moveTo(x - u * 0.45, y0 - R.tall * s); g.lineTo(x + u * 0.45, y0 - R.tall * s); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; PP.drawEmoji(g, '⭐', x + u * 0.45, y0 - R.tall * s, s * 1.1);
        for (let r = 0; r < grown; r++) { const wide = Math.max(1, Math.round(mix(n, 1, tall > 1 ? r / Math.max(1, R.tall - 1) : 0))); for (let i = 0; i < wide; i++) { const f = fall * (r + 1) / tall, bx = x + (i - (wide - 1) / 2) * s + f * u * 0.35 * (0.6 + r * 0.2), by = y0 - (r + 0.5) * s + f * f * r * s; g.save(); g.translate(bx, by); g.rotate(f * (1.4 + i * 0.4)); g.fillStyle = (r + i) % 2 ? '#d9a066' : '#c98a4e'; PP.roundRect(g, -s * 0.48, -s * 0.48, s * 0.96, s * 0.96, s * 0.14); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; PP.roundRect(g, -s * 0.4, -s * 0.4, s * 0.8, s * 0.2, s * 0.1); g.fill(); g.restore(); } }
        const blow = n && S.k > 0.5; if (blow) for (let i = 0; i < 6; i++) { const q = (S.t * 0.9 + i * 0.3) % 1; g.globalAlpha = Math.sin(q * 3.14) * 0.8; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(q * view.w - 40, y0 - s * (0.6 + i)); g.lineTo(q * view.w + 20, y0 - s * (0.6 + i)); g.stroke(); g.globalAlpha = 1; }
        if (S.phase === 'hit') PP.drawEmoji(g, '👑', x, y0 - R.tall * s - s * 0.5, s * 1.2);
        if (n && d > 0 && S.k > 0.6) PP.drawEmoji(g, '❓', x, y0 - (tall + 0.6) * s, s * 1.1);
      },
    };
    function frame(ms) {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms; const { w, h } = view; S.t += dt; S.k = Math.min(1, S.k + dt / 1.7); S.at = S.pick ? PP.ease.inOut(S.k) : 0;
      PP.world(g, spec.world, w, h); const B = box();
      if (['choose', 'run', 'hit', 'miss'].includes(S.phase)) { DRAW[spec.kind](B, S.R); if (S.sign) PP.drawEmoji(g, S.sign > 0 ? '👆' : '👇', w - 56, B.y + 44 + Math.sin(S.t * 8) * 8, 64); }
      else { // the invention on its pedestal
        const [x, y] = mid(), s = B.u * 0.5, up = S.phase === 'end' ? Math.min(1, (S.fly = (S.fly || 0) + dt * 0.5)) : 0;
        g.save(); g.translate(x, y); g.rotate(S.t * 0.3); g.globalAlpha = 0.35; g.fillStyle = '#fff6b0'; for (let i = 0; i < 10; i++) { g.rotate(0.628); g.beginPath(); g.moveTo(0, 0); g.lineTo(B.u * 0.75, -B.u * 0.07); g.lineTo(B.u * 0.75, B.u * 0.07); g.fill(); } g.restore(); g.globalAlpha = 1;
        g.fillStyle = 'rgba(40,30,90,.35)'; g.beginPath(); g.ellipse(x, y + s * 0.62, s * 0.7, s * 0.13, 0, 0, 7); g.fill();
        PP.drawEmoji(g, pic, x + up * up * w * 0.8, y + Math.sin(S.t * 2) * 8 - up * h * 0.25, s); if (S.phase === 'end') PP.drawEmoji(g, friend, x - s * 0.1 + up * up * w * 0.8, y - s * 0.5 - up * h * 0.25, s * 0.4);
        if (S.phase === 'why') PP.drawEmoji(g, '💡', x + s * 0.6, y - s * 0.5, s * (0.36 + 0.03 * Math.sin(S.t * 5)));
      }
      fx.draw(g, dt); raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { stop() { stopped = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); PP.hush(); ui.remove(); view.destroy(); }, repeat, _state: () => ({ S, spec, grid, fact }) };
  }
  PP.lab = { id: '_lab', once: true, side: true, stages: LAB.length, colors: ['#4cc3ff', '#2f6fd6'], start, _test: LAB };
})();
