// Leo's voice: plays recorded phrases, so instructions sound the same on every device.
// The voice only explains: a rule is said the first time a player meets it (PP.sayOnce), and a lesson
// card is spoken when it opens. The speaker button repeats the rule. Nothing is read out during play.
// Keys: phrases from words.js, l_X = the letter's name, w_X = the word for that letter.
(() => {
  const GAP = 0.06;
  let lang = 'pt';
  const banks = {}; // 'pt-core' -> promise of decoded audio; the lessons have their own file, loaded when one opens
  let playing = [], endAt = 0, turn = 0;

  async function load(file) {
    const res = await fetch(`audio/${file}.mp3`, { priority: 'high' });
    if (!res.ok) throw new Error('audio ' + res.status);
    const bytes = await res.arrayBuffer();
    // 24 kHz keeps the decoded speech small in memory
    const dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000);
    return new Promise((ok, no) => { const p = dec.decodeAudioData(bytes, ok, no); if (p && p.catch) p.catch(no); });
  }
  function bank(l, part = 'core') {
    const file = `${l}-${part}`;
    if (!banks[file]) {
      banks[file] = load(file).catch(() => { delete banks[file]; return null; });
    }
    return banks[file];
  }
  const own = (l, k) => (k[2] === ':' ? [k.slice(0, 2), k.slice(3)] : [l, k]); // 'de:pw_3' is said in German, whatever the language of the game
  function clip(l, key) {
    [l, key] = own(l, key);
    const c = PP.VOICE[l][key];
    return c ? { at: c[0], dur: c[1], part: c[2] || 'core', file: `${l}/${c[2] || 'core'}` } : null;
  }
  const list = (keys) => (Array.isArray(keys) ? keys : [keys]).filter((k) => k);
  function text(l, k) {
    [l, k] = own(l, k);
    if (/^[lw]_/.test(k)) { const e = PP.ABC[l].find((x) => x[0] === k.slice(2)); return e ? (k[0] === 'l' ? e[0] : e[2]) : ''; }
    if (/^n\d+$/.test(k)) return k.slice(1); // a number
    return PP.SAY[l][k] || '';
  }
  PP.phrase = (k) => text(lang, k);
  PP.known = (k) => !!k && !!text(lang, k);
  PP.voiceFile = (k) => { const c = clip(lang, k); return c && c.file; };
  // Waits for the files, by part ('talk') or in full ('de/words'), but not for ever
  PP.voiceReady = (part, most = 4000) => (PP.data.opts.voice ? Promise.race([Promise.all([].concat(part).filter(Boolean).map((p) => bank(...(p.includes('/') ? p.split('/') : [lang, p])))), new Promise((ok) => setTimeout(ok, most))]) : Promise.resolve());
  function deviceVoice(l, keys) {
    if (!('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(keys.map((k) => text(l, k)).join(' '));
      u.lang = { pt: 'pt-BR', en: 'en-US', de: 'de-DE' }[l]; u.rate = 0.95; u.pitch = 1.2;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  PP.hush = () => {
    turn++;
    for (const s of playing) try { s.stop(); } catch (e) {}
    playing = []; endAt = 0;
    try { speechSynthesis.cancel(); } catch (e) {}
  };
  PP.say = async (keys) => {
    keys = list(keys);
    if (!keys.length) return;
    PP.hush();
    if (!PP.data.opts.voice) return;
    const mine = turn, l = lang;
    const parts = [...new Set(keys.map((k) => clip(l, k)).filter(Boolean).map((c) => c.file))], got = await Promise.all(parts.map((p) => bank(...p.split('/'))));
    if (mine !== turn || l !== lang) return; // something newer was said meanwhile
    const ac = PP.audioUnlock();
    if (!parts.length || got.some((b) => !b) || !ac) { deviceVoice(l, keys); return; }
    let t = Math.max(ac.currentTime + 0.03, endAt);
    for (const k of keys) {
      const c = clip(l, k);
      if (!c) continue;
      const s = ac.createBufferSource();
      s.buffer = got[parts.indexOf(c.file)]; s.connect(PP.audioOut());
      s.start(t, c.at, c.dur);
      s.onended = () => { playing = playing.filter((x) => x !== s); };
      playing.push(s);
      t += c.dur + GAP;
    }
    endAt = t;
  };

  // ---------- what each player has already been told (kept on this device) ----------
  const HEARD = 'leo-heard';
  let heard = {};
  try { heard = JSON.parse(localStorage.getItem(HEARD)) || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(HEARD, JSON.stringify(heard)); } catch (e) {} };
  // true only the first time for this player
  PP.firstTime = (key) => {
    const id = PP.players.currentId() || '-', mine = heard[id] || (heard[id] = {});
    if (mine[key]) return false;
    mine[key] = 1; keep();
    return true;
  };
  PP.forgetHeard = (id) => { delete heard[id]; keep(); };
  // Returns whether it spoke
  PP.sayOnce = (keys) => {
    if (!PP.data.opts.voice || !PP.firstTime(list(keys)[0])) return false;
    PP.say(keys);
    return true;
  };
  PP.sayTime = (keys) => list(keys).reduce((a, k) => { const c = clip(lang, k); return a + (c ? c.dur + GAP : 0); }, 0);

  // ---------- language ----------
  PP.lang = () => lang;
  PP.t = (k) => PP.UI[lang][k];
  PP.setLang = (l) => {
    if (!PP.LANGS.includes(l)) return;
    if (l !== lang) PP.hush();
    lang = l;
    document.documentElement.lang = { pt: 'pt-BR', en: 'en', de: 'de' }[l];
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = PP.t(e.dataset.t); });
    document.querySelectorAll('[data-flag]').forEach((e) => { e.innerHTML = PP.FLAG[lang]; });
    try { localStorage.setItem('leo-lang', l); } catch (e) {}
    bank(l);
  };
  let first = null;
  try { first = localStorage.getItem('leo-lang'); } catch (e) {}
  if (!first) first = PP.LANGS.find((l) => (navigator.language || '').toLowerCase().startsWith(l));
  lang = PP.LANGS.includes(first) ? first : 'pt';

  // ---------- levels ----------
  // Levels come in groups of 8. Inside a group they rise in waves (after a hard one comes an easy
  // one), and each new group starts easier than the last one ended. d = 0 (easy) .. 1 (hard).
  const WAVE = [0, 0.2, 0.4, 0.1, 0.35, 0.65, 0.25, 0.85];
  PP.GROUP = WAVE.length;
  PP.isBoss = (level) => level % PP.GROUP === PP.GROUP - 1;
  PP.wave = (level, stages) => {
    const s = Math.floor(level / WAVE.length);
    const boss = PP.isBoss(level); // the last stage of a world is the big challenge: harder than the wave alone
    return { stage: Math.min(s, stages - 1), step: level % WAVE.length, boss, d: boss ? 1 : s < stages ? WAVE[level % WAVE.length] : Math.min(1, WAVE[level % WAVE.length] + 0.15) };
  };
})();
