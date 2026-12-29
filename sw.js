// Serves the game from this device, so it opens without internet. offline.js downloads new versions;
// a finished one takes over the next time the game is opened, never in the middle of a game.
const STATE = 'leo-state', FILES = 'leo-files', BASE = new URL('./', location.href).pathname, NET = /^(files\.json|sw\.js)$/;
let now; // the list in use: { version, files: { path: [fingerprint, size] } }
const read = async (key) => { const r = await (await caches.open(STATE)).match(key); return r ? r.json() : null; };

async function promote() {
  const state = await caches.open(STATE), next = await read('/next');
  if (!next) return;
  await state.put('/now', new Response(JSON.stringify(next))); await state.delete('/next'); now = next;
  const keep = new Set(Object.values(next.files).map(([h]) => '/f/' + h)), box = await caches.open(FILES);
  for (const k of await box.keys()) if (!keep.has(new URL(k.url).pathname)) await box.delete(k);
}
async function serve(e, path, page) {
  if (page) await promote();
  if (now === undefined) now = await read('/now');
  const f = now && now.files[path], hit = f && await (await caches.open(FILES)).match('/f/' + f[0]);
  return hit || fetch(e.request);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE) || u.searchParams.has('h')) return;
  const page = e.request.mode === 'navigate', path = decodeURIComponent(u.pathname.slice(BASE.length));
  if (NET.test(path) || (page && path && path !== 'index.html')) return;
  e.respondWith(serve(e, path || 'index.html', page));
});
