'use strict';
/* sw.js: simpan semua fail supaya game boleh dimainkan tanpa internet.
   Kod dan halaman: ambil dari internet dulu, guna simpanan bila luar talian.
   Bunyi, fon, ikon dan Three.js: guna simpanan dulu. Naikkan nombor VERSI kalau fail jenis ini ditukar.
   Fail mp3 dimuat dari jsDelivr (CDN) untuk jimat kuota GitHub Pages, dan dari laman sendiri kalau CDN gagal.
   Kalau mp3 ditambah atau ditukar: upload dulu, kemudian tukar kod commit dalam CDN di sini DAN dalam JN_CDN di index.html. */
const VERSI = 'taukeh-v4';
const FAIL = [
  "./",
  "aset.js",
  "atm.js",
  "bilik.js",
  "bunyi.js",
  "bunyi/bara.mp3",
  "bunyi/didih.mp3",
  "bunyi/gelas.mp3",
  "bunyi/goreng.mp3",
  "bunyi/guruh.mp3",
  "bunyi/hidup.mp3",
  "bunyi/hujan.mp3",
  "bunyi/jenset.mp3",
  "bunyi/kertas.mp3",
  "bunyi/kucing1.mp3",
  "bunyi/kucing2.mp3",
  "bunyi/kucing3.mp3",
  "bunyi/laci.mp3",
  "laung-air.mp3",
  "laung-apam.mp3",
  "laung-ckt.mp3",
  "laung-gunting.mp3",
  "laung-kuih.mp3",
  "laung-lekor.mp3",
  "laung-nasi.mp3",
  "laung-satay.mp3",
  "laung-umum1.mp3",
  "laung-umum2.mp3",
  "laung-umum3.mp3",
  "laung-umum4.mp3",
  "bunyi/limpah.mp3",
  "bunyi/nota.mp3",
  "bunyi/plastik.mp3",
  "bunyi/qr.mp3",
  "bunyi/ramai.mp3",
  "bunyi/syiling.mp3",
  "bunyi/syiling2.mp3",
  "bunyi/tuang.mp3",
  "fon/fon.css",
  "fon/permanent-marker-latin-400-normal.woff2",
  "fon/lilita-one-latin-400-normal.woff2",
  "fon/nunito-latin-600-normal.woff2",
  "fon/nunito-latin-800-normal.woff2",
  "fon/nunito-latin-900-normal.woff2",
  "game.js",
  "gerai.js",
  "gerai2.js",
  "ikon/apple-touch-icon.png",
  "ikon/ikon-192.png",
  "impian.js",
  "index.html",
  "kongsi.js",
  "lib/three.min.js",
  "manifest.webmanifest",
  "pwa.js",
  "rumah.js"
];
const CDN = 'https://cdn.jsdelivr.net/gh/qiemx/jom-niaga@2207489e6ced436ee9feb3780681fd879fc8cfbe/';
const MP3 = /\.mp3$/, TETAP = /\/(bunyi|fon|ikon|lib)\/|\/laung-/;
const alamat = f => new URL(f, registration.scope).href;
/* mp3: cuba CDN dulu, kemudian laman sendiri */
const ambilMp3 = async f => { const h = new AbortController(), t = setTimeout(() => h.abort(), 12e3); try { const j = await fetch(CDN + f, { signal: h.signal }); if (j.ok) return j; } catch (x) { } finally { clearTimeout(t); } return fetch(alamat(f)); };
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSI);
  await Promise.all(FAIL.map(async f => {
    const k = alamat(f), mp3 = MP3.test(f); if (TETAP.test(k) && await c.match(k)) return; /* bunyi, fon, ikon dan Three.js yang dah ada tak dimuat turun lagi */
    try { const j = await (mp3 ? ambilMp3(f) : fetch(k, { cache: 'no-cache' })); if (!j.ok) throw new Error(f + ' ' + j.status); await c.put(k, j); } catch (x) { if (!mp3) throw x; } /* bunyi yang gagal akan disimpan kemudian, bila digunakan */
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('taukeh-') && n !== VERSI).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (r.url.startsWith(CDN)) return e.respondWith((async () => {
    const f = r.url.slice(CDN.length), c = await caches.open(VERSI), ada = await c.match(alamat(f)); if (ada) return ada;
    try { const j = await ambilMp3(f); if (j.ok) c.put(alamat(f), j.clone()); return j; } catch (x) { return Response.error(); }
  })());
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSI), ada = await c.match(r, { ignoreSearch: true }); if (TETAP.test(u.pathname) && ada) return ada;
    const had = new AbortController(), t = ada && setTimeout(() => had.abort(), 4000);
    try { const j = await fetch(u.href, { cache: 'no-cache', signal: had.signal }); if (j.ok) c.put(u.origin + u.pathname, j.clone()); return j; }
    catch (x) { return ada || (r.mode === 'navigate' && await c.match('./')) || Response.error(); } finally { clearTimeout(t); }
  })());
});
