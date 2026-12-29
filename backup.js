// Progress lives only in this browser. Here a grown-up saves a copy of it as a file (Android's share
// menu offers Google Drive) and brings a copy back. A copy never takes anything away: the best of both stays.
PP.backup = (() => {
  const P = 'leo-players-v1', D = 'leo-days-v1', H = 'leo-heard', LAST = 'leo-copy-at', TOLD = 'leo-copy-told';
  const SAY = {
    pt: { auto: 'Envio automático', autoText: 'Com o envio ligado, o jogo manda sozinho uma cópia para o seu Drive, no máximo a cada 6 horas e só quando houver internet e algo novo.', link: 'Cole aqui o endereço do envio', connect: 'Ligar', on: 'Ligado. Último envio: {d}', wait: 'Ligado. Ainda não enviou.', fail: 'O último envio falhou. O jogo tenta de novo sozinho.', now: 'Enviar agora', off: 'Desligar', sent: 'Cópia enviada para o Drive!', nope: 'Não consegui enviar. Confira a internet e o endereço.', badLink: 'Este não é um endereço de envio do Google.', ask: 'Ligar o envio automático',
      title: 'Cópia do progresso', text: 'O progresso fica guardado só neste aparelho. Salve uma cópia no Drive de vez em quando, para não perder nada se o tablet falhar ou for trocado.', save: 'Salvar no Drive', saveHow: 'Na lista que abrir, escolha o Drive.', file: 'Baixar arquivo', load: 'Recuperar de um arquivo', last: 'Última cópia: {d}', never: 'Ainda não há cópia.', done: 'Progresso recuperado!', bad: 'Este arquivo não é uma cópia do progresso.', full: 'Não foi possível guardar neste aparelho.', name: 'progresso' },
    en: { auto: 'Automatic copy', autoText: 'When this is on, the game sends a copy to your Drive by itself, every 6 hours at most, and only when there is internet and something new.', link: 'Paste the sending address here', connect: 'Turn on', on: 'On. Last sent: {d}', wait: 'On. Nothing sent yet.', fail: 'The last copy failed. The game will try again by itself.', now: 'Send now', off: 'Turn off', sent: 'Copy sent to Drive!', nope: 'Could not send. Check the internet and the address.', badLink: 'This is not a Google sending address.', ask: 'Turn on the automatic copy',
      title: 'Copy of the progress', text: 'Progress is kept on this device only. Save a copy to Drive now and then, so nothing is lost if the tablet breaks or is replaced.', save: 'Save to Drive', saveHow: 'Choose Drive in the list that opens.', file: 'Download file', load: 'Bring back from a file', last: 'Last copy: {d}', never: 'No copy yet.', done: 'Progress is back!', bad: 'This file is not a copy of the progress.', full: 'Could not save on this device.', name: 'progress' },
    de: { auto: 'Automatische Kopie', autoText: 'Ist sie an, schickt das Spiel von selbst eine Kopie an dein Drive, höchstens alle 6 Stunden und nur, wenn es Internet und Neues gibt.', link: 'Sendeadresse hier einfügen', connect: 'Einschalten', on: 'An. Zuletzt gesendet: {d}', wait: 'An. Noch nichts gesendet.', fail: 'Die letzte Kopie hat nicht geklappt. Das Spiel versucht es wieder.', now: 'Jetzt senden', off: 'Ausschalten', sent: 'Kopie an Drive gesendet!', nope: 'Senden ging nicht. Prüfe Internet und Adresse.', badLink: 'Das ist keine Google-Sendeadresse.', ask: 'Automatische Kopie einschalten',
      title: 'Kopie des Fortschritts', text: 'Der Fortschritt liegt nur auf diesem Gerät. Speichere ab und zu eine Kopie in Drive, damit nichts verloren geht, wenn das Tablet kaputtgeht oder ersetzt wird.', save: 'In Drive speichern', saveHow: 'Wähle in der Liste Drive aus.', file: 'Datei herunterladen', load: 'Aus einer Datei zurückholen', last: 'Letzte Kopie: {d}', never: 'Noch keine Kopie.', done: 'Fortschritt ist zurück!', bad: 'Diese Datei ist keine Kopie des Fortschritts.', full: 'Konnte auf diesem Gerät nicht gespeichert werden.', name: 'fortschritt' },
  };
  // This version has no saved players online: texts that spoke of other devices say what is true here
  const HERE = {
    pt: { pinHere: 'Senha salva neste aparelho.', device: 'Aqui aparece o que foi feito neste aparelho.', lock: 'Senha', first: 'Crie a senha dos adultos' },
    en: { pinHere: 'Code saved on this device.', device: 'This shows what was done on this device.', lock: 'Code', first: 'Create the grown-ups’ code' },
    de: { pinHere: 'Code auf diesem Gerät gespeichert.', device: 'Hier steht, was auf diesem Gerät gemacht wurde.', lock: 'Code', first: 'Lege den Code für Erwachsene fest' },
  };
  for (const l of PP.LANGS) Object.assign(PP.UI[l].adult, { pinHere: HERE[l].pinHere, device: HERE[l].device, lock: HERE[l].lock, firstPin: HERE[l].first });

  const t = () => SAY[PP.lang()] || SAY.en, isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v), num = (v) => Number(v) || 0;
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return isObj(v) ? v : {}; } catch (e) { return {}; } };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // ---------- the automatic copy ----------
  // The grown-up sets up a small script in their own Google account (it only writes to their Drive) and gives its address
  // to this device. The address is a secret: it is kept here, never in the game's files.
  const TO = 'leo-send-v1', URL_OK = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]{20,200}\/exec$/, EVERY = 6 * 36e5;
  const conf = () => read(TO), set = (c) => { try { if (c) localStorage.setItem(TO, JSON.stringify(c)); else localStorage.removeItem(TO); } catch (e) {} };
  const sum = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return `${s.length}-${h}`; };
  const data = () => ({ players: read(P), days: read(D).days || {}, heard: read(H) });
  let busy = false;
  async function send(force) {
    const c = conf(); if (busy || !URL_OK.test(c.url || '') || !navigator.onLine) return false;
    const d = data(), what = sum(JSON.stringify(d)); if (!Object.keys(d.players).length) return false;
    if (!force && (what === c.what || Date.now() - num(c.at) < EVERY || Date.now() - num(c.tried) < 6e5)) return false;
    busy = true; let ok = false;
    try { // plain text and no cookies: the script answers any page, whoever is signed in
      const r = await fetch(c.url, { method: 'POST', credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer', body: JSON.stringify({ app: 'playland', v: 1, at: new Date().toISOString(), dev: read(D).dev || PP.log.dev(), ...d }), signal: AbortSignal.timeout ? AbortSignal.timeout(45000) : undefined });
      ok = r.ok && (await r.json()).ok === true;
    } catch (e) {}
    busy = false; const n = conf(); if (n.url !== c.url) return false;
    set(ok ? { url: c.url, at: Date.now(), what } : { ...n, tried: Date.now(), bad: true }); if (PP.adult.showing()) PP.adult.redraw();
    return ok;
  }
  async function connect(url) { set({ url }); PP.adult.redraw(); const ok = await send(true); PP.toast(ok ? t().sent : t().nope, 5000); }
  setInterval(send, 5 * 6e4); setTimeout(send, 25000); addEventListener('online', () => setTimeout(send, 5000));
  // The script's page opens the game with its address at the end. A grown-up has to confirm with the code
  addEventListener('load', () => {
    const m = /^#enviar=(.+)$/.exec(location.hash); if (!m) return;
    history.replaceState(history.state, '', location.pathname + location.search); let url = ''; try { url = decodeURIComponent(m[1]); } catch (e) {}
    if (!URL_OK.test(url)) { PP.toast(t().badLink, 5000); return; }
    setTimeout(() => PP.adult.gate(() => { PP.adult.show(); connect(url); }), 700);
  });
  function autoPart(box, b) {
    const s = t(), c = conf(); box.append(el('h2', '', s.auto), el('p', 'soft', s.autoText)); box.lastChild.previousSibling.style.marginTop = '22px';
    if (URL_OK.test(c.url || '')) {
      box.append(el('p', '', c.bad ? s.fail : c.at ? s.on.replace('{d}', new Date(c.at).toLocaleString({ pt: 'pt-BR', en: 'en-GB', de: 'de-DE' }[PP.lang()], { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })) : s.wait),
        b('big-btn go small', s.now, async () => { const ok = await send(true); PP.toast(ok ? s.sent : s.nope, 4000); }, 'send-now'), b('big-btn alt small', s.off, () => { set(null); PP.adult.redraw(); }, 'send-off'));
      return;
    }
    const i = el('input'); i.id = 'send-url'; i.type = 'url'; i.placeholder = s.link; i.setAttribute('aria-label', s.link); i.autocomplete = 'off'; i.style.cssText = 'width:100%;box-sizing:border-box;padding:12px 14px;border:2px solid #c9d3e6;border-radius:14px;font:inherit';
    box.append(i, b('big-btn go small', s.connect, () => { const url = i.value.trim(); if (!URL_OK.test(url)) { PP.toast(s.badLink, 4000); return; } connect(url); }, 'send-on'));
  }

  function make() {
    const now = new Date(), text = JSON.stringify({ app: 'playland', v: 1, at: now.toISOString(), players: read(P), days: read(D).days || {}, heard: read(H) });
    return new File([text], `playland-${t().name}-${PP.log.dayOf(now)}.txt`, { type: 'text/plain' });
  }
  const mark = () => { try { localStorage.setItem(LAST, String(Date.now())); } catch (e) {} PP.adult.redraw(); };
  function download() {
    const f = make(), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000); mark();
  }
  async function share() {
    const files = [make()];
    if (!navigator.canShare || !navigator.canShare({ files })) { download(); return; }
    try { await navigator.share({ files }); mark(); } catch (e) { if (e.name !== 'AbortError') download(); } // closing the list saves nothing
  }

  // The best of both, player by player. A higher epoch means the progress was reset on purpose later
  function join(a, b) {
    if (!isObj(a)) return b;
    if (num(a.epoch) !== num(b.epoch)) return num(a.epoch) > num(b.epoch) ? a : { ...b, name: a.name, avatar: a.avatar, lang: a.lang, kind: a.kind };
    const out = { ...a, stars: { ...a.stars }, tutor: { ...a.tutor } };
    for (const [g, levels] of Object.entries(b.stars || {})) { const s = out.stars[g] = { ...out.stars[g] }; for (const [l, n] of Object.entries(levels || {})) s[l] = Math.max(num(s[l]), num(n)); }
    if (num((b.math || {}).k) > num((a.math || {}).k)) out.math = b.math;
    if (num((b.quiz || {}).k) > num((a.quiz || {}).k)) out.quiz = b.quiz;
    for (const [l, n] of Object.entries(b.tutor || {})) if (!out.tutor[l] || num((n || {}).at) > num(out.tutor[l].at)) out.tutor[l] = n;
    return out;
  }
  const size = (d) => (Array.isArray(d.l) ? d.l.reduce((s, x) => s + 1 + num(x && x.s), 0) : 0) + Object.values(d.t || {}).reduce((s, v) => s + num(v && v[1]), 0);
  function bring(text) {
    let f; try { f = JSON.parse(text); } catch (e) { return t().bad; }
    if (!isObj(f) || f.app !== 'playland' || !isObj(f.players)) return t().bad;
    const ok = (id) => /^[\w-]{1,120}$/.test(id) && id !== '__proto__';
    const players = read(P), diary = read(D), days = isObj(diary.days) ? diary.days : {}, heard = read(H);
    for (const [id, p] of Object.entries(f.players)) if (ok(id) && isObj(p)) players[id] = { ...join(players[id], p), synced: false, editing: false };
    for (const [id, d] of Object.entries(isObj(f.days) ? f.days : {})) if (ok(id) && isObj(d) && (!days[id] || size(d) > size(days[id]))) days[id] = d;
    for (const [id, h] of Object.entries(isObj(f.heard) ? f.heard : {})) if (ok(id) && isObj(h)) heard[id] = { ...h, ...heard[id] };
    const old = [P, D, H].map((k) => [k, localStorage.getItem(k)]);
    try { localStorage.setItem(P, JSON.stringify(players)); localStorage.setItem(D, JSON.stringify({ ...diary, days })); localStorage.setItem(H, JSON.stringify(heard)); } catch (e) {
      for (const [k, v] of old) try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (x) {}
      return t().full;
    }
    try { sessionStorage.setItem(TOLD, '1'); } catch (e) {}
    location.reload(); return '';
  }

  function card() {
    const s = t(), box = el('section', 'ad-card'), last = num(localStorage.getItem(LAST)); box.id = 'copy';
    const b = (cls, text, fn, id) => { const x = el('button', cls, text); x.type = 'button'; x.id = id; x.style.margin = '6px 8px 0 0'; x.onclick = () => { PP.sfx.tap(); fn(); }; return x; };
    const pick = el('input'); pick.type = 'file'; pick.hidden = true; pick.id = 'copy-pick';
    pick.onchange = async () => { const f = pick.files[0]; pick.value = ''; if (!f) return; const no = f.size > 2e7 ? s.bad : bring(await f.text().catch(() => '')); if (no) PP.toast(no, 4000); };
    box.append(el('h2', '', s.title), el('p', 'soft', s.text), b('big-btn go small', s.save, share, 'copy-save'), b('big-btn alt small', s.file, download, 'copy-file'), b('big-btn alt small', s.load, () => pick.click(), 'copy-load'), pick,
      el('p', 'soft', `${last ? s.last.replace('{d}', new Date(last).toLocaleDateString({ pt: 'pt-BR', en: 'en-GB', de: 'de-DE' }[PP.lang()])) : s.never} ${s.saveHow}`));
    autoPart(box, b); return box;
  }
  addEventListener('load', () => { try { if (sessionStorage.getItem(TOLD)) { sessionStorage.removeItem(TOLD); setTimeout(() => PP.toast(t().done, 4000), 600); } } catch (e) {} });
  return { card, send };
})();
