'use strict';
/* pwa.js: butang install, sokongan luar talian dan kiraan pelawat. */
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
/* kiraan pelawat tanpa nama, di jomniaga.goatcounter.com: sekali bila game dibuka, sekali bila pemain mula berniaga.
   Hanya dari laman sebenar. Kalau disekat atau tiada internet, game berjalan seperti biasa */
if (location.hostname === 'qiemx.github.io') {
  const tunggu = []; let sedia = 0, main = 0;
  const kira = v => { if (!sedia) return void tunggu.push(v); try { window.goatcounter.count(v); } catch (e) { } };
  window.goatcounter = { no_onload: true };
  addEventListener('load', () => {
    const k = document.createElement('script'); k.async = true; k.dataset.goatcounter = 'https://jomniaga.goatcounter.com/count'; k.src = 'https://gc.zgo.at/count.js';
    k.onload = () => { sedia = 1; tunggu.splice(0).forEach(kira); }; document.head.append(k);
  });
  kira({ path: '/jom-niaga/', title: 'Buka game' });
  document.addEventListener('click', e => { if (main || !e.target.closest || !e.target.closest('#buka')) return; main = 1; kira({ path: 'mula-berniaga', title: 'Mula berniaga', event: true }); }, true);
}
