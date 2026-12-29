// The lesson engine: one session is Leo's speech bubble, a picture that is redrawn every frame, and
// answers. Activities (js/tutor-math.js, js/tutor-world.js) describe what is on screen right now;
// things glide by themselves when their place changes.
//   S.scene = (g, A, t) => ...  draws inside the free area A { x, y, w, h, tall }
//   S.spr(id, picture, x, y, size, look)   a thing that glides to its place
//   S.full = true                       no buttons below, so the picture may use that room too
//   S.hit(id, x, y, w, h, fn)              something to tap; without fn it answers the open question
//   S.ask({ q, opts, right, why, show })   a question; resolves to { first, why }
//   S.act({ q, check, show, want })        build something, then the green button
(() => {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // A picture: one of the cast ("critter#ffd23f", "lantern", "fly") or an emoji
  function pic(g, name, x, y, s, t = 0) {
    if (name === 'fly') { PP.tutorDraw.firefly(g, x, y, s * 0.4, t); return; }
    if (name === 'lantern') { PP.tutorDraw.lantern(g, x, y, s * 0.4, t); return; }
    if (name.startsWith('critter')) {
      if (PP.art(g, Math.sin(t * 1.3 + x) > 0.97 ? name + ':shut' : name, x - s / 2, y - s / 2, s, s)) return;
      g.fillStyle = name.slice(7); g.beginPath(); g.arc(x, y, s * 0.42, 0, 7); g.fill(); return;
    }
    PP.drawEmoji(g, name, x, y, s * 0.86);
  }
  // n places in a box, as a tidy grid
  function grid(n, b, maxSize = 96, cols) {
    if (!cols) { cols = 1; let best = 0; for (let c = 1; c <= n; c++) { const s = Math.min(b.w / c, b.h / Math.ceil(n / c)); if (s > best + 0.5) { best = s; cols = c; } } }
    const rows = Math.ceil(n / cols), s = Math.min(b.w / cols, b.h / rows, maxSize), out = [];
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols); out.push({ x: b.x + b.w / 2 + (i % cols - (inRow - 1) / 2) * s, y: b.y + b.h / 2 + (r - (rows - 1) / 2) * s, s: s * 0.92 }); }
    return out;
  }
  // three answers: the right one, likely slips, then neighbours
  function three(right, slips = [], min = 0) {
    const out = [right];
    for (const v of [...slips, ...shuffle([right - 1, right + 1]), right + 2, right + 3]) if (out.length < 3 && v >= min && !out.includes(v)) out.push(v);
    return shuffle(out);
  }

  function session(stage, look) {
    const view = PP.fitCanvas(stage), { g } = view;
    const talk = el('button', 'tu-talk'), ctl = el('div', 'tu-ctl');
    talk.innerHTML = '<img src="art/leo.webp" alt=""><img class="open" src="art/leo-talk.webp" alt=""><span role="status"></span>';
    stage.append(talk, ctl);
    const timers = new Set(), at = new Map();
    let raf = 0, alive = true, last = [], skip = null, talkEnd = 0, waiting = null, lastQ = '', idle = 0, now = 0, seen = new Set();
    const never = new Promise(() => {});
    const S = { eq: '', mark: 0, hits: [], hint: false, full: false, want: null, scene: null, started: Date.now(), asked: 0 };

    // ----- time: every wait ends quietly when the lesson is closed -----
    S.pause = async (ms) => { await new Promise((ok) => { const id = setTimeout(() => { timers.delete(id); ok(); }, ms); timers.add(id); }); if (!alive) await never; };
    const caption = (keys) => { talk.lastChild.textContent = keys.map(PP.phrase).join(' '); talk.classList.toggle('long', talk.lastChild.textContent.length > 95); talk.classList.remove('pop'); void talk.offsetWidth; talk.classList.add('pop'); };
    // `hold` waits until the sentence is over; a tap skips it
    S.say = async (keys, hold) => {
      keys = [].concat(keys); last = keys; caption(keys);
      PP.say(keys); talkEnd = Date.now() + (PP.data.opts.voice ? PP.sayTime(keys) * 1000 : 0);
      if (!hold) return;
      const ms = PP.data.opts.voice ? PP.sayTime(keys) * 1000 + 250 : 900 + talk.lastChild.textContent.length * 55;
      await Promise.race([S.pause(ms), new Promise((ok) => { skip = ok; })]);
      skip = null; if (!alive) await never;
    };
    // the same question again is only shown, not spoken again; while playing first, the opening line stays
    S.question = (q) => { if (S.free) return; const keys = [].concat(q), k = keys.join(); if (k === lastQ) { last = keys; caption(keys); PP.hush(); talkEnd = 0; } else { lastQ = k; S.say(keys); } };
    S.num = async (n) => { PP.say('n' + n); talkEnd = Date.now() + PP.sayTime('n' + n) * 1000; await S.pause(Math.max(430, PP.data.opts.voice ? PP.sayTime('n' + n) * 1000 + 60 : 0)); };
    S.word = async (L, quiet) => { if (!quiet) caption(['w_' + L]); PP.say('w_' + L); await S.pause(Math.max(650, PP.data.opts.voice ? PP.sayTime('w_' + L) * 1000 + 250 : 0)); };
    // count out loud, one place after another; step = how much each place is worth
    S.count = async (n, step = 1, eq) => { const old = S.eq; for (S.mark = 1; S.mark <= n; S.mark++) { if (eq !== false) S.eq = String(S.mark * step); PP.sfx.up(S.mark); await S.num(S.mark * step); } await S.pause(450); S.mark = 0; S.eq = old; };
    const mouth = setInterval(() => talk.classList.toggle('open', Date.now() < talkEnd && !talk.classList.contains('open')), 140);
    talk.onclick = () => { if (skip) { PP.hush(); talkEnd = 0; skip(); } else S.say(last); };

    // ----- drawing -----
    S.pic = (name, x, y, s) => pic(g, name, x, y, s, now);
    S.spr = (id, name, x, y, size, o = {}) => {
      let p = at.get(id);
      if (!p) { p = { x: o.from ? o.from.x : x, y: o.from ? o.from.y : y, s: o.from ? size : size * 0.3 }; at.set(id, p); }
      seen.add(id);
      p.x += (x - p.x) * (o.fast ? 0.3 : 0.13); p.y += (y - p.y) * (o.fast ? 0.3 : 0.13); p.s += (size * (o.big ? 1.25 : 1) - p.s) * 0.2;
      if (o.glow) { g.fillStyle = 'rgba(255,240,140,.75)'; g.beginPath(); g.arc(p.x, p.y, p.s * 0.6, 0, 7); g.fill(); }
      if (o.dim) g.globalAlpha = 0.28;
      pic(g, name, p.x, p.y + (o.still ? 0 : Math.sin(now * 2 + p.s + x) * 1.5), p.s, now);
      g.globalAlpha = 1;
      return p;
    };
    S.hit = (id, x, y, w, h, fn) => { S.hits.push({ id, x, y, w, h, fn }); };
    S.text = (s, x, y, size, color = '#fff') => {
      g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = size * 0.16; g.strokeStyle = look.ink || '#20304a'; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y);
    };
    S.box = (x, y, w, h, o = {}) => { g.fillStyle = o.fill || 'rgba(255,255,255,.3)'; PP.roundRect(g, x, y, w, h, o.r || 24); g.fill(); g.lineWidth = o.on ? 6 : 3; g.strokeStyle = o.on ? '#ffd23f' : o.line || 'rgba(255,255,255,.65)'; g.stroke(); };
    S.area = () => {
      const { w, h } = view, short = h < 520, top = short ? 84 : 186, bottom = h - (S.full ? 16 : short ? 92 : 128), W = Math.min(w - 24, 900), eq = S.eq ? Math.min(72, (bottom - top) * 0.2) : 0;
      return { x: (w - W) / 2, y: top + eq, w: W, h: bottom - top - eq, eq, top, tall: w < h * 0.8, cx: w / 2 };
    };
    function frame(ms) {
      now = ms / 1000; idle += 1 / 60;
      const { w, h } = view, A = S.area(), s = g.createLinearGradient(0, 0, 0, h);
      s.addColorStop(0, look.sky[0]); s.addColorStop(1, look.sky[1]); g.fillStyle = s; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.1)'; for (const [x, y, r] of [[0.12, 0.3, 0.16], [0.9, 0.22, 0.2], [0.75, 0.6, 0.12]]) { g.beginPath(); g.arc(w * x, h * y, r * Math.min(w, h), 0, 7); g.fill(); }
      g.fillStyle = look.ground; g.beginPath(); g.ellipse(w * 0.25, h * 1.04, w * 0.7, h * 0.2, 0, 0, 7); g.ellipse(w * 0.85, h * 1.06, w * 0.6, h * 0.24, 0, 0, 7); g.fill();
      S.hits = []; seen = new Set();
      if (S.scene) S.scene(g, A, now);
      if (S.eq) S.text(S.eq, A.cx, A.top + A.eq / 2, A.eq * 0.8);
      for (const id of at.keys()) if (!seen.has(id)) at.delete(id);
      const id = S.want && (S.hint || (S.free && idle > 3)) ? S.want() : null, to = id != null && S.hits.find((q) => q.id === id);
      if (to) PP.drawEmoji(g, '👆', to.x + to.w / 2 + 6, to.y + to.h * 0.62 + Math.sin(now * 6) * 8, 54);
      for (const b of ctl.children) b.classList.toggle('hint', (id != null && !to && b.dataset.v === String(id)) || (S.heard !== undefined && b._v === S.heard));
      raf = requestAnimationFrame(frame);
    }

    // ----- answers -----
    S.tap = (id) => { // an answer or a tap on something
      idle = 0; const q = S.hits.find((z) => z.id === id);
      if (q && q.fn) { q.fn(); return; }
      if (waiting && (q || typeof id !== 'string')) { const ok = waiting; waiting = null; PP.sfx.tap(); ok(id); }
    };
    view.c.addEventListener('pointerdown', (e) => {
      if (skip) { PP.hush(); skip(); return; }
      const r = view.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const q = [...S.hits].reverse().find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
      if (q) S.tap(q.id);
    });
    S.buttons = (list) => { // [{ v, label, cls, fn }]
      ctl.innerHTML = ''; S.heard = undefined; ctl.classList.toggle('many', list.length > 4); ctl.classList.toggle('four', list.length === 4);
      for (const o of list) { const b = el('button', o.cls || 'tu-num', String(o.label)); b.dataset.v = o.v; b._v = o.v; if (o.name) b.setAttribute('aria-label', o.name); b.onclick = () => { idle = 0; o.fn(); }; ctl.append(b); }
    };
    S.clear = () => { ctl.innerHTML = ''; };
    const answer = (opts) => new Promise((ok) => {
      waiting = ok;
      S.buttons((opts || []).map((o) => { const v = o && typeof o === 'object' ? o.v : o; return { v, label: o && o.label != null ? o.label : v, fn: () => { if (waiting !== ok) return; waiting = null; PP.sfx.tap(); ok(v); } }; }));
    });
    // what went wrong first in this question, for the diary
    const slip = (o, v) => { if (S.slip) return; const name = (x) => { const m = (o.opts || []).map((p) => (p && typeof p === 'object' ? p : { v: p, label: p })).find((p) => p.v === x); return m ? m.label : ''; }; S.slip = { qk: [].concat(o.q)[0], q: S.eq, a: name(v), r: name(o.right) }; };
    S.ask = async (o) => {
      let why = ''; S.want = () => o.right; S.question(o.q);
      for (let tries = 0; ; tries++) {
        const v = await answer(o.opts); if (!alive) await never;
        S.clear();
        if (v === o.right) { PP.sfx.good(); S.hint = false; S.want = null; if (o.won) o.won(); await S.pause(o.rest || 950); return { first: !tries, why }; }
        const w = o.why(v); if (!tries) { why = w; slip(o, v); }
        PP.sfx.nope(); await S.say(w, true); if (o.show) await o.show(v);
        S.hint = tries > 0; // after two slips Leo points at it
      }
    };
    S.act = async (o) => { // check() returns '' when it is right, or the reason why not
      let why = ''; S.want = o.want; S.question(o.q);
      for (let tries = 0; ; tries++) {
        await new Promise((ok) => S.buttons([...(o.buttons || []), ...(o.undo ? [{ v: 'undo', label: '↺', cls: 'tu-undo', name: PP.t('tutor').clear, fn: () => { PP.sfx.tap(); o.undo(); } }] : []), { v: 'ok', label: '✓', cls: 'tu-ok', name: PP.t('tutor').check, fn: ok }]));
        if (!alive) await never;
        const w = o.check(); S.clear();
        if (!w) { PP.sfx.good(); S.hint = false; S.want = null; await S.pause(o.rest || 900); return { first: !tries, why }; }
        if (!tries) { why = w; slip(o); }
        PP.sfx.nope(); await S.say(w, true); if (o.show) await o.show(w);
        S.hint = tries > 0;
      }
    };
    // Play first: tap n times and see what happens. step(k) runs after each tap
    S.taps = async (n, scene, step) => {
      S.k = 0; S.want = () => 'go';
      S.scene = (gg, A, t) => { S.hit('go', A.x, A.y, A.w, A.h); scene(gg, A, t, S.k); };
      while (S.k < n) { await new Promise((ok) => { waiting = ok; }); if (!alive) await never; S.k++; if (step) await step(S.k); else PP.sfx.up(S.k); }
      S.want = null; await S.pause(700);
    };
    // a word on the side, from the microphone: afterwards the speaker repeats the question again
    S.aside = (k) => { const was = last; S.say(k); last = was; };
    S.open = () => (waiting ? [...ctl.children].map((b) => b._v) : []);
    S.reset = () => { S.full = false; S.eq = ''; S.mark = 0; S.hint = false; S.want = null; S.clear(); };
    S.stop = () => { alive = false; clearInterval(mouth); cancelAnimationFrame(raf); timers.forEach(clearTimeout); talk.remove(); ctl.remove(); view.destroy(); };
    S.repeat = () => PP.say(last);
    raf = requestAnimationFrame(frame);
    return S;
  }

  // ---------- the shape of every lesson ----------
  // play first -> find the level -> practise, harder or easier after each answer -> on your own
  async function teach(S, L, part, finish) {
    const kits = PP.kits, ok = { learn: [0, 0], alone: [0, 0] }, miss = {}, used = [], was = !!(PP.players.current().tutor[L.id] || {}).done; // done before: pays less
    const one = async (d, where) => {
      let q; for (let i = 0; i < 12; i++) { q = L.gen(d); if (!used.includes(JSON.stringify(q))) break; }
      used.push(JSON.stringify(q)); if (used.length > 6) used.shift();
      S.reset(); S.asked++; S.kit = q[0]; S.slip = null;
      const r = await kits[q[0]](S, q[1]);
      PP.coins.lesson(r.first, was);
      PP.log.answer('t_' + L.id, r.first, { ...S.slip, w: r.why });
      ok[where][1]++; if (r.first) ok[where][0]++; else if (r.why) miss[r.why] = (miss[r.why] || 0) + 1;
      return r.first;
    };
    S.phase = 'load'; await PP.voiceReady(['tutor', part]); await S.pause(200);
    S.phase = 'explore'; S.free = true;
    S.say(L.id + '_a'); await L.play(S);
    S.free = false; S.reset(); S.phase = 'wow'; await S.say(L.id + '_b', true);
    let d = PP.lesson.pace(L); S.phase = 'learn';
    for (let i = 0; i < 4; i++) d = PP.clamp(d + (await one(d, 'learn') ? (i ? 1 : 0) : -1), 0, 2);
    S.phase = 'alone'; S.reset(); await S.say('tu_alone', true);
    let good = 0; const hard = Math.max(1, d);
    for (let i = 0; i < 3; i++) if (await one(hard, 'alone')) good++;
    let done = good >= 2;
    for (let i = 0; !done && i < (good ? 2 : 1); i++) { // not yet: a little more, then look again; not for too long on a hard day
      S.reset(); if (!i) await S.say('tu_more', true);
      await one(0, 'learn'); const a = await one(1, 'alone'), b = await one(1, 'alone'); done = a && b;
    }
    S.phase = 'end'; S.reset(); PP.confetti(40); await S.say(L.id + '_c', true);
    const right = ok.learn[0] + ok.alone[0], all = ok.learn[1] + ok.alone[1];
    finish({ done, ok, miss, secs: Math.round((Date.now() - S.started) / 1000) }, !done ? 1 : right >= all - 1 ? 3 : 2);
  }

  PP.kits = {};
  PP.lesson = { session, teach, pic, grid, three, shuffle, ri, pick, el };
})();
