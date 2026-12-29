// Pictures. cast.webp: Leo, critters, monsters, cars, blocks and lanterns, modelled for this game with
// Three.js (MIT). things.webp: animals, food and objects from Microsoft Fluent Emoji 3D (MIT).
// art-index.js says where each picture is. Until the sheets arrive, games use simple drawn shapes.
(() => {
  const sheet = (name) => { const im = new Image(); const s = { im, ready: false }; im.onload = () => { s.ready = true; }; im.src = `art/${name}.webp`; return s; };
  const cast = sheet('cast'), things = sheet('things'), C = PP.ART.cast.at, E = PP.ART.things.at;

  // Draw a picture of the cast into this box. Returns false when it isn't there, so the caller can draw its own
  PP.art = (g, name, x, y, w, h) => {
    const p = C[name];
    if (!cast.ready || !p) return false;
    g.drawImage(cast.im, p[0], p[1], p[2], p[3], x, y, w, h);
    return true;
  };
  const plain = PP.drawEmoji;
  PP.drawEmoji = (g, ch, x, y, size) => {
    const p = E[ch], s = size * 1.14;
    if (things.ready && p) g.drawImage(things.im, p[0], p[1], p[2], p[3], x - s / 2, y - s / 2, s, s);
    else plain(g, ch, x, y, size);
  };

  // ---------- the same pictures in the page: every emoji written into it becomes a picture ----------
  const [W, H] = PP.ART.things.size, FIND = new RegExp(Object.keys(E).sort((a, b) => b.length - a.length).join('|'), 'gu');
  function icon(ch) {
    const [x, y, w, h] = E[ch], i = document.createElement('i');
    i.className = 'art-pic'; i.setAttribute('role', 'img'); i.setAttribute('aria-label', ch);
    i.style.backgroundSize = `${W / w * 100}% ${H / h * 100}%`;
    i.style.backgroundPosition = `${x / (W - w) * 100}% ${y / (H - h) * 100}%`;
    return i;
  }
  function swap(node) {
    const s = node.nodeValue, found = [...s.matchAll(FIND)];
    if (!node.parentNode || !found.length) return;
    const out = document.createDocumentFragment(); let at = 0;
    for (const m of found) { if (m.index > at) out.append(s.slice(at, m.index)); out.append(icon(m[0])); at = m.index + m[0].length; }
    if (at < s.length) out.append(s.slice(at));
    node.replaceWith(out);
  }
  function scan(root) {
    if (root.nodeType === 3) { swap(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.tagName)) return;
    const all = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (!/^(SCRIPT|STYLE)$/.test(walk.currentNode.parentNode.tagName)) all.push(walk.currentNode);
    all.forEach(swap);
  }
  scan(document.body);
  new MutationObserver((list) => { for (const m of list) { if (m.type === 'characterData') swap(m.target); else m.addedNodes.forEach(scan); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
