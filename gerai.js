'use strict';
/* gerai.js: lapan jenis jualan. Setiap satu ada cara masak sendiri.
   G ialah jambatan ke game.js (stok, bunyi, asap, hasil siap). */
const GERAI = (() => {
  const A = ASET, T = THREE, PI = Math.PI, C = A.C;
  const W = { putih: C('#ffffff'), kuning: C('#ffd21f'), hijau: C('#38d06a'), merah: C('#ff3b25') };
  /* harga: asas pasaran; julat: had harga pasar malam biasa; tambah: beza harga ikut jenis */
  const DATA = {
    apam: { nama: 'Apam balik', pendek: 'Apam', harga: 3, julat: [1, 4], tambah: { jagung: 1 }, kos: .8, modal: 180, unit: 'keping', warna: '#d8322b', ket: 'Tuang, tabur, lipat', v: { kacang: 'apam kacang', jagung: 'apam jagung' }, ikon: 'kacang', habis: 'Adunan habis', buat: 'Bancuh adunan' },
    lekor: { nama: 'Keropok lekor', pendek: 'Lekor', harga: 5, julat: [2, 6], tambah: { rebus: 1 }, kos: 1.8, modal: 200, unit: 'bungkus', warna: '#1c6fd0', ket: 'Goreng rangup atau rebus', v: { goreng: 'lekor goreng', rebus: 'lekor rebus' }, ikon: 'goreng', habis: 'Lekor mentah habis', buat: 'Uli lekor lagi' },
    nasi: { nama: 'Nasi berlauk', pendek: 'Nasi', harga: 6.5, julat: [5, 10], lauk: 1.5, gepuk: 3.5, kos: 2.6, modal: 300, unit: 'bungkus', warna: '#1f9a6d', ket: 'Susun lauk ikut pesanan, dan gepuk ayam', ikon: 'x', basi: 1, habis: 'Nasi habis', buat: 'Tanak nasi lagi' },
    kuih: { nama: 'Kuih-muih', pendek: 'Kuih', harga: .6, julat: [.4, 1], kos: .2, modal: 150, unit: 'biji', warna: '#e85a94', ket: 'Kira dan isi kotak', ikon: 'x', basi: 1, habis: 'Kuih habis', buat: 'Buat kuih lagi' },
    air: { nama: 'Air balang', pendek: 'Air', harga: 3, julat: [2, 5], tambah: { mangga: 1 }, kos: .7, modal: 130, unit: 'cawan', warna: '#f2b21d', ket: 'Tuang sampai garis merah', v: { bandung: 'sirap bandung', tebu: 'air tebu', cincau: 'air cincau', mangga: 'jus mangga' }, ikon: 'bandung', habis: 'Air habis', buat: 'Bancuh air lagi' },
    satay: { nama: 'Satay', pendek: 'Satay', harga: 6, julat: [5, 7.5], tambah: { daging: 1.5 }, kos: 2.6, modal: 340, unit: 'set 5 cucuk', warna: '#7a3fa8', ket: 'Bakar, balik, kipas', v: { ayam: 'satay ayam', daging: 'satay daging' }, ikon: 'ayam', habis: 'Satay mentah habis', buat: 'Cucuk satay lagi' },
    gunting: { nama: 'Ayam gunting', pendek: 'Ayam', harga: 5, julat: [3, 7], tambah: { gunting: 5 }, kos: 2.6, modal: 320, unit: 'hidang', warna: '#e2701a', ket: 'Goreng, gunting, serah', v: { gunting: 'ayam gunting', lidi: 'ayam lidi' }, ikon: 'gunting', habis: 'Ayam mentah habis', buat: 'Salut ayam lagi' },
    ckt: { nama: 'Char kuey teow', pendek: 'Kuey teow', harga: 7.5, julat: [6, 10], tambah: { kerang: 1, udang: 1.5 }, kos: 2.9, modal: 360, unit: 'bungkus', warna: '#0f7c80', ket: 'Campak bahan, goreng berapi', v: { biasa: 'char kuey teow biasa', udang: 'char kuey teow udang', kerang: 'char kuey teow kerang' }, ikon: 'udang', habis: 'Kuey teow habis', buat: 'Ambil kuey teow lagi' },
  };
  const NK = { karipap: 'karipap', serimuka: 'seri muka', onde: 'onde-onde', lapis: 'kuih lapis', ketayap: 'ketayap', donat: 'donat' };
  const NL = { ayam: 'ayam', ikan: 'ikan', telur: 'telur', sayur: 'sayur', sambal: 'sambal', gepuk: 'ayam gepuk' };

  const kosongkanKump = h => { while (h.children.length) { const c = h.children[0]; c.traverse(q => { if (q.geometry) q.geometry.dispose(); }); h.remove(c); } };
  function asas(id, G) {
    const grp = new T.Group(), s = { id, grp, hits: [], sasar: {}, hook: null };
    s.letak = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; grp.add(m); return m; };
    s.hit = (nama, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), A.M.biasa); m.visible = false; m.position.set(x, y + h / 2, z); m.userData = { st: s, nama }; grp.add(m); s.hits.push(m); const o = new T.Object3D(); o.position.set(x, y + h + .05, z); grp.add(o); s.sasar[nama] = o; };
    s.cincin = (x, y, z) => { const c = A.cincin(); c.position.set(x, y, z); grp.add(c); G.billboard.push(c); return c; };
    s.cabut = m => { m.traverse(q => { if (q.geometry) q.geometry.dispose(); }); grp.remove(m); }; /* buang terus dari memori */
    s.dunia = (x, y, z) => grp.localToWorld(new T.Vector3(x, y, z));
    s.wip = () => 0; s.desis = () => 0; s.suara = () => ({ goreng: s.desis() }); s.isiAda = () => false; s.kosongkan = () => { };
    return s;
  }
  const tahan = (c, t, had) => { const p = 1 - t / had; c.userData.set(p, p > .4 ? W.hijau : W.merah); };

  const BUAT = {
    /* ---- APAM BALIK ---- */
    apam(G) {
      const s = asas('apam', G); s.alat = 'sudip';
      s.letak(A.dapur(.98, .34, 3), 0, 0, -.14);
      const K = [-.325, 0, .325].map((x, i) => {
        s.letak(A.acuan(.135), x, .078, -.14); const api = s.letak(A.apiBiru(.07), x, .062, -.14); api.visible = false;
        const adunan = new T.Mesh(new T.CylinderGeometry(.126, .122, .012, 32), new T.MeshStandardMaterial({ color: C('#fff0bd'), roughness: .6 })); s.letak(adunan, x, .092, -.14); adunan.visible = false; adunan.receiveShadow = true;
        const buih = new A.Kit(); for (let j = 0; j < 40; j++) { const a = A.rnd() * 6.28, r = Math.sqrt(A.rnd()) * .11; buih.add(new T.CircleGeometry(.004 + A.rnd() * .005, 8), '#c98a35', Math.cos(a) * r, 0, Math.sin(a) * r, { r: [-PI / 2, 0, 0] }); } const bm = s.letak(buih.mesh(A.M.biasa, false), x, .0995, -.14); bm.visible = false;
        const top = { kacang: s.letak(A.topping('kacang'), x, .098, -.14), jagung: s.letak(A.topping('jagung'), x, .098, -.14) }; top.kacang.visible = top.jagung.visible = false;
        s.hit('k' + i, x, .06, -.14, .31, .1, .33); return { i, x, st: 0, t: 0, adunan, bm, top, api, c: s.cincin(x, .27, -.16) };
      });
      const isi = (v, x) => { s.letak(A.mangkuk(.1, .07, v === 'jagung' ? '#1f9a6d' : '#d8322b'), x, 0, .23); const m = A.topping(v); m.scale.set(.85, 1.6, .85); s.letak(m, x, .058, .23); const m2 = A.topping(v); m2.scale.set(.6, 1.8, .6); s.letak(m2, x, .07, .23, 1); const pt = s.letak(A.papan(v === 'jagung' ? 'Jagung' : 'Kacang', .17, .062, v === 'jagung' ? '#ffd23a' : '#8a4b1f', v === 'jagung' ? '#17171c' : '#ffffff', { dua: 1 }), x, .036, .352); pt.rotation.x = -.62; s.hit(v, x, 0, .23, .24, .11, .22); };
      isi('kacang', -.17); isi('jagung', .17);
      const jag = new A.Kit(); jag.add(A.larik([[0, 0], [.055, 0], [.06, .1], [.05, .13], [.047, .13], [.055, .1], [.05, .09], [0, .09]], 24), '#1c6fd0').add(A.donat(.035, .007, 8, 14), '#1c6fd0', .07, .07, 0); const jm = s.letak(jag.mesh(A.M.kilat), .4, 0, .22), aras = new A.Kit(); aras.add(A.sil(.052, .052, .004, 20), '#fff0bd', 0, .1, 0); const am = aras.mesh(A.M.kilat); jm.add(am); s.hit('adunan', .4, 0, .22, .17, .14, .2);
      const susun = A.dulang(.6, .15, .015); s.letak(susun.mesh(A.M.besi), .16, 0, -.43); for (let i = 0; i < 4; i++) { const a = A.apamLipat(i % 2 ? 'jagung' : 'kacang'); s.letak(a, -.05 + i * .14, .012, -.4, .25); a.scale.setScalar(.72); }
      const papar = k => { k.adunan.visible = k.st > 0; k.api.visible = k.st > 0; k.bm.visible = k.st >= 2 && k.st < 5; k.top.kacang.visible = k.v === 'kacang' && k.st >= 3; k.top.jagung.visible = k.v === 'jagung' && k.st >= 3; };
      s.wip = () => K.filter(k => k.st > 0 && k.st < 5).length; s.desis = () => Math.min(1, s.wip() * .4);
      s.tap = n => {
        if (n === 'adunan') return G.tambahStok('apam');
        if (n[0] === 'k' && n.length === 2) {
          const k = K[+n[1]];
          if (k.st === 0) { if (!G.guna('apam', 1)) return; k.st = 1; k.t = 0; k.v = null; G.bunyi.desis(); G.asap(s.dunia(k.x, .15, -.14), 3); }
          else if (k.st === 2) G.kata('Tabur kacang atau jagung dulu'); else if (k.st === 4) { if (!G.siapkan('apam', k.v, s.dunia(k.x, .15, -.14))) return; k.st = 0; G.buat('apam'); }
          else if (k.st === 5) { k.st = 0; G.bunyi.buang(); } else return G.kata('Belum masak lagi');
          papar(k); return k;
        }
        const k = K.filter(k => k.st === 2).sort((a, b) => b.t - a.t)[0]; if (!k) return G.kata(K.some(k => k.st === 1) ? 'Tunggu adunan berbuih' : 'Tuang adunan atas kuali dulu');
        k.st = 3; k.t = 0; k.v = n; papar(k); G.bunyi.tabur(); return k;
      };
      s.update = dt => (am.visible = G.adaStok('apam'), jm.rotation.y = G.sedangBuat('apam') ? Math.sin(G.masa * 14) * .35 : 0, K).forEach(k => {
        if (!k.st) return k.c.userData.set(null); k.t += dt * (k.st === 1 || k.st === 3 ? G.laju() : 1); const m = k.adunan.material.color;
        if (k.st === 1) { k.c.userData.set(k.t / 3.6, W.putih); m.copy(C('#fff0bd')).lerp(C('#f7cf73'), k.t / 3.6); if (k.t > 3.6) { k.st = 2; k.t = 0; papar(k); G.bunyi.ting(); } }
        else if (k.st === 2) { k.c.userData.set(1 - k.t / 10, k.t < 6 ? W.kuning : W.merah); if (k.t > 10) hangus(k); }
        else if (k.st === 3) { k.c.userData.set(k.t / 2.8, W.putih); m.copy(C('#f7cf73')).lerp(C('#e09a35'), k.t / 2.8); if (k.t > 2.8) { k.st = 4; k.t = 0; G.bunyi.ting(); } }
        else if (k.st === 4) { tahan(k.c, k.t, 9); if (G.pembantu() && k.t > 3) s.tap('k' + k.i); else if (k.t > 9) hangus(k); }
        else { k.c.userData.set(null); if (Math.random() < dt * 5) G.asap(s.dunia(k.x, .14, -.14), 1, '#4a4542'); }
      });
      const hangus = k => { k.st = 5; k.adunan.material.color.copy(C('#2a1a12')); papar(k); k.top.kacang.visible = k.top.jagung.visible = false; G.hangus(); };
      s.petua = p => {
        const b = K.find(k => k.st === 5), r = K.find(k => k.st === 4), t = K.find(k => k.st === 2), z = K.find(k => k.st === 0);
        if (r) return ['Dah garing! Tekan kuali untuk lipat dan angkat', 'k' + r.i]; if (t) return [`Tabur ${p ? p.v : 'kacang atau jagung'}`, p ? p.v : 'kacang'];
        if (b) return ['Hangus! Tekan untuk buang', 'k' + b.i]; if (p && z && s.wip() < p.lagi) return ['Tekan kuali untuk tuang adunan', 'k' + z.i]; return [s.wip() ? 'Tunggu apam masak…' : 'Tekan kuali untuk tuang adunan', null];
      };
      return s;
    },

    /* ---- KEROPOK LEKOR ---- */
    lekor(G) {
      const s = asas('lekor', G); s.alat = 'senduk';
      s.letak(A.dapur(.46, .42, 1), -.24, 0, -.16); s.letak(A.apiBiru(.09, 18), -.24, .064, -.16); const kw = s.letak(A.kuali(.2), -.24, .082, -.16);
      const gor = A.lekorTimbun(24, .125, 2).mesh(A.bahanMasak('#cdbfae')); s.letak(gor, -.24, .15, -.16); gor.visible = false;
      s.letak(A.dapur(.36, .36, 1), .3, 0, -.18); s.letak(A.apiBiru(.08, 16), .3, .064, -.18); s.letak(A.pengukus(.145), .3, .078, -.18); s.letak(new A.Kit().add(A.sil(.134, .134, .004, 30), '#b9cdc9').mesh(A.M.kilat), .3, .138, -.18);
      const los = A.lekorTimbun(16, .1, 2).mesh(A.bahanMasak('#cfc4b8')); s.letak(los, .3, .115, -.18); los.visible = false;
      s.letak(A.dulang(.3, .18, .025).mesh(A.M.besi), -.22, 0, .23); s.letak(A.daun(.28, .16), -.22, .006, .23); s.letak(A.lekorTimbun(17, .068, 2).mesh(A.bahanMasak('#b9aa9b')), -.22, .008, .23).scale.x = 1.5;
      const tk = A.dulang(.3, .18, .04, '#e9d9b8').mesh(); s.letak(tk, .2, 0, .23); const siap = [0, 1, 2].map(i => { const m = A.lekorTimbun(9, .055, 1).mesh(A.bahanMasak('#cf8730')); s.letak(m, .12 + i * .08, .01 + (i % 2) * .012, .23, i); m.visible = false; return m; });
      for (const [w, x] of [['#c8200f', -.02], ['#7a2a12', .045]]) s.letak(A.botol(w), x, 0, .06);
      const c1 = s.cincin(-.24, .33, -.18), c2 = s.cincin(.3, .31, -.2);
      let K = { st: 0, t: 0, n: 0 }, P = { st: 0, t: 0, n: 0 }, tos = 0;
      s.hit('mentah', -.22, 0, .23, .32, .09, .2); s.hit('kuali', -.24, .06, -.16, .44, .14, .38); s.hit('toskan', .2, 0, .23, .34, .09, .2); s.hit('kukus', .3, .05, -.18, .36, .16, .36);
      const papar = () => { gor.visible = K.st > 0; los.visible = P.st > 0; los.scale.y = Math.max(.35, P.n / 3); siap.forEach((m, i) => m.visible = tos > i * 2); };
      s.wip = () => (K.st && K.st < 3 ? K.n : 0) + (P.st ? P.n : 0) + tos; s.desis = () => K.st ? 1 : 0; s.suara = () => ({ goreng: s.desis(), didih: P.st ? 1 : 0 });
      s.tap = n => {
        if (n === 'mentah') { if (K.st) return G.kata('Kuali tengah penuh'); const q = G.gunaMaks('lekor', 3); if (!q) return; K = { st: 1, t: 0, n: q }; G.bunyi.desis(); G.asap(s.dunia(-.24, .2, -.16), 5); }
        else if (n === 'kuali') { if (!K.st) return s.tap('mentah'); if (K.st === 1) return G.kata('Pucat lagi, tunggu warna keemasan'); if (K.st === 2) { if (tos + K.n > 6) return G.kata('Dulang penuh, bungkus dulu'); tos += K.n; K = { st: 0, t: 0, n: 0 }; G.bunyi.tabur(); G.buat('lekor'); } else { K = { st: 0, t: 0, n: 0 }; G.bunyi.buang(); } }
        else if (n === 'toskan') { if (!tos) return G.kata('Belum ada lekor goreng yang siap'); if (!G.siapkan('lekor', 'goreng', s.dunia(.2, .1, .23))) return; tos--; }
        else { if (!P.st) { const q = G.gunaMaks('lekor', 3); if (!q) return; P = { st: 1, t: 0, n: q }; G.bunyi.pop(); } else if (P.st === 1) return G.kata('Belum empuk, tunggu wap naik'); else { if (!G.siapkan('lekor', 'rebus', s.dunia(.3, .2, -.18))) return; if (!--P.n) P.st = 0; G.buat('lekor'); } }
        papar(); return true;
      };
      s.update = dt => {
        const m = gor.material.color; kw.userData.minyak.position.y = .085 + (K.st ? Math.sin(G.masa * 22) * .0012 : 0);
        if (K.st) { K.t += dt * (K.st === 1 ? G.laju() : 1); gor.position.y = .152 + Math.sin(G.masa * 17) * .0025; if (Math.random() < dt * 4) G.asap(s.dunia(-.24, .2, -.16), 1); }
        if (K.st === 1) { c1.userData.set(K.t / 6, W.putih); m.copy(C('#cdbfae')).lerp(C('#dd9434'), K.t / 6); if (K.t > 6) { K.st = 2; K.t = 0; G.bunyi.ting(); } }
        else if (K.st === 2) { tahan(c1, K.t, 9); m.copy(C('#dd9434')).lerp(C('#8a4a1a'), Math.max(0, K.t - 3) / 6); if (G.pembantu() && K.t > 3 && tos + K.n <= 6) s.tap('kuali'); else if (K.t > 9) { K.st = 3; m.copy(C('#22130c')); G.hangus(); } } else c1.userData.set(null);
        if (P.st === 1) { P.t += dt * G.laju(); c2.userData.set(P.t / 7, W.putih); if (P.t > 7) { P.st = 2; G.bunyi.ting(); } } else c2.userData.set(null); if (P.st && Math.random() < dt * 3) G.asap(s.dunia(.3, .22, -.18), 1);
        papar();
      };
      s.petua = p => {
        if (K.st === 2) return ['Keemasan! Tekan kuali untuk angkat', 'kuali']; if (K.st === 3) return ['Hangus! Tekan kuali untuk buang', 'kuali'];
        if (p && p.v === 'goreng') return tos ? ['Tekan dulang untuk bungkus lekor', 'toskan'] : K.st ? ['Tunggu sampai keemasan…', null] : ['Tekan lekor mentah untuk goreng', 'mentah'];
        if (p) return P.st === 2 ? ['Tekan periuk untuk bungkus lekor rebus', 'kukus'] : P.st ? ['Tunggu lekor empuk…', null] : ['Tekan periuk untuk rebus lekor', 'kukus'];
        return ['Goreng awal sikit, nanti tak kelam-kabut', null];
      };
      return s;
    },

    /* ---- NASI BERLAUK ---- */
    nasi(G) {
      const s = asas('nasi', G); s.alat = 'senduk'; let pg = null, tumbuk = 0, hentak = 0; const GEPUK = 3;
      s.letak(A.periuk('putih'), -.29, 0, -.32); s.letak(A.periuk('kerabu'), .29, 0, -.32); s.hit('n:putih', -.29, 0, -.32, .3, .16, .28); s.hit('n:kerabu', .29, 0, -.32, .3, .16, .28);
      s.letak(A.mangkuk(.105, .075, '#fff6e4'), 0, 0, -.31); const sb = new A.Kit(); for (let i = 0; i < 6; i++) A.LAUK.sambal(sb, Math.cos(i) * .042, .042, Math.sin(i) * .042, 1.3); s.letak(sb.mesh(A.M.kilat), 0, 0, -.31); s.hit('sambal', 0, 0, -.31, .25, .12, .24);
      ['ayam', 'ikan', 'telur', 'sayur'].forEach((l, i) => {
        const x = -.375 + i * .25; s.letak(A.dulang(.225, .24, .035).mesh(A.M.besi), x, 0, -.035); const k = new A.Kit(), nx = l === 'ikan' ? 1 : 2, nz = l === 'ikan' ? 4 : 3;
        for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) A.LAUK[l](k, (a - (nx - 1) / 2) * .098 + (A.rnd() - .5) * .012, .012 + (b % 2) * .006, (b - (nz - 1) / 2) * (l === 'ikan' ? .055 : .072), 1.18, l === 'ikan' ? .15 : (A.rnd() - .5) * 1.2); if (l === 'ayam') A.LAUK.ayam(k, 0, .055, .01, 1.2, 2.2); if (l === 'sayur') for (let q = 0; q < 5; q++) A.LAUK.sayur(k, (A.rnd() - .5) * .1, .025, (A.rnd() - .5) * .14, 1.3);
        s.letak(k.mesh(A.M.kilat), x, 0, -.035); s.hit(l, x, 0, -.035, .245, .1, .25);
      });
      /* lesung ayam gepuk: tekan tiga kali */
      s.letak(A.lesung(), .29, 0, .26); const alu = s.letak(A.alu(), .322, .045, .262); alu.scale.setScalar(.82); alu.rotation.set(.25, 0, -.62); const ag = new A.Kit(); A.LAUK.gepuk(ag, 0, 0, 0, .8, .6); const agm = s.letak(ag.mesh(A.M.kilat), .28, .046, .262); s.hit('gepuk', .3, 0, .255, .2, .09, .2);
      const alas = new T.Group(); s.letak(alas, 0, .003, .345); const kt = new A.Kit(); kt.add(A.kotak(.3, .003, .24), ['#b98848', '#c99a5b'], 0, 0, 0, { j: .05 }).add(A.kotak(.2, .001, .17), '#3b8a34', 0, .0025, 0, { j: .1 }); alas.add(kt.mesh()); const atas = new T.Group(); atas.position.y = .004; alas.add(atas);
      s.hit('alas', 0, 0, .345, .33, .03, .25);
      const T4 = [[.075, .02], [-.075, .025], [.01, .068], [-.045, -.055], [.055, -.05]];
      const lukis = () => { kosongkanKump(atas); if (!pg) return; const k = new A.Kit(); A.beras(k, A.WNASI[pg.n], .068, .04, 70); const nm = k.mesh(); nm.position.z = -.005; atas.add(nm); pg.l.forEach((l, i) => { const q = new A.Kit(); A.LAUK[l](q, T4[i][0], .012, T4[i][1], .95, i * 1.3); atas.add(q.mesh(A.M.kilat)); }); };
      const kunci = () => pg.n + '|' + pg.l.slice().sort().join(',');
      s.wip = () => 0; s.isiAda = () => !!pg; s.kosongkan = () => { if (pg) G.pulang('nasi', .5); pg = null; tumbuk = 0; lukis(); };
      s.tap = n => {
        if (n.startsWith('n:')) { const j = n.slice(2); if (pg) { if (pg.l.length) return G.kata('Dah ada nasi. Tekan Buang kalau salah'); pg.n = j; } else { if (!G.guna('nasi', 1)) return; pg = { n: j, l: [] }; } G.bunyi.tabur(); }
        else if (n === 'alas') { if (!pg) return G.kata('Ceduk nasi dulu'); if (!pg.l.length) return G.kata('Letak lauk dulu'); if (!G.siapkan('nasi', kunci(), s.dunia(0, .08, .345))) return; pg = null; tumbuk = 0; G.buat('nasi'); G.bunyi.pop(); }
        else if (n === 'gepuk') {
          if (!pg) return G.kata('Ceduk nasi dulu'); if (pg.l.includes('gepuk')) return G.kata('Dah letak ayam gepuk'); if (pg.l.length >= 4) return G.kata('Penuh dah, bungkus');
          hentak = 1; G.bunyi.buang(); G.asap(s.dunia(.29, .1, .26), 1, '#ffd9a0'); if (++tumbuk >= GEPUK) { tumbuk = 0; pg.l.push('gepuk'); G.bunyi.pop(); }
        }
        else { if (!pg) return G.kata('Ceduk nasi dulu'); if (pg.l.includes(n)) return G.kata(`Dah letak ${n}`); if (pg.l.length >= 4) return G.kata('Penuh dah, bungkus'); pg.l.push(n); G.bunyi.pop(); }
        lukis(); return true;
      };
      s.update = dt => { if (Math.random() < dt * 1.2) G.asap(s.dunia(Math.random() < .5 ? -.29 : .29, .18, -.32), 1); hentak = Math.max(0, hentak - dt * 4.5); const h = Math.sin(hentak * Math.PI); alu.position.y = .045 + h * .07; alu.rotation.z = -.62 + (hentak > 0 ? .5 : 0); agm.scale.set(1 + tumbuk * .06, 1 - tumbuk * .16, 1 + tumbuk * .06); };
      s.petua = p => {
        if (!p) return pg ? ['Tekan nasi untuk bungkus', 'alas'] : ['Tunggu pesanan, setiap orang lain laukannya', null]; const [n, l] = p.v.split('|'), L = l.split(',');
        if (!pg) return [`Ceduk nasi ${n}`, 'n:' + n]; if (pg.n !== n && !pg.l.length) return [`Pelanggan nak nasi ${n}`, 'n:' + n]; const lebih = pg.l.find(x => !L.includes(x)); if (pg.n !== n || lebih) return ['Tak sama dengan pesanan. Tekan Buang', null]; const k = L.find(x => !pg.l.includes(x)); return k === 'gepuk' ? [tumbuk ? `Gepuk lagi ${GEPUK - tumbuk} kali!` : 'Tekan lesung untuk gepuk ayam', k] : k ? [`Tambah ${NL[k]}`, k] : ['Cukup! Tekan nasi untuk bungkus', 'alas'];
      };
      return s;
    },

    /* ---- KUIH-MUIH ---- */
    kuih(G) {
      const s = asas('kuih', G); s.alat = 'penyepit'; let kt = []; const TP = {}, balik = [];
      ['karipap', 'serimuka', 'onde', 'lapis', 'ketayap', 'donat'].forEach((n, i) => {
        const x = -.335 + (i % 3) * .335, z = i < 3 ? -.385 : .02, y = i < 3 ? .125 : 0, k = new A.Kit(), kc = .8; TP[n] = [x, y + .1, z]; /* dulang dikecilkan, dijarakkan, dan baris belakang atas para supaya tak tersalah tekan */
        if (n === 'karipap') { s.letak(A.bakul(.28, .23, .06, '#f4f7f8'), x, y, z).scale.setScalar(kc); for (let q = 0; q < 17; q++) A.KUIH.karipap(k, -.09 + (q % 4) * .06 + (A.rnd() - .5) * .02, .008 + Math.floor(q / 12) * .03, -.075 + Math.floor(q / 4) % 3 * .072, 1.2, A.rnd() * 6); }
        else { s.letak(A.dulangBulat(.142), x, y, z).scale.setScalar(kc); const t = { onde: .046, serimuka: .05, lapis: .048, ketayap: .038, donat: .032 }[n]; for (let q = 0; q < 7; q++) { const a = q * Math.PI / 3; A.KUIH[n](k, q < 6 ? Math.cos(a) * .082 : 0, .009, q < 6 ? Math.sin(a) * .082 : 0, 1.3, (A.rnd() - .5) * .4); } for (let q = 0; q < 3; q++) { const a = q * 2.1 + .5; A.KUIH[n](k, Math.cos(a) * .043, .009 + t, Math.sin(a) * .043, 1.3, A.rnd()); } A.KUIH[n](k, 0, .009 + t * 2, 0, 1.3, .3); }
        s.letak(k.mesh(A.M.kilat), x, y, z).scale.setScalar(kc); s.hit(n, x, y, z, .25, .07, .235);
      });
      s.letak(new A.Kit().add(A.kotakBulat(.98, .018, .27, .006), '#fffaf0', 0, .114, 0).add(A.kotakBulat(.94, .105, .225, .01), ['#c98d52', '#e0a869'], 0, .053, -.01).mesh(A.M.biasa), 0, 0, -.385); /* para */
      const kotak = new T.Group(); s.letak(kotak, 0, 0, .36); /* jauh sikit dari pinggan supaya tak tersalah tekan */ kotak.add(A.dulang(.32, .19, .035, '#ffffff').mesh()); const isi = new T.Group(); isi.position.y = .006; kotak.add(isi); s.hit('kotak', 0, 0, .36, .36, .035, .21);
      const kira = () => { const o = {}; kt.forEach(k => o[k] = (o[k] || 0) + 1); return o; }, kunci = () => Object.entries(kira()).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, n]) => k + ':' + n).join(',');
      const lukis = () => { kosongkanKump(isi); kt.forEach((n, i) => { const k = new A.Kit(); A.KUIH[n](k, 0, 0, 0, 1.2, .2); const m = k.mesh(A.M.kilat); m.position.set(-.108 + (i % 4) * .072, 0, i < 4 ? -.043 : .043); isi.add(m); }); };
      s.isiAda = () => kt.length > 0; s.kosongkan = () => { G.pulang('kuih', kt.length); kt = []; lukis(); };
      s.tap = n => {
        if (n === 'kotak') { if (!kt.length) return G.kata('Kotak kosong. Pilih kuih dulu'); if (!G.siapkan('kuih', kunci(), s.dunia(0, .08, .35), kt.length)) return; kt = []; G.buat('kuih'); }
        else { if (kt.length >= 8) return G.kata('Kotak dah penuh. Tekan lama kotak untuk letak balik'); if (!G.guna('kuih', 1)) return; kt.push(n); G.bunyi.pop(); } lukis(); return true;
      };
      /* tekan lama kotak: kuih yang terakhir diambil balik ke dulang asal, satu demi satu */
      const ct = s.cincin(0, .2, .36), tempat = i => [-.108 + (i % 4) * .072, .03, .36 + (i < 4 ? -.043 : .043)];
      s.undur = () => { if (!kt.length) return false; const a = tempat(kt.length - 1), n = kt.pop(), k = new A.Kit(); A.KUIH[n](k, 0, 0, 0, 1.2, .2); const m = s.letak(k.mesh(A.M.kilat), ...a); balik.push({ m, a, b: TP[n], t: 0 }); G.pulang('kuih', 1); G.bunyi.pop(); lukis(); return kt.length > 0; };
      s.tahan = p => { ct.visible = p > .12; if (p > .12) ct.userData.set(p, W.hijau); };
      s.tahan(0);
      s.update = dt => { for (const q of balik.slice()) { q.t = Math.min(1, q.t + dt / .32); q.m.position.set(q.a[0] + (q.b[0] - q.a[0]) * q.t, q.a[1] + (q.b[1] - q.a[1]) * q.t + Math.sin(q.t * Math.PI) * .14, q.a[2] + (q.b[2] - q.a[2]) * q.t); if (q.t >= 1) { s.cabut(q.m); balik.splice(balik.indexOf(q), 1); } } };
      s.petua = p => { if (!p) return kt.length ? ['Tekan kotak untuk tutup', 'kotak'] : ['Tunggu pesanan, lepas tu isi kotak', null]; const ada = kira(), nak = Object.fromEntries(p.v.split(',').map(x => { const [a, b] = x.split(':'); return [a, +b]; })); if (Object.keys(ada).some(k => ada[k] > (nak[k] || 0))) return ['Terlebih kuih! Tekan lama kotak untuk letak balik', null, 'kotak']; const k = Object.keys(nak).find(k => (ada[k] || 0) < nak[k]); return k ? [`${NK[k]}: ${ada[k] || 0} daripada ${nak[k]}`, k] : ['Cukup! Tekan kotak untuk tutup', 'kotak']; };
      return s;
    },

    /* ---- AIR BALANG ---- */
    air(G) {
      const s = asas('air', G); s.alat = 'tiada'; const kk = new A.Kit(); kk.add(A.kotakBulat(1.04, .1, .26, .012), ['#c98a4a', '#e2ab68'], 0, .05, -.3, { j: .04 }); s.letak(kk.mesh(), 0, 0, 0);
      const B = Object.keys(A.AIR).map((v, i) => { const x = -.39 + i * .26; s.letak(A.balang(v), x, .1, -.32); s.hit(v, x, .0, -.24, .25, .48, .42); const al = new A.Kit(); al.add(A.sil(.055, .055, .006, 20), '#aab2b9', x, .003, -.1); s.letak(al.mesh(A.M.besi), 0, 0, 0); return { v, x, st: 0, isi: 0, cw: null, c: null }; });
      const jt = {}; B.forEach(b => { jt[b.v] = new T.Mesh(new T.CylinderGeometry(.006, .005, .16, 8), new T.MeshStandardMaterial({ color: C(A.AIR[b.v]), roughness: .15 })); s.letak(jt[b.v], b.x, .1, -.188); jt[b.v].visible = false; });
      const tn = new A.Kit(); for (let i = 0; i < 9; i++) tn.add(A.larik([[.03, 0], [.045, .11], [.047, .11]], 18), ['#dfeaf0', '#ffffff'], -.33, i * .013, .2); tn.add(A.kotakBulat(.3, .13, .17, .015), '#e5322d', .3, .065, .2).add(A.kotak(.25, .01, .12), '#ffffff', .3, .128, .2); for (let i = 0; i < 22; i++) tn.add(A.kotakBulat(.034, .034, .034, .005), '#eaf7ff', .2 + A.rnd() * .2, .14 + A.rnd() * .012, .15 + A.rnd() * .1, { r: [A.rnd() * 2, A.rnd() * 2, 0] }); tn.add(A.sil(.035, .035, .1, 16), '#ffd21f', -.17, .05, .22); for (let i = 0; i < 9; i++) tn.add(A.sil(.003, .003, .17, 6), ['#e5322d', '#1c6fd0', '#1f9a6d'][i % 3], -.17 + (A.rnd() - .5) * .035, .12, .22 + (A.rnd() - .5) * .035, { r: [(A.rnd() - .5) * .3, 0, (A.rnd() - .5) * .3] }); s.letak(tn.mesh(A.M.kilat), 0, 0, 0);
      const Z = -.135; s.wip = () => B.filter(b => b.st).length;
      s.tap = n => {
        const b = B.find(b => b.v === n); if (!b) return;
        if (!b.st) { if (!G.guna('air', 1)) return; b.cw = A.cawan(b.v, 0); s.letak(b.cw, b.x, .006, Z); b.st = 1; b.isi = 0; G.bunyi.tuangMula(b.v); }
        else if (b.st === 1) { if (b.isi < .3) return; const q = b.isi >= .8 ? 1 : .4; if (!G.siapkan('air', b.v, s.dunia(b.x, .1, Z), 1, q)) return; s.cabut(b.cw); b.st = 0; G.bunyi.tuangHenti(b.v); G.kata(b.isi >= .92 && b.isi <= 1.04 ? 'Ngam-ngam garis!' : q < 1 ? 'Kurang penuh, pelanggan mungkin merungut' : 'Cun!'); G.buat('air'); }
        jt[b.v].visible = b.st === 1; return true;
      };
      s.update = dt => B.forEach(b => { if (b.st === 1) { b.isi += dt / 2.6 * Math.min(1.15, G.laju()); b.cw.userData.cecair.scale.y = Math.min(1.2, .02 + b.isi * .93); b.cw.userData.cecair.scale.x = b.cw.userData.cecair.scale.z = .96; if (G.pembantu() && b.isi >= .97) return s.tap(b.v); if (b.isi > 1.22) { b.st = 0; s.cabut(b.cw); jt[b.v].visible = false; G.bunyi.tuangHenti(b.v); G.bunyi.limpah(); G.kata('Melimpah! Satu cawan terbuang'); G.titis(s.dunia(b.x, .1, Z), A.AIR[b.v]); } } });
      s.petua = p => { const t = B.find(b => b.st === 1); if (t) return t.isi > .78 ? ['Berhenti sekarang!', t.v] : ['Tekan lagi bila sampai garis merah', null]; return p ? [`Tekan balang ${DATA.air.v[p.v]}`, p.v] : ['Tekan balang untuk tuang air', null]; };
      return s;
    },

    /* ---- SATAY ---- */
    satay(G) {
      const s = asas('satay', G); s.alat = 'penyepit'; const pg = s.letak(A.pemanggang(.98, .23), 0, 0, -.2); let kipas = 0;
      const K = [-.355, -.118, .118, .355].map((x, i) => { s.hit('s' + i, x, .06, -.15, .235, .1, .36); return { i, x, st: 0, t: 0, m: null, c: s.cincin(x, .27, -.24) }; });
      for (const [v, x] of [['ayam', -.225], ['daging', .225]]) { s.letak(A.dulang(.24, .26, .025).mesh(A.M.besi), x, 0, .2); for (let i = 0; i < 2; i++) { const a = A.sataySet(v, 6); s.letak(a, x, .012 + i * .022, .19, i * .06); a.scale.setScalar(.92); } s.hit(v, x, 0, .2, .25, .1, .27); }
      const kp = s.letak(A.kipas(), 0, 0, .2); s.hit('kipas', 0, 0, .2, .18, .12, .26);
      const h = new A.Kit(); h.add(A.larik([[0, 0], [.05, 0], [.08, .05], [.075, .05], [.045, .01], [0, .01]], 22), '#fff6e4', -.25, 0, -.42).add(A.sil(.07, .06, .006, 20), '#b5651d', -.25, .04, -.42, { j: .3 }).add(A.kotak(.3, .012, .11), '#3b8a34', .2, .006, -.43); for (let i = 0; i < 7; i++) h.add(A.sil(.022, .022, .012, 14), ['#5aa63a', '#d9f0b0'], .08 + i * .022, .02, -.45, { r: [.5, 0, 0] }).add(A.kotakBulat(.026, .02, .026, .003), '#fdf6e6', .23 + (i % 4) * .033, .022, -.455 + Math.floor(i / 4) * .036); for (let i = 0; i < 5; i++) h.add(A.donat(.014, .004, 6, 14), '#b0467a', .1 + i * .024, .022, -.405, { r: [PI / 2, 0, 0] }); s.letak(h.mesh(A.M.kilat), 0, 0, 0);
      s.wip = () => K.filter(k => k.st && k.st < 5).length; s.desis = () => Math.min(.6, s.wip() * .16); s.suara = () => ({ goreng: s.desis(), bara: kipas ? 1 : .55 });
      s.tap = n => {
        if (n === 'kipas') { kipas = 3.5; G.bunyi.kipas(); for (let i = 0; i < 8; i++) G.asap(s.dunia((Math.random() - .5) * .8, .12, -.2), 1, '#ff9a3a'); return true; }
        if (n[0] !== 's') { const k = K.find(k => !k.st); if (!k) return G.kata('Tempat bakar penuh'); if (!G.guna('satay', 1)) return; k.v = n; k.st = 1; k.t = 0; k.a = 0; k.m = A.sataySet(n); s.letak(k.m, k.x, .108, -.19); G.bunyi.desis(); G.asap(s.dunia(k.x, .15, -.2), 3); return k; }
        const k = K[+n[1]]; if (!k.st) return G.kata('Pilih satay ayam atau daging'); if (k.st === 2) { k.st = 3; k.t = 0; k.p = 1; G.bunyi.desis(); G.asap(s.dunia(k.x, .15, -.2), 3); } else if (k.st === 4) { if (!G.siapkan('satay', k.v, s.dunia(k.x, .15, -.2))) return; s.cabut(k.m); k.st = 0; G.buat('satay'); } else if (k.st === 5) { s.cabut(k.m); k.st = 0; G.bunyi.buang(); } else return G.kata(k.st === 1 ? 'Belum boleh balik lagi' : 'Sikit lagi nak masak'); return k;
      };
      s.update = dt => {
        kipas = Math.max(0, kipas - dt); const f = G.laju() * (kipas ? 1.9 : 1); pg.userData.bara.material.color.setScalar((kipas ? 1.9 : 1) + Math.sin(G.masa * 5) * .12); kp.rotation.y = kipas ? Math.sin(G.masa * 26) * .5 : 0; kp.position.y = kipas ? .05 : 0;
        K.forEach(k => {
          if (!k.st) return k.c.userData.set(null); k.t += dt * (k.st === 1 || k.st === 3 ? f : 1); if (k.p) { k.a = Math.min(PI, (k.a || 0) + dt * 9); k.m.rotation.z = k.a; k.m.position.y = .108 + Math.sin(k.a) * .07 + (k.a >= PI ? .024 : 0); if (k.a >= PI) k.p = 0; }
          const [a, b] = A.RONA.satay[k.v], m = k.m.userData.daging.material.color; if (Math.random() < dt * 1.6) G.asap(s.dunia(k.x, .14, -.22), 1);
          if (k.st === 1) { k.c.userData.set(k.t / 5, W.putih); m.copy(C(a)).lerp(C(b), k.t / 10); if (k.t > 5) { k.st = 2; k.t = 0; G.bunyi.ting(); } }
          else if (k.st === 2) { k.c.userData.set(1 - k.t / 10, k.t < 6 ? W.kuning : W.merah); if (G.pembantu() && k.t > 2.5) s.tap('s' + k.i); else if (k.t > 10) hangus(k); }
          else if (k.st === 3) { k.c.userData.set(k.t / 4.5, W.putih); m.copy(C(a)).lerp(C(b), .5 + k.t / 9); if (k.t > 4.5) { k.st = 4; k.t = 0; G.bunyi.ting(); } }
          else if (k.st === 4) { tahan(k.c, k.t, 9); if (G.pembantu() && k.t > 3) s.tap('s' + k.i); else if (k.t > 9) hangus(k); } else k.c.userData.set(null);
        });
      };
      const hangus = k => { k.st = 5; k.m.userData.daging.material.color.copy(C('#1c100b')); G.hangus(); };
      s.petua = p => { const r = K.find(k => k.st === 4), b = K.find(k => k.st === 2), x = K.find(k => k.st === 5); if (r) return ['Masak! Tekan satay untuk angkat', 's' + r.i]; if (b) return ['Tekan satay untuk balikkan', 's' + b.i]; if (x) return ['Hangus! Tekan untuk buang', 's' + x.i]; if (p && s.wip() < p.lagi) return [`Bakar satay ${p.v}`, p.v]; return s.wip() ? ['Tekan kipas supaya bara marak', 'kipas'] : ['Tekan satay mentah untuk bakar', null]; };
      return s;
    },

    /* ---- AYAM GUNTING ---- ayam gunting: goreng, gunting tiga kali, serah. Ayam lidi: goreng, serah */
    gunting(G) {
      const s = asas('gunting', G); s.alat = 'penyepit'; const RN = A.RONA.gunting, POTONG = 3;
      const pg = s.letak(A.penggoreng(1, .32), 0, 0, -.21); for (const x of [-.333, 0, .333]) s.letak(A.apiBiru(.07, 12), x, -.004, -.21);
      const K = [-.333, 0, .333].map((x, i) => { const f = A.ayamKeping(), l = A.ayamLidi(5); for (const m of [f, l]) { s.letak(m, x, .09, m === l ? -.235 : -.21); m.visible = false; } s.hit('g' + i, x, .05, -.21, .32, .12, .34); return { i, x, st: 0, t: 0, f, l, c: s.cincin(x, .27, -.24) }; });
      /* ayam mentah bersalut tepung, menunggu giliran */
      s.letak(A.dulang(.2, .23, .025).mesh(A.M.besi), -.262, 0, .17); const mt = new A.Kit(); for (let i = 0; i < 3; i++) A.jalurAyam(mt, A.BAHAGI[0], A.BAHAGI[4], (i - 1) * .006, .01 + i * .022, -.045 + (i % 2) * .085, .1 - i * .13, 34); const mm = s.letak(mt.mesh(A.bahanMasak(RN[0])), -.262, 0, .17); mm.scale.setScalar(.8); s.hit('gunting', -.262, 0, .18, .205, .11, .27);
      s.letak(A.dulang(.18, .23, .025).mesh(A.M.besi), -.055, 0, .17); const ld = [0, 1].map(i => { const m = A.ayamLidi(5, .03); s.letak(m, -.055, .01 + i * .022, .16, i * .07 - .03); m.scale.setScalar(.92); return m; }); s.hit('lidi', -.055, 0, .18, .195, .11, .27);
      for (const [n, x, w] of [['Gunting', -.262, '#8a3f0c'], ['Lidi', -.055, '#17835a']]) { const p = s.letak(A.papan(n, .17, .062, w, '#ffffff', { dua: 1 }), x, .034, .34); p.rotation.x = -.62; }
      /* papan pemotong dan gunting */
      s.letak(A.papanPotong(.31, .24), .215, 0, .18); const P = { ada: 0, n: 0, t: 0, ay: s.letak(A.ayamKeping(), .212, .026, .165) }, gt = s.letak(A.guntingBesar(), .2, .03, .3); P.ay.visible = false; s.hit('papan', .22, 0, .19, .32, .12, .3); const cp = s.cincin(.212, .2, .12); let ketip = 0;
      const h = new A.Kit(); h.add(A.sil(.024, .024, .085, 16), ['#c8200f', '#e8451c'], .455, .042, -.435).add(A.sil(.0245, .02, .02, 16), '#ffd21f', .455, .095, -.435).add(A.sil(.022, .022, .08, 16), '#fff6e4', .4, .04, -.44).add(A.sil(.0225, .018, .018, 16), '#1d1512', .4, .089, -.44); for (let i = 0; i < 4; i++) h.add(A.sil(.05, .038, .05, 4), i % 2 ? '#e8451c' : '#fff6e4', .3, .026 + i * .014, -.435, { r: [0, PI / 4, 0] }); s.letak(h.mesh(A.M.kilat), 0, 0, 0);
      const papar = k => { k.f.visible = k.st > 0 && k.v === 'gunting'; k.l.visible = k.st > 0 && k.v === 'lidi'; }, belah = () => P.ay.userData.jalur.forEach((j, i) => { const n = P.n, q = [0, n > 1 ? .024 : 0, (n > 1 ? .024 : 0) + (n > 0 ? .026 : 0), (n > 1 ? .024 : 0) + (n > 0 ? .026 : 0) + (n > 2 ? .024 : 0)][i]; j.position.x = q - (n > 0 ? .026 : 0); j.rotation.y = n > 0 ? [.12, -.05, .06, -.13][i] : 0; });
      s.wip = () => K.filter(k => k.st > 0 && k.st < 3).length + P.ada; s.desis = () => Math.min(1, K.filter(k => k.st).length * .4);
      s.tap = n => {
        if (n === 'gunting' || n === 'lidi') { const k = K.find(k => !k.st); if (!k) return G.kata('Kuali penuh, angkat yang dah masak dulu'); if (!G.guna('gunting', 1)) return; k.v = n; k.st = 1; k.t = 0; papar(k); s.alat = 'penyepit'; G.bunyi.desis(); G.asap(s.dunia(k.x, .16, -.21), 5); return k; }
        if (n === 'papan') {
          if (!P.ada) return G.kata(K.some(k => k.st && k.v === 'gunting') ? 'Tunggu ayam masak, baru gunting' : 'Goreng ayam gunting dulu'); if (ketip > .12) return true;
          if (P.n < POTONG) { P.n++; ketip = .3; P.t = 0; s.alat = 'tiada'; belah(); G.bunyi.gunting(); if (P.n < POTONG) return true; P.t = 0; P.siap = .28; return true; }
          return true;
        }
        const k = K[+n[1]]; if (!k.st) return G.kata('Tekan ayam mentah untuk goreng'); if (k.st === 1) return G.kata('Pucat lagi, tunggu garing keemasan'); if (k.st === 3) { k.st = 0; papar(k); G.bunyi.buang(); return k; }
        if (k.v === 'lidi') { if (!G.siapkan('gunting', 'lidi', s.dunia(k.x, .15, -.21))) return; G.buat('gunting'); } else { if (P.ada) return G.kata('Gunting ayam atas papan dulu'); P.ada = 1; P.n = 0; P.t = 0; P.siap = 0; belah(); P.ay.visible = true; P.ay.userData.m.color.copy(k.f.userData.m.color); G.bunyi.tabur(); }
        s.alat = k.v === 'lidi' ? 'penyepit' : 'tiada'; k.st = 0; papar(k); return k;
      };
      s.update = dt => {
        pg.userData.minyak.position.y = .088 + (s.desis() ? Math.sin(G.masa * 21) * .0012 : 0); mm.visible = G.adaStok('gunting'); ld.forEach(m => m.visible = G.adaStok('gunting'));
        K.forEach(k => {
          if (!k.st) return k.c.userData.set(null); const o = k.v === 'lidi' ? k.l : k.f, m = o.userData.m.color, lama = k.v === 'lidi' ? 4.6 : 6; k.t += dt * (k.st === 1 ? G.laju() : 1); o.position.y = .086 + Math.sin(G.masa * 15 + k.i * 2) * .003; o.rotation.y = Math.sin(G.masa * 2.2 + k.i) * .04; if (Math.random() < dt * 3) G.asap(s.dunia(k.x, .16, -.21), 1);
          if (k.st === 1) { k.c.userData.set(k.t / lama, W.putih); m.copy(C(RN[0])).lerp(C(RN[1]), k.t / lama); if (k.t > lama) { k.st = 2; k.t = 0; G.bunyi.ting(); } }
          else if (k.st === 2) { tahan(k.c, k.t, 10); m.copy(C(RN[1])).lerp(C(RN[2]), Math.max(0, k.t - 4) / 8); if (G.pembantu() && k.t > 3 && (k.v === 'lidi' || !P.ada)) s.tap('g' + k.i); else if (k.t > 10) { k.st = 3; m.copy(C('#1f120b')); G.hangus(); } }
          else { k.c.userData.set(null); if (Math.random() < dt * 5) G.asap(s.dunia(k.x, .16, -.21), 1, '#4a4542'); }
        });
        ketip = Math.max(0, ketip - dt); const kt = Math.sin(Math.min(1, (.3 - ketip) / .3) * PI);
        if (ketip > 0) { gt.position.set([.212, .152, .272][P.n - 1], .075 - kt * .02, .3 - kt * .04); gt.rotation.set(-PI / 2 + .3, 0, 0); gt.userData.buka(.42 - kt * .38); } else if (P.ada && !P.siap) { gt.position.set(.24, .1, .33); gt.rotation.set(-PI / 2 + .45, 0, .12); gt.userData.buka(.36); } else { gt.position.set(.215, .034, .22); gt.rotation.set(-PI / 2, 0, 1.15); gt.userData.buka(.12); }
        cp.userData.set(P.ada ? P.n / POTONG : null, W.kuning); if (!P.ada) return; P.t += dt;
        if (P.siap) { P.siap -= dt; if (P.siap <= 0) { if (G.siapkan('gunting', 'gunting', s.dunia(.212, .12, .17))) { P.ada = 0; P.siap = 0; P.ay.visible = false; s.alat = 'penyepit'; G.buat('gunting'); } else P.siap = .8; } }
        else if (G.pembantu() && P.t > .9) s.tap('papan');
      };
      s.petua = p => {
        if (P.ada && !P.siap) return [`Tekan papan untuk gunting ayam, ${POTONG - P.n} kali lagi`, 'papan'];
        const b = K.find(k => k.st === 3), r = K.find(k => k.st === 2 && (k.v === 'lidi' || !P.ada)); if (r) return [r.v === 'lidi' ? 'Garing! Tekan ayam lidi untuk angkat' : 'Garing! Angkat ke papan pemotong', 'g' + r.i]; if (b) return ['Hangus! Tekan untuk buang', 'g' + b.i];
        const w = p ? K.filter(k => (k.st === 1 || k.st === 2) && k.v === p.v).length + (p.v === 'gunting' ? P.ada : 0) : 0; if (p && w < p.lagi && K.some(k => !k.st)) return [`Goreng ${p.v === 'lidi' ? 'ayam lidi' : 'ayam gunting'}`, p.v]; return [s.wip() ? 'Tunggu ayam garing…' : 'Goreng awal sikit, nanti tak kelam-kabut', null];
      };
      return s;
    },

    /* ---- CHAR KUEY TEOW ---- campak kuey teow, telur, dan udang atau kerang ikut pesanan; goreng berapi empat kali; bungkus */
    ckt(G) {
      const s = asas('ckt', G); s.alat = 'sudip'; const RN = A.RONA.ckt, BALIK = 4;
      s.letak(A.dapur(1.02, .4, 2), 0, 0, -.2);
      const K = [-.262, .262].map((x, i) => {
        s.letak(A.apiBiru(.09, 18), x, .064, -.2); const g = s.letak(new T.Group(), x, .082, -.2), kw = A.kuali(.205); kw.userData.minyak.visible = false; const isi = new T.Group(); isi.position.y = .03; isi.scale.setScalar(1.14); g.add(kw, isi);
        const mee = A.kueyTeow(46, .125, .05).mesh(A.bahanMasak(RN[0])); mee.position.y = .012; const lp = n => { const k = new A.Kit(); A.CKT[n](k, n === 'telur' ? .1 : .082, n === 'telur' ? .06 : .074, n === 'telur' ? 11 : n === 'udang' ? 7 : 11, n === 'telur' ? undefined : 1.3); const m = k.mesh(A.M.kilat); m.visible = false; return m; }, top = { telur: lp('telur'), udang: lp('udang'), kerang: lp('kerang') }; isi.add(mee, top.telur, top.udang, top.kerang); isi.visible = false;
        const api = s.letak(A.apiMarak(.19), x, .07, -.2); s.hit('w' + i, x, .06, -.2, .46, .18, .4); return { i, x, st: 0, t: 0, n: 0, isi, mee, top, api, g, ap: 0, c: s.cincin(x, .36, -.24) };
      });
      /* bahan di depan */
      const X = { mee: -.285, telur: -.095, udang: .095, kerang: .285 }; s.letak(A.dulang(.18, .2, .035).mesh(A.M.besi), X.mee, 0, .2); const mt = s.letak(A.kueyTeow(44, .115, .055).mesh(A.bahanMasak(RN[0])), X.mee, .008, .195); mt.scale.set(.78, .95, .84);
      for (const [n, w] of [['telur', '#ffd21f'], ['udang', '#1c6fd0'], ['kerang', '#d8322b']]) s.letak(A.mangkuk(.091, .058, w), X[n], 0, .19);
      const b = new A.Kit(); for (let i = 0; i < 5; i++) b.add(A.bola(.03, 16, 12), ['#b9743f', '#e8b483'], X.telur - .032 + (i % 3) * .032, .052 + (i > 2 ? .02 : 0), .168 + Math.floor(i / 3) * .026, { s: [.8, 1, .8], r: [.5, i, .3] }); for (let i = 0; i < 26; i++) { const x = X.telur + (A.rnd() - .5) * .1, z = .228 + (A.rnd() - .5) * .05; i % 2 ? b.add(A.sil(.0028, .0032, .045, 6), '#fffdf2', x, .062 + A.rnd() * .016, z, { r: [PI / 2, 0, A.rnd() * 6] }) : b.add(A.kotak(.007, .0022, .046), '#3f8f2e', x, .064 + A.rnd() * .014, z, { r: [0, A.rnd() * 6, 0] }); }
      const ub = new A.Kit(); A.CKT.udang(ub, .05, .05, 8, 1.25); A.CKT.udang(ub, .024, .066, 3, 1.25); s.letak(ub.mesh(A.M.kilat), X.udang, 0, .19); for (let i = 0; i < 13; i++) { const a = i * 2.4, d = Math.sqrt(i / 13) * .06; A.kulitKerang(b, X.kerang + Math.cos(a) * d, .044 + (i < 5 ? .016 : 0), .19 + Math.sin(a) * d, .82, a); } s.letak(b.mesh(A.M.kilat), 0, 0, 0);
      for (const [n, t, w] of [['mee', 'Kuey teow', '#1d1512'], ['telur', 'Telur', '#b97a00'], ['udang', 'Udang', '#1c5fb8'], ['kerang', 'Kerang', '#a8231a']]) { const p = s.letak(A.papan(t, .165, .058, w, '#ffffff', { dua: 1 }), X[n], .034, .335); p.rotation.x = -.62; s.hit(n, X[n], 0, .2, .185, .11, .27); }
      for (const [w, x] of [['#2a120a', -.035], ['#c8200f', .03]]) s.letak(A.botol(w), x, .06, -.36);
      const papar = k => { k.isi.visible = k.st > 0; for (const n in k.top) k.top[n].visible = !!k[n]; }, kosong = k => { k.st = k.n = k.t = k.ap = 0; k.telur = k.udang = k.kerang = 0; k.isi.position.y = .03; k.isi.rotation.set(0, 0, 0); k.g.rotation.x = 0; papar(k); };
      const jenis = k => k.udang ? 'udang' : k.kerang ? 'kerang' : 'biasa', hidup = k => k.st > 0 && k.st < 3; K.forEach(kosong);
      s.wip = () => K.filter(k => k.st > 0 && k.st < 4).length; s.desis = () => Math.min(1, s.wip() * .5); s.suara = () => ({ goreng: s.desis(), bara: K.some(k => k.ap > 0) ? 1 : 0 });
      s.tap = n => {
        if (n === 'mee') { const k = K.find(k => !k.st); if (!k) return G.kata('Dua-dua kuali tengah dipakai'); if (!G.guna('ckt', 1)) return; kosong(k); k.st = 1; k.mee.material.color.copy(C(RN[0])); k.lompat = .3; papar(k); G.bunyi.desis(); G.asap(s.dunia(k.x, .24, -.2), 4); return k; }
        if (n[0] !== 'w') {
          const k = K.filter(k => hidup(k) && !k[n] && (n === 'telur' || !(k.udang || k.kerang))).sort((a, b) => (b.telur || 0) - (a.telur || 0) || b.t - a.t)[0]; if (!k) return G.kata(K.some(hidup) ? 'Dah ada dalam kuali tu' : 'Campak kuey teow dulu');
          k[n] = 1; k.t = 0; k.lompat = .3; papar(k); G.bunyi.tabur(); G.bunyi.desis(); G.asap(s.dunia(k.x, .24, -.2), 3); return k;
        }
        const k = K[+n[1]]; if (!k.st) return G.kata('Campak kuey teow dulu'); if (k.st === 4) { kosong(k); G.bunyi.buang(); return k; }
        if (k.st === 3) { if (!G.siapkan('ckt', jenis(k), s.dunia(k.x, .25, -.2))) return; kosong(k); G.buat('ckt'); return k; }
        if (!k.telur) return G.kata('Pecahkan telur dulu'); if (k.ap > .45) return true;
        k.st = 2; k.n++; k.t = 0; k.ap = .85; k.lompat = .5; G.bunyi.kipas(); G.bunyi.desis(); G.asap(s.dunia(k.x, .3, -.2), 5, '#ffb067'); if (k.n >= BALIK) { k.st = 3; G.bunyi.ting(); } return k;
      };
      s.update = dt => {
        mt.visible = G.adaStok('ckt');
        K.forEach(k => {
          k.ap = Math.max(0, k.ap - dt); k.lompat = Math.max(0, (k.lompat || 0) - dt); const u = k.api.userData; k.api.visible = k.ap > 0; if (k.ap > 0) { const p = Math.min(1, k.ap / .3) * Math.min(1, (.85 - k.ap) / .07 + .25), f = 1 + Math.sin(G.masa * 41 + k.i) * .16 + Math.sin(G.masa * 67) * .1; k.api.scale.set(.92 + p * .12, Math.max(.02, p * f), .92 + p * .12); k.api.rotation.y = Math.sin(G.masa * 23) * .3; u.m.material.opacity = .72 * p; u.c.material.opacity = .75 * p; }
          if (!k.st) return k.c.userData.set(null); k.t += dt; const m = k.mee.material.color, j = k.lompat > 0 ? Math.sin(Math.min(1, k.lompat / .5) * PI) : 0; k.isi.position.y = .03 + j * (k.st > 1 ? .12 : .05); k.isi.rotation.set(-j * .7, k.isi.rotation.y + dt * (j ? 9 : 0), 0); k.g.rotation.x = k.st > 1 ? -j * .2 : 0; if (Math.random() < dt * 2.5) G.asap(s.dunia(k.x, .24, -.2), 1);
          if (k.st < 4) { k.w = (k.w || 0) + (Math.min(1, k.n / BALIK) - (k.w || 0)) * Math.min(1, dt * 5); if (k.st === 1 && !k.n) k.w = 0; m.copy(C(RN[0])).lerp(C(RN[1]), .1 * (k.telur || 0) + k.w * .9); }
          if (k.st === 1 || k.st === 2) { if (k.n) k.c.userData.set(k.n / BALIK, W.kuning); else k.c.userData.set(k.telur ? 1 - k.t / 16 : null, k.t < 9 ? W.kuning : W.merah); if (G.pembantu() && k.n && k.t > .8) s.tap('w' + k.i); else if (k.t > 16) hangus(k); }
          else if (k.st === 3) { tahan(k.c, k.t, 10); if (G.pembantu() && k.t > 1.6) s.tap('w' + k.i); else if (k.t > 10) hangus(k); } else { k.c.userData.set(null); if (Math.random() < dt * 5) G.asap(s.dunia(k.x, .24, -.2), 1, '#4a4542'); }
        });
      };
      const hangus = k => { k.st = 4; k.mee.material.color.copy(C(RN[2])); for (const n in k.top) k.top[n].visible = false; G.hangus(); };
      s.petua = p => {
        const r = K.find(k => k.st === 3), b = K.find(k => k.st === 4); if (r) return ['Siap! Tekan kuali untuk bungkus', 'w' + r.i];
        /* habiskan kuali yang paling dekat siap dulu */ const k = K.filter(k => hidup(k) && !(G.pembantu() && k.n && k.t < 2)).sort((a, c) => c.n - a.n || (c.telur || 0) - (a.telur || 0) || c.t - a.t)[0];
        if (k) { if (!k.telur) return ['Pecahkan telur', 'telur']; if (!k.n && p && p.v !== 'biasa' && jenis(k) === 'biasa') return [`Campak ${p.v}`, p.v]; return [k.n ? `Goreng berapi! ${BALIK - k.n} kali lagi` : 'Tekan kuali untuk goreng berapi', 'w' + k.i]; }
        if (b) return ['Hangus! Tekan untuk buang', 'w' + b.i]; return p && s.wip() < p.lagi ? ['Campak kuey teow dalam kuali', 'mee'] : ['Tekan kuey teow bila ada pesanan', null];
      };
      return s;
    },
  };
  return { DATA, NK, NL, BUAT };
})();
