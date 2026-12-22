'use strict';
/* pwa.js: butang install dan sokongan luar talian. */
{
  const b = document.getElementById('pasang'), cara = document.getElementById('caraIos'); let ajak = null;
  const sudah = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajak = e; if (!sudah) b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  if (ios && !sudah) b.hidden = false;
  b.onclick = async () => { if (ajak) { ajak.prompt(); await ajak.userChoice; ajak = null; b.hidden = true; } else cara.hidden = false; };
  document.getElementById('caraTutup').onclick = () => { cara.hidden = true; };
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
}
