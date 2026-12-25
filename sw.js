// Jeu hors connexion : on prend la version en ligne quand elle répond, sinon la copie gardée sur l'appareil.
const CACHE = 'quiz-time-v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icone-180.png', 'icons/icone-192.png', 'icons/icone-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('quiz-time-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), root = new URL('./', self.location).pathname;
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(root)) return;
  const path = url.pathname.slice(root.length);
  const key = path === '' || path === 'index.html' ? './' : path;
  if (!FILES.includes(key)) return;
  const fresh = fetch(url.href, { cache: 'no-cache' }).then(async res => {
    if (!res.ok) throw new Error(res.status);
    await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  // Réseau très lent : au bout de 4 s, la copie locale ; la nouvelle version servira la fois suivante.
  const late = new Promise(done => setTimeout(done, 4000)).then(() => caches.match(key));
  e.respondWith(Promise.race([fresh, late.then(r => r || fresh)]).catch(async () => (await caches.match(key)) || Response.error()));
});
