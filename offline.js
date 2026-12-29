// Keeps a whole copy of the game on this device and fetches only the files that changed.
(() => {
  if (!('serviceWorker' in navigator) || !window.caches) return;
  const SAY = {
    pt: { get: 'Baixando para jogar sem internet…', ready: 'Pronto para jogar sem internet!', next: 'Versão nova baixada. Ela aparece quando o jogo for aberto de novo.', full: 'Não há espaço livre para jogar sem internet.' },
    en: { get: 'Downloading for offline play…', ready: 'Ready to play without internet!', next: 'New version downloaded. It appears the next time the game is opened.', full: 'There is no free space for offline play.' },
    de: { get: 'Wird für das Spielen ohne Internet geladen…', ready: 'Bereit zum Spielen ohne Internet!', next: 'Neue Version geladen. Sie erscheint beim nächsten Öffnen.', full: 'Kein freier Speicher für das Spielen ohne Internet.' },
  };
  const bar = document.createElement('div'); bar.id = 'offline-bar'; bar.hidden = true; bar.setAttribute('role', 'status');
  bar.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 10px);translate:-50% 0;z-index:60;max-width:calc(100vw - 24px);padding:9px 18px;border-radius:18px;background:#fff;color:#1d2b36;font-size:16px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.25);text-align:center;pointer-events:none';
  document.body.append(bar);
  let hide = 0;
  // Only outside a game, so it never covers one
  const quiet = () => document.getElementById('game').hidden;
  function show(key, extra = '', ms = 0) {
    clearTimeout(hide); const t = SAY[PP.lang()] || SAY.en; bar.textContent = t[key] + extra; bar.hidden = !quiet(); bar.style.pointerEvents = 'none';
    if (ms) hide = setTimeout(() => { bar.hidden = true; }, ms);
  }
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const read = async (k) => { const r = await (await caches.open('leo-state')).match(k); return r ? r.json() : null; };
  let running = false, last = 0;

  async function check(force) {
    if (running || (!force && Date.now() - last < 10 * 60000)) return;
    running = true;
    try {
      const res = await fetch('files.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      const list = await res.json(), state = await caches.open('leo-state'), box = await caches.open('leo-files');
      const now = await read('/now'), next = await read('/next'), mine = next || now;
      const have = new Set((await box.keys()).map((k) => new URL(k.url).pathname.slice(3)));
      const miss = Object.entries(list.files).filter(([, [h]]) => !have.has(h));
      if (mine && mine.version === list.version && !miss.length) { last = Date.now(); return; }
      const total = miss.reduce((s, [, [, n]]) => s + n, 0) || 1, first = !mine; let done = 0;
      const seen = new Set(), lang = PP.lang(), rank = ([p]) => (p.startsWith('audio/') ? (p.startsWith(`audio/${lang}-`) ? 1 : 2) : 0), todo = miss.sort((a, b) => rank(a) - rank(b)).filter(([, [h]]) => !seen.has(h) && seen.add(h));
      if (first && total > 1e6) show('get', ' 0%');
      const work = async () => {
        for (let f; (f = todo.shift());) {
          const [path, [h, n]] = f, r = await fetch(`${path === 'index.html' ? './' : path}?h=${h.slice(0, 12)}`, { cache: 'no-store', priority: 'low' });
          if (!r.ok) throw new Error('download ' + r.status);
          const data = await r.arrayBuffer();
          if (hex(await crypto.subtle.digest('SHA-256', data)) !== h) throw new Error('changed meanwhile'); // a newer version is going up: later
          await box.put('/f/' + h, new Response(data, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }));
          done += n; if (first) show('get', ` ${Math.floor(done / total * 100)}%`);
        }
      };
      await Promise.all([work(), work(), work()]);
      await state.put('/next', new Response(JSON.stringify(list)));
      last = Date.now(); show(first ? 'ready' : 'next', first ? ' ✓' : '', 7000);
    } catch (e) {
      if (e && e.name === 'QuotaExceededError') show('full', '', 9000); else if (!bar.hidden) bar.hidden = true; // no internet: next time goes on from here
    } finally { running = false; }
  }
  navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // ask the device not to clear it
  addEventListener('load', () => setTimeout(() => check(true), 1500));
  addEventListener('online', () => check(true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  setInterval(() => { if (!document.hidden) check(); if (!bar.hidden && !quiet()) bar.hidden = true; }, 30000);
  window.LeoOffline = { check };
})();
