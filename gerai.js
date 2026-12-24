'use strict';
/* gerai.js: enam jenis jualan. Setiap satu ada cara masak sendiri.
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
      const s = asas('kuih', G); s.alat = 'penyepit'; let kt = [];
      ['karipap', 'serimuka', 'onde', 'lapis', 'ketayap', 'donat'].forEach((n, i) => {
        const x = -.32 + (i % 3) * .32, z = i < 3 ? -.34 : -.055, k = new A.Kit();
        if (n === 'karipap') { s.letak(A.bakul(.28, .23, .06, '#f4f7f8'), x, 0, z); for (let q = 0; q < 17; q++) A.KUIH.karipap(k, -.09 + (q % 4) * .06 + (A.rnd() - .5) * .02, .008 + Math.floor(q / 12) * .03, -.075 + Math.floor(q / 4) % 3 * .072, 1.2, A.rnd() * 6); }
        else { s.letak(A.dulangBulat(.142), x, 0, z); const t = { onde: .046, serimuka: .05, lapis: .048, ketayap: .038, donat: .032 }[n]; for (let q = 0; q < 7; q++) { const a = q * Math.PI / 3; A.KUIH[n](k, q < 6 ? Math.cos(a) * .082 : 0, .009, q < 6 ? Math.sin(a) * .082 : 0, 1.3, (A.rnd() - .5) * .4); } for (let q = 0; q < 3; q++) { const a = q * 2.1 + .5; A.KUIH[n](k, Math.cos(a) * .043, .009 + t, Math.sin(a) * .043, 1.3, A.rnd()); } A.KUIH[n](k, 0, .009 + t * 2, 0, 1.3, .3); }
        s.letak(k.mesh(A.M.kilat), x, 0, z); s.hit(n, x, 0, i < 3 ? z : z + .015, .31, .1, i < 3 ? .25 : .28);
      });
      const kotak = new T.Group(); s.letak(kotak, 0, 0, .35); /* jauh sikit dari pinggan supaya tak tersalah tekan */ kotak.add(A.dulang(.32, .19, .035, '#ffffff').mesh()); const isi = new T.Group(); isi.position.y = .006; kotak.add(isi); s.hit('kotak', 0, 0, .35, .36, .035, .21);
      const kira = () => { const o = {}; kt.forEach(k => o[k] = (o[k] || 0) + 1); return o; }, kunci = () => Object.entries(kira()).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, n]) => k + ':' + n).join(',');
      const lukis = () => { kosongkanKump(isi); kt.forEach((n, i) => { const k = new A.Kit(); A.KUIH[n](k, 0, 0, 0, 1.2, .2); const m = k.mesh(A.M.kilat); m.position.set(-.108 + (i % 4) * .072, 0, i < 4 ? -.043 : .043); isi.add(m); }); };
      s.isiAda = () => kt.length > 0; s.kosongkan = () => { G.pulang('kuih', kt.length); kt = []; lukis(); };
      s.tap = n => {
        if (n === 'kotak') { if (!kt.length) return G.kata('Kotak kosong. Pilih kuih dulu'); if (!G.siapkan('kuih', kunci(), s.dunia(0, .08, .35), kt.length)) return; kt = []; G.buat('kuih'); }
        else { if (kt.length >= 8) return G.kata('Kotak dah penuh'); if (!G.guna('kuih', 1)) return; kt.push(n); G.bunyi.pop(); } lukis(); return true;
      };
      s.update = () => { };
      s.petua = p => { if (!p) return kt.length ? ['Tekan kotak untuk tutup', 'kotak'] : ['Tunggu pesanan, lepas tu isi kotak', null]; const ada = kira(), nak = Object.fromEntries(p.v.split(',').map(x => { const [a, b] = x.split(':'); return [a, +b]; })); if (Object.keys(ada).some(k => ada[k] > (nak[k] || 0))) return ['Terlebih kuih! Tekan Buang untuk mula semula', null]; const k = Object.keys(nak).find(k => (ada[k] || 0) < nak[k]); return k ? [`${NK[k]}: ${ada[k] || 0} daripada ${nak[k]}`, k] : ['Cukup! Tekan kotak untuk tutup', 'kotak']; };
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
  };
  return { DATA, NK, NL, BUAT };
})();
