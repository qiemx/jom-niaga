'use strict';
/* sw.js: simpan semua fail supaya game boleh dimainkan tanpa internet.
   Kod dan halaman: ambil dari internet dulu, guna simpanan bila luar talian.
   Bunyi, fon, ikon dan Three.js: guna simpanan dulu. Naikkan nombor VERSI kalau fail jenis ini ditukar. */
const VERSI = 'taukeh-v4';
const FAIL = [
  "./",
  "aset.js",
  "atm.js",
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
  "ikon/apple-touch-icon.png",
  "ikon/ikon-192.png",
  "ikon/ikon-512.png",
  "ikon/ikon-maskable-512.png",
  "impian.js",
  "index.html",
  "lib/three.min.js",
  "manifest.webmanifest",
  "pwa.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('taukeh-') && n !== VERSI).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const tetap = /\/(bunyi|fon|ikon|lib)\/|\/laung-/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(VERSI), ada = await c.match(r, { ignoreSearch: true }); if (tetap && ada) return ada;
    const had = new AbortController(), t = ada && setTimeout(() => had.abort(), 4000);
    try { const j = await fetch(u.href, { cache: 'no-cache', signal: had.signal }); if (j.ok) c.put(u.origin + u.pathname, j.clone()); return j; }
    catch (x) { return ada || (r.mode === 'navigate' && await c.match('./')) || Response.error(); } finally { clearTimeout(t); }
  })());
});
