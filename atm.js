'use strict';
/* atm.js: mesin ATM RGB Bank (bank rekaan), dilihat dari depan mesin.
   Mesin, kad dan duit ialah model 3D. Isi skrin ialah HTML yang diletak tepat atas skrin mesin, supaya tulisan tajam dan butang mudah ditekan.
   Satu unit 3D = 100 piksel pada satah z = 0, jadi susun atur dikira terus dalam piksel.
   Duit hanya berubah selepas pemain tekan Sahkan. Kalau dia keluar sebelum itu, tiada apa yang hilang.
   Mesin ini hanya untuk masukkan, keluarkan dan semak baki. Membayar zakat, belanja family dan lain-lain dibuat di luar mesin (game.js),
   guna tunai yang dikeluarkan di sini. tujuan = urusan yang dipilih pemain sebelum datang ke mesin. */
const ATM = api => {
  const A = ASET, T = THREE, C = A.C, Kit = A.Kit, $ = id => document.getElementById(id), had = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
  const PIN = '1234', TUNAI = [100, 50, 20, 10, 5, 1], WARNA = { 100: ['#8a5bb0', '#efe2f7'], 50: ['#2f9a8f', '#dcf3ef'], 20: ['#e08a2c', '#fdeccf'], 10: ['#cf3b3b', '#fbdcd8'], 5: ['#4f9a3d', '#e2f2d8'], 1: ['#3a78c2', '#dbe9f8'] };
  const rm = n => 'RM' + (Math.round(n * 100) / 100).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), bulat = n => 'RM' + Math.round(n).toLocaleString('en-MY');
  const G = (d, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${x}>${d}</svg>`;
  /* urusan di luar mesin: [nama, gambar, ayat selepas bayar] */
  const GUNA = {
    zakat: ['Bayar Zakat', G('<path d="M4 20V11a8 8 0 0 1 16 0v9M2 20h20M12 3V1.500M9.500 20v-4a2.500 2.500 0 0 1 5 0v4"/>'), 'Alhamdulillah, zakat dah selesai dibayar.'],
    family: ['Belanja Family', G('<circle cx="8" cy="7" r="3"/><circle cx="17" cy="8.500" r="2.300"/><path d="M2.500 20v-2a5.500 5.500 0 0 1 11 0v2M15 14.200a4.500 4.500 0 0 1 6.500 4V20"/>'), 'Satu family makan besar malam ni!'],
    barang: ['Barang Rumah', G('<path d="M2 3h3l2.500 12h11L21 7H6"/><circle cx="9" cy="20" r="1.500"/><circle cx="17" cy="20" r="1.500"/>'), 'Barang rumah penuh satu troli.'],
    bil: ['Bil Rumah', G('<path d="M5 2h14v20l-3.500-2-3.500 2-3.500-2L5 22zM9 7h6M9 11h6M9 15h3"/>'), 'Bil api, air dan internet dah langsai.'],
    mak: ['Bagi Mak', G('<path d="M12 21S3 15 3 8.800A4.800 4.800 0 0 1 12 6.500 4.800 4.800 0 0 1 21 8.800C21 15 12 21 12 21z"/>'), 'Mak senyum sampai ke telinga.'],
    sedekah: ['Sedekah', G('<path d="M3 13l4-1 5 2.500h4a1.500 1.500 0 0 1 0 3.500h-5M3 20l3-.5 6 2 9-4.500a1.700 1.700 0 0 0-2-2.600l-3 1.300"/><circle cx="14" cy="6" r="3.500"/>'), 'Semoga murah rezeki.'],
    jalan: ['Jalan-jalan', G('<path d="M3 17V8a2 2 0 0 1 2-2h12l4 6v5h-2M3 17h2M9 17h6M12 6v6h9M3 12h9"/><circle cx="7" cy="17.500" r="2"/><circle cx="17" cy="17.500" r="2"/>'), 'Jom cuti-cuti! Taukeh pun perlu rehat.'],
    ...api.impian,
    lain: ['Lain-lain', G('<circle cx="5" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="19" cy="12" r="1.500"/>', 'stroke-width="3"'), 'Bayaran dah selesai.'],
  };

  /* ---------- skrin HTML ---------- */
  const g = document.createElement('style'); g.textContent = `
#atmP{position:fixed;inset:0;z-index:10;pointer-events:none}#atmP .ats{position:absolute;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));top:7px;display:flex;gap:8px;align-items:center;max-width:960px;margin:0 auto}#atmP .ats .btn{pointer-events:auto;margin-left:auto;min-height:44px;padding:6px 18px}#atmP .kad{height:44px;display:grid;align-content:center;color:var(--hijau);font-size:17px}#atmP .kad small{font:800 12px/1.1 Nunito,sans-serif;color:#6a5c4a;display:block}
#atmP .tk0{position:absolute;transform:translate(-50%,-50%);background:var(--kuning);color:var(--hitam);border-radius:999px;padding:7px 15px;font:400 16px/1.1 var(--fon);white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.4);animation:atmT .7s infinite alternate}@keyframes atmT{to{transform:translate(-50%,-68%)}}
#atmS{position:absolute;pointer-events:auto;background:#e9f5f0;color:#0c2f30;overflow:hidden;display:grid;grid-template-rows:auto minmax(0,1fr);border-radius:7px;font:800 15px/1.3 Nunito,sans-serif;opacity:0;transition:opacity .25s}#atmS.on{opacity:1}
#atmS .h{background:#0b5557;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 12px;font:400 16px/1.1 var(--fon);min-height:30px}#atmS .h span{font:800 13px/1.1 Nunito,sans-serif;opacity:.95;white-space:nowrap}
#atmS .b{padding:9px 11px;display:grid;gap:8px;align-content:center;text-align:center;min-height:0;overflow-y:auto;touch-action:pan-y;scrollbar-width:none}#atmS .b.a{align-content:space-between}
#atmS h3{font-size:21px;margin:0}#atmS p{margin:0}#atmS .bk{display:flex;align-items:baseline;justify-content:space-between;gap:10px;text-align:left;border-bottom:2px solid #b7d6cc;padding:0 2px 6px}#atmS .bk b,#atmS .bs{font:400 25px/1.05 var(--fon);color:#0b5557;white-space:nowrap}#atmS .bs{font-size:33px;display:block}
#atmS button{border-radius:10px;background:#0b5557;color:#fff;font:400 17px/1.1 var(--fon);min-height:46px;padding:5px 8px;box-shadow:0 3px 0 #052f31}#atmS button:active{transform:translateY(2px);box-shadow:0 1px 0 #052f31}#atmS button.p{background:#fff;color:#0b5557;box-shadow:0 3px 0 #a9c9be}#atmS button.k{background:#ffd21f;color:#1d1512;box-shadow:0 3px 0 #b98a00}#atmS button:disabled{background:#cfdfd9;color:#5d7470;box-shadow:none;transform:none}
#atmS .g2{display:grid;grid-template-columns:1fr 1fr;gap:9px}#atmS .g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}#atmS .g4 button{font:800 13px/1.12 Nunito,sans-serif;padding:5px 2px;display:grid;justify-items:center;align-content:center;gap:3px;min-height:60px}#atmS .g4 svg{width:25px;height:25px}#atmS .cp button{min-height:44px;font:900 14px/1.1 Nunito,sans-serif;padding:3px 2px}
#atmS .pn{display:flex;gap:10px;justify-content:center}#atmS .pn i{width:36px;height:40px;border-radius:8px;background:#fff;border:3px solid #8fbdb0;display:grid;place-items:center}#atmS .pn i.on::after{content:"";width:13px;height:13px;border-radius:50%;background:#0b5557}
#atmS .am{background:#fff;border:3px solid #8fbdb0;border-radius:10px;padding:5px 12px;font:400 30px/1.15 var(--fon);display:flex;justify-content:space-between;align-items:center;gap:8px}#atmS .am small{font:800 13px/1.15 Nunito,sans-serif;color:#3f6462;text-align:left}#atmS .am.x{border-color:#d8322b;color:#a81f19}
#atmS .nt{display:grid;grid-template-columns:repeat(3,1fr);gap:5px 8px}#atmS .nt span{white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px;font:400 17px/1 var(--fon)}#atmS .nt i{font:900 13px/1 Nunito,sans-serif;color:#fff;border-radius:4px;padding:5px 6px;min-width:42px;text-align:center}
#atmS .sr{overflow-y:auto;touch-action:pan-y;min-height:0;text-align:left;display:grid;gap:0;align-content:start;scrollbar-width:thin}#atmS .sr>div{display:flex;justify-content:space-between;gap:10px;padding:5px 2px;border-bottom:1px dashed #a9c9be;font-size:14px}#atmS .sr b{white-space:nowrap}#atmS .sr .t{border-bottom:0;font:400 16px/1.2 var(--fon);color:#0b5557;padding-top:8px}#atmS .sr .m{color:#0d6b43}
#atmS.kc{font-size:14px}#atmS.kc h3{font-size:18px}#atmS.kc .b{padding:6px 9px;gap:6px}#atmS.kc .bs{font-size:27px}#atmS.kc button{min-height:44px;font-size:16px}#atmS.kc .g4 button{min-height:52px;font-size:12px;line-height:1.05}#atmS.kc .g4 svg{width:20px;height:20px}#atmS.kc .cp button{min-height:40px;font-size:13px}#atmS.kc .am{font-size:24px;padding:2px 10px}#atmS.kc .h{min-height:24px;padding:3px 10px;font-size:14px}#atmS.kc .bk{padding-bottom:3px}#atmS.kc .bk b{font-size:21px}#atmS.kc .pn i{width:30px;height:32px}#atmS.kc .g2{gap:7px}
#atmS.xs .jd{display:none}#atmS.xs .g4:not(.cp) button{min-height:45px;gap:1px}#atmS.xs .g4 svg{width:17px;height:17px}#atmS.xs .b{padding:5px 8px;gap:5px}#atmS.xs .h{min-height:22px}#atmS.xx button{min-height:38px}#atmS.xx .cp button{min-height:32px}#atmS.xx .g4:not(.cp) button{min-height:40px;font-size:11px}#atmS.xx .g4 svg{width:14px;height:14px}#atmS.xx .am{font-size:20px}#atmS.kc .nt{gap:4px}#atmS.kc .nt span{font-size:15px;gap:4px}#atmS.kc .nt i{font-size:12px;padding:3px 4px;min-width:38px}#atmS.lb{font-size:18px}#atmS.lb h3{font-size:28px}#atmS.lb .bs{font-size:46px}#atmS.lb button{min-height:58px;font-size:21px}#atmS.lb .g4 button{font-size:16px;min-height:104px}#atmS.lb .g4 svg{width:34px;height:34px}#atmS.lb .cp button{min-height:50px;font-size:17px}#atmS.lb .bk b{font-size:32px}#atmS.lb .b{padding:14px 18px}#atmS.lb .sr>div{font-size:17px}
#atmG{position:absolute;inset:0;background:#0c1416;pointer-events:none;opacity:0;transition:opacity .22s}`; document.head.append(g);
  const p = document.createElement('div'); p.id = 'atmP'; p.hidden = true; p.innerHTML = '<div class="ats"><div class="kad"><small>Tunai di tangan</small><span id="atmW"></span></div><button class="btn m" id="atmX">Keluar</button></div><div id="atmS" role="region" aria-label="Skrin ATM" aria-live="polite"></div><div class="tk0" id="atmT" hidden></div><div id="atmG"></div>'; document.body.append(p);
  if (document.fonts && document.fonts.load) ['800', '900'].forEach(b => document.fonts.load(b + ' 12px Nunito').catch(() => { })); /* untuk tulisan resit */
  const skrin = $('atmS'), petua = $('atmT'), gelap = $('atmG');

  /* ---------- pentas ---------- */
  const sc = new T.Scene(), kam = new T.PerspectiveCamera(30, 1, .5, 80); sc.background = C('#0f1c1e');
  const hemi = new T.HemisphereLight(C('#f3fbff'), C('#4a5a58'), .62), suria = new T.DirectionalLight(C('#fff1dc'), .98), isi = new T.DirectionalLight(C('#cfe9ff'), .2);
  suria.castShadow = true; suria.shadow.mapSize.set(1024, 1024); suria.shadow.bias = -.0015; suria.shadow.normalBias = .02; suria.shadow.radius = 4; isi.position.set(-5, 1, 8); sc.add(hemi, suria, suria.target, isi);
  let L = null, mesin = null, kunci = {}, bahagianM = {}, buka = false, t = 0, zum = 0;
  const pentasT = new T.Group(); sc.add(pentasT); /* tangan dan benda yang bergerak */

  const tex = (w, h, f) => { const c = document.createElement('canvas'), s = 2; c.width = w * s; c.height = h * s; const x = c.getContext('2d'); x.scale(s, s); f(x, w, h); const q = new T.CanvasTexture(c); q.encoding = T.sRGBEncoding; q.anisotropy = 4; return q; };
  const tigaBulat = (x, a, b, z) => ['#d8322b', '#1f9a5a', '#2b6fd6'].forEach((q, i) => { x.beginPath(); x.arc(a + z + i * z * 2.350, b, z + 1.300, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(a + z + i * z * 2.350, b, z, 0, 7); x.fillStyle = q; x.fill(); }); /* tanda RGB Bank */
  const papan = (w, h, f, o = {}) => new T.Mesh(new T.PlaneGeometry(w / 100, h / 100), new T.MeshBasicMaterial(Object.assign({ map: tex(w, h, f), transparent: true, toneMapped: false }, o)));
  const tulis = (s, sz, warna, fon = '"Lilita One",Impact,sans-serif', berat = '400') => (x, w, h) => { x.font = `${berat} ${sz}px ${fon}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = warna; x.fillText(s, w / 2, h / 2 + sz * .04, w - 4); };
  const buang = o => o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } } });
  const kb = (w, h, d, r = 5) => A.kotakBulat(w / 100, h / 100, d / 100, Math.min(r, d / 2 - .4, w / 2 - .4, h / 2 - .4) / 100);
  const pos = (x, y) => [(x - L.w / 2) / 100, (L.h / 2 - y) / 100];

  function kiraSusun() {
    const w = innerWidth, h = innerHeight, r = { w, h, lintang: w > h * 1.05 }, B = 12; /* B: tebal bingkai skrin */
    if (r.lintang) {
      const pdk = h < 372, W = Math.min(w - (pdk ? 14 : 28), 980), x0 = (w - W) / 2, atas = pdk ? 54 : 58, H = Math.min(h - atas - 8, 640), y0 = atas + (h - atas - 8 - H) / 2, kw = had(W * .36, pdk ? 188 : 210, 340), sw = W - kw - 64 - B * 2, sl = pdk ? 44 : had(H * .17, 50, 84);
      r.badan = [x0, y0, W, H]; r.papan = null; r.sk = [x0 + 14 + B, y0 + 10 + B, sw, H - 20 - B * 2 - sl - 14]; const ys = r.sk[1] + r.sk[3] + B + 12, L0 = r.sk[0] - B, LW = sw + B * 2;
      r.resit = [L0, ys, LW * .24, sl]; r.tunai = [L0 + LW * .27, ys, LW * .46, sl]; r.kad = [L0 + LW * .76, ys, LW * .24, sl]; r.kk = [x0 + W - kw - 20, y0 + 12, kw, H - 24];
    } else {
      const W = Math.min(w - 12, 480), x0 = (w - W) / 2, atas = 58, sg = h >= 720 ? 62 : 0, sh = had(h * .335, 188, 380);
      r.papan = sg ? [x0 + 12, atas + 6, W - 24, sg - 4] : null; r.sk = [x0 + 10 + B, atas + sg + 8 + B, W - 20 - B * 2, sh]; const ys = r.sk[1] + sh + B + 12, sl = h >= 720 ? 74 : 60, L0 = x0 + 10, LW = W - 20;
      r.resit = [L0, ys, LW * .25, sl]; r.tunai = [L0 + LW * .275, ys, LW * .45, sl]; r.kad = [L0 + LW * .75, ys, LW * .25, sl]; const yk = ys + sl + 14; r.kk = [x0 + 18, yk, W - 36, Math.min(h - yk - 14, 330)]; r.badan = [x0, atas, W, Math.max(h - atas + 20, 0)];
    }
    /* papan kekunci: 4 lajur, 4 baris. MASUK setinggi dua baris */
    const [kx, ky, kw, kh] = r.kk, sl = 8, pw = 9, a = (kw - pw * 2 - sl * 3) / 4, b = Math.min((kh - pw * 2 - sl * 3) / 4, 84), H = b * 4 + sl * 3 + pw * 2, y1 = ky + (r.lintang ? kh - H > 120 ? (kh - H) / 2 + 30 : (kh - H) / 2 : 0); if (r.lintang && kh - H > 120) r.papan = [kx, y1 - 82, kw, 62]; r.kk = [kx, y1, kw, H]; r.k = {};
    const letak = (n, i, j, th = 1, lb = 1) => r.k[n] = [kx + pw + i * (a + sl), y1 + pw + j * (b + sl), a * lb + sl * (lb - 1), b * th + sl * (th - 1)];
    '123456789'.split('').forEach((n, i) => letak(n, i % 3, Math.floor(i / 3))); letak('0', 0, 3, 1, 2); letak('00', 2, 3); letak('BATAL', 3, 0); letak('PADAM', 3, 1); letak('MASUK', 3, 2, 2);
    r.tgn = [kx + kw / 2, Math.min(h - 78, y1 + H * .52)]; return r;
  }
  function binaMesin() {
    if (mesin) { sc.remove(mesin); buang(mesin); } L = kiraSusun(); mesin = new T.Group(); sc.add(mesin); kunci = {}; bahagianM = {}; const k = new Kit(), besi = new Kit(), at = (kit, geo, w, x, y, z) => { const q = pos(x, y); kit.add(geo, w, q[0], q[1], z); }, tgh = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
    const [bx, by, bw, bh] = L.badan, c = tgh(L.badan);
    /* dinding bank: jubin dan jalur */
    const jb = 92, nx = Math.ceil(L.w / jb / 2) + 2, ny = Math.ceil(L.h / jb / 2) + 2; { const d = new Kit(); for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) d.add(A.kotak(jb / 100 - .02, jb / 100 - .02, .06), (i * 7 + j * 13) % 5 ? '#a9bab4' : '#97aba4', i * jb / 100, j * jb / 100, -1.6); d.add(A.kotak(60, 60, .02), '#6f847e', 0, 0, -1.62); mesin.add(d.mesh(A.M.biasa)); }
    /* badan */
    at(k, kb(bw, bh, 90, 20), ['#0a4b4d', '#10696a'], c[0], c[1], -.62); at(k, kb(bw - 10, bh - 10, 20, 9), ['#0e6162', '#15807d'], c[0], c[1], -.2);
    /* bingkai skrin, dengan hud di atas supaya ada bayang */
    { const [x, y, w, h] = L.sk, B = 12; at(k, kb(w + B * 2, B + 4, 34, 6), '#16292c', x + w / 2, y - B / 2 - 1, .02); at(k, kb(w + B * 2, B + 2, 26, 6), '#1d3437', x + w / 2, y + h + B / 2, 0); for (const s of [-1, 1]) at(k, kb(B + 1, h + B * 2, 28, 6), '#1a3033', x + w / 2 + s * (w + B) / 2, y + h / 2, 0); at(k, A.kotak((w + 8) / 100, (h + 8) / 100, .04), '#dcefe8', x + w / 2, y + h / 2, -.04); }
    /* tiga slot */
    const rangka = (r, warna) => { const [x, y, w, h] = r; at(k, kb(w, h, 22, 8), warna, x + w / 2, y + h / 2, -.06); };
    rangka(L.resit, '#16292c'); rangka(L.kad, '#16292c'); rangka(L.tunai, '#1b3437');
    const label = (r, s) => { const m = papan(r[2], 18, tulis(s, 13.5, '#dff3ec')), q = pos(r[0] + r[2] / 2, r[1] + 11); m.position.set(q[0], q[1], .06); mesin.add(m); };
    label(L.resit, 'RESIT'); label(L.tunai, 'TUNAI'); label(L.kad, 'KAD');
    const lubang = (r, w, h, dy) => { const x = r[0] + r[2] / 2, y = r[1] + r[3] * .5 + dy; at(besi, kb(w + 12, h + 12, 10, 4), '#aab6b9', x, y, .06); const q = pos(x, y), m = new T.Mesh(new T.PlaneGeometry(w / 100, h / 100), new T.MeshBasicMaterial({ color: C('#040808') })); m.position.set(q[0], q[1], .118); mesin.add(m); return [x, y, w, h]; };
    L.lr = lubang(L.resit, L.resit[2] - 32, 5, 8); L.lk = lubang(L.kad, L.kad[2] - 34, 6, 8); L.lt = lubang(L.tunai, L.tunai[2] - 34, L.tunai[3] * .32, 8);
    { const [x, y, w, h] = L.lt, m = new Kit().add(kb(w + 2, h + 2, 5, 2), ['#8d9a9d', '#d5dee0'], 0, 0, 0).add(A.kotak((w - 16) / 100, .016, .03), '#6f7c80', 0, -h / 400, .02).mesh(A.M.besi), q = pos(x, y); m.position.set(q[0], q[1], .13); mesin.add(m); bahagianM.pintu = m; m.userData.y = q[1]; m.userData.h = h / 100; }
    /* lampu keliling slot */
    for (const [n, r] of [['kad', L.kad], ['tunai', L.tunai], ['resit', L.resit]]) { const m = new T.Mesh(new T.PlaneGeometry((r[2] - 22) / 100, .035), new T.MeshBasicMaterial({ color: C('#0d3a35'), toneMapped: false })), q = pos(r[0] + r[2] / 2, r[1] + r[3] - 7); m.position.set(q[0], q[1], .06); mesin.add(m); bahagianM['l_' + n] = m; }
    /* papan nama */
    if (L.papan) { const [x, y, w, h] = L.papan, q = pos(x + w / 2, y + h / 2); at(k, kb(w, h, 16, 7), '#ffd21f', x + w / 2, y + h / 2, .02); const m = papan(w - 10, h - 4, (c2, W, H) => { c2.fillStyle = '#10393a'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; const f = z => c2.font = `400 ${z}px "Lilita One",Impact,sans-serif`; f(30); c2.fillText('ATM', W / 2, H * .36); f(17); c2.fillText('RGB Bank', W / 2 + 21, H * .79); const lb = c2.measureText('RGB Bank').width; tigaBulat(c2, W / 2 + 21 - lb / 2 - 42, H * .77, 5.500); }); m.position.set(q[0], q[1], .12); mesin.add(m); }
    /* papan kekunci */
    { const [x, y, w, h] = L.kk; at(besi, kb(w, h, 14, 6), ['#7f8c90', '#b9c4c7'], x + w / 2, y + h / 2, -.03); }
    const WK = { BATAL: ['#d8322b', '#ffffff'], PADAM: ['#ffc81f', '#1d1512'], MASUK: ['#178a52', '#ffffff'] };
    for (const n in L.k) { const [x, y, w, h] = L.k[n], q = pos(x + w / 2, y + h / 2), o = new T.Group(), wk = WK[n] || ['#dfe5e3', '#17282a']; o.add(new Kit().add(kb(w, h, 18, 6), wk[0], 0, 0, 0).mesh(A.M.kilat)); const lb = papan(w - 4, Math.min(h - 4, 44), tulis(n, n.length > 2 ? Math.min(15, (w - 8) / 3.500) : Math.min(27, h * .62), wk[1])); lb.position.z = .093; o.add(lb); o.position.set(q[0], q[1], .1); mesin.add(o); kunci[n] = { o, t: 0 }; }
    mesin.add(k.mesh(A.M.biasa), besi.mesh(A.M.besi));
    const jx = L.w / 200 + 1, jy = L.h / 200 + 1; suria.position.set(-1.8, 5.2, 7.5); suria.target.position.set(0, 0, 0); Object.assign(suria.shadow.camera, { left: -jx, right: jx, top: jy, bottom: -jy, near: 1, far: 16 }); suria.shadow.camera.updateProjectionMatrix();
    L.jarak = L.h / 200 / Math.tan(15 * Math.PI / 180); kam.aspect = L.w / L.h; kam.updateProjectionMatrix();
    const [x, y, w, h] = L.sk; Object.assign(skrin.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); skrin.classList.toggle('kc', h < 236 || w < 300); skrin.classList.toggle('xs', h < 204); skrin.classList.toggle('xx', h < 170); skrin.classList.toggle('lb', h > 370 && w > 500);
  }

  /* ---------- benda di tangan ---------- */
  const KULIT = ['#c98d63', '#dba77e'];
  const gambarNota = n => (x, w, h) => { const [a, b] = WARNA[n]; x.fillStyle = b; x.fillRect(0, 0, w, h); x.strokeStyle = a; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10); x.globalAlpha = .28; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(w * .5, h * .5, 12 + i * 8, 8 + i * 4.500, 0, 0, 7); x.stroke(); } x.globalAlpha = 1; x.fillStyle = a; x.font = `400 ${h * .46}px "Lilita One",Impact,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RM' + n, w / 2, h / 2 + 2); };
  function modelDuit(j) { /* timbunan: not paling besar di depan */
    const o = new T.Group(), ada = pecah(j), n = had(ada.reduce((a, b) => a + b[1], 0), 1, 9), d = []; for (const [v, q] of ada) for (let i = 0; i < q && d.length < n; i++) d.push(v); const atlas = {};
    d.reverse().forEach((v, i) => { const q = new T.Mesh(new T.PlaneGeometry(1.62, .8), atlas[v] = atlas[v] || new T.MeshStandardMaterial({ map: tex(200, 98, gambarNota(v)), roughness: .85, side: T.DoubleSide })); q.position.set((i - d.length / 2) * .02, (d.length / 2 - i) * .026, i * .018); q.rotation.z = (Math.sin(i * 12.9) * .03); q.castShadow = true; o.add(q); }); return o;
  }
  function modelKad() {
    const o = new T.Group(); o.add(new Kit().add(kb(156, 98, 4, 1.500), '#0b5557', 0, 0, 0).mesh(A.M.kilat)); const m = papan(154, 96, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0f7674'); gr.addColorStop(1, '#083f41'); x.fillStyle = gr; x.beginPath(); x.moveTo(8, 0); x.arcTo(w, 0, w, h, 8); x.arcTo(w, h, 0, h, 8); x.arcTo(0, h, 0, 0, 8); x.arcTo(0, 0, w, 0, 8); x.fill(); x.fillStyle = '#ffd21f'; x.fillRect(0, h * .72, w, 7); x.font = '400 17px "Lilita One",Impact,sans-serif'; x.textBaseline = 'middle'; x.fillText('RGB Bank', 11, 18); tigaBulat(x, w - 45, 18, 5.500); x.fillStyle = '#e9c65a'; x.fillRect(12, 34, 26, 20); x.strokeStyle = '#8f6d13'; x.lineWidth = 1.200; x.strokeRect(12, 34, 26, 20); x.beginPath(); x.moveTo(12, 44); x.lineTo(38, 44); x.moveTo(25, 34); x.lineTo(25, 54); x.stroke(); x.fillStyle = '#fff'; x.font = '400 13px "Lilita One",Impact,sans-serif'; x.textAlign = 'right'; x.fillText('Kad Taukeh', w - 11, 44); }); m.position.z = .023; o.add(m); return o;
  }
  const kap = (r, l) => A.kapsul(r, l, 14);
  function modelTangan() { /* tangan kanan memegang dari bawah: jari di belakang, ibu jari di depan */
    const o = new T.Group(), b = new Kit(), d = new Kit(); for (let i = 0; i < 4; i++) b.add(kap(.12, .52), KULIT, -.36 + i * .235, -.42 + (i === 0 || i === 3 ? -.05 : 0), -.2, { r: [.12, 0, (1.500 - i) * .05] });
    b.add(A.bola(.5, 22, 16), KULIT, .02, -1.02, -.12, { s: [1.05, .82, .42] }).add(A.sil(.36, .44, 1.200, 22), KULIT, .06, -1.720, -.16, { s: [1, 1, .6] }).add(A.sil(.5, .74, 5, 24), ['#b5251f', '#e0402f'], .1, -4.170, -.16, { s: [1, 1, .66] });
    d.add(kap(.135, .5), KULIT, .3, -.55, .24, { r: [-.18, 0, .5] }).add(A.bola(.07, 12, 8), '#f0cdb0', .165, -.31, .335, { s: [.95, 1.250, .4], r: [-.2, 0, .5] }); o.add(b.mesh(A.M.biasa), d.mesh(A.M.biasa)); return o;
  }
  let tangan = null, pegang = null, tanganY = -3, terbang = null, kertas = null, dlm = null; /* dlm: duit yang keluar dari slot */
  function pegangkan(m, teks) { lepas(); pegang = m; if (!tangan) { tangan = modelTangan(); pentasT.add(tangan); } tangan.add(m); m.position.set(0, .1, .04); m.rotation.set(-.12, 0, .02); tangan.visible = true; tanganY = -3; tanda(teks, () => [L.tgn[0], L.tgn[1] - 82]); }
  function lepas() { if (pegang) { pegang.parent && pegang.parent.remove(pegang); buang(pegang); pegang = null; } }
  let tandaF = null; function tanda(s, f) { petua.hidden = !s; if (s) { petua.textContent = s; tandaF = f; const q = f(); petua.style.left = q[0] + 'px'; petua.style.top = q[1] + 'px'; } else tandaF = null; }
  function masukSlot(ke, siap) { /* benda di tangan bergerak ke slot dan ditelan mesin */
    if (!pegang) return siap(); tanda(''); const m = pegang; pegang = null; const a = new T.Vector3(); m.getWorldPosition(a); tangan.remove(m); pentasT.add(m); m.position.copy(a); const s = tangan.scale.x; m.scale.setScalar(s); const q = pos(ke[0], ke[1]); terbang = { m, a, b: new T.Vector3(q[0], q[1], .5), s, w: had(ke[2] / 165, .3, 1), t: 0, siap };
  }

  /* ---------- keadaan mesin ---------- */
  let st = '', isian = '', jum = 0, jenis = '', ralat = '', tunggu = [], sibuk = false, pintuB = 0, pintuT = 0, lampuA = '', kadDalam = false, resitT = null;
  const pecah = j => { const r = []; let b = Math.round(j); for (const v of TUNAI) { const n = Math.floor(b / v); if (n) r.push([v, n]); b -= n * v; } return r; };
  const nanti = (d, f) => tunggu.push([t + d, f]), baki = () => api.baki(), tunaiB = () => Math.floor(api.tunai() + 1e-6), bakiB = () => Math.floor(baki() + 1e-6), mxK = () => hadT ? Math.max(0, Math.min(bakiB(), hadT - ambilJ)) : bakiB(); /* hadT: baki harga rumah atau majlis, supaya tak terlebih ambil */
  const kepala = (s, x = '') => `<div class="h">${s}<span>${x}</span></div>`;
  function papar(s) {
    st = s; $('atmW').textContent = rm(api.tunai()); const b = baki(); let h = '';
    if (s === 'kad') h = kepala('ATM', 'RGB Bank') + `<div class="b"><h3>Selamat datang, taukeh</h3><p>Masukkan kad untuk mula.</p></div>`;
    else if (s === 'pin') h = kepala('ATM', 'RGB Bank') + `<div class="b"><h3>Masukkan PIN</h3><div class="pn" aria-label="${isian.length} daripada 4 nombor">${[0, 1, 2, 3].map(i => `<i class="${i < isian.length ? 'on' : ''}"></i>`).join('')}</div><p ${ralat ? 'style="color:#a81f19"' : ''}>${ralat || `PIN kad ini <b>${PIN}</b>. Tekan nombor di bawah skrin.`.replace('di bawah skrin', L.lintang ? 'di sebelah kanan' : 'di bawah')}</p></div>`;
    else if (s === 'menu') h = kepala('Pilih urusan', 'Akaun Taukeh') + `<div class="b a"><div class="bk"><span>Baki dalam bank</span><b>${rm(b)}</b></div><div class="g2"><button data-a="simpan" class="k" ${tunaiB() < 1 ? 'disabled' : ''}>Masukkan duit</button><button data-a="keluar" ${bakiB() < 1 ? 'disabled' : ''}>Keluarkan duit</button><button data-a="penyata">Penyata</button><button data-a="tamat" class="p">Tamat, ambil kad</button></div><p>${tujuan ? `Tekan Keluarkan duit untuk ${GUNA[tujuan][0]}` : 'Pilih satu urusan'}</p></div>`;
    else if (s === 'jumlah') {
      const mx = jenis === 'simpan' ? tunaiB() : mxK(), n = +isian || 0, lebih = n > mx, cp = jenis === 'simpan' ? [['RM100', 100], ['RM500', 500], ['Tinggal RM100', mx - 100], ['Semua', mx]] : hadT ? [...(hadT - ambilJ >= 5e4 ? [['RM1,000', 1000], ['RM10,000', 1e4], ['RM50,000', 5e4]] : [['RM100', 100], ['RM500', 500], ['RM1,000', 1000]]), [mx === hadT - ambilJ ? 'Cukupkan' : 'Semua', mx]] : [['RM50', 50], ['RM100', 100], ['RM500', 500], ['Semua', mx]];
      h = kepala(jenis === 'simpan' ? 'Masukkan duit' : tujuan ? `Untuk ${GUNA[tujuan][0]}` : 'Keluarkan duit', jenis === 'simpan' ? `Tunai ${rm(api.tunai())}` : `Baki ${rm(b)}`) + `<div class="b a"><div class="am ${lebih ? 'x' : ''}"><small>${lebih ? `${hadT && mx < bakiB() && jenis !== 'simpan' ? 'Terlebih.' : 'Tak cukup.'}<br>Paling banyak ${bulat(mx)}` : 'Tekan jumlah<br>yang anda nak'}</small><span>${bulat(n)}</span></div><div class="g4 cp">${cp.map(([a, v]) => `<button class="p" data-n="${v}" ${v < 1 || v > mx ? 'disabled' : ''}>${a}</button>`).join('')}</div><div class="g2"><button class="p" data-a="menu">Kembali</button><button class="k" data-a="terus" ${n < 1 || lebih ? 'disabled' : ''}>Teruskan</button></div></div>`;
    }
    else if (s === 'letak') h = kepala('Masukkan duit', bulat(jum)) + `<div class="b"><h3>Letak duit di ruang tunai</h3><p>Pintu dah dibuka. Tekan duit di tangan anda untuk masukkan.</p><button class="p" data-a="batalL">Batal</button></div>`;
    else if (s === 'kira') h = kepala('Masukkan duit') + `<div class="b"><h3>Mengira duit…</h3><span class="bs" id="atmK">RM0</span></div>`;
    else if (s === 'sah') h = kepala('Semak jumlah', 'Masukkan duit') + `<div class="b a"><div class="nt">${pecah(jum).map(([v, n]) => `<span><i style="background:${WARNA[v][0]}">RM${v}</i>× ${n}</span>`).join('')}</div><div><p class="jd">Jumlah dikira</p><span class="bs">${bulat(jum)}</span></div><div class="g2"><button class="p" data-a="pulang">Pulangkan</button><button class="k" data-a="sahkan">Sahkan</button></div></div>`;
    else if (s === 'ambil') h = kepala(tujuan ? `Untuk ${GUNA[tujuan][0]}` : 'Keluarkan duit', bulat(jum)) + `<div class="b"><h3>Ambil duit anda</h3><p>Tekan duit di ruang tunai.</p></div>`;
    else if (s === 'proses') h = kepala('ATM', 'RGB Bank') + `<div class="b"><h3>Sedang diproses…</h3><p>Tunggu sekejap.</p></div>`;
    else if (s === 'siap') { const k = jenis === 'keluar', u = k && tujuan; h = kepala('Berjaya', k ? 'Duit dah keluar' : 'Duit dah masuk') + `<div class="b a"><p>${!k ? `${bulat(jum)} dah selamat dalam bank.` : u ? `${bulat(jum)} ada di tangan untuk ${GUNA[tujuan][0]}. Jangan lupa ambil kad.` : `${bulat(jum)} ada di tangan anda.`}</p><div><p>Baki dalam bank</p><span class="bs">${rm(b)}</span></div><div class="g2"><button class="p" data-a="${u ? 'menu' : 'tamat'}">${u ? 'Urusan lain' : 'Tamat'}</button><button class="k" data-a="${u ? 'tamat' : 'menu'}">${u ? 'Ambil kad' : 'Urusan lain'}</button></div></div>`; }
    else if (s === 'penyata') { const q = api.penyata(); h = kepala('Penyata akaun', `Baki ${rm(b)}`) + `<div class="b" style="grid-template-rows:minmax(0,1fr) auto;align-content:stretch"><div class="sr" tabindex="0" aria-label="Senarai urusan">${q.log.length ? q.log.map(x => `<div><span>${x.k === 'simpan' ? 'Masukkan duit' : x.k === 'hadiah' ? 'Hadiah Tahun Baru' : x.k === 'batal' ? 'Hadiah berganda ditarik balik' : x.k === 'keluar' ? 'Keluarkan duit' : GUNA[x.k] ? GUNA[x.k][0] : 'Bayaran'}</span><b class="${x.k === 'simpan' || x.k === 'hadiah' ? 'm' : ''}">${x.k === 'simpan' || x.k === 'hadiah' ? '+' : '−'}${rm(x.n)}</b></div>`).join('') : '<p style="padding:10px 0;text-align:center">Belum ada urusan. Masukkan duit dulu.</p>'}</div><button class="p" data-a="menu">Kembali</button></div>`; }
    else if (s === 'tamat') h = kepala('ATM', 'RGB Bank') + `<div class="b"><h3>Terima kasih, taukeh</h3><p>Jangan lupa ambil kad anda.</p></div>`;
    skrin.innerHTML = h; lampuA = s === 'kad' || s === 'tamat' ? 'kad' : s === 'letak' || s === 'ambil' ? 'tunai' : '';
  }
  function keMenu() { isian = ''; jum = 0; jenis = ''; papar('menu'); }
  function resit() { /* kertas keluar dari slot resit */
    buangResit(); const [x, y, w] = L.lr, q = pos(x, y), tajuk = jenis === 'simpan' ? 'Masuk' : 'Keluar', H = Math.min(104, L.h - y - 3), m = papan(w, H, (c, W) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, H); c.fillStyle = '#17282a'; c.textAlign = 'center'; const b = (s, yy, z, f = '900 ') => { c.font = f + z + 'px Nunito,sans-serif'; c.fillText(s, W / 2, yy, W - 6); }; if (H < 100) { b(tajuk, H * .44, 11, '800 '); return b(bulat(jum), H * .44 + 16, 14); } b('RGB BANK', 20, 11); b(tajuk, 42, 11, '800 '); b(bulat(jum), 60, 15); b('Baki', 78, 10, '800 '); b(rm(baki()), 92, 12); }, { toneMapped: true });
    m.geometry.translate(0, -H / 200, 0); m.position.set(q[0], q[1], .16); m.scale.y = .001; m.rotation.x = -.12; pentasT.add(m); kertas = { m, t: 0, h: H, keluar: 0 }; api.bunyi.kertas();
  }
  function buangResit() { if (kertas) { pentasT.remove(kertas.m); buang(kertas.m); kertas = null; } }
  function kunciTekan(k) {
    if (kunci[k]) kunci[k].t = .16; if (sibuk) return; api.bunyi.kunci();
    if (k === 'BATAL') return aksi(st === 'menu' ? 'tamat' : st === 'kad' ? 'keluarT' : st === 'pin' ? 'tamat' : st === 'letak' ? 'batalL' : st === 'sah' ? 'pulang' : ['jumlah', 'siap', 'penyata'].includes(st) ? 'menu' : '');
    if (st === 'pin') { ralat = ''; if (k === 'PADAM') isian = isian.slice(0, -1); else if (/^\d+$/.test(k) && isian.length < 4) isian = (isian + k).slice(0, 4); papar('pin'); if (isian.length === 4) { sibuk = true; nanti(.35, () => { sibuk = false; if (isian === PIN) { api.bunyi.ok(); keMenu(); if (tujuan && mxK() >= 1) aksi('keluar'); } else { api.bunyi.salah(); isian = ''; ralat = `PIN salah. PIN kad ini ${PIN}`; papar('pin'); } }); } return; }
    if (st === 'jumlah') { if (k === 'PADAM') isian = isian.slice(0, -1); else if (k === 'MASUK') return aksi('terus'); else if (isian.length + k.length <= 9) isian = String(+(isian + k)); if (isian === '0') isian = ''; return papar('jumlah'); }
    if (k === 'MASUK') aksi({ letak: 'letak', ambil: 'ambil', sah: 'sahkan', siap: jenis === 'keluar' && tujuan ? 'tamat' : 'menu', kad: 'kad' }[st] || '');
  }
  function aksi(a) {
    if (sibuk || !a) return; const mx = jenis === 'simpan' ? tunaiB() : mxK();
    if (a === 'kad' && st === 'kad') { sibuk = true; api.bunyi.kad(); masukSlot(L.lk, () => { kadDalam = true; sibuk = false; isian = ralat = ''; papar('pin'); }); }
    else if (a === 'keluarT') tutup();
    else if (a === 'menu') { buangResit(); keMenu(); }
    else if (a === 'simpan' || a === 'keluar') { buangResit(); jenis = a; isian = ''; papar('jumlah'); }
    else if (a === 'penyata') papar('penyata');
    else if (a === 'terus') { jum = +isian || 0; if (jum < 1 || jum > mx) return; if (jenis === 'simpan') { pintuT = 1; api.bunyi.pintu(); papar('letak'); pegangkan(modelDuit(jum), 'Tekan duit untuk masukkan'); } else { sibuk = true; papar('proses'); api.bunyi.kira(8); nanti(1.500, keluarkan); } }
    else if (a === 'letak' && st === 'letak' && pegang) { sibuk = true; masukSlot(L.lt, () => { pintuT = 0; api.bunyi.pintu(); papar('kira'); api.bunyi.kira(14); hitung = { t: 0 }; }); }
    else if (a === 'batalL') { lepas(); tanda(''); pintuT = 0; keMenu(); }
    else if (a === 'pulang') { pintuT = 1; api.bunyi.pintu(); pegangkan(modelDuit(jum), 'Duit dipulangkan'); sibuk = true; nanti(1.100, () => { lepas(); tanda(''); pintuT = 0; sibuk = false; keMenu(); }); }
    else if (a === 'sahkan' && st === 'sah') { sibuk = true; papar('proses'); nanti(.7, () => { sibuk = false; api.simpan(jum); api.bunyi.ok(); papar('siap'); resit(); }); }
    else if (a === 'ambil' && st === 'ambil' && dlm) { sibuk = true; const m = dlm; dlm = null; tanda(''); if (api.keluar(jum)) ambilJ += jum; api.bunyi.duit(); ambilT = { m, t: 0, a: m.position.clone() }; }
    else if (a === 'tamat') { sibuk = true; buangResit(); papar('tamat'); keluarKad(); }
  }
  /* tujuan: urusan luar yang menunggu tunai. ambilJ: jumlah tunai yang dah diambil dalam lawatan ini */
  let tujuan = '', hadT = 0, ambilJ = 0, hitung = null, ambilT = null, kadK = null;
  function keluarkan() { const m = modelDuit(jum), [x, y, w] = L.lt, q = pos(x, y), s = had(w / 165, .4, 1.100); sibuk = false; pintuT = 1; api.bunyi.pintu(); m.scale.setScalar(s); m.position.set(q[0], q[1] - .16, .3); m.rotation.x = -.35; m.userData.muncul = 0; pentasT.add(m); dlm = m; papar('ambil'); tanda('Ambil duit', () => { const r = L.lt; return [r[0], r[1] - 42]; }); }
  function keluarKad() { const m = modelKad(), [x, y, w] = L.lk, q = pos(x, y), s = had(w / 165, .3, .9); m.scale.setScalar(s); m.position.set(q[0], q[1], -.2); m.rotation.x = -1.100; pentasT.add(m); kadDalam = false; api.bunyi.kad(); kadK = { m, t: 0, y: q[1] }; }

  /* ---------- gerak ---------- */
  function kemas(dt) {
    if (!buka) return; t += dt; const lp = 1 - Math.exp(-dt * 9), diam = matchMedia('(prefers-reduced-motion:reduce)').matches; zum = diam ? 1 : Math.min(1, zum + dt / .75);
    const e = 1 - Math.pow(1 - zum, 3); kam.position.set(0, (1 - e) * .5, L.jarak + (1 - e) * L.jarak * .55); kam.lookAt(0, 0, 0); if (zum >= .93 && !skrin.classList.contains('on')) skrin.classList.add('on');
    for (const q of tunggu.slice()) if (t >= q[0]) { tunggu.splice(tunggu.indexOf(q), 1); q[1](); }
    for (const n in kunci) { const k = kunci[n]; k.t = Math.max(0, k.t - dt); k.o.position.z = lerp(k.o.position.z, k.t > 0 ? .035 : .1, 1 - Math.exp(-dt * 30)); }
    pintuB += (pintuT - pintuB) * (1 - Math.exp(-dt * 10)); { const m = bahagianM.pintu; m.position.y = m.userData.y + m.userData.h * .46 * pintuB; m.scale.y = 1 - pintuB * .92; }
    const kd = .5 + .5 * Math.sin(t * 6); for (const n of ['kad', 'tunai', 'resit']) bahagianM['l_' + n].material.color.copy(C('#0d3a35')).lerp(C('#4dffb0'), lampuA === n || (n === 'resit' && kertas) ? .35 + .65 * kd : 0);
    if (tangan) { const s = had(Math.min(L.h / 760, L.w / 380), .62, 1.150), q = pos(L.tgn[0], L.tgn[1]); tangan.scale.setScalar(s); tanganY += ((pegang ? 0 : -4.500) - tanganY) * lp; tangan.position.set(q[0], q[1] + tanganY + Math.sin(t * 1.700) * .02, 1); tangan.visible = tanganY > -4; }
    if (terbang) { const f = terbang; f.t += dt / .75; const k = Math.min(1, f.t), a = Math.min(1, k / .62), b = Math.max(0, (k - .62) / .38), h = a * a * (3 - 2 * a); f.m.position.lerpVectors(f.a, f.b, h); f.m.position.z = lerp(f.a.z + Math.sin(a * Math.PI) * .5, .5, h) - b * 1.100; f.m.rotation.x = -.12 - h * 1.150; f.m.scale.setScalar(lerp(f.s, f.w * .92, h)); if (k >= 1) { pentasT.remove(f.m); buang(f.m); terbang = null; f.siap(); } }
    if (hitung) { hitung.t += dt / 1.500; const k = Math.min(1, hitung.t), el = $('atmK'); if (el) el.textContent = bulat(jum * k); if (k >= 1) { hitung = null; sibuk = false; api.bunyi.ok(); papar('sah'); } }
    if (dlm && dlm.userData.muncul < 1) { const u = dlm.userData; u.muncul = Math.min(1, u.muncul + dt / .4); dlm.position.z = lerp(-.7, .34, u.muncul); }
    if (ambilT) { const f = ambilT; f.t += dt / .55; const k = Math.min(1, f.t); f.m.position.set(lerp(f.a.x, 0, k), f.a.y - k * k * (L.h / 100), f.a.z + k * 1.500); f.m.rotation.x = -.35 * (1 - k); if (k >= 1) { pentasT.remove(f.m); buang(f.m); ambilT = null; pintuT = 0; sibuk = false; papar('siap'); resit(); } }
    if (kadK) { const f = kadK; f.t += dt / 1.300; const k = Math.min(1, f.t), a = Math.min(1, k / .4), b = Math.max(0, (k - .55) / .45); f.m.position.z = lerp(-.4, .5, a) + b * 1.200; f.m.position.y = f.y - b * b * (L.h / 90); f.m.rotation.x = lerp(-1.100, -.2, b); if (k >= 1) { pentasT.remove(f.m); buang(f.m); kadK = null; tutup(); } }
    if (kertas) { kertas.t = Math.min(1, kertas.t + dt / .8); if (kertas.keluar) { kertas.keluar += dt / .4; kertas.m.position.y -= dt * 9; kertas.m.position.z += dt * 2; if (kertas.keluar >= 2) buangResit(); } else kertas.m.scale.y = Math.max(.001, kertas.t); }
  }

  /* ---------- sentuhan ---------- */
  const dlmK = (x, y, r, l = 0) => x >= r[0] - l && x <= r[0] + r[2] + l && y >= r[1] - l && y <= r[1] + r[3] + l;
  function sentuh(x, y) {
    if (!buka || zum < .6) return; const s = tangan ? tangan.scale.x : 1;
    if (pegang && Math.abs(x - L.tgn[0]) < 100 * s && Math.abs(y - L.tgn[1]) < 95 * s) return aksi(st === 'kad' ? 'kad' : 'letak');
    if (kertas && !kertas.keluar) { const [a, b, w] = L.lr; if (Math.abs(x - a) < w / 2 + 8 && y > b - 10 && y < b + kertas.h + 6) { kertas.keluar = .01; return api.bunyi.kertas(); } }
    if (dlmK(x, y, L.kad) && st === 'kad') return aksi('kad'); if ((dlmK(x, y, L.tunai, 16)) && (st === 'letak' || st === 'ambil')) return aksi(st);
    if (pegang) return; for (const n in L.k) if (dlmK(x, y, L.k[n], 4)) return kunciTekan(n);
  }
  skrin.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || sibuk) return; const d = b.dataset; api.bunyi.kunci(); if (d.n) { isian = String(Math.round(+d.n)); papar('jumlah'); } else aksi(d.a); };
  $('atmX').onclick = () => tutup();
  addEventListener('keydown', e => {
    if (!buka || e.ctrlKey || e.metaKey || e.altKey) return; const diB = document.activeElement && document.activeElement.closest('#atmP button');
    if (e.key === 'Escape') { e.preventDefault(); kunciTekan('BATAL'); } else if (/^\d$/.test(e.key)) kunciTekan(e.key); else if (e.key === 'Backspace') { e.preventDefault(); kunciTekan('PADAM'); } else if (e.key === 'Enter' && !diB) { e.preventDefault(); kunciTekan('MASUK'); }
  });

  function mula(k, had) {
    bersih(); tujuan = GUNA[k] ? k : ''; hadT = tujuan && had > 0 ? Math.floor(had) : 0; ambilJ = 0; buka = true; p.hidden = false; zum = 0; skrin.classList.remove('on'); binaMesin(); papar('kad'); pegangkan(modelKad(), 'Tekan kad untuk masukkan'); kemas(0); $('atmX').textContent = 'Keluar';
  }
  function bersih() { tunggu = []; sibuk = false; hitung = null; pintuT = pintuB = 0; isian = jenis = ralat = ''; jum = 0; lepas(); buangResit(); tanda(''); for (const f of [terbang, ambilT, kadK]) if (f) { pentasT.remove(f.m); buang(f.m); } terbang = ambilT = kadK = null; if (dlm) { pentasT.remove(dlm); buang(dlm); dlm = null; } }
  function tutup() { if (!buka) return; buka = false; bersih(); p.hidden = true; api.tutup(tujuan, ambilJ); }
  function sesuai() { if (!buka) return; const s = st; binaMesin(); if (tandaF) { const q = tandaF(); petua.style.left = q[0] + 'px'; petua.style.top = q[1] + 'px'; } if (dlm) { const q = pos(L.lt[0], L.lt[1]); dlm.position.x = q[0]; dlm.position.y = q[1] - .16; } if (kertas) { const q = pos(L.lr[0], L.lr[1]); kertas.m.position.x = q[0]; kertas.m.position.y = q[1]; } if (s && s !== 'kira') papar(s); }
  return { sc, kam, mula, tutup, kemas, sentuh, sesuai, get buka() { return buka; }, get st() { return st; }, get L() { return L; }, kunciTekan, aksi, GUNA, bulat };
};
