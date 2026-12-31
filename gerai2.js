'use strict';
/* gerai2.js: empat jualan pilihan pemain (undian Threads, Disember 2026): takoyaki, dessert cup, rojak buah dan roti John.
   Dimuat selepas aset.js dan gerai.js, sebelum game.js. Ia menambah data dan cara masak ke GERAI, dan model hasil siap ke ASET.produk */
(() => {
  const A = ASET, T = THREE, PI = Math.PI, C = A.C, Kit = A.Kit, rnd = A.rnd, { kotak, sil, bola, kubah, donat, larik, kotakBulat, kapsul, kump } = A;
  const W = { putih: C('#ffffff'), kuning: C('#ffd21f'), hijau: C('#38d06a'), merah: C('#ff3b25') };
  const tahan = (c, t, had) => { const p = 1 - t / had; c.userData.set(p, p > .4 ? W.hijau : W.merah); };
  const kosongkanKump = h => { while (h.children.length) { const c = h.children[0]; c.traverse(q => { if (q.geometry) q.geometry.dispose(); }); h.remove(c); } };
  const bahan = w => A.bahanMasak(w);
  function asas(id, G) {
    const grp = new T.Group(), s = { id, grp, hits: [], sasar: {}, hook: null };
    s.letak = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; grp.add(m); return m; };
    s.hit = (nama, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), A.M.biasa); m.visible = false; m.position.set(x, y + h / 2, z); m.userData = { st: s, nama }; grp.add(m); s.hits.push(m); const o = new T.Object3D(); o.position.set(x, y + h + .05, z); grp.add(o); s.sasar[nama] = o; };
    s.cincin = (x, y, z) => { const c = A.cincin(); c.position.set(x, y, z); grp.add(c); G.billboard.push(c); return c; };
    s.cabut = m => { m.traverse(q => { if (q.geometry) q.geometry.dispose(); }); grp.remove(m); };
    s.dunia = (x, y, z) => grp.localToWorld(new T.Vector3(x, y, z));
    s.wip = () => 0; s.desis = () => 0; s.suara = () => ({ goreng: s.desis() }); s.isiAda = () => false; s.kosongkan = () => { };
    return s;
  }
  /* papan nama kecil di depan bekas, condong menghadap pemain */
  const label = (s, teks, x, y, z, bg, fg = '#ffffff') => { const p = s.letak(A.papan(teks, .165, .058, bg, fg, { dua: 1 }), x, y, z); p.rotation.x = -.62; return p; };
  /* sos berzigzag: jalur nipis berselang kiri kanan, lebar w (x), panjang d (z) */
  const zigzag = (k, w, d, y, warna, n = 6, t = .0042, x0 = 0, z0 = 0) => { for (let i = 0; i < n; i++) { const a = -d / 2 + i * d / n, b = a + d / n, xa = i % 2 ? w / 2 : -w / 2, dx = -2 * xa, dz = b - a; k.add(kotak(t, t * .8, Math.hypot(dx, dz)), warna, x0, y, z0 + (a + b) / 2, { r: [0, Math.atan2(dx, dz), 0] }); } return k; };
  /* jag adunan: tekan untuk tambah stok (sama seperti apam balik) */
  function jag(s, id, x, z, warna = '#1c6fd0', isi = '#fff0bd') {
    const k = new Kit(); k.add(larik([[0, 0], [.055, 0], [.06, .1], [.05, .13], [.047, .13], [.055, .1], [.05, .09], [0, .09]], 24), warna).add(donat(.035, .007, 8, 14), warna, .07, .07, 0);
    const jm = s.letak(k.mesh(A.M.kilat), x, 0, z), a = new Kit(); a.add(sil(.052, .052, .004, 20), isi, 0, .1, 0); const am = a.mesh(A.M.kilat); jm.add(am); s.hit('adunan', x, 0, z, .16, .14, .2); return { jm, am };
  }

  /* =================== TAKOYAKI =================== */
  const TK = { mentah: '#f6e7c1', masak: '#d9953f', garing: '#b5612a', hangus: '#2a1a12' };
  const LUBANG = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) LUBANG.push([(c - 1) * .078, (r - .5) * .082]);
  function acuanTako() {
    const k = new Kit(); k.add(kotakBulat(.29, .03, .21, .01), ['#1f1b1a', '#3a3432'], 0, .015, 0);
    for (const [x, z] of LUBANG) k.add(sil(.034, .034, .004, 20), '#0d0a09', x, .03, z).add(donat(.034, .0035, 6, 20), '#504845', x, .031, z, { r: [PI / 2, 0, 0] });
    k.add(kapsul(.01, .09, 8), '#1d1918', 0, .02, .15, { r: [PI / 2, 0, 0] }); return k.mesh(A.M.besi);
  }
  const bolaTako = (mB, mT) => { const g = new T.Group(), b = new Kit().add(kubah(.031, .5, 16, 8), '#ffffff', 0, 0, 0, { r: [PI, 0, 0] }).mesh(mB), t = new Kit().add(kubah(.031, .5, 16, 8), '#ffffff', 0, 0, 0).mesh(mT); g.add(b, t); return g; };
  const ISI_TAKO = {
    sotong: (k, x, y, z, s = 1) => { for (let i = 0; i < 2; i++) k.add(donat(.009 * s, .0036 * s, 5, 10, PI * 1.3), ['#d9a3b4', '#fff1f4'], x + (i - .5) * .012 * s, y, z, { r: [PI / 2, 0, i * 2.2] }); },
    ketam: (k, x, y, z, s = 1) => { for (let i = 0; i < 2; i++) k.add(kotak(.02 * s, .007 * s, .007 * s), ['#ffffff', '#ff5a32'], x, y + i * .005, z + (i - .5) * .01 * s, { r: [0, i * 1.3 + .4, 0] }); },
    cheese: (k, x, y, z, s = 1) => { for (let i = 0; i < 3; i++) k.add(kotak(.009 * s, .009 * s, .009 * s), '#ffd23a', x + (i - 1) * .009 * s, y, z + (i % 2) * .007 * s, { r: [0, i, 0] }); },
  };
  function takoSiap(v) {
    const k = new Kit(), b = new Kit(), s = new Kit();
    k.add(kotakBulat(.21, .03, .14, .01), ['#bf9055', '#e9cf9e'], 0, .015, 0).add(kotak(.19, .002, .12), '#f4e2bd', 0, .0302, 0);
    for (const [x, z] of LUBANG) { b.add(bola(.031, 16, 12), ['#b5612a', '#d9953f'], x * .9, .058, z * .8, { s: [1, .9, 1], j: .08 }); s.add(kubah(.027, .33, 14, 5), '#4a210c', x * .9, .07, z * .8); }
    zigzag(s, .16, .1, .0905, '#fffbef', 6, .004);
    if (v === 'cheese') zigzag(s, .15, .09, .094, '#ffc82a', 5, .006);
    for (let i = 0; i < 26; i++) s.add(kotak(.012, .0015, .009), i % 4 ? '#d9a272' : '#f0c79c', (rnd() - .5) * .16, .088 + rnd() * .008, (rnd() - .5) * .1, { r: [rnd(), rnd() * 3, rnd()] });
    for (let i = 0; i < 16; i++) s.add(kotak(.0045, .002, .0045), '#3f8a2c', (rnd() - .5) * .15, .092, (rnd() - .5) * .09);
    if (v === 'ketam') for (let i = 0; i < 5; i++) ISI_TAKO.ketam(s, (rnd() - .5) * .13, .093, (rnd() - .5) * .08, 1.1);
    if (v === 'sotong') for (let i = 0; i < 4; i++) ISI_TAKO.sotong(s, (rnd() - .5) * .13, .094, (rnd() - .5) * .08, 1.15);
    s.add(sil(.0024, .0024, .13, 6), '#e6c48a', .07, .1, .02, { r: [.3, 0, -1.1] });
    return kump(k.mesh(), b.mesh(A.M.kilat), s.mesh(A.M.kilat));
  }
  function mangkukIsi(v) {
    const k = new Kit(); if (v === 'sotong') for (let i = 0; i < 16; i++) ISI_TAKO.sotong(k, (rnd() - .5) * .1, .045 + rnd() * .02, (rnd() - .5) * .1, 1.2);
    else if (v === 'ketam') for (let i = 0; i < 14; i++) ISI_TAKO.ketam(k, (rnd() - .5) * .1, .045 + rnd() * .02, (rnd() - .5) * .1, 1.25);
    else for (let i = 0; i < 12; i++) ISI_TAKO.cheese(k, (rnd() - .5) * .1, .048 + rnd() * .016, (rnd() - .5) * .1, 1.3);
    return kump(A.mangkuk(.1, .07, { sotong: '#7a3fa8', ketam: '#e5322d', cheese: '#f0a800' }[v]), k.mesh(A.M.kilat));
  }

  /* =================== DESSERT CUP =================== */
  const LAPIS = { sago: '#f2efe6', mangga: '#ffb22e', oreo: '#2b2425', krim: '#fdf8ee', puding: '#7a3c1c', coklat: '#4a2410' };
  const RESIPI = { mangga: ['sago', 'mangga', 'krim'], oreo: ['oreo', 'krim', 'oreo'], coklat: ['puding', 'krim', 'coklat'] };
  const NBAHAN = { sago: 'sago', mangga: 'mangga', oreo: 'oreo', krim: 'krim cheese', puding: 'puding coklat', coklat: 'sos coklat' };
  const CW = { r0: .034, r1: .046, h: .12 }, rAt = y => CW.r0 + (CW.r1 - CW.r0) * y / CW.h, TL = .033;
  function lapisan(k, n, i) {
    const y0 = .005 + i * TL, y1 = y0 + TL, a = rAt(y0) - .0025, b = rAt(y1) - .0025;
    k.add(sil(b, a, TL, 24), LAPIS[n], 0, (y0 + y1) / 2, 0, { j: n === 'oreo' ? .3 : .04 });
    const tepi = (f, n2) => { for (let q = 0; q < n2; q++) { const t = rnd() * 6.28, y = y0 + .004 + rnd() * (TL - .008), r = rAt(y) - .002; f(Math.cos(t) * r, y, Math.sin(t) * r, t); } };
    if (n === 'sago') tepi((x, y, z) => k.add(bola(.0048, 6, 5), '#ffffff', x, y, z), 18);
    if (n === 'mangga') tepi((x, y, z, t) => k.add(kotak(.011, .011, .011), '#ff951a', x, y, z, { r: [0, t, .4] }), 12);
    if (n === 'oreo') tepi((x, y, z) => k.add(kotak(.005, .004, .005), '#f4efe6', x, y, z), 16);
    if (n === 'puding') tepi((x, y, z, t) => k.add(kotak(.012, .012, .012), '#5e2a10', x, y, z, { r: [0, t, 0] }), 8);
  }
  function atasCawan(k, v, y) {
    if (v === 'mangga') { k.add(kotak(.016, .016, .016), '#ff951a', -.008, y + .008, .004, { r: [0, .5, 0] }).add(kotak(.014, .014, .014), '#ffb22e', .012, y + .007, -.006, { r: [0, 1.2, 0] }); k.add(bola(.008, 8, 6), '#3f9a3a', .002, y + .016, .012, { s: [1.6, .4, .8] }); }
    if (v === 'oreo') { k.add(sil(.016, .016, .006, 18), '#2b2425', 0, y + .012, 0, { r: [1.1, 0, .2] }).add(sil(.0135, .0135, .0035, 18), '#f4efe6', 0, y + .0125, .0004, { r: [1.1, 0, .2] }); }
    if (v === 'coklat') { zigzag(k, .06, .06, y + .002, '#2a1206', 5, .004); for (let i = 0; i < 6; i++) k.add(kotak(.005, .004, .005), '#5e2a10', (rnd() - .5) * .05, y + .004, (rnd() - .5) * .05); }
  }
  /* cawan plastik lut sinar dengan bibir putih */
  function cawanKosong() {
    const m = A.M.kaca.clone(); m.opacity = .26; m.side = T.DoubleSide; const c = new T.Mesh(larik([[0, 0], [CW.r0, 0], [CW.r1 + .001, CW.h], [CW.r1 + .003, CW.h]], 26), m); c.renderOrder = 2;
    const b = new T.Mesh(donat(CW.r1 + .002, .0018, 6, 26), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); b.rotation.x = PI / 2; b.position.y = CW.h; return kump(c, b);
  }
  function dessertSiap(v) {
    const k = new Kit(); RESIPI[v].forEach((n, i) => lapisan(k, n, i)); atasCawan(k, v, .005 + 3 * TL);
    const tudung = new T.Mesh(kubah(CW.r1 + .004, .5, 24, 8), Object.assign(A.M.kaca.clone(), { opacity: .22 })); tudung.position.y = CW.h + .001; tudung.scale.y = .8; tudung.renderOrder = 3;
    const sd = new Kit(); sd.add(kapsul(.004, .08, 6), '#ff7aa8', .02, .12, 0, { r: [0, 0, -.5] }).add(bola(.009, 8, 6), '#ff7aa8', .002, .085, 0, { s: [1, .4, 1.4] });
    return kump(k.mesh(A.M.kilat), cawanKosong(), tudung, sd.mesh(A.M.kilat));
  }
  /* bekas bahan dessert */
  function bekasDessert(n) {
    const k = new Kit(), isi = (f, c) => { for (let i = 0; i < c; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * .075; f(Math.cos(a) * d, Math.sin(a) * d, i); } };
    if (n === 'sago' || n === 'oreo' || n === 'coklat') {
      const m = A.mangkuk(.105, .065, n === 'oreo' ? '#1c1c22' : n === 'coklat' ? '#fff6e4' : '#2f9a8f');
      if (n === 'sago') { k.add(sil(.085, .07, .03, 22), ['#ddd6c6', '#f4f1e8'], 0, .042, 0); isi((x, z) => k.add(bola(.0065, 7, 5), '#ffffff', x, .06, z), 40); }
      if (n === 'oreo') { k.add(sil(.086, .07, .03, 22), '#2b2425', 0, .042, 0, { j: .3 }); isi((x, z) => k.add(kotak(.012, .006, .01), '#3a3132', x, .059, z, { r: [rnd(), rnd() * 3, 0] }), 30); isi((x, z) => k.add(kotak(.006, .004, .006), '#f4efe6', x, .06, z), 14); for (let i = 0; i < 3; i++) k.add(sil(.02, .02, .007, 18), '#2b2425', -.04 + i * .04, .068, .02, { r: [.5, 0, i] }); }
      if (n === 'coklat') { k.add(sil(.088, .07, .032, 24), ['#3a1a08', '#5a2a10'], 0, .044, 0); k.add(sil(.004, .004, .16, 6), '#c9ced4', .04, .1, -.02, { r: [0, 0, -.5] }).add(bola(.018, 10, 8), '#c9ced4', -.01, .055, -.02, { s: [1, .5, 1] }); }
      return kump(m, k.mesh(A.M.kilat));
    }
    const d = A.dulang(.21, .18, .035, n === 'krim' ? '#ffffff' : '#c9ced4').mesh(A.M.besi);
    if (n === 'mangga') isi((x, z, i) => k.add(kotak(.022, .022, .022), i % 3 ? '#ffa81f' : '#ffc23a', x * 1.1, .02 + (i % 2) * .012, z * .9, { r: [rnd(), rnd() * 3, 0], j: .08 }), 30);
    if (n === 'puding') isi((x, z, i) => k.add(kotak(.026, .026, .026), i % 2 ? '#7a3c1c' : '#8f4a24', x * 1.1, .02 + (i % 2) * .014, z * .9, { r: [0, rnd() * 3, 0] }), 22);
    if (n === 'krim') { k.add(kotakBulat(.19, .025, .16, .01), ['#efe7d6', '#fffdf6'], 0, .02, 0); for (let i = 0; i < 5; i++) k.add(donat(.03 - i * .005, .009, 6, 18), '#fffdf6', -.03, .035 + i * .008, 0, { r: [PI / 2, 0, 0] }); k.add(kotakBulat(.03, .005, .1, .002), '#c9ced4', .05, .036, 0, { r: [0, .4, 0] }); }
    return kump(d, k.mesh(A.M.kilat));
  }

  /* =================== ROJAK BUAH =================== */
  const BUAH = [['#3f8f2e', '#e8f5c8'], ['#ffd43a', '#ffe98a'], ['#e8506a', '#fff0f2'], ['#8cc63f', '#eef3a8'], ['#f7f4ea', '#ffffff']];
  function ketul(k, n, r, y, sz, tinggi = .03) { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, w = BUAH[i % 5]; k.add(kotak(sz, sz * .85, sz), w, Math.cos(a) * d, y + rnd() * tinggi * (1 - d / r), Math.sin(a) * d, { r: [rnd(), rnd() * 3, rnd()], j: .05 }); } return k; }
  /* buah atas papan: tahap 0 utuh, 1 dipotong besar, 2 dipotong kecil */
  function buahPapan(tahap) {
    const k = new Kit();
    if (!tahap) {
      k.add(sil(.02, .02, .14, 14), ['#2f7a25', '#4fa33a'], -.04, .042, -.05, { r: [0, .2, PI / 2] }).add(sil(.0195, .0195, .002, 14), '#e8f5c8', -.11, .042, -.035, { r: [0, .2, PI / 2] });
      k.add(kotak(.06, .05, .045), ['#ffd43a', '#ffe98a'], .06, .05, -.045, { r: [0, .4, 0] }).add(kotak(.062, .008, .047), '#9a6a2a', .06, .078, -.045, { r: [0, .4, 0] });
      k.add(larik([[0, 0], [.024, .004], [.028, .02], [.02, .045], [.006, .05], [0, .05]], 14), ['#c83a52', '#ff7a8f'], -.06, .022, .04, { r: [0, 0, PI / 2 - .2] });
      k.add(bola(.032, 14, 10), ['#6aa82e', '#a8d45a'], .05, .045, .045, { s: [1.3, .75, .9] });
    } else ketul(k, tahap === 1 ? 10 : 20, .085, .03, tahap === 1 ? .034 : .022, .02);
    return k.mesh(A.M.kilat);
  }
  /* isi mangkuk rojak: buah dipotong, kuah pekat, kacang tumbuk, dan sotong kalau dipesan */
  function isiRojak(kuah, kacang, sotong, r = .08, y = .02) {
    const k = new Kit(); ketul(k, 22, r * .85, y, .02, .03);
    if (kuah) { k.add(kubah(r * .95, .3, 22, 6), ['#2a1208', '#4a2410'], 0, y - .004, 0, { s: [1, .55, 1] }); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * .55 * Math.sqrt(i / 9); k.add(kotak(.018, .012, .018), BUAH[i % 5][0], Math.cos(a) * d, y + .03, Math.sin(a) * d, { r: [rnd(), rnd() * 3, 0] }); } for (let i = 0; i < 14; i++) k.add(bola(.008, 6, 5), '#3a1a0c', (rnd() - .5) * r * 1.4, y + .028, (rnd() - .5) * r * 1.4, { s: [1.4, .5, 1.2] }); }
    if (sotong) for (let i = 0; i < 6; i++) k.add(donat(.013, .005, 5, 12, PI * 1.2), ['#a8281c', '#e05a3a'], (rnd() - .5) * r, y + .04, (rnd() - .5) * r, { r: [PI / 2 + (rnd() - .5), 0, rnd() * 6] });
    if (kacang) for (let i = 0; i < 40; i++) k.add(kotak(.0055, .004, .0055), i % 3 ? '#c9955a' : '#e8c08a', (rnd() - .5) * r * 1.3, y + .042 + rnd() * .006, (rnd() - .5) * r * 1.3, { r: [rnd(), rnd() * 3, 0] });
    return k.mesh(A.M.kilat);
  }
  function rojakSiap(v) {
    const k = new Kit(); k.add(larik([[0, 0], [.055, 0], [.075, .045], [.078, .046], [.06, .004], [0, .004]], 24), ['#c99a5b', '#e0b878'], 0, 0, 0);
    const m = isiRojak(1, 1, v === 'sotong', .07, .012); k.add(sil(.0024, .0024, .12, 6), '#e6c48a', .03, .08, 0, { r: [0, 0, -.45] });
    return kump(k.mesh(), m);
  }
  const pisau = () => { const k = new Kit(); k.add(kotak(.11, .004, .034), ['#c5ccd2', '#eef2f5'], 0, 0, 0).add(kotakBulat(.075, .016, .022, .006), '#2a1a12', -.09, 0, .004); return k.mesh(A.M.besi); };

  /* =================== ROTI JOHN =================== */
  const RJ = { inti: { ayam: ['#e8c255', '#c98a4a'], daging: ['#ddb04a', '#5e2c12'], sardin: ['#e4ad3c', '#d2482a'] }, mentah: '#fbe38a', masak: '#dca43c', roti: ['#c47a33', '#e9b46a'], bakar: '#9a5a22' };
  const rotiPanjang = (w = .28) => { const k = new Kit(); k.add(kapsul(.034, w - .068, 12), RJ.roti, 0, 0, 0, { r: [0, 0, PI / 2], s: [1, 1, .72], j: .04 }); for (let i = 0; i < 4; i++) k.add(kotak(.003, .004, .04), '#f2cf94', -w * .3 + i * w * .2, .025, 0, { r: [0, .5, 0] }); return k; };
  function intiKeping(v, w = .26) { const k = new Kit(); k.add(kotakBulat(w, .01, .088, .004), '#ffffff', 0, .005, 0); for (let i = 0; i < 26; i++) k.add(kotak(.008, .005, .008), RJ.inti[v][1], (rnd() - .5) * (w - .02), .011, (rnd() - .5) * .07, { r: [0, rnd() * 3, 0] }); for (let i = 0; i < 8; i++) k.add(kotak(.006, .004, .002), '#4fae3c', (rnd() - .5) * (w - .03), .011, (rnd() - .5) * .07, { r: [0, rnd() * 3, 0] }); return k; }
  function rotiJohnSiap(v) {
    const k = new Kit(), s = new Kit(); k.add(kotakBulat(.27, .006, .13, .004), '#fffaf0', 0, .003, 0).add(kotak(.25, .001, .11), '#4b9c3a', 0, .0068, 0, { j: .1 });
    for (let i = 0; i < 3; i++) { const x = (i - 1) * .083, r = .15; k.add(kotakBulat(.078, .03, .084, .012), RJ.roti, x, .022, 0, { r: [0, r, 0] }).add(kotakBulat(.076, .008, .082, .003), RJ.inti[v][0], x, .04, 0, { r: [0, r, 0], j: .12 }); for (let q = 0; q < 6; q++) k.add(kotak(.008, .004, .008), RJ.inti[v][1], x + (rnd() - .5) * .06, .045, (rnd() - .5) * .06); }
    zigzag(s, .22, .09, .049, '#fffbef', 7, .0045); zigzag(s, .2, .07, .051, '#d8241c', 6, .004, .01, .006); for (let i = 0; i < 10; i++) s.add(kotak(.006, .003, .002), '#3f9a3a', (rnd() - .5) * .2, .052, (rnd() - .5) * .07, { r: [0, rnd() * 3, 0] });
    return kump(k.mesh(), s.mesh(A.M.kilat));
  }

  /* ---------- hasil siap untuk ikon dan untuk dihulur ---------- */
  const produkLama = A.produk;
  A.produk = (id, v) => id === 'takoyaki' ? takoSiap(v) : id === 'dessert' ? dessertSiap(v) : id === 'rojak' ? rojakSiap(v) : id === 'rotijohn' ? rotiJohnSiap(v) : produkLama(id, v);

  /* ---------- data jualan ----------
     harga: asas pasaran; julat: had harga; tambah: beza harga ikut jenis; sudut: arah kamera ikon;
     hargaKet: label harga di panel; kerja: saat antara tekanan pekerja dapur; tanda: [x, tinggi] kad harga */
  Object.assign(GERAI.DATA, {
    takoyaki: { nama: 'Takoyaki', pendek: 'Takoyaki', harga: 6, julat: [4, 9], tambah: { cheese: 1 }, kos: 2.2, modal: 300, unit: 'bekas', warna: '#283f8f', ket: 'Tuang, isi, pusing', v: { sotong: 'takoyaki sotong', ketam: 'takoyaki ketam', cheese: 'takoyaki cheese' }, ikon: 'sotong', hargaKet: 'sebekas', kerja: 1.3, habis: 'Adunan takoyaki habis', buat: 'Bancuh adunan', sudut: [.25, 1.25, 1] },
    dessert: { nama: 'Dessert cup', pendek: 'Dessert', harga: 6, julat: [4, 9], tambah: { oreo: .5 }, kos: 2, modal: 260, unit: 'cawan', warna: '#c2185b', ket: 'Susun tiga lapisan ikut perisa', v: { mangga: 'dessert mango sago', oreo: 'dessert oreo cheese', coklat: 'dessert puding coklat' }, ikon: 'mangga', hargaKet: 'secawan', kerja: .9, tanda: [-.42, .36], habis: 'Bahan dessert habis', buat: 'Sediakan bahan', sudut: [.3, .5, 1.1] },
    rojak: { nama: 'Rojak buah', pendek: 'Rojak', harga: 5, julat: [4, 8], tambah: { sotong: 2 }, kos: 1.8, modal: 240, unit: 'bungkus', warna: '#5e9e1c', ket: 'Potong buah, kuah dan kacang', v: { buah: 'rojak buah', sotong: 'rojak sotong' }, ikon: 'buah', hargaKet: 'rojak buah', kerja: .7, habis: 'Buah habis', buat: 'Basuh buah lagi', sudut: [.25, 1.2, 1] },
    rotijohn: { nama: 'Roti John', pendek: 'Roti John', harga: 6, julat: [5, 10], tambah: { daging: 1 }, kos: 2.4, modal: 320, unit: 'batang', warna: '#6d4426', ket: 'Tuang inti, tekan roti, balik', v: { ayam: 'roti John ayam', daging: 'roti John daging', sardin: 'roti John sardin' }, ikon: 'ayam', hargaKet: 'ayam', kerja: 1.3, habis: 'Roti habis', buat: 'Ambil roti lagi', sudut: [.25, 1.25, 1] },
  });
  const D = GERAI.DATA;

  Object.assign(GERAI.BUAT, {
    /* ---- TAKOYAKI ---- tuang adunan, masukkan isi, pusing bila bawah dah masak, angkat bila garing */
    takoyaki(G) {
      const s = asas('takoyaki', G); s.alat = 'penyepit';
      s.letak(A.dapur(.9, .34, 2), 0, 0, -.17);
      const K = [-.22, .22].map((x, i) => {
        s.letak(A.apiBiru(.075, 16), x, .062, -.17); s.letak(acuanTako(), x, .066, -.17);
        const ak = new Kit(); for (const [bx, bz] of LUBANG) ak.add(sil(.03, .03, .006, 16), '#ffffff', bx, 0, bz); const ad = s.letak(ak.mesh(bahan(TK.mentah)), x, .099, -.17); ad.visible = false;
        const mB = bahan(TK.mentah), mT = bahan(TK.mentah), bl = LUBANG.map(([bx, bz]) => { const g = bolaTako(mB, mT); s.letak(g, x + bx, .103, -.17 + bz); g.visible = false; return g; });
        const isi = {}; for (const v in ISI_TAKO) { const k = new Kit(); for (const [bx, bz] of LUBANG) ISI_TAKO[v](k, bx, 0, bz); const m = s.letak(k.mesh(A.M.kilat), x, .106, -.17); m.visible = false; isi[v] = m; }
        s.hit('t' + i, x, .06, -.17, .32, .12, .3); return { i, x, st: 0, t: 0, v: null, ad, mB, mT, bl, isi, pu: 0, c: s.cincin(x, .3, -.19) };
      });
      [['sotong', -.285, 'Sotong', '#7a3fa8'], ['ketam', -.095, 'Ketam', '#c8200f'], ['cheese', .095, 'Cheese', '#b97a00']].forEach(([v, x, t, w]) => { s.letak(mangkukIsi(v), x, 0, .2); label(s, t, x, .034, .335, w); s.hit(v, x, 0, .2, .18, .11, .24); });
      const { jm, am } = jag(s, 'takoyaki', .3, .21, '#283f8f', '#fff0bd');
      const h = new Kit(); for (let i = 0; i < 6; i++) h.add(kotakBulat(.13, .012, .09, .005), i % 2 ? '#e9cf9e' : '#d9b77c', .36, .006 + i * .013, -.43, { r: [0, (i % 2) * .08, 0] }); s.letak(h.mesh(), 0, 0, 0); for (const [w, x] of [['#4a210c', .16], ['#fffbef', .22]]) s.letak(A.botol(w), x, 0, -.43);
      const papar = k => { k.ad.visible = k.st === 1 || k.st === 2; for (const v in k.isi) k.isi[v].visible = k.st === 2 && k.v === v; k.bl.forEach(b => b.visible = k.st >= 2); };
      const hangus = k => { k.st = 6; k.mB.color.copy(C(TK.hangus)); k.mT.color.copy(C(TK.hangus)); k.ad.material.color.copy(C(TK.hangus)); papar(k); G.hangus(); };
      s.wip = () => K.filter(k => k.st > 0 && k.st < 6).length; s.desis = () => Math.min(1, s.wip() * .4);
      s.tap = n => {
        if (n === 'adunan') return G.tambahStok('takoyaki');
        if (n[0] === 't' && n.length === 2) {
          const k = K[+n[1]];
          if (k.st === 0) { if (!G.guna('takoyaki', 1)) return; k.st = 1; k.t = 0; k.v = null; for (const m of [k.mB, k.mT, k.ad.material]) m.color.copy(C(TK.mentah)); k.bl.forEach(b => { b.rotation.x = 0; b.position.y = .103; b.scale.setScalar(.55); }); G.bunyi.desis(); G.asap(s.dunia(k.x, .15, -.17), 3); }
          else if (k.st === 1) return G.kata('Masukkan isi dulu: sotong, ketam atau cheese');
          else if (k.st === 3) { k.st = 4; k.t = 0; k.pu = 1; G.bunyi.tabur(); G.asap(s.dunia(k.x, .15, -.17), 2); }
          else if (k.st === 5) { if (!G.siapkan('takoyaki', k.v, s.dunia(k.x, .15, -.17))) return; k.st = 0; G.buat('takoyaki'); }
          else if (k.st === 6) { k.st = 0; G.bunyi.buang(); }
          else return G.kata(k.st === 2 ? 'Bawah belum masak, tunggu sekejap' : 'Sikit lagi nak garing');
          papar(k); return k;
        }
        const k = K.filter(k => k.st === 1).sort((a, b) => b.t - a.t)[0]; if (!k) return G.kata(K.some(k => k.st === 0) ? 'Tuang adunan dalam acuan dulu' : 'Acuan penuh, tunggu sekejap');
        k.st = 2; k.t = 0; k.v = n; papar(k); G.bunyi.tabur(); return k;
      };
      s.update = dt => {
        am.visible = G.adaStok('takoyaki'); jm.rotation.y = G.sedangBuat('takoyaki') ? Math.sin(G.masa * 14) * .35 : 0;
        K.forEach(k => {
          if (!k.st) return k.c.userData.set(null); k.t += dt * (k.st === 2 || k.st === 4 ? G.laju() : 1);
          if (k.pu) { k.pu = Math.max(0, k.pu - dt / .42); const a = (1 - k.pu) * PI; k.bl.forEach((b, j) => { b.rotation.x = a; b.position.y = .103 + Math.sin(a) * (.018 + (j % 3) * .003); }); }
          if (k.st < 6 && Math.random() < dt * 2.2) G.asap(s.dunia(k.x, .14, -.17), 1);
          if (k.st === 1) { k.c.userData.set(1 - k.t / 12, k.t < 7 ? W.kuning : W.merah); k.ad.material.color.copy(C(TK.mentah)).lerp(C(TK.masak), Math.min(.6, k.t / 14)); if (k.t > 12) hangus(k); }
          else if (k.st === 2) { const p = Math.min(1, k.t / 2.8); k.c.userData.set(p, W.putih); k.bl.forEach(b => b.scale.setScalar(.55 + .45 * p)); k.mB.color.copy(C(TK.mentah)).lerp(C(TK.masak), p); if (k.t > 2.8) { k.st = 3; k.t = 0; G.bunyi.ting(); papar(k); } }
          else if (k.st === 3) { k.c.userData.set(1 - k.t / 9, k.t < 5 ? W.kuning : W.merah); k.mB.color.copy(C(TK.masak)).lerp(C(TK.garing), Math.min(1, k.t / 9)); if (G.pembantu() && k.t > 1.2) s.tap('t' + k.i); else if (k.t > 9) hangus(k); }
          else if (k.st === 4) { k.c.userData.set(k.t / 2.4, W.putih); k.mT.color.copy(C(TK.mentah)).lerp(C(TK.masak), Math.min(1, k.t / 2.4)); if (k.t > 2.4) { k.st = 5; k.t = 0; G.bunyi.ting(); } }
          else if (k.st === 5) { tahan(k.c, k.t, 9); if (G.pembantu() && k.t > 1.5) s.tap('t' + k.i); else if (k.t > 9) hangus(k); }
          else { k.c.userData.set(null); if (Math.random() < dt * 5) G.asap(s.dunia(k.x, .14, -.17), 1, '#4a4542'); }
        });
      };
      s.petua = p => {
        const r = K.find(k => k.st === 5), u = K.find(k => k.st === 3), w = K.find(k => k.st === 1), b = K.find(k => k.st === 6), z = K.find(k => k.st === 0);
        if (r) return ['Garing! Tekan acuan untuk angkat', 't' + r.i]; if (u) return ['Bawah dah masak. Tekan acuan untuk pusing', 't' + u.i];
        if (w) return [`Masukkan ${p ? p.v : 'isi'}`, p ? p.v : 'sotong']; if (b) return ['Hangus! Tekan untuk buang', 't' + b.i];
        if (p && z && s.wip() < p.lagi) return ['Tekan acuan untuk tuang adunan', 't' + z.i]; return [s.wip() ? 'Tunggu takoyaki masak…' : 'Tekan acuan untuk tuang adunan', null];
      };
      return s;
    },

    /* ---- DESSERT CUP ---- ambil cawan, susun tiga lapisan ikut resipi, tutup */
    dessert(G) {
      const s = asas('dessert', G); s.alat = 'tiada';
      s.letak(new Kit().add(kotakBulat(.98, .018, .27, .006), '#fffaf0', 0, .114, 0).add(kotakBulat(.94, .105, .225, .01), ['#c98d52', '#e0a869'], 0, .053, -.01).mesh(A.M.biasa), 0, 0, -.37);
      [['sago', -.3, -.37, .123], ['mangga', 0, -.37, .123], ['puding', .3, -.37, .123], ['oreo', -.285, -.1, 0], ['krim', 0, -.1, 0], ['coklat', .285, -.1, 0]].forEach(([n, x, z, y]) => {
        s.letak(bekasDessert(n), x, y, z); s.hit(n, x, y, z, .24, .08, .22);
        const tl = { sago: 'Sago', mangga: 'Mangga', puding: 'Puding', oreo: 'Oreo', krim: 'Krim', coklat: 'Coklat' }[n], w = { sago: '#2f7d8a', mangga: '#d97a00', puding: '#7a3c1c', oreo: '#1d1512', krim: '#8a7a5a', coklat: '#4a2410' }[n];
        if (y) { const p = s.letak(A.papan(tl, .15, .052, w, '#ffffff', { dua: 1 }), x, .07, -.235); p.rotation.x = -.25; } else label(s, tl, x, .034, .04, w);
      });
      const tb = new Kit(); for (let i = 0; i < 4; i++) tb.add(larik([[CW.r0, 0], [CW.r1, CW.h], [CW.r1 + .003, CW.h]], 20), ['#e9eef2', '#ffffff'], 0, i * .012, 0); const tbm = s.letak(tb.mesh(A.M.kilat), -.29, 0, .28); s.hit('cawan', -.29, 0, .28, .15, .17, .17); label(s, 'Cawan', -.29, .034, .4, '#c2185b');
      const td = new Kit(); for (let i = 0; i < 4; i++) td.add(kubah(CW.r1 + .004, .5, 20, 6), '#eef4f8', 0, .006 + i * .012, 0, { s: [1, .8, 1] }); s.letak(td.mesh(A.M.kilat), .3, 0, .27);
      const asm = new T.Group(); s.letak(asm, 0, 0, .33); const isiG = new T.Group(); asm.add(isiG, cawanKosong()); asm.scale.setScalar(1.1); asm.visible = false; s.hit('siap', 0, 0, .33, .15, .15, .14);
      let L = null; const tc = s.cincin(.13, .1, .35);
      const lukis = () => { kosongkanKump(isiG); asm.visible = !!L; if (!L) return; const k = new Kit(); L.forEach((n, i) => lapisan(k, n, i)); if (L.length) isiG.add(k.mesh(A.M.kilat)); };
      const cocok = () => L && Object.keys(RESIPI).find(v => RESIPI[v].join() === L.join()), calon = () => L && Object.keys(RESIPI).find(v => RESIPI[v].slice(0, L.length).join() === L.join());
      s.isiAda = () => !!L; s.kosongkan = () => { if (L) G.pulang('dessert', 1); L = null; lukis(); };
      s.tap = n => {
        if (n === 'cawan') { if (L) return G.kata('Siapkan cawan ini dulu'); if (!G.guna('dessert', 1)) return; L = []; G.bunyi.pop(); }
        else if (n === 'siap') { if (!L) return s.tap('cawan'); if (L.length < 3) return G.kata(`Tambah lagi ${3 - L.length} lapisan`); const v = cocok(); if (!v) return G.kata('Lapisan salah. Tekan Buang'); if (!G.siapkan('dessert', v, s.dunia(0, .12, .33))) return; L = null; G.buat('dessert'); }
        else { if (!L) return G.kata('Ambil cawan dulu'); if (L.length >= 3) return G.kata('Dah penuh. Tekan cawan untuk tutup'); L.push(n); G.bunyi.tabur(); }
        lukis(); return true;
      };
      s.update = () => { tbm.visible = G.adaStok('dessert') || !!L; tc.userData.set(L ? L.length / 3 : null, calon() ? W.hijau : W.merah); if (L && !calon() && G.pembantu()) { s.kosongkan(); G.bunyi.buang(); } };
      s.petua = p => {
        if (!L) return p ? ['Ambil cawan kosong', 'cawan'] : ['Tunggu pesanan, lepas tu susun lapisan', null];
        const nak = p ? RESIPI[p.v] : null, ikut = nak && L.every((n, i) => nak[i] === n);
        if (L.length === 3) return cocok() ? ['Cukup! Tekan cawan untuk tutup', 'siap'] : ['Lapisan salah. Tekan Buang', null];
        if (nak && ikut) return [`Lapisan ${L.length + 1}: ${NBAHAN[nak[L.length]]}`, nak[L.length]];
        /* cawan ini untuk perisa lain: siapkan juga, nanti ada orang pesan */
        const v = calon(); if (v) return [`Lapisan ${L.length + 1}: ${NBAHAN[RESIPI[v][L.length]]}`, RESIPI[v][L.length]];
        return ['Lapisan salah. Tekan Buang', null];
      };
      return s;
    },

    /* ---- ROJAK BUAH ---- potong buah tiga kali, tuang kuah, tabur kacang (dan sotong), gaul dan bungkus */
    rojak(G) {
      const s = asas('rojak', G); s.alat = 'tiada'; const POTONG = 3;
      /* belakang: kuah, buah, kacang */
      const kp = new Kit(); kp.add(larik([[0, 0], [.1, 0], [.11, .09], [.104, .09], [.094, .01], [0, .01]], 26), '#c9ced4').add(sil(.1, .1, .01, 26), '#2a1208', 0, .07, 0); for (let i = 0; i < 8; i++) kp.add(bola(.01, 6, 5), '#4a2410', (rnd() - .5) * .14, .076, (rnd() - .5) * .14, { s: [1.5, .4, 1.2] }); kp.add(sil(.004, .004, .18, 6), '#9aa2aa', .04, .13, 0, { r: [0, 0, -.4] }).add(kubah(.025, .5, 10, 5), '#9aa2aa', -.01, .085, 0, { r: [PI, 0, 0] });
      s.letak(kp.mesh(A.M.besi), -.3, 0, -.3); s.hit('kuah', -.3, 0, -.3, .24, .14, .24);
      const bk = new Kit(); bk.add(kotakBulat(.32, .03, .22, .01), '#2f9a8f', 0, .015, 0); for (let i = 0; i < 5; i++) { const x = -.11 + i * .055; bk.add(sil(.02, .02, .1, 14), ['#2f7a25', '#4fa33a'], x, .05, -.05, { r: [PI / 2, 0, .2 * i] }).add(bola(.026, 12, 9), ['#6aa82e', '#a8d45a'], x + .02, .055, .05, { s: [1.3, .8, .9] }); } for (let i = 0; i < 3; i++) bk.add(larik([[0, 0], [.024, .004], [.028, .02], [.02, .045], [.006, .05], [0, .05]], 14), ['#c83a52', '#ff7a8f'], -.08 + i * .07, .07, .0, { r: [PI / 2 + .3, 0, i] }); bk.add(kotak(.08, .06, .06), ['#ffd43a', '#ffe98a'], .1, .06, 0, { r: [0, .5, 0] }).add(kotak(.082, .01, .062), '#9a6a2a', .1, .093, 0, { r: [0, .5, 0] });
      const bkm = s.letak(bk.mesh(A.M.kilat), 0, 0, -.3); s.hit('buah', 0, 0, -.3, .34, .14, .24);
      const kc = new Kit(); for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * .07; kc.add(kotak(.008, .006, .008), i % 3 ? '#c9955a' : '#e8c08a', Math.cos(a) * d, .045 + rnd() * .02 * (1 - d / .07), Math.sin(a) * d, { r: [rnd(), rnd() * 3, 0] }); }
      s.letak(kump(A.mangkuk(.1, .065, '#e5322d'), kc.mesh(A.M.kilat)), .3, 0, -.3); s.hit('kacang', .3, 0, -.3, .24, .12, .24);
      for (const [t, x, w] of [['Kuah', -.3, '#4a2410'], ['Buah', 0, '#2f7a25'], ['Kacang', .3, '#a8561f']]) { const p = s.letak(A.papan(t, .15, .052, w, '#ffffff', { dua: 1 }), x, .05, -.155); p.rotation.x = -.5; }
      /* depan: sotong, papan pemotong, mangkuk gaul */
      const st = new Kit(); st.add(kotakBulat(.18, .016, .16, .006), '#fffaf0', 0, .008, 0); for (let i = 0; i < 12; i++) st.add(donat(.014, .005, 5, 12, PI * 1.2), ['#a8281c', '#e05a3a'], (rnd() - .5) * .12, .02 + rnd() * .01, (rnd() - .5) * .1, { r: [PI / 2 + (rnd() - .5), 0, rnd() * 6] });
      s.letak(st.mesh(A.M.kilat), -.3, 0, .22); label(s, 'Sotong', -.3, .034, .34, '#a8281c'); s.hit('sotong', -.3, 0, .22, .17, .1, .22);
      s.letak(A.papanPotong(.26, .2), -.02, 0, .2); const P = { st: 0, n: 0 }, bp = [0, 1, 2].map(t => { const m = s.letak(buahPapan(t), -.02, 0, .2); m.visible = false; return m; }); const pz = s.letak(pisau(), .09, .03, .27); s.hit('papan', -.02, 0, .2, .26, .11, .22); const cp = s.cincin(-.02, .2, .14); let ketip = 0;
      s.letak(A.mangkuk(.105, .075, '#c9ced4'), .29, 0, .2); const isiM = new T.Group(); s.letak(isiM, .29, .002, .2); isiM.scale.setScalar(.92); s.hit('mangkuk', .29, 0, .2, .22, .12, .24); label(s, 'Gaul', .29, .034, .335, '#5e9e1c');
      let B = null; const lukis = () => { kosongkanKump(isiM); if (B) isiM.add(isiRojak(B.kuah, B.kacang, B.sotong, .085, .018)); bp.forEach((m, i) => m.visible = P.st === 1 && P.n === i); };
      const keMangkuk = () => { if (P.st !== 2 || B) return; P.st = 0; P.n = 0; B = { kuah: 0, kacang: 0, sotong: 0 }; G.bunyi.tabur(); lukis(); };
      s.wip = () => (P.st ? 1 : 0) + (B ? 1 : 0); s.isiAda = () => !!B; s.kosongkan = () => { if (B) G.pulang('rojak', 1); B = null; keMangkuk(); lukis(); };
      s.tap = n => {
        if (n === 'buah') { if (P.st) return G.kata(P.st === 1 ? 'Potong buah atas papan dulu' : 'Bungkus rojak dalam mangkuk dulu'); if (!G.guna('rojak', 1)) return; P.st = 1; P.n = 0; G.bunyi.pop(); }
        else if (n === 'papan') { if (!P.st) return s.tap('buah'); if (P.st === 2) return G.kata('Bungkus rojak dalam mangkuk dulu'); if (ketip > .12) return true; P.n++; ketip = .3; G.bunyi.gunting(); if (P.n >= POTONG) { P.st = 2; keMangkuk(); } }
        else if (n === 'mangkuk') { if (!B) return G.kata(P.st === 1 ? 'Potong buah dulu' : 'Ambil buah untuk dipotong'); if (!B.kuah) return G.kata('Tuang kuah dulu'); if (!B.kacang) return G.kata('Tabur kacang dulu'); if (!G.siapkan('rojak', B.sotong ? 'sotong' : 'buah', s.dunia(.29, .12, .2))) return; B = null; G.buat('rojak'); keMangkuk(); }
        else { if (!B) return G.kata('Potong buah dulu, masuk mangkuk'); if (B[n]) return G.kata(n === 'kuah' ? 'Dah ada kuah' : n === 'kacang' ? 'Dah tabur kacang' : 'Dah letak sotong'); B[n] = 1; G.bunyi[n === 'kuah' ? 'pop' : 'tabur'](); }
        lukis(); return true;
      };
      s.update = dt => {
        bkm.visible = G.adaStok('rojak') || P.st > 0; ketip = Math.max(0, ketip - dt); const q = Math.sin(Math.min(1, (.3 - ketip) / .3) * PI);
        if (ketip > 0) { pz.position.set(-.02 + (P.n - 2) * .035, .07 - q * .045, .19); pz.rotation.set(0, .2, -q * .4); } else { pz.position.set(.09, .03, .27); pz.rotation.set(0, .5, 0); }
        cp.userData.set(P.st === 1 ? P.n / POTONG : null, W.kuning);
      };
      s.petua = p => {
        if (B) { if (!B.kuah) return ['Tuang kuah rojak', 'kuah']; if (p && p.v === 'sotong' && !B.sotong) return ['Tambah sotong', 'sotong']; if (!B.kacang) return ['Tabur kacang', 'kacang']; return ['Tekan mangkuk untuk gaul dan bungkus', 'mangkuk']; }
        if (P.st === 1) return [`Potong buah, ${POTONG - P.n} kali lagi`, 'papan'];
        return p ? ['Ambil buah untuk dipotong', 'buah'] : ['Potong buah awal sikit, nanti tak kelam-kabut', null];
      };
      return s;
    },

    /* ---- ROTI JOHN ---- tuang inti, tekan roti di atasnya, balik, angkat bila rangup */
    rotijohn(G) {
      const s = asas('rotijohn', G); s.alat = 'sudip';
      s.letak(A.dapur(.96, .36, 2), 0, 0, -.18); const pl = new Kit(); pl.add(kotakBulat(.92, .02, .3, .006), ['#2a2624', '#45403c'], 0, .01, 0).add(kotak(.92, .03, .012), '#5a524c', 0, .025, -.155); s.letak(pl.mesh(A.M.besi), 0, .066, -.18);
      for (const x of [-.22, .22]) s.letak(A.apiBiru(.08, 16), x, .062, -.18);
      const Y = .0855, K = [-.22, .22].map((x, i) => {
        const g = s.letak(new T.Group(), x, Y + .03, -.18), mI = bahan(RJ.mentah), mR = bahan('#ffffff'), inti = {};
        for (const v in RJ.inti) { const m = intiKeping(v).mesh(mI); m.position.y = -.03; m.visible = false; g.add(m); inti[v] = m; }
        const roti = rotiPanjang().mesh(mR); roti.position.y = .004; roti.visible = false; g.add(roti); s.hit('r' + i, x, .06, -.18, .36, .12, .28);
        return { i, x, st: 0, t: 0, v: null, g, mI, mR, inti, roti, ba: 0, c: s.cincin(x, .32, -.2) };
      });
      [['ayam', -.285, 'Ayam', '#c98a2a'], ['daging', -.095, 'Daging', '#5e2c12'], ['sardin', .095, 'Sardin', '#c8401f']].forEach(([v, x, t, w]) => { const k = new Kit(); for (let i = 0; i < 30; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * .075; k.add(kotak(.012, .008, .012), i % 3 ? RJ.inti[v][0] : RJ.inti[v][1], Math.cos(a) * d, .045 + rnd() * .012, Math.sin(a) * d, { r: [rnd(), rnd() * 3, 0] }); } s.letak(kump(A.mangkuk(.1, .065, '#fff6e4'), k.mesh(A.M.kilat)), x, 0, .2); label(s, t, x, .034, .335, w); s.hit(v, x, 0, .2, .18, .11, .24); });
      s.letak(A.dulang(.18, .22, .025).mesh(A.M.besi), .3, 0, .2); const rsm = s.letak(new T.Group(), .3, 0, .2); [0, 1, 2].forEach(i => { const m = rotiPanjang(.17).mesh(A.M.biasa); m.position.set(0, .03 + (i > 1 ? .045 : 0), -.06 + (i % 2) * .07 + (i > 1 ? .035 : 0)); m.rotation.y = .05 * i; rsm.add(m); }); label(s, 'Roti', .3, .034, .335, '#6d4426'); s.hit('roti', .3, 0, .2, .18, .12, .24);
      for (const [w, x] of [['#fffbef', .4], ['#d8241c', .45]]) s.letak(A.botol(w), x, 0, -.44);
      const papar = k => { for (const v in k.inti) k.inti[v].visible = k.st > 0 && k.v === v; k.roti.visible = k.st >= 2; };
      const kosong = k => { k.st = 0; k.t = 0; k.ba = 0; k.g.rotation.x = 0; k.g.position.y = Y + .03; papar(k); };
      const hangus = k => { k.st = 6; k.mI.color.copy(C('#2a1a12')); k.mR.color.copy(C('#3a2214')); papar(k); G.hangus(); };
      s.wip = () => K.filter(k => k.st > 0 && k.st < 6).length; s.desis = () => Math.min(1, s.wip() * .45);
      s.tap = n => {
        if (n === 'roti') { const k = K.filter(k => k.st === 1).sort((a, b) => b.t - a.t)[0]; if (!k) return G.kata(K.some(k => !k.st) ? 'Tuang inti atas plat dulu' : 'Plat penuh, tunggu sekejap'); k.st = 2; k.t = 0; k.mR.color.copy(C('#ffffff')); papar(k); G.bunyi.desis(); G.asap(s.dunia(k.x, .14, -.18), 3); return k; }
        if (n[0] === 'r' && n.length === 2) {
          const k = K[+n[1]];
          if (!k.st) return G.kata('Pilih inti ayam, daging atau sardin'); if (k.st === 1) return G.kata('Letak roti atas inti dulu');
          if (k.st === 3) { k.st = 4; k.t = 0; k.ba = 1; G.bunyi.desis(); G.asap(s.dunia(k.x, .14, -.18), 3); }
          else if (k.st === 5) { if (!G.siapkan('rotijohn', k.v, s.dunia(k.x, .14, -.18))) return; kosong(k); G.buat('rotijohn'); }
          else if (k.st === 6) { kosong(k); G.bunyi.buang(); }
          else return G.kata(k.st === 2 ? 'Tekan sekejap lagi, inti belum lekat' : 'Sikit lagi nak rangup');
          return k;
        }
        const k = K.find(k => !k.st); if (!k) return G.kata('Plat penuh, angkat yang dah masak dulu'); if (!G.guna('rotijohn', 1)) return;
        k.st = 1; k.t = 0; k.v = n; k.mI.color.copy(C(RJ.mentah)); k.g.rotation.x = 0; papar(k); G.bunyi.desis(); G.asap(s.dunia(k.x, .14, -.18), 4); return k;
      };
      s.update = dt => {
        rsm.visible = G.adaStok('rotijohn');
        K.forEach(k => {
          if (!k.st) return k.c.userData.set(null); k.t += dt * (k.st === 2 || k.st === 4 ? G.laju() : 1);
          if (k.ba) { k.ba = Math.max(0, k.ba - dt / .45); const a = (1 - k.ba) * PI; k.g.rotation.x = a; k.g.position.y = Y + .03 + Math.sin(a) * .07 + (a > PI / 2 ? .0 : 0); }
          if (k.st < 6 && Math.random() < dt * 2.4) G.asap(s.dunia(k.x, .14, -.18), 1);
          if (k.st === 1) { k.c.userData.set(1 - k.t / 11, k.t < 6 ? W.kuning : W.merah); k.mI.color.copy(C(RJ.mentah)).lerp(C(RJ.masak), Math.min(1, k.t / 4)); if (k.t > 11) hangus(k); }
          else if (k.st === 2) { k.c.userData.set(k.t / 2.8, W.putih); k.mI.color.copy(C(RJ.masak)); if (k.t > 2.8) { k.st = 3; k.t = 0; G.bunyi.ting(); } }
          else if (k.st === 3) { k.c.userData.set(1 - k.t / 9, k.t < 5 ? W.kuning : W.merah); k.mI.color.copy(C(RJ.masak)).lerp(C('#a8641c'), Math.min(1, k.t / 9)); if (G.pembantu() && k.t > 1.2) s.tap('r' + k.i); else if (k.t > 9) hangus(k); }
          else if (k.st === 4) { k.c.userData.set(k.t / 2.4, W.putih); k.mR.color.copy(C('#ffffff')).lerp(C('#e0b07a'), Math.min(1, k.t / 2.4)); if (k.t > 2.4) { k.st = 5; k.t = 0; G.bunyi.ting(); } }
          else if (k.st === 5) { tahan(k.c, k.t, 9); k.mR.color.copy(C('#e0b07a')).lerp(C(RJ.bakar), Math.max(0, k.t - 4) / 5); if (G.pembantu() && k.t > 1.5) s.tap('r' + k.i); else if (k.t > 9) hangus(k); }
          else { k.c.userData.set(null); if (Math.random() < dt * 5) G.asap(s.dunia(k.x, .14, -.18), 1, '#4a4542'); }
        });
      };
      s.petua = p => {
        const r = K.find(k => k.st === 5), b = K.find(k => k.st === 3), w = K.find(k => k.st === 1), x = K.find(k => k.st === 6);
        if (r) return ['Rangup! Tekan untuk angkat dan potong', 'r' + r.i]; if (b) return ['Tekan roti untuk balikkan', 'r' + b.i]; if (w) return ['Tekan roti, letak atas inti', 'roti']; if (x) return ['Hangus! Tekan untuk buang', 'r' + x.i];
        if (p && s.wip() < p.lagi && K.some(k => !k.st)) return [`Tuang inti ${p.v}`, p.v]; return [s.wip() ? 'Tunggu roti John masak…' : 'Tuang inti bila ada pesanan', null];
      };
      return s;
    },
  });
})();
