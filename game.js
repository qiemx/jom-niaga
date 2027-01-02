'use strict';
/* game.js: ekonomi, pelanggan, kamera, HUD dan gelung utama. */
{
const A = ASET, T = THREE, C = A.C, D = GERAI.DATA, IDS = Object.keys(D);
const $ = id => document.getElementById(id), rm = n => 'RM' + (Math.round(n * 100) / 100).toFixed(2), R = Math.random, pilihR = a => a[Math.floor(R() * a.length)], had = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const JARAK = 1.24, CELAH = .42, xMeja = i => i * (JARAK + CELAH), /* celah antara meja: tempat pembantu dapur berdiri */  MEJA = .92, ZG = -.76, TEMPOH = 170;

/* ---------- data permainan ---------- */
const TAPAK = [
  { id: 'taman', nama: 'Taman Seri Melati', sewa: 15, ramai: 1, bintang: 0, hujan: .2, ket: 'Penduduk taman, tempo santai' },
  { id: 'bandar', nama: 'Bandar Baru Cempaka', sewa: 40, ramai: 1.35, bintang: 2, hujan: .25, ket: 'Orang balik kerja, laju dan ramai' },
  { id: 'pantai', nama: 'Dataran Kuala Ria', sewa: 75, ramai: 1.75, bintang: 3, hujan: .42, ket: 'Pelancong tepi laut, selalu hujan' },
];
const NAIK = {
  lampu: ['Lampu kelip-kelip', 90, 'Lebih ramai singgah (+18%)'], papan: ['Bangku menunggu', 110, 'Pelanggan sabar 25% lebih lama'], qr: ['Papan bayar QR', 80, 'Kurang kerja kira baki'],
  api: ['Dapur api besar', 160, 'Semua masak 30% lebih laju'], kanopi: ['Kanopi kalis hujan', 130, 'Hujan pun orang tetap datang'], gen: ['Generator senyap', 120, 'Lampu tak lagi terpadam'],
};
/* hiasan: [nama, harga, tarikan %, keterangan]. S.hias[k] = 1 dipasang, 0 dibeli tapi disimpan. Hanya yang dipasang menarik pelanggan */
const HIAS = {
  karpet: ['Karpet merah', 40, 2, 'Bentang di depan gerai'], bendera: ['Bendera kecil', 40, 2, 'Berkibar di atas bumbung'], pokok: ['Pokok bunga', 50, 2, 'Sepasang pasu bunga raya'], menu: ['Papan menu', 60, 3, 'Harga nampak dari jauh'],
  tanglung: ['Tanglung', 80, 3, 'Bergantung di depan kanopi'], belon: ['Tiang belon', 90, 4, 'Dua tiang belon di tepi gerai'], neon: ['Papan neon', 130, 4, 'Menyala atas bumbung'], maskot: ['Si Ketupat', 180, 5, 'Maskot yang melambai orang'],
}, KANOPI = { kuning: ['Kuning', '#ffc61a'], merah: ['Merah', '#e0342b'], biru: ['Biru', '#1c6fd0'], hijau: ['Hijau', '#1f9a5a'], pink: ['Merah jambu', '#f0508c'], ungu: ['Ungu', '#7a3fa8'] }, HARGA_KANOPI = 20;
/* pekerja: gaji RM20 hingga RM100 semalam, bermula RM50 (S.gaji), dibayar bila gerai tutup dan hanya kalau dia datang.
   Tiga jenis perangai: r rajin (tak pernah main telefon), b biasa, m malas. Gaji rendah menambah ponteng, silap dan lambat.
   Setiap nilai: [pada gaji RM50, tambahan pada gaji RM20]. telefon = purata kali semalam. harap = gaji paling rendah yang dia terima */
const PERANGAI = {
  r: { nama: 'Rajin', ponteng: [.02, .08], telefon: [0, 0], silap: [.015, .025], lambat: [.95, .2], harap: 35 },
  b: { nama: 'Kerja biasa', ponteng: [.07, .13], telefon: [.35, .6], silap: [.05, .06], lambat: [1.1, .2], harap: 30 },
  m: { nama: 'Kaki telefon', ponteng: [.15, .2], telefon: [1.1, 1.2], silap: [.12, .1], lambat: [1.3, .2], harap: 20 },
}, GAJI_MIN = 20, GAJI_ASAL = 50, GAJI_MAKS = 100;
const SEBAB = ['demam', 'motor rosak', 'ada kenduri', 'telefon tak berjawab', 'terlajak tidur'], PEKERJA = {
  dapur: { ket: 'Jaga dapur: tolong masak ikut pesanan, angkat sebelum hangus dan tambah stok bila habis', apron: '#d8322b', calon: [
    { nama: 'Pak Man', kulit: '#b07a50', gaya: 'topi', aksen: '#d8322b', baju: '#fff6e4', seluar: '#33405c', misai: 1 },
    { nama: 'Abang Jo', kulit: '#9c683f', gaya: 'kerinting', baju: '#ffd84d', seluar: '#26262e', gemuk: 1.12 },
    { nama: 'Kak Nab', kulit: '#c98f66', gaya: 'tudung', tudung: '#8a2fa0', baju: '#f3dff7', seluar: '#33405c', panjang: 1 }] },
  kaunter: { ket: 'Jaga kaunter: serah yang dah siap dan kira baki', apron: '#17835a', calon: [
    { nama: 'Mak Yah', kulit: '#d6a078', gaya: 'tudung', tudung: '#ffd21f', baju: '#1c5fb8', seluar: '#2a2f45', panjang: 1 },
    { nama: 'Mira', kulit: '#e2ae85', gaya: 'ekor', baju: '#f0648c', seluar: '#4a72b8', kaca: 1 },
    { nama: 'Abang Lan', kulit: '#a8714a', gaya: 'pendek', baju: '#e8eef2', seluar: '#6b7685', misai: 1 }] },
  /* pembantu tambahan: hanya bila gerai jual dua (min 2) atau tiga (min 3) jenis makanan */
  dapur2: { min: 2, ket: 'Pembantu dapur: jaga meja kedua supaya masakan tak tertangguh', apron: '#1c6fd0', calon: [
    { nama: 'Kak Su', kulit: '#d6a078', gaya: 'tudung', tudung: '#f0648c', baju: '#fbe3ea', seluar: '#33405c', panjang: 1 },
    { nama: 'Paan', kulit: '#b07a50', gaya: 'pendek', baju: '#ff8a1f', seluar: '#26262e' },
    { nama: 'Abang Zul', kulit: '#9c683f', gaya: 'topi', aksen: '#1c6fd0', baju: '#e8eef2', seluar: '#4a4e58', misai: 1 }] },
  dapur3: { min: 3, ket: 'Pembantu dapur: jaga meja ketiga bila gerai jual tiga jenis', apron: '#8a2fa0', calon: [
    { nama: 'Ijat', kulit: '#c48f64', gaya: 'kerinting', baju: '#1fa5a0', seluar: '#33405c', kaca: 1 },
    { nama: 'Kak Lin', kulit: '#e2ae85', gaya: 'tudung', tudung: '#17835a', baju: '#dff3e8', seluar: '#2a2f45', panjang: 1 },
    { nama: 'Pak Ya', kulit: '#8d5a36', gaya: 'kopiah', baju: '#ffd84d', seluar: '#5b4636', misai: 1, tua: 1 }] },
}, KP = Object.keys(PEKERJA), TUKANG = KP.filter(k => k.startsWith('dapur')), bolehUpah = k => S.milik.length >= (PEKERJA[k].min || 1);
/* pekerja ke-4 dan seterusnya dijana sendiri: nama, muka dan baju lain setiap kali, dan tak pernah berulang dalam satu gerai.
   Jenis: M Melayu, C Cina, I India, B Borneo; huruf kedua L lelaki, P perempuan */
const NAMA = { ML: 'Abang Faiz,Syafiq,Pak Hamid,Aiman,Abang Kamal,Hakim,Danial,Pak Samad,Irfan,Abang Rosli,Azlan,Pak Leman,Firdaus,Abang Epul,Zaki,Pak Halim,Amirul,Abang Sham,Fikri,Pak Deris,Naim,Abang Mat,Hafiz,Pak Kassim,Luqman,Abang Yus,Adib,Pak Osman,Shahrul,Abang Boy,Iqbal,Pak Jamil,Farhan,Abang Nizam,Khairul,Pak Wahab',
  MP: 'Kak Ana,Aina,Mak Som,Farah,Kak Izzah,Nadia,Mak Limah,Syira,Kak Wani,Husna,Mak Zainab,Alia,Kak Ina,Balqis,Mak Rohani,Sofea,Kak Yati,Amira,Mak Senah,Liyana,Kak Mas,Hani,Mak Timah,Anis,Kak Ida,Zulaikha,Mak Kiah,Fatin,Kak Raudah,Maisarah,Mak Bedah,Nurin,Kak Tini,Syaza,Mak Gayah,Aisyah',
  CL: 'Kah Wai,Uncle Tan,Jun Hao,Wei Jie,Uncle Chong,Zhi Hao,Kok Leong,Uncle Wong', CP: 'Xin Yi,Aunty Lim,Hui Min,Jia Yee,Aunty Mooi,Pei Shan,Siew Ling,Aunty Chan',
  IL: 'Kumar,Uncle Raju,Arvind,Ganesh,Uncle Siva,Dinesh,Vikram,Uncle Mani', IP: 'Kavitha,Aunty Letchumi,Divya,Shalini,Aunty Rani,Thivya,Anjali,Aunty Mala',
  BL: 'Jerry,Ejau,Felix,Dominic,Sylvester,Nyawai,Justin,Uncle Jimbun', BP: 'Christina,Bunga,Melina,Lorna,Juliana,Suria,Stephanie,Aunty Veronica' };
const RAMAI = Object.entries(NAMA).flatMap(([j, n]) => n.split(',').map(nama => ({ nama, j })));
const KULIT = { M: ['#d9a077', '#c48f64', '#b07a50', '#e2ae85', '#9c683f', '#cf9a70'], C: ['#f3cdaa', '#ecc09a', '#efc7a2'], I: ['#84532f', '#8d5a36', '#6f4529', '#a06a42'], B: ['#c08a5e', '#e6b48c', '#d3a077'] };
const BAJU = ['#fff6e4', '#ffd84d', '#1fa5a0', '#e8eef2', '#ff8a1f', '#cfe4f7', '#dff3e8', '#fbe3ea', '#3558a8', '#8f1f2c', '#2f8f83', '#26262e', '#b9d36c', '#c9a6e8'], SELUAR = ['#33405c', '#26262e', '#5b4636', '#4a4e58', '#4a72b8', '#2c5a2a'], TUDUNG = ['#17835a', '#f0648c', '#7a3fa8', '#f4e6c8', '#4a4650', '#1c6fd0', '#d8322b', '#e59a1c', '#5fb3b3', '#8a5a44'];
function janaOrang(k, i) {
  const r = KP.indexOf(k), u = (i - 3) * KP.length + r, n = RAMAI.length, per = n / KP.length, ps = Math.floor((i - 3) / per), o = RAMAI[(((i - 3) * KP.length + (r + ps) % KP.length) * 37 + 11) % n], pus = Math.floor((i - 3) / n), /* setiap jenis kerja pusing ke semua 120 nama dulu */ a = q => { const x = Math.sin(u * 127.1 + q * 311.7) * 43758.5; return x - Math.floor(x); }, p = (L, q) => L[Math.floor(a(q) * L.length)], ikut = L => L[(i + r) % L.length]; /* ikut: bergilir, supaya calon berturut-turut tak serupa */
  const tua = /^(Pak|Mak|Uncle|Aunty)/.test(o.nama), L = o.j[1] === 'L', M = o.j[0] === 'M', gaya = L ? tua ? ikut(M ? ['kopiah', 'songkok', 'topi', 'pendek'] : ['botak', 'pendek', 'topi']) : ikut(['pendek', 'kerinting', 'topi', 'pendek', 'kerinting']) : M ? 'tudung' : tua ? 'sanggul' : ikut(['ekor', 'panjang', 'sanggul']);
  return { nama: o.nama + (pus ? ' ' + (pus < 26 ? String.fromCharCode(65 + pus) : pus + 1) : ''), kulit: p(KULIT[o.j[0]], 2), gaya, tudung: p(TUDUNG, 3), aksen: p(TUDUNG, 4), baju: p(BAJU, 5), seluar: p(SELUAR, 6), panjang: !L || a(7) < .3 ? 1 : 0, rambut: tua && a(12) < .7 ? '#6d6864' : p(['#1c1512', '#1c1512', '#3a2418', '#6b3f22', '#8a4a1f'], 12), kaca: a(8) < .38 ? 1 : 0, misai: L && a(9) < (tua ? .7 : .4) ? 1 : 0, tua: tua ? 1 : 0, gemuk: 1 + (a(10) < .3 ? .12 : 0), anting: !L && !M ? 1 : 0, ...(a(11) < .3 ? { jalur: '#ffffff' } : {}) };
}
const calonKe = (k, i) => PEKERJA[k].calon[i] || (PEKERJA[k].calon[i] = janaOrang(k, i));
/* bila semua naik taraf dah dibeli, gerai yang sama boleh jual sampai tiga jenis makanan (S.milik) */
const MAKS_JUAL = 3, stokMula = id => id === 'kuih' ? 30 : 10, bilNaik = () => Object.keys(NAIK).filter(k => S.naik[k]).length, naikPenuh = () => bilNaik() === Object.keys(NAIK).length;
const namaKedai = m => m.length > 1 ? m.map(i => D[i].pendek).join(' + ') : D[m[0]].nama;
const PANGKAT = [[0, 'Peniaga baru'], [300, 'Peniaga tetap'], [1000, 'Otai tapak'], [2500, 'Taukeh besar'], [6000, 'Lagenda pasar malam']];
const KATA = {
  minta: ['Taukeh, {x}!', 'Nak {x}, boleh?', 'Bagi {x} ya.', '{x}, bungkus!', 'Saya nak {x}.'], suka: ['Sedapnya bau!', 'Terbaik, taukeh!', 'Laju betul tangan!', 'Esok saya datang lagi.', 'Terima kasih!', 'Ini yang dicari!'], biasa: ['Terima kasih ya.', 'Okey, dapat dah.', 'Lain kali laju sikit ya.'],
  marah: ['Lama sangat, tak jadilah.', 'Saya cari gerai lain.', 'Dah kebulur saya tunggu.', 'Haih, malas nak tunggu.'], cepat: ['Lama lagi ke?', 'Perut dah berbunyi…', 'Taukeh, saya punya?'], habis: 'Habis dah? Takpelah.', silap: ['Eh, bukan ini saya pesan.', 'Yang ini orang lain punya.'],
  laung: { umum1: 'Mari mari! Panas-panas lagi!', umum2: 'Murah murah! Rasa dulu, beli kemudian!', umum3: 'Mari kak, mari bang! Baru angkat ni!', umum4: 'Singgah singgah! Habis nanti menyesal!', apam: 'Apam balik! Apam balik panas!', lekor: 'Keropok lekor! Rangup rangup!', nasi: 'Nasi berlauk! Lauk baru masak!', kuih: 'Kuih-muih! Manis manis, sedap!', air: 'Air balang! Sejuk, segar!', satay: 'Satay! Satay! Panas atas bara!', gunting: 'Ayam gunting! Ayam gunting! Mari singgah!', ckt: 'Abang! Kakak! Mari beli char kuey teow ni!', takoyaki: 'Takoyaki! Panas panas, cheese meleleh!', dessert: 'Dessert cup! Sejuk manis, mango sago!', rojak: 'Rojak buah! Kuah pekat, kacang banyak!', rotijohn: 'Roti John! Panas, rangup!' },
};
const baru = () => ({ v: 1, hv: 2, hari: 1, wang: 100, rep: 12, milik: [], stok: {}, harga: {}, naik: {}, pekerja: {}, calon: {}, tapak: 'taman', jumlah: 0, layan: 0, rekod: 0, sejarah: [], mahir: {}, bunyi: true, muzik: true, ringan: false, radio: 0, siaran: null, kuatR: .6, kuatO: 1, hutang: 0, rehat: [], gaji: {}, liat: {}, hias: {}, kanopi: 'kuning', kanopiAda: {}, ayat: '', bank: 0, bankLog: [], guna: {}, impian: {}, rumah: {} });
/* P: semua perniagaan pemain. Setiap jualan ada simpanan sendiri dalam P.niaga; S ialah yang sedang dibuka.
   malamS: keadaan S sebelum gerai dibuka malam ini, supaya malam yang ditinggalkan tidak dikira. */
const KUNCI = 'taukeh-pasar-malam-v2', KUNCI_LAMA = 'taukeh-pasar-malam-v1';
const baca = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
let P = { v: 2, aktif: 'apam', tetapan: { bunyi: true, muzik: true, ringan: false }, niaga: {} }, S = baru(), N = null, layar = 'muat', malamS = null;
const tetapanS = () => ({ bunyi: S.bunyi, muzik: S.muzik, ringan: S.ringan, siaran: S.siaran, kuatR: S.kuatR, kuatO: S.kuatO });
const sebenar = () => N && malamS ? Object.assign(JSON.parse(malamS), tetapanS()) : S;
const simpanan = () => { P.tetapan = tetapanS(); if (S.mula) P.niaga[P.aktif] = sebenar(); return P; };
const simpan = () => { simpanan(); try { localStorage.setItem(KUNCI, JSON.stringify(P)); } catch (e) { } };
/* lebih separuh calon rajin, dan selepas dua orang yang bukan rajin, yang ketiga pasti rajin */
const pilihPerangai = (q, k) => { const x = R(); return ((q.liat || {})[k] || 0) >= 2 || x < .55 ? 'r' : x < .82 ? 'b' : 'm'; };
const orangBaru = q => k => ({ c: (q.calon || {})[k] || 0, id: R(), j: pilihPerangai(q, k), mula: q.hari, malam: 0, ponteng: 0, leka: 0, silap: 0, akhir: '' });
/* simpanan lama: upah sekali RM200 ditukar kepada gaji harian, jadi RM200 itu dipulangkan */
const tukarUpah = q => { if (!q || !q.pekerja) return; let n = 0; for (const k of KP) if (q.pekerja[k] === 1) { q.pekerja[k] = orangBaru(q)(k); n++; } if (n) { q.wang += 200 * n; q.notaUpah = 200 * n; } };
const bukaNiaga = id => { P.aktif = id; tukarUpah(P.niaga[id]); const lama = P.niaga[id]; if (lama && !lama.hv) { lama.harga = {}; lama.hv = 2; } /* skala harga baharu: buang harga laras lama */ S = Object.assign(baru(), P.niaga[id] || { milik: [id], stok: { [id]: stokMula(id) } }, P.tetapan); };
/* simpanan versi lama (satu gerai, banyak jualan) dipecahkan; modal jualan tambahan dipulangkan kepada jualan pertama */
function pindah(l) {
  const ids = l.milik.filter(i => D[i]), satu = (o, i) => ({ [i]: o && o[i] }); if (!ids.length) return; const [a, ...lain] = ids;
  P.niaga[a] = Object.assign(baru(), l, { mula: 1, milik: [a], stok: { [a]: (l.stok || {})[a] || 0 }, harga: l.harga && l.harga[a] ? satu(l.harga, a) : {}, wang: l.wang + lain.reduce((t, i) => t + D[i].modal, 0), pekerja: l.naik && l.naik.adik ? { dapur: 1 } : {} });
  lain.forEach(i => { P.niaga[i] = Object.assign(baru(), { mula: 1, milik: [i], stok: { [i]: (l.stok || {})[i] || 0 }, harga: l.harga && l.harga[i] ? satu(l.harga, i) : {} }); }); P.aktif = a; P.tetapan = { bunyi: l.bunyi !== false, muzik: l.muzik !== false, ringan: !!l.ringan };
}
const bintang = () => had(1 + S.rep / 25, 1, 5), hargaPasar = id => D[id].harga, harga = id => had(S.harga[id] ?? D[id].harga, ...D[id].julat);
/* harga satu pesanan: harga asas, campur beza jenis (jagung, rebus, daging, mangga) atau lauk ketiga */
const hargaItem = t => t.id === 'kuih' ? harga('kuih') * t.unit : harga(t.id) + (t.id === 'nasi' ? Math.max(0, t.v.split(',').length - 2) * D.nasi.lauk + (t.v.includes('gepuk') ? D.nasi.gepuk : 0) : (D[t.id].tambah || {})[t.v] || 0);
const ringkas = n => rm(n).replace('.00', ''), senaraiHarga = id => id === 'kuih' ? `3 biji ${ringkas(harga(id) * 3)}, 5 biji ${ringkas(harga(id) * 5)}` : id === 'nasi' ? `2 lauk ${ringkas(harga(id))}, 3 lauk ${ringkas(harga(id) + D.nasi.lauk)}, ayam gepuk ${ringkas(harga(id) + D.nasi.gepuk)}` : Object.keys(D[id].v).map(v => { const h = hargaItem({ id, v }); return `${v} ${ringkas(h)}${id === 'satay' ? ` (${rm(h / 5)} secucuk)` : ''}`; }).join(', ');
const tandaHarga = id => id === 'kuih' ? `5 biji\n${ringkas(harga(id) * 5)}` : id === 'nasi' ? `2 lauk ${ringkas(harga(id))}\n3 lauk ${ringkas(harga(id) + D.nasi.lauk)}\nAyam gepuk ${ringkas(harga(id) + D.nasi.gepuk)}` : id === 'air' ? `Air ${ringkas(harga(id))}\nMangga ${ringkas(harga(id) + 1)}` : Object.keys(D[id].v).map(v => `${v} ${ringkas(hargaItem({ id, v }))}`).join('\n') + (id === 'satay' ? '\n(5 cucuk)' : '');
const tarikan = () => Object.keys(HIAS).reduce((a, k) => a + ((S.hias || {})[k] ? HIAS[k][2] : 0), 0);
/* ramai atau lengang: setiap tujuh hari ada dua malam lengang (tak pernah berturut-turut) dan dua malam ramai.
   Tetap untuk hari itu, jadi buka semula gerai tak mengubahnya. Tiga hari pertama tak pernah lengang.
   Sengaja tak diberitahu kepada pemain: mereka perasan sendiri bila pelanggan kurang, dan hiasan menarik orang balik */
const ORANG = { lengang: .5, biasa: 1, ramai: 1.35 };
/* 0 hingga .8: sebanyak mana hiasan memulihkan malam yang lengang */
const pulih = () => Math.min(.8, tarikan() / 25 * .8), sepi = () => N.orang.j === 'lengang' ? 1 - pulih() : 0;
function orangMalam(h = S.hari) {
  const b = Math.floor((h - 1) / 7), p = (h - 1) % 7, a = n => { const x = Math.sin((IDS.indexOf(P.aktif) + 1) * 57.3 + b * 131.7 + n * 23.9) * 43758.5; return x - Math.floor(x); }, L = [];
  for (let i = b ? 1 : 3; i < 7; i++) for (let j = i + 2; j < 7; j++) L.push([i, j]); const sepi = L[Math.floor(a(1) * L.length)], lain = [0, 1, 2, 3, 4, 5, 6].filter(i => !sepi.includes(i) && (b || i)), r1 = lain.splice(Math.floor(a(2) * lain.length), 1)[0], r2 = lain[Math.floor(a(3) * lain.length)];
  const j = sepi.includes(p) ? 'lengang' : p === r1 || p === r2 ? 'ramai' : 'biasa'; return { j, x: ORANG[j] };
}
const pangkat = () => PANGKAT.filter(p => S.jumlah >= p[0]).pop()[1];

/* ---------- bunyi (lihat bunyi.js) ---------- */
const bunyi = BUNYI(() => S);

/* ---------- radio: siaran langsung Malaysia ----------
   Setiap siaran dimainkan terus dari strim stesen itu; tiada rakaman disimpan dalam game.
   Senarai utama ada di sini; siaran lain diambil dari direktori terbuka radio-browser.info. */
const HARGA_RADIO = 60, bolehRadio = !window.claude && !/claude/.test(location.hostname);
const rv = i => 'https://stream.rcs.revma.com/' + i, sw = i => 'https://playerservices.streamtheworld.com/api/livestream-redirect/' + i;
const SIARAN = [
  ['Melayu', [['ERA', rv('gs7xxfmbv4uvv')], ['SINAR', rv('azatk0tbv4uvv')], ['Hot FM', rv('drakdf8mtd3vv')], ['Suria', sw('SURIA_FM.mp3')], ['Kool FM', rv('3930238mtd3vv')], ['THR Gegar', rv('5k0z5ssbv4uvv')], ['Manis FM', rv('nzgauqq1v7zuv')], ['Zayan', rv('7ww2a4tbv4uvv')], ['IKIMfm', rv('kz3pdu9wz2nwv')]]],
  ['RTM nasional', [['Nasional FM', sw('NASIONAL_FM.mp3')], ['Radio Klasik', sw('RADIO_KLASIK.mp3')], ['TraXX FM', sw('TRAXX_FM.mp3')], ['Ai FM', sw('AI_FM.mp3')], ['Asyik FM', sw('ASYIK_FM.mp3')]]],
  ['RTM negeri', [['Perlis FM', sw('PERLIS_FM.mp3')], ['Kedah FM', sw('KEDAH_FM.mp3')], ['Langkawi FM', sw('LANGKAWI_FM.mp3')], ['Mutiara FM', sw('MUTIARA_FM.mp3')], ['Perak FM', sw('PERAK_FM.mp3')], ['Selangor FM', sw('SELANGOR_FM.mp3')], ['KL FM', sw('KL_FM.mp3')], ['Negeri FM', sw('NEGERI_FM.mp3')], ['Melaka FM', sw('MELAKA_FM.mp3')], ['Johor FM', sw('JOHOR_FM.mp3')], ['Pahang FM', sw('PAHANG_FM.mp3')], ['Terengganu FM', sw('TERENGGANU_FM.mp3')], ['Kelantan FM', sw('KELANTAN_FM.mp3')], ['Labuan FM', sw('LABUAN_FM.mp3')], ['Sabah FM', sw('SABAH_FM.mp3')], ['Sabah V FM', sw('SABAH_VFM.mp3')], ['Keningau FM', sw('KENINGAU_FM.mp3')], ['Tawau FM', sw('TAWAU_FM.mp3')], ['Sarawak FM', sw('SARAWAK_FM.mp3')], ['Red FM', sw('RED_FM.mp3')], ['Wai FM Iban', sw('WAI_FM_IBAN.mp3')], ['Wai FM Bidayuh', sw('WAI_FM_BK.mp3')], ['Sibu FM', sw('SIBU_FM.mp3')], ['Bintulu FM', sw('BINTULU_FM.mp3')], ['Miri FM', sw('MIRI_FM.mp3')]]],
  ['Inggeris', [['HITZ', rv('488kt4sbv4uvv')], ['Fly FM', rv('q17aka9mtd3vv')], ['MIX', rv('v5pq3htbv4uvv')], ['LITE', rv('bn4ex8sbv4uvv')], ['BFM 89.9', sw('BFM_SC')], ['Cats FM', rv('51qe53rv0y3vv.m4a')]]],
  ['Cina dan Tamil', [['MY FM', rv('hc3unrtbv4uvv')], ['MELODY', rv('2u1n6dtbv4uvv')], ['988', sw('988_FM.mp3')], ['Eight FM', rv('qp0xrd9mtd3vv')], ['goXUAN', rv('xt9nhzsbv4uvv')], ['RAAGA', rv('1ut6qwtbv4uvv')]]],
];
/* samakan alamat strim: https, alamat tetap (bukan pelayan sementara), dan strim terus, bukan senarai HLS */
const kemasStrim = u => {
  let m = /^https?:\/\/(?:playerservices|\d+\.live)\.streamtheworld\.com\/(?:api\/livestream-redirect\/)?([^?]+)/.exec(u); if (m) return sw(m[1]);
  m = /^https?:\/\/[\w-]+\.rcs\.revma\.com\/([a-z0-9]+(?:\.m4a)?)/.exec(u); if (m) return rv(m[1]); return /^https:/.test(u) ? u : '';
};
/* AAC, HLS dan MP3 bagi stesen yang sama dikira satu */
const kunciStrim = u => /streamtheworld/.test(u) ? u.replace(/\.\w+$/, '').replace(/_SC$/, '').replace(/AAC$/, '') : u;
const radio = (() => {
  let el = null, kini = '', status = '', gagal = '', t = 0, lain = null, ambilT = 0; const r = { get status() { return status; }, get lain() { return lain; }, lukis: () => { } };
  const lapor = x => { if (x === status) return; status = x; r.lukis(); };
  const patut = () => bolehRadio && S.radio && S.siaran && S.bunyi && !document.hidden && $('muat').hidden && ['niaga', 'radio', 'kira', 'urus', 'tutup', 'hias'].includes(layar);
  /* kuat radio .1 hingga 1. iPhone abaikan volume elemen audio, jadi di situ hanya suara orang ramai boleh dilaras */
  r.bolehKuat = (() => { let y; return () => { if (y === undefined) { const a = new Audio(); a.volume = .5; y = !bunyi.ios && Math.abs(a.volume - .5) < .01; } return y; }; })();
  r.kuat = () => { if (el) el.volume = had(+S.kuatR || .6, .1, 1); }; r.ramai = () => kini && Number.isFinite(S.kuatO) ? had(S.kuatO, 0, 1) : 1;
  r.hidup = () => !!kini; r.main = () => status === 'main';
  r.henti = () => { clearTimeout(t); if (el && kini) { el.pause(); el.removeAttribute('src'); el.load(); } kini = ''; if (status !== 'gagal') lapor(''); };
  const rosak = () => { gagal = kini; r.henti(); lapor('gagal'); if (layar === 'niaga') umum(`Siaran ${S.siaran.n} tak dapat dimainkan`); };
  /* dipanggil bila skrin berubah dan pada setiap sentuhan, sebab iPhone hanya benarkan bunyi selepas sentuhan */
  r.segerak = () => {
    if (!patut()) return kini && r.henti(); const u = S.siaran.u; if (u === gagal) return; if (kini === u && el && !el.paused) return;
    if (!el) { el = new Audio(); r.kuat(); el.addEventListener('playing', () => { if (!kini) return; clearTimeout(t); lapor('main'); }); el.addEventListener('waiting', () => kini && lapor('sambung')); el.addEventListener('error', () => { if (kini && el.getAttribute('src')) rosak(); }); el.addEventListener('ended', () => kini && rosak()); }
    if (kini !== u) { status = ''; el.src = u; kini = u; } lapor('sambung'); clearTimeout(t); t = setTimeout(() => { if (kini === u && status !== 'main') rosak(); }, 20000);
    const j = el.play(); if (j) j.catch(e => { if (kini !== u) return; if (e.name === 'NotAllowedError') { clearTimeout(t); kini = ''; lapor('tekan'); } });
  };
  r.pilih = q => { gagal = ''; r.umumkan = 1; status = ''; S.siaran = q; if (!q) r.henti(); r.segerak(); simpan(); r.lukis(); if (q && q.id) fetch(`${r.pelayan}/json/url/${q.id}`).catch(() => { }); };
  /* siaran lain: ambil sekali, simpan sehari */
  r.pelayan = 'https://de1.api.radio-browser.info';
  r.muat = async () => {
    if (lain && lain.length || Date.now() - ambilT < 8000) return; ambilT = Date.now(); const KR = 'jom-niaga-siaran', ada = baca(KR); if (ada && Date.now() - ada.t < 864e5) { lain = ada.l; return r.lukis(); }
    const utama = new Set(SIARAN.flatMap(k => k[1].map(x => kunciStrim(x[1]))));
    for (const h of ['de1', 'fi1', 'all']) try {
      const p = `https://${h}.api.radio-browser.info`, had = new AbortController(), w = setTimeout(() => had.abort(), 9000), j = await (await fetch(p + '/json/stations/search?countrycode=MY&hidebroken=true&order=clickcount&reverse=true&limit=300', { signal: had.signal })).json(); clearTimeout(w); r.pelayan = p;
      const guna = new Set(utama), nama = new Set(SIARAN.flatMap(k => k[1].map(x => x[0].toLowerCase()))); lain = []; for (const q of j) { const u = kemasStrim(q.url_resolved || q.url || ''), n = String(q.name || '').trim().slice(0, 40); if (!u || !n || guna.has(kunciStrim(u)) || nama.has(n.toLowerCase())) continue; guna.add(kunciStrim(u)); nama.add(n.toLowerCase()); lain.push({ n, u, id: q.stationuuid }); }
      lain.sort((a, b) => a.n.localeCompare(b.n)); try { localStorage.setItem(KR, JSON.stringify({ t: Date.now(), l: lain })); } catch (e) { } return r.lukis();
    } catch (e) { }
    if (!lain) lain = []; r.lukis();
  };
  return r;
})();

/* ---------- pentas 3D ---------- */
/* telefon lemah atau GPU yang baru tersekat: cuba sekali lagi dengan tetapan ringan sebelum mengalah */
const lemah = (navigator.deviceMemory || 8) <= 4;
const kanvas = $('kanvas'), ren = (() => { for (const o of [{ antialias: !lemah, powerPreference: 'high-performance' }, { antialias: false, powerPreference: 'default' }]) { try { return new T.WebGLRenderer(Object.assign({ canvas: kanvas, alpha: true, failIfMajorPerformanceCaveat: false }, o)); } catch (e) { } }
  const dalamApp = /Barcelona|Instagram|FBAN|FBAV|FB_IAB|musical_ly|TikTok|Twitter|WhatsApp/i.test(navigator.userAgent); $('muatT').innerHTML = `Grafik 3D tak dapat dimulakan di telefon ini sekarang. Biasanya sebab memori penuh.<br><br>${dalamApp ? 'Tekan ⋮ di atas dan pilih <b>Buka dalam Chrome</b>.' : 'Tutup tab lain, keluar dari browser sepenuhnya, kemudian buka semula.'}`; $('muatB').parentNode.hidden = true; const b = $('masuk'); b.textContent = 'Cuba lagi'; b.hidden = false; b.onclick = () => location.reload(); throw new Error('WebGL'); })();
/* GPU kehabisan memori di tengah permainan: simpan dan minta muat semula, jangan biar skrin kosong */
kanvas.addEventListener('webglcontextlost', e => { e.preventDefault(); try { simpan(); } catch (x) { } if ($('hilangG')) return; const d = document.createElement('div'); d.id = 'hilangG'; d.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:24px;background:rgba(20,14,12,.88);color:#fff;text-align:center;font:800 17px/1.4 Nunito,sans-serif'; d.innerHTML = '<div style="max-width:340px"><b style="display:block;font:400 26px/1.1 var(--fon);color:#ffd21f;margin-bottom:10px">Grafik terhenti</b>Telefon kehabisan memori grafik. Kemajuan dah disimpan.<br><small style="display:block;margin:8px 0 16px;font-weight:700;opacity:.85">Tutup tab lain supaya lebih lancar.</small><button class="btn" style="width:100%">Muat semula</button></div>'; d.querySelector('button').onclick = () => location.reload(); document.body.append(d); });
kanvas.addEventListener('webglcontextrestored', () => location.reload());
ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.LinearToneMapping; ren.toneMappingExposure = .7; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
const pentas = new T.Scene(), kam = new T.PerspectiveCamera(60, 1, .05, 140); pentas.fog = new T.Fog(C('#4a3d4a'), 9, 46);
const hemi = new T.HemisphereLight(C('#ffd9b0'), C('#5a4038'), .5), lampu = new T.DirectionalLight(C('#ffe3b8'), 1.55); lampu.castShadow = true; lampu.shadow.mapSize.set(lemah ? 512 : 1024, lemah ? 512 : 1024); Object.assign(lampu.shadow.camera, { left: -1.7, right: 1.7, top: 1.8, bottom: -1.5, near: .5, far: 7 }); lampu.shadow.bias = -.0012; lampu.shadow.normalBias = .012; lampu.shadow.radius = 3; pentas.add(hemi, lampu, lampu.target);
const muka = new T.PointLight(C('#ffd095'), 1.1, 6, 1.6), lor = [-5, 0, 5].map(x => { const p = new T.PointLight(C('#ffb765'), 1.25, 9, 1.5); p.position.set(x, 2.6, -5.6); pentas.add(p); return p; }); pentas.add(muka);
let langit, latarK = {}, seberang = new T.Group(), halo = [], tali, lantai, stesen = [], gerai = new T.Group(), orang = [], tangan, anak, kucing, kucingHit, hujanM, asapP = [], ikon = {}, idx = 0, kamX = 0, sway = { x: 0, y: 0 };
pentas.add(seberang, gerai);

/* telefon melintang: skrin lebar tapi rendah. HUD duduk di kiri dan kanan, tengah dikosongkan untuk pelanggan dan meja */
const rendah = () => innerHeight <= 520 && innerWidth > innerHeight;
function sesuai() {
  if (layar === 'bank') { ren.setPixelRatio(S.ringan ? 1 : Math.min(devicePixelRatio || 1, had2())); ren.setSize(innerWidth, innerHeight, false); return bank.sesuai(); } if (layar === 'impian') { ren.setPixelRatio(S.ringan ? 1 : Math.min(devicePixelRatio || 1, had2())); ren.setSize(innerWidth, innerHeight, false); return impian.sesuai(); } if (layar === 'rumah') { ren.setPixelRatio(S.ringan ? 1 : Math.min(devicePixelRatio || 1, had2())); ren.setSize(innerWidth, innerHeight, false); return rumah.sesuai(); } if (layar === 'hias') return sesuaiHias(); if (kam.view) kam.clearViewOffset(); const w = innerWidth, h = innerHeight; ren.setPixelRatio(S.ringan ? 1 : Math.min(devicePixelRatio || 1, had2())); ren.setSize(w, h, false); kam.aspect = w / h; const a = w / h;
  kam.fov = a < .62 ? 66 : a < .9 ? 62 : a < 1.4 ? 54 : 48; kam.userData = a < .9 ? { y: 1.84, z: .8, p: -.375 } : a < 1.4 ? { y: 1.8, z: .82, p: -.42 } : { y: 1.72, z: .74, p: -.315 }; if (rendah()) { kam.fov = 45; kam.userData = { y: 1.95, z: .98, p: -.365 }; }
  if (a < .9 && N && bilPekerja()) { kam.fov += 4; kam.userData = { y: 1.9, z: 1.06, p: -.37 }; } /* telefon tegak: undur sedikit supaya pekerja di hujung meja nampak */ kam.updateProjectionMatrix();
}
const depanK = []; /* gerai dan orang seberang lorong: disorok bila tengok kedai dari depan */
const jiranKanan = []; /* beralih ke kanan bila gerai pemain dipanjangkan */
let pusat = 0, resHad = lemah ? 1.5 : 2; const had2 = () => resHad;

const G = {
  masa: 0, billboard: [], bunyi, laju: () => S.naik.api ? 1.3 : 1, pembantu: () => TUKANG.some(tekun),
  guna(id, n) { if (!N) return true; if ((S.stok[id] || 0) < n) { tegurHabis(id); return false; } S.stok[id] -= n; tabKotor = true; return true; },
  gunaMaks(id, n) { if (!N) return n; const q = Math.min(n, S.stok[id] || 0); if (!q) { tegurHabis(id); return 0; } S.stok[id] -= q; tabKotor = true; return q; },
  pulang(id, n) { S.stok[id] = (S.stok[id] || 0) + Math.round(n); tabKotor = true; },
  siapkan(id, v, pos, unit = 1, mutu = 1) {
    if (!N) return true; if (N.siap.length >= 8) { G.kata('Tempat siap penuh. Serah atau buang dulu'); return false; }
    const m = A.produk(id, v); m.position.copy(pos); pentas.add(m); const ke = new T.Vector3(kam.position.x, 1.25, .1); terbang.push({ m, a: pos.clone(), b: ke, t: 0, d: .45, akhir: () => { pentas.remove(m); buangGeo(m); } }); N.siap.push({ id, v, unit, mutu, k: id + ':' + v }); siapKotor = tkKotor = true; bunyi.bungkus(id); return true;
  },
  buat(id) { S.mahir[id] = (S.mahir[id] || 0) + 1; }, hangus() { bunyi.buang(); if (N) N.hangus++; G.kata('Alamak, hangus!'); }, kata(t) { if (!diam && !(TUKANG.some(tekun) && /garis!$|^Cun!/.test(t))) umum(t); }, titis(p, w) { asap(p, 8, w); }, asap: (p, n, w) => asap(p, n, w),
};
/* tambah stok semasa berniaga: bayar modal bahan, tunggu sekejap, stok masuk */
const kelompok = id => { const p = id === 'kuih' ? 20 : 10; return Math.min(p, Math.floor(S.wang / D[id].kos + 1e-6)); };
const tegurHabis = id => G.kata(N.bancuh[id] ? 'Sekejap, tengah disiapkan' : `${D[id].habis}. Tekan ${D[id].buat}`);
G.adaStok = id => !N || S.stok[id] > 0; G.sedangBuat = id => !!(N && N.bancuh[id]);
G.tambahStok = id => {
  if (!N) return true; if (N.bancuh[id]) return G.kata('Sekejap, tengah disiapkan'); const n = kelompok(id); if (n < 1) return G.kata('Duit tak cukup untuk beli bahan'); const kos = Math.round(n * D[id].kos * 100) / 100;
  S.wang = Math.round((S.wang - kos) * 100) / 100; N.tambahKos += kos; N.buka[id] = true; N.bancuh[id] = { t: 0, d: 6 / G.laju(), n, b: 0 }; bunyi.tabur(); return true;
};
const siapBancuh = id => { S.stok[id] = (S.stok[id] || 0) + N.bancuh[id].n; delete N.bancuh[id]; tabKotor = true; };
let diam = false; /* benar semasa pekerja yang menekan, supaya tegurannya tak keluar */
const terbang = []; let tkKotor = true, siapKotor = true, tabKotor = true;
const buangGeo = o => o.traverse(m => { if (m.geometry) m.geometry.dispose(); });
/* papan dan kain dilukis semula setiap kali gerai dibina: buang tekstur lama supaya memori telefon tak penuh. Tekstur kongsi dimuat naik semula sendiri */
const buangTek = o => o.traverse(m => [].concat(m.material || []).forEach(q => { if (q.map && q.map.isCanvasTexture) q.map.dispose(); }));
const kosongTangan = h => { while (h.children.length) { const c = h.children[0]; buangGeo(c); h.remove(c); } };
function asap(p, n = 1, w = '#ffffff') { for (let i = 0; i < n; i++) { const s = asapP.find(s => !s.visible); if (!s) return; s.visible = true; s.position.copy(p); s.position.x += (R() - .5) * .1; s.position.z += (R() - .5) * .06; s.userData = { t: 0, d: 1.1 + R() * .7, vx: (R() - .5) * .08, vy: .2 + R() * .14, s: .06 + R() * .06 }; s.material.color.copy(C(w)); } }

function ikonkan(m, arah = [.5, .95, 1.1], zoom = 1) {
  const s = new T.Scene(); s.environment = pentas.environment; const k = new T.PerspectiveCamera(26, 1, .01, 20), b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), r = b.getBoundingSphere(new T.Sphere()).radius; s.add(m, new T.HemisphereLight(0xffffff, C('#a08060'), .75)); const l = new T.DirectionalLight(C('#fff0d8'), 1.7); l.position.set(-1, 2.4, 1.6); s.add(l, l.target);
  k.position.copy(c).add(new T.Vector3(...arah).normalize().multiplyScalar(r * 4.05 / zoom)); k.lookAt(c); ren.setClearColor(0, 0); ren.render(s, k); return kanvas.toDataURL('image/png');
}
/* figura dan gambar muka pekerja dibina bila dia pertama kali diperlukan, dan dibuang bila dipecat */
function binaPekerja(k, i, o) {
  const w = PEKERJA[k], g = A.orang(o), a = new A.Kit(); a.add(A.kotakBulat(.27, .46, .02, .008), w.apron, 0, .86, .15).add(A.kotakBulat(.17, .17, .02, .008), w.apron, 0, 1.14, .143).add(A.kotak(.14, .1, .012), '#fff6e4', 0, .84, .163); for (const q of [-1, 1]) a.add(A.kotak(.022, .13, .012), w.apron, q * .07, 1.25, .1, { r: [-.5, 0, 0] });
  /* tali apron di belakang, sebab kamera nampak belakang mereka */
  a.add(A.kotak(.36, .035, .012), w.apron, 0, .98, -.158); for (const q of [-1, 1]) a.add(A.kotak(.075, .045, .016), w.apron, q * .045, .985, -.17, { r: [0, 0, q * .45] }).add(A.kotak(.024, .15, .01), w.apron, q * .03, .9, -.17, { r: [0, 0, q * .16] }); g.add(a.mesh(A.M.biasa));
  const s = new T.Group(); s.add(g.userData.kepala.clone()); const by = ren.shadowMap.enabled; ren.shadowMap.enabled = false; ren.setPixelRatio(1); ren.setSize(128, 128, false); ikon['w:' + k + i] = ikonkan(s, [.12, .12, 1], 1.22); ren.shadowMap.enabled = by; g.visible = false; g.userData.sibuk = 0; g.rotation.y = Math.PI; o.g = g; pentas.add(g);
  const tf = new A.Kit(); tf.add(A.kotak(.085, .15, .014), '#17171c', 0, 0, 0).add(A.kotak(.072, .13, .004), '#9fdcff', 0, 0, -.008); const tm = tf.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false); tm.position.set(0, 1.13, .4); tm.rotation.x = .5; tm.visible = false; g.add(tm); g.userData.telefon = tm;
  const h = new T.Mesh(new T.BoxGeometry(.5, 1.7, .5), A.M.biasa); h.visible = false; h.position.y = .85; h.userData = { pekerja: k }; g.add(h); g.userData.hit = h;
  if ($('muat').hidden) sesuai();
}
async function binaDunia(kemajuan) {
  pentas.environment = A.persekitaran(ren); ren.shadowMap.enabled = false; ren.setPixelRatio(1); ren.setSize(128, 128, false); await kemajuan(.2, 'Goreng contoh…');
  const V = { apam: ['kacang', 'jagung'], lekor: ['goreng', 'rebus'], nasi: ['x'], kuih: ['x'], air: ['bandung', 'tebu', 'cincau', 'mangga'], satay: ['ayam', 'daging'], gunting: ['gunting', 'lidi'], ckt: ['biasa', 'udang', 'kerang'] }; for (const id of IDS) if (!V[id]) V[id] = Object.keys(D[id].v);
  for (const id in V) for (const v of V[id]) ikon[id + ':' + v] = ikonkan(A.produk(id, v), D[id].sudut ? D[id].sudut : id === 'air' ? [.35, .45, 1.1] : id === 'ckt' ? [.3, 1.15, 1] : undefined, 1.12);
  for (const n in A.WNASI) ikon['n:' + n] = ikonkan(A.bahagian('nasi', n), undefined, 1.15); for (const n in A.LAUK) ikon['l:' + n] = ikonkan(A.bahagian('lauk', n), [.3, 1.3, 1], 1.2); for (const n in A.KUIH) ikon['q:' + n] = ikonkan(A.bahagian('kuih', n), undefined, 1.2); await kemajuan(.45, 'Pasang lampu…');
  orang = A.PELAKON.map((o, i) => { const g = A.orang(o); g.userData.i = i; g.userData.nama = o.nama; return g; });
  orang.forEach((g, i) => { const s = new T.Group(), h = g.userData.kepala.clone(); s.add(h); ikon['o:' + i] = ikonkan(s, [.12, .12, 1], 1.22); }); { const m = A.orang({ kulit: '#d9a67c', gaya: 'tudung', tudung: '#7a3fa8', baju: '#f3e6ff', seluar: '#33405c', panjang: 1, kaca: 1, tua: 1 }), s = new T.Group(); s.add(m.userData.kepala.clone()); ikon.mak = ikonkan(s, [.12, .12, 1], 1.22); } ren.shadowMap.enabled = !S.ringan; await kemajuan(.7, 'Pelanggan dah sampai…');
  langit = A.langit(); lantai = A.lorong(); tali = A.lampuTali(); pentas.add(langit, lantai, tali); TAPAK.forEach(t => { latarK[t.id] = A.latar(t.id); latarK[t.id].visible = false; pentas.add(latarK[t.id]); });
  ['buah', 'goreng', 'belon', 'baju', 'air', 'murtabak', 'roti', 'kasut'].forEach((j, i) => { const q = A.geraiSeberang(j, i); q.g.position.set(-10.2 + i * 2.75, 0, -6.35); seberang.add(q.g); depanK.push(q.g); halo.push(...q.halo); bukaKedai(q.g, i, 1); });
  /* jiran sebaris: hadapan mereka menghala ke lorong, sama seperti gerai pemain */
  ['roti', 'belon', 'murtabak', 'air', 'goreng', 'buah'].forEach((j, i) => { const q = A.geraiSeberang(j, i + 3); q.g.rotation.y = Math.PI; q.g.position.set([-7.9, -5.15, -2.4, 2.4, 5.15, 7.9][i], 0, -1.55); seberang.add(q.g); halo.push(...q.halo); if (i > 2) jiranKanan.push([q.g, q.g.position.x]); bukaKedai(q.g, i + 8, -1); });
  binaTetamu();
  orang.forEach((g, i) => { pentas.add(g); lepas(g, true); g.userData.lajuJ = .55 + R() * .5; const h = new T.Mesh(new T.BoxGeometry(.62, 1.7, .5), A.M.biasa); h.visible = false; h.position.y = .85; h.userData = { orang: g }; g.add(h); g.userData.hit = h; if (i % 3 === 0) g.userData.beg.visible = true; });
  KP.forEach(siapa);
  { ren.shadowMap.enabled = false; ren.setPixelRatio(1); ren.setSize(128, 128, false); ikon.radio = ikonkan(modelRadio(), [.25, .3, 1], 1.15); for (const k in HIAS) ikon['h:' + k] = ikonkan(modelHias(k), k === 'karpet' ? [.3, .9, 1] : [.12, .12, 1], k === 'neon' ? 1.35 : 1.15); ren.shadowMap.enabled = !S.ringan; }
  tangan = A.tangan(); pentas.add(tangan); const ak = new A.Kit(); ak.add(new T.ConeGeometry(.045, .08, 4), '#ff2a1a', 0, 0, 0, { r: [Math.PI, 0, 0] }).add(A.kotak(.034, .06, .034), '#ffffff', 0, .065, 0); anak = ak.mesh(new T.MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true }), false); anak.renderOrder = 12; pentas.add(anak); anak.visible = false;
  kucing = A.kucing(); kucing.visible = false; pentas.add(kucing); kucingHit = new T.Mesh(new T.BoxGeometry(.5, .4, .3), A.M.biasa); kucingHit.visible = false; kucingHit.position.y = .15; kucingHit.userData = { kucing: 1 }; kucing.add(kucingHit);
  const hp = new Float32Array(700 * 6); for (let i = 0; i < 700; i++) { const x = (R() - .5) * 12, y = R() * 5, z = -1.75 - R() * 7; hp.set([x, y, z, x + .012, y + .2, z], i * 6); } const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(hp, 3)); hujanM = new T.LineSegments(hg, new T.LineBasicMaterial({ color: C('#cfe6f5'), transparent: true, opacity: .5 })); hujanM.visible = false; hujanM.frustumCulled = false; pentas.add(hujanM);
  for (let i = 0; i < 70; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: A.texGlow, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; pentas.add(s); asapP.push(s); }
  await kemajuan(.92, 'Bentang kain meja…');
}

function modelRadio() {
  const k = new A.Kit(); k.add(A.kotakBulat(.23, .125, .07, .014), ['#a81f18', '#e0392f'], 0, .068, 0).add(A.kotak(.205, .034, .006), '#fff6e4', 0, .105, .035).add(A.kotak(.004, .03, .008), '#d8322b', .035, .105, .037);
  k.add(A.sil(.036, .036, .008, 22), '#26262e', -.062, .05, .036, { r: [Math.PI / 2, 0, 0] }).add(A.sil(.014, .014, .012, 14), '#9aa0a8', -.062, .05, .037, { r: [Math.PI / 2, 0, 0] }); for (const x of [.03, .075]) k.add(A.sil(.014, .014, .014, 14), '#ffd21f', x, .05, .04, { r: [Math.PI / 2, 0, 0] });
  k.add(A.sil(.003, .003, .11, 6), '#dfe3e6', .1, .175, -.015, { r: [0, 0, -.5] }).add(A.bola(.007, 8, 6), '#dfe3e6', .127, .224, -.015).add(A.kotak(.13, .012, .016), '#26262e', 0, .155, 0).add(A.kotak(.012, .03, .016), '#26262e', -.06, .14, 0).add(A.kotak(.012, .03, .016), '#26262e', .06, .14, 0); return k.mesh(A.M.kilat);
}
let radioM = null, radioHit = null;
/* ayat di kain depan gerai: pemain tulis sendiri, satu untuk setiap kedai (S.ayat) */
const AYAT_ASAL = 'Singgah dan rasa dulu', AYAT_MAKS = 32, ayat = () => (typeof S.ayat === 'string' ? S.ayat : '').replace(/\s+/g, ' ').trim().slice(0, AYAT_MAKS) || AYAT_ASAL; let kainDepan = null;
function tulisKain() { if (!kainDepan) return; const n = S.milik.length, q = A.sepanduk(namaKedai(S.milik).toUpperCase(), ayat(), n * JARAK + (n - 1) * CELAH - .02, .78, D[S.milik[0]].warna, '#5a120d', '#ffffff', '#ffd21f', true, S.milik); kainDepan.material.map.dispose(); kainDepan.material.map = q.material.map; q.material.dispose(); q.geometry.dispose(); }
function binaGerai(ids) {
  while (gerai.children.length) { const c = gerai.children[0]; buangGeo(c); buangTek(c); gerai.remove(c); } stesen = []; G.billboard = []; const n = ids.length, k = new A.Kit(), kn = new A.Kit(), km = new A.Kit(), L = n * JARAK + (n - 1) * CELAH, cx = xMeja(n - 1) / 2;
  ids.forEach((id, i) => {
    const x = xMeja(i), m = new T.Mesh(new T.BoxGeometry(JARAK - .012, .04, 1.1), A.kainMeja(id)); m.position.set(x, MEJA - .02, ZG); m.receiveShadow = true; gerai.add(m); k.add(A.kotak(JARAK - .02, .8, .02), D[id].warna, x, .5, ZG - .54); { const q = new T.Mesh(new T.BoxGeometry(JARAK - .012, .2, .008), m.material); q.position.set(x, MEJA - .1, ZG + .553); gerai.add(q); }
    const s = GERAI.BUAT[id](G); s.grp.position.set(x, MEJA, ZG); gerai.add(s.grp); s.x = x; s.i = i; stesen.push(s); gerai.updateMatrixWorld(true);
    const p = A.papan(tandaHarga(id), .27, .19, '#fffdf6', '#17171c', { dua: 1, tulis: 1 }); const sx = D[id].tanda ? D[id].tanda[0] : id === 'lekor' ? .04 : id === 'ckt' ? 0 : kerja('kaunter') ? -.25 : -.42; if (id === 'air') { p.scale.set(.85, .62, 1); p.position.set(x + .3, MEJA + .066, ZG + .292); } else { p.position.set(x + sx, MEJA + (D[id].tanda ? D[id].tanda[1] : id === 'lekor' ? .3 : id === 'ckt' ? .36 : id === 'kuih' ? .35 : .22), ZG - .52); p.rotation.set(-.12, .06, -.03); p.material.side = T.FrontSide; const b = p.clone(); b.rotateY(Math.PI); gerai.add(b); /* belakang kad: tulisan tak terbalik bila ditengok dari depan */ } gerai.add(p); if (id !== 'air') k.add(A.kotak(.014, .3, .008), '#c9a25e', p.position.x, MEJA + (id === 'ckt' || id === 'kuih' ? .2 : .14), ZG - .532);
    for (const q of [-.36, .36]) { km.add(A.bola(.045, 14, 10), '#ffffff', x + q, 2.03, ZG - .62); k.add(A.sil(.022, .028, .055, 10), '#dfe3e6', x + q, 2.083, ZG - .62).add(A.sil(.004, .004, .14, 5), '#17181c', x + q, 2.17, ZG - .62); const h = A.cahaya('#fff0cf', .62, .55); h.position.set(x + q, 2.03, ZG - .62); h.userData.asli = .55; gerai.add(h); s.halo = (s.halo || []).concat(h); }
    if (S.naik.lampu) for (let j = 0; j < 9; j++) km.add(A.bola(.017, 8, 6), ['#ff5a4a', '#ffd21f', '#5ad07a', '#5ab8ff'][j % 4], x - JARAK / 2 + (j + .5) * JARAK / 9, 2.12 - Math.abs((j % 3) - 1) * .012, ZG - .74);
  });
  jiranKanan.forEach(([q, x]) => q.position.x = x + xMeja(n - 1));
  /* kanopi lipat kuning, plastik merah tergantung, sepanduk menghala ke lorong */
  A.kanopiLipat(k, kn, cx, .95, L + .42, 2.5, KANOPI[cubaW || S.kanopi || 'kuning'][1], { y: 2.3, t: .75 }); if (!kerja('kaunter')) A.plastikGantung(k, cx - L / 2 + .06, 2.0, ZG - .74, 6); A.plastikGantung(k, cx + L / 2 - .02, 2.03, ZG - .74, 5);
  { const d = D[ids[0]], nk = namaKedai(ids).toUpperCase(), a = A.sepanduk(nk, n > 1 ? 'Macam-macam ada, singgah dulu' : d.ket, L + .3, .34, d.warna, '#5a120d', '#ffffff', '#ffd21f', false, ids), b = kainDepan = A.sepanduk(nk, ayat(), L - .02, .78, d.warna, '#5a120d', '#ffffff', '#ffd21f', true, ids); a.position.set(cx, 2.14, ZG - .83); b.position.set(cx, .5, ZG - .565); a.rotation.y = b.rotation.y = Math.PI; gerai.add(a, b); }
  { const p = A.bekasPutih(); p.position.set(-.45, MEJA, ZG + .43); p.rotation.y = .2; gerai.add(p); }
  radioM = radioHit = null; if (S.radio) { radioM = modelRadio(); /* kecil dan di depan kiri meja, supaya tak menutup makanan */ radioM.scale.setScalar(.4); radioM.position.set(-.275, MEJA, ZG + .505); radioM.rotation.y = .2; gerai.add(radioM); radioHit = new T.Mesh(new T.BoxGeometry(.1, .07, .04), A.M.biasa); radioHit.visible = false; radioHit.position.set(-.275, MEJA + .035, ZG + .505); radioHit.userData = { radio: 1 }; gerai.add(radioHit); }
  gerai.add(k.mesh(A.M.biasa), kn.mesh(A.M.nyala, false), km.mesh(A.M.mentol, false)); idx = had(idx, 0, n - 1); binaHias(); lihatPekerja();
}
/* hiasan: kumpulan sendiri supaya boleh dicuba tanpa bina semula seluruh gerai. cuba: hiasan yang sedang ditengok, belum tentu dibeli */
let cuba = '', cubaW = '', hiasG = null;
/* gambar kecil dalam senarai: karpet, bendera dan lain-lain dipendekkan supaya jelas */
function modelHias(k) { const g = new T.Group(), m = A.HIASAN[k]({ karpet: 1, bendera: .7, pokok: .55, menu: 0, tanglung: .5, belon: .3, neon: 1.24, maskot: 0 }[k], { menu: [['Apam', 'RM3'], ['Satay', 'RM6']], kecil: 1 }); g.add(m); return g; }
function binaHias() {
  if (hiasG) { gerai.remove(hiasG); buangGeo(hiasG); buangTek(hiasG); } const n = S.milik.length, L = n * JARAK + (n - 1) * CELAH; hiasG = new T.Group(); hiasG.position.set(xMeja(n - 1) / 2, 0, -1.56); hiasG.rotation.y = Math.PI; hiasG.userData = { lambai: [], neon: [] };
  const menu = S.milik.map(id => [D[id].pendek, id === 'kuih' ? `5 biji ${ringkas(harga(id) * 5)}` : ringkas(harga(id))]);
  for (const k in HIAS) if ((S.hias || {})[k] || cuba === k) { const m = A.HIASAN[k](L, { menu }); hiasG.add(m); if (m.userData.lambai) hiasG.userData.lambai.push(m); if (m.userData.neon) hiasG.userData.neon.push(...m.userData.neon); } gerai.add(hiasG);
}
/* kerja: ada di gerai sekarang (malam ini dia datang); tekun: ada dan tak main telefon */
function kerja(k) { return N ? !!N.w[k] : !!S.pekerja[k] && bolehUpah(k); }
function tekun(k) { return !!N && !!N.w[k] && N.w[k].leka <= 0; }
function noCalon(k) { return S.pekerja[k] ? S.pekerja[k].c : S.calon[k] || 0; }
function siapa(k) { const i = noCalon(k), o = calonKe(k, i); if (!o.g) binaPekerja(k, i, o); return o; }
const mukaPekerja = k => { siapa(k); return ikon['w:' + k + noCalon(k)]; };
/* tempat berdiri: Pak Man di hujung kanan, Mak Yah di hujung kiri, pembantu di celah antara meja */
function tempatKerja(k) { const dkt = kam.aspect < .9, tepi = dkt ? .665 : rendah() ? .76 : .86; return k === 'dapur' ? [xMeja(stesen.length - 1) + tepi, dkt ? .42 : .2, 1] : k === 'kaunter' ? [-tepi, dkt ? .42 : .2, -1] : [(xMeja(PEKERJA[k].min - 2) + xMeja(PEKERJA[k].min - 1)) / 2, .3, 0]; }
function lihatPekerja() { KP.forEach(siapa); for (const k of KP) PEKERJA[k].calon.forEach((o, i) => { if (o.g) o.g.visible = kerja(k) && i === noCalon(k); }); sesuai(); }
function tapakAktif() { return TAPAK.find(t => t.id === S.tapak); }
function setLatar() { for (const k in latarK) latarK[k].visible = k === S.tapak; }

/* ---------- kedai jiran: peniaga dan pelanggan mereka ----------
   KD: setiap kedai jiran. a = 1 di seberang lorong (menghadap kita), -1 sebaris dengan gerai pemain.
   Tetamu hanya singgah di kedai jiran dan tak pernah jadi pelanggan pemain, jadi untung pemain tak terjejas */
const KD = [], tetamu = [], WAPRON = ['#d8322b', '#17835a', '#1c6fd0', '#e59a1c', '#7a3fa8', '#26262e'];
function bukaKedai(kedai, i, a) {
  const g = A.orang(janaOrang(KP[i % 4], 200 + i * 7)), w = WAPRON[i % 6], k = new A.Kit(); k.add(A.kotakBulat(.27, .46, .02, .008), w, 0, .86, .15).add(A.kotakBulat(.17, .17, .02, .008), w, 0, 1.14, .143); g.add(k.mesh(A.M.biasa, false));
  if (a > 0) { g.userData.kL.visible = g.userData.kR.visible = false; } /* kaki terlindung di belakang meja */ g.position.set(0, 0, -1.02); g.userData.anim(.1, 0); kedai.add(g); KD.push({ g: kedai, a, jual: g, tamu: [null, null], layan: 0, hala: 0, tukar: R() * 5 });
}
function binaTetamu() { for (let i = 0; i < 9; i++) { const o = janaOrang(KP[i % 4], 300 + i * 11); if (i === 4) Object.assign(o, { tinggi: .76, pendek: 1, gaya: 'pendek', panjang: 0, misai: 0, tua: 0, kaca: 0, rambut: '#1c1512' }); const g = A.orang(o); g.userData.laju = .75 + R() * .35; g.userData.st = 'sorok'; g.visible = false; tetamu.push(g); pentas.add(g); } susunTetamu(); }
const tempatK = (k, n) => [k.g.position.x + (n ? .36 : -.36), k.a > 0 ? -5.62 : -2.12], lorongK = k => k.a > 0 ? -5.12 : -2.78;
/* pilih kedai yang ada ruang; yang dekat dengan pandangan lebih kerap dipilih */
function pilihKedai(bukan) {
  const L = KD.filter(k => k !== bukan && k.tamu.includes(null) && Math.abs(k.g.position.x - pusat) < 6.6).map(k => [k, 1 / (1 + Math.abs(k.g.position.x - pusat) * .45) * (k.tamu.some(Boolean) ? .45 : 1) * (k.a > 0 ? 1.5 : 1)]); let q = R() * L.reduce((a, x) => a + x[1], 0); for (const x of L) if ((q -= x[1]) <= 0) return x[0]; return L.length ? L[0][0] : null;
}
function keKedai(g, k) { const u = g.userData, n = k.tamu[0] ? 1 : k.tamu[1] ? 0 : R() < .5 ? 0 : 1; k.tamu[n] = g; u.k = k; u.n = n; u.st = 'jalan'; const [x, z] = tempatK(k, n), l = lorongK(k); u.jalur = [[g.position.x, l], [x, l], [x, z]]; }
function keluarKedai(g) { const u = g.userData; if (u.k) u.k.tamu[u.n] = null; const l = u.k ? lorongK(u.k) : g.position.z, x = pusat + (g.position.x > pusat ? 7.6 : -7.6); u.k = null; u.st = 'balik'; u.jalur = [[g.position.x, l], [x, l]]; }
/* letak terus di kedai, supaya pasar dah hidup sebaik sahaja dibuka. lengang: kurang juga orang di kedai jiran */
function susunTetamu() {
  KD.forEach(k => { k.tamu = [null, null]; k.layan = 0; }); const hs = layar === 'hias', dk = KD.filter(k => k.a < 0 && Math.abs(k.g.position.x - pusat) < 6 + xMeja(S.milik.length - 1)), bil = hs ? dk.length : S.ringan || layar !== 'niaga' ? 5 : N && sepi() > .5 ? 4 : 9; /* tengok dari depan: seorang di setiap kedai sebelah, duduk diam di situ supaya tak lalu depan gerai pemain */
  tetamu.forEach((g, i) => { const u = g.userData, k = i < bil && (hs ? dk[i] : pilihKedai()); u.k = null; g.visible = !!k; u.beg.visible = false; if (!k) { u.st = 'sorok'; return; } keKedai(g, k); u.jalur = []; const [x, z] = tempatK(k, u.n); g.position.set(x, 0, z); g.rotation.y = k.a > 0 ? Math.PI : 0; u.st = 'tengok'; u.t = 1 + R() * 8; u.beg.visible = R() < .3; });
}
function gerakJiran(dt) {
  const basah = N && N.hujan > .3, pusing = (g, r, c) => g.rotation.y += Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)) * Math.min(1, dt * c);
  for (const g of tetamu) {
    const u = g.userData; if (u.st === 'sorok') continue; let v = 0, r = g.rotation.y;
    if (u.jalur && u.jalur.length) {
      const [x, z] = u.jalur[0], dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz); v = u.laju * (basah ? 1.5 : 1); const l = v * dt;
      if (d <= l + .02) { g.position.x = x; g.position.z = z; u.jalur.shift(); if (!u.jalur.length) { if (u.st === 'jalan') { u.st = 'tengok'; u.t = 3 + R() * 6; } else { /* dah keluar: masuk semula dari hujung satu lagi sebagai pelanggan baru */ g.position.x = pusat + (x > pusat ? -7.5 : 7.5); u.beg.visible = false; const k = pilihKedai(); if (k) keKedai(g, k); else u.jalur = [[pusat + (x > pusat ? 7.6 : -7.6), z]]; } } } else { g.position.x += dx / d * l; g.position.z += dz / d * l; r = Math.atan2(dx, dz); }
    } else if (u.k) {
      r = (u.k.a > 0 ? Math.PI : 0) + (u.n ? .16 : -.16) * u.k.a; u.t -= dt;
      if (u.st === 'tengok' && u.t <= 0) { if (R() < .75) { u.st = 'beli'; u.t = 2.4; u.k.layan = 2.4; u.k.untuk = u.n; } else u.st = 'siap'; } else if (u.st === 'beli' && u.t <= 0) { u.beg.visible = true; u.st = 'siap'; }
      if (u.st === 'siap' && layar === 'hias') { u.st = 'tengok'; u.t = 4 + R() * 6; } if (u.st === 'siap') { const k = R() < .45 && pilihKedai(u.k), l = u.k; if (k) { l.tamu[u.n] = null; const z = lorongK(l); keKedai(g, k); u.jalur.unshift([g.position.x, z]); } else keluarKedai(g); }
    }
    pusing(g, r, 7); u.anim(dt, v, u.st === 'beli'); if (u.st === 'tengok') u.kepala.rotation.x += .2 + Math.sin(u.t * 1.3) * .08; u.payung.visible = !!basah && v > 0;
  }
  for (const k of KD) { if (!(k.jual.visible = k.g.visible && Math.abs(k.g.position.x - kam.position.x) < 12)) continue; const u = k.jual.userData, ada = k.tamu.some(q => q && q.userData.st !== 'jalan'); k.layan = Math.max(0, k.layan - dt);
    if ((k.tukar -= dt) <= 0) { k.tukar = 2.5 + R() * 4; k.hala = (R() - .5) * (ada ? .5 : 1.3); k.kemas = !ada && R() < .4; } const h = k.layan > 0 ? (k.untuk ? .3 : -.3) * k.a : k.hala; pusing(k.jual, h, 4); k.jual.position.x += ((k.layan > 0 ? (k.untuk ? .2 : -.2) * k.a : k.hala * .25) - k.jual.position.x) * Math.min(1, dt * 2); u.anim(dt, 0, k.layan > 0 || k.kemas); if (k.kemas) u.kepala.rotation.x += .25; }
}

/* ---------- pelanggan ---------- */
function lepas(g, mula) { const u = g.userData; u.st = 'jalan'; u.lorong = -3.1 - R() * 1.9; u.arah = R() < .5 ? 1 : -1; u.p = null; if (mula) { g.position.set((R() - .5) * 14 + kamX, 0, u.lorong); } }
const bilPekerja = () => KP.filter(kerja).length, slotX = i => SLOT[i][0];
const SLOT = [[-.27, -1.98], [.27, -1.98], [0, -2.5], [-.5, -2.6], [.5, -2.6]];
function rebut(id) { let u = 0; for (const c of N.pel) for (const t of c.pesan) if (t.id === id) u += t.unit * t.lagi; return u; }
const adaSiap = id => N.siap.filter(s => s.id === id).reduce((a, s) => a + s.unit, 0), st = id => stesen.find(s => s.id === id), bakiStok = id => (S.stok[id] || 0) + adaSiap(id) + st(id).wip() + (N.bancuh[id] ? N.bancuh[id].n : 0) - rebut(id);
const minat = id => had(1 - (harga(id) / hargaPasar(id) - 1) * 1.5, .25, 1.45);
/* kedai yang dihias dan malam yang ramai: orang beli lebih banyak sekali. Ini yang terasa bila gerai dah penuh sampai barisan tak boleh bertambah */
const lebih = () => tarikan() / 125 + (N.orang.j === 'ramai' ? .1 : -.12 * sepi());
function bikinPesanan(id, maks) {
  if (id === 'nasi' && R() < .32) { const l = ['gepuk', 'sambal']; if (S.hari > 2 && R() < .35) l.push(pilihR(['telur', 'sayur'])); return { id, v: 'putih|' + l.sort().join(','), unit: 1, lagi: 1, qty: 1 }; }
  if (id === 'nasi') { const L = Object.keys(A.LAUK).filter(x => x !== 'gepuk'), n = 2 + (S.hari > 2 && R() < .45 + lebih() ? 1 : 0), l = []; while (l.length < n) { const x = pilihR(L); if (!l.includes(x)) l.push(x); } return { id, v: (R() < .6 ? 'putih' : 'kerabu') + '|' + l.sort().join(','), unit: 1, lagi: 1, qty: 1 }; }
  if (id === 'kuih') { const o = {}, K = Object.keys(A.KUIH), j = 1 + (R() < .65 + lebih()) + (S.hari > 2 && R() < .4); let tot = 0; for (let i = 0; i < j; i++) { const q = Math.min(1 + Math.floor(R() * 3), maks - tot, 7 - tot); if (q < 1) break; const k = pilihR(K); if (o[k]) continue; o[k] = q; tot += q; } const k0 = Object.keys(o)[0]; if (tot < 3 && maks >= 3) { o[k0] += 3 - tot; tot = 3; } return { id, v: Object.keys(o).sort().map(k => k + ':' + o[k]).join(','), unit: tot, lagi: 1, qty: 1 }; }
  const q = Math.min(maks, R() < .3 + lebih() ? 2 : 1); return { id, v: pilihR(Object.keys(D[id].v)), unit: 1, lagi: q, qty: q };
}
const sebut = t => t.id === 'nasi' && t.v.includes('gepuk') ? ['nasi ayam gepuk', ...t.v.split('|')[1].split(',').filter(x => x !== 'gepuk' && x !== 'sambal')].join(' ') : t.id === 'nasi' ? 'nasi ' + t.v.replace('putih|', 'putih|').replace('|', ' ').replace(/,/g, ' ') : t.id === 'kuih' ? t.v.split(',').map(x => { const [k, n] = x.split(':'); return `${n} ${GERAI.NK[k]}`; }).join(', ') : `${t.qty > 1 ? t.qty + ' ' : ''}${D[t.id].v[t.v]}`;
function datang() {
  const lb = 2 * (stesen.length - 1); if (N.pel.length >= Math.max(2, Math.min(5, 3 + (S.rep > 45 ? 1 : 0) + bilPekerja()) + lb - Math.round(2 * sepi()))) return false;
  const op = stesen.filter(s => bakiStok(s.id) >= 1 && N.pel.filter(c => c.s === s).length < 5); if (!op.length) return false;
  let tot = op.reduce((a, s) => a + minat(s.id), 0), r = R() * tot, s = op[0]; for (const o of op) { r -= minat(o.id); if (r <= 0) { s = o; break; } }
  if (R() > minat(s.id)) return false; const cal = orang.filter(g => g.userData.st === 'jalan'); if (!cal.length) return false; const g = cal.sort((a, b) => Math.abs(a.position.x - s.x) - Math.abs(b.position.x - s.x))[Math.floor(R() * Math.min(5, cal.length))];
  const pesan = [bikinPesanan(s.id, bakiStok(s.id))], lain = op.filter(o => o !== s); if (lain.length && R() < .28) { const o = pilihR(lain); pesan.push(bikinPesanan(o.id, bakiStok(o.id))); }
  const guna = N.pel.filter(c => c.s === s).map(c => c.slot), slot = SLOT.findIndex((_, i) => !guna.includes(i)); let sabar = (50 - Math.min(14, S.hari * .8) + pesan.length * 9 + (pesan[0].qty - 1) * 7) * (S.naik.papan ? 1.25 : 1) * (S.radio ? 1.1 : 1); if (S.hari === 1) sabar += 18; sabar += 7 * (stesen.length - 1);
  const c = { g, s, slot, pesan, sabar, t: sabar, st: 'datang', id: ++N.id }; g.userData.st = 'pel'; g.userData.p = c; c.tuju = new T.Vector3(s.x + slotX(slot), 0, SLOT[slot][1]); N.pel.push(c); return true;
}
let bilCakap = 0;
function cakap(c, teks, lama = 2.8) { if (c.el) c.el.remove(); const e = document.createElement('div'); e.className = 'cakap'; e.textContent = teks; $('ruang').append(e); c.el = e; c.elT = lama; c.elN = ++bilCakap; }
function pergi(c, gembira) { N.pel = N.pel.filter(x => x !== c); N.keluar.push(c); c.st = 'pergi'; c.tuju = new T.Vector3(c.g.position.x + (R() < .5 ? -1 : 1) * 1.6, 0, -3.3 - R()); c.g.userData.emosi(gembira ? 2 : -1); tkKotor = tabKotor = true; }
function serah(c, olehPekerja) {
  if (c.st !== 'tunggu') return; let dapat = 0, kurang = false; for (const t of c.pesan) while (t.lagi > 0) { const i = N.siap.findIndex(s => s.k === t.id + ':' + t.v); if (i < 0) break; const [s] = N.siap.splice(i, 1); t.lagi--; dapat++; if (s.mutu < 1) { kurang = true; N.rungut++; }
    const m = A.produk(s.id, s.v); pentas.add(m); terbang.push({ m, a: new T.Vector3(kam.position.x + .15, 1.15, -.1), b: null, ke: c.g, t: 0, d: .42, akhir: () => { pentas.remove(m); m.position.set(0, 0, 0); m.rotation.set(.5, 0, 0); kosongTangan(c.g.userData.hold); c.g.userData.hold.add(m); } }); }
  siapKotor = tkKotor = tabKotor = true; if (!olehPekerja) hala(c.s, 1);
  if (!dapat) { const salah = N.siap.some(s => c.pesan.some(t => t.id === s.id)); cakap(c, salah ? pilihR(KATA.silap) : 'Saya punya belum siap lagi?'); return; } bunyi.serah(); c.t = Math.min(c.sabar, c.t + 6); if (kurang) { c.kurang = true; cakap(c, 'Eh, tak penuh pun.'); }
  if (c.pesan.every(t => !t.lagi)) bayar(c); else if (!kurang) cakap(c, 'Satu lagi ya, taukeh.');
}
function bayar(c) {
  c.st = 'bayar'; const jum = c.pesan.reduce((a, t) => a + hargaItem(t) * t.qty, 0) + (c.tambah ? c.tambah.h : 0) + (c.online ? BONUS_ON : 0); c.jum = Math.round(jum * 100) / 100; const nota = [5, 10, 20, 50, 100].filter(n => n > c.jum); if (!c.online && R() < (S.naik.qr ? .12 : .45) && nota.length) { c.beri = R() < .72 || nota.length < 2 ? nota[0] : nota[1]; N.baki.push(c); bunyi.nota(); cakap(c, `Nah, ${rm(c.beri).replace('.00', '')}.`, 60); lukisBaki(); } else setTimeout2(.5, () => selesai(c, c.jum));
}
function selesai(c, dapat, tegur) {
  if (c.st !== 'bayar') return; const p = c.t / c.sabar; let tip = 0; N.combo = p > .35 && !c.kurang ? N.combo + 1 : 0; if (p > .6 && !c.kurang && !tegur) tip = Math.round((.3 + R() * .7 + Math.min(1, N.combo * .1)) * 10) / 10; const w = dapat + tip; S.wang += w; N.jual += dapat; c.pesan.forEach(t => N.ikut[t.id] = (N.ikut[t.id] || 0) + hargaItem(t) * t.qty); N.tip += tip; if (c.tambah) { N.naikN++; N.naikJ += c.tambah.h; N.ikut[c.s.id] = (N.ikut[c.s.id] || 0) + c.tambah.h; } if (c.online) { N.onN++; N.onJ += dapat; N.ikut[c.s.id] = (N.ikut[c.s.id] || 0) + BONUS_ON; } S.jumlah += w; S.layan++; N.layan++; S.rep = had(S.rep + (tegur ? -1.5 : c.kurang ? .1 : p > .6 ? 1 : .6), 0, 100);
  naikTeks(c.g, '+' + rm(w)); bunyi.duit(!!c.beri); cakap(c, tegur || (tip ? pilihR(KATA.suka) : pilihR(KATA.biasa))); if (N.combo > 2 && N.combo % 3 === 0) umum(`${N.combo} pelanggan gembira berturut-turut!`); N.komen.push([c.g.userData.i, tegur || (tip ? pilihR(KATA.suka) : pilihR(KATA.biasa)), !tegur && p > .35]); pergi(c, !tegur); hudKotor = true;
}
function lukisBaki() {
  const c = N && N.baki[0], el = $('baki'); el.hidden = !c; if (!c) return; const b = Math.round((c.beri - c.jum) * 100) / 100, o = new Set([b]); let g = 0; while (o.size < 3 && g++ < 60) { const x = Math.round((b + pilihR([-5, -2, -1, -.5, .5, 1, 2, 5])) * 100) / 100; if (x > 0) o.add(x); }
  el.innerHTML = `<p><img src="${ikon['o:' + c.g.userData.i]}" alt=""><span>${c.g.userData.nama} beri ${rm(c.beri)} untuk ${rm(c.jum)}. Berapa bakinya?</span><button class="kiraB" data-kira aria-label="Buka kalkulator, game dijeda">${GKIRA}Kira</button></p><div>${[...o].sort((a, b) => a - b).map(x => `<button class="btn" data-b="${x}">${rm(x)}</button>`).join('')}</div>`;
}
$('baki').onclick = e => { if (e.target.closest('[data-kira]')) return bukaKira(); const b = e.target.closest('[data-b]'); if (!b) return; const c = N.baki.shift(), x = +b.dataset.b, betul = Math.round((c.beri - c.jum) * 100) / 100; if (x === betul) selesai(c, c.jum); else if (x > betul) selesai(c, c.beri - x, 'Eh, lebih ni… rezeki saya!'); else { umum(`Baki sebenar ${rm(betul)}`); selesai(c, c.jum, 'Baki saya tak cukup ni!'); } lukisBaki(); };

/* ---------- jam permainan ---------- */
let jadual = []; const setTimeout2 = (t, f) => jadual.push({ t, f });
function mulaNiaga() {
  S.milik.forEach(id => S.stok[id] = S.stok[id] || 0); idx = 0; N = { t: 0, pel: [], keluar: [], siap: [], baki: [], id: 0, jual: 0, tip: 0, layan: 0, lari: 0, hangus: 0, rungut: 0, combo: 0, komen: [], tamat: false, lahir: 1.2, laung: 0, hujan: 0, hujanKe: 0, padam: 0, viral: 0, kc: null, acara: [], bancuh: {}, tambahKos: 0, wk: 2, w: {}, ikut: {}, buka: {}, online: [], naikN: 0, naikJ: 0, onN: 0, onJ: 0 }; S.milik.forEach(id => N.buka[id] = S.milik.length === 1 || S.stok[id] > 0);
  delete S.notaUpah; const w = tapakAktif(), tak = []; malamS = JSON.stringify(S); S.wang -= w.sewa;
  for (const k of KP) { const q = S.pekerja[k]; if (!q || !bolehUpah(k)) continue; if (S.hari > q.mula && nasib(q, S.hari) < sifat(k, 'ponteng')) { const x = SEBAB[Math.floor(nasib(q, S.hari + .5) * SEBAB.length)]; q.ponteng++; q.akhir = `tak datang, ${x}`; N.tak = N.tak || []; N.tak.push(k); tak.push(`${siapa(k).nama} tak datang, ${x}`); } else masukKerja(k); } if (ramalan()) N.acara.push([35 + R() * 50, 'hujan']); if (S.hari > 1 && R() < .6) N.acara.push([25 + R() * 100, 'kucing']); if (S.hari > 2 && !S.naik.gen && R() < .35) N.acara.push([40 + R() * 80, 'padam']); if (S.hari > 2 && S.rep > 25 && R() < .35) N.acara.push([30 + R() * 80, 'viral']); { const n = S.hari === 1 ? 1 : 1 + (R() < .55) + (S.hari > 4 && R() < .45); for (let i = 0; i < n; i++) N.acara.push([(S.hari === 1 ? 55 : 18) + i * 38 + R() * 30, 'online']); }
  N.orang = orangMalam(); /* malam lengang: kurang orang lalu di lorong juga */ if (sepi() > .5) orang.forEach((g, i) => { if (i % 3 === 1) { g.userData.st = 'sorok'; g.visible = false; } });
  binaGerai(S.milik); setLatar(); tunjuk('niaga'); pusat = kamX; susunTetamu(); jadual = []; hudKotor = tkKotor = siapKotor = tabKotor = true; $('ruang').querySelectorAll('.cakap,.naik').forEach(e => e.remove()); lukisBaki(); umum(`Malam ke-${S.hari} di ${w.nama}`); tak.forEach((t, i) => setTimeout2(2.4 + i * 2.6, () => { umum(t); bunyi.marah(); }));
}
const benihHujan = () => { const x = Math.sin(S.hari * 91.7 + S.tapak.length * 13.3) * 4375.5; return x - Math.floor(x); }, ramalan = () => S.hari > 1 && benihHujan() < tapakAktif().hujan + .12;
const ACARA = {
  hujan() { N.hujanKe = 1; bunyi.guruh(); umum('Hujan turun! Orang cari tempat teduh'); setTimeout2(38 + R() * 20, () => { N.hujanKe = 0; umum('Hujan dah berhenti'); }); }, padam() { N.padam = 5; $('gen').hidden = false; umum('Lampu terpadam!'); bunyi.padam(); }, viral() { N.viral = 26; umum('Gerai anda viral! Ramai orang serbu'); bunyi.menang(); },
  online() { tempahOnline(); },
  kucing() { N.kc = { t: 0, x: stesen[idx].x - .9, s: stesen[idx], st: 0 }; kucing.visible = true; bunyi.meow(); umum('Kucing naik meja! Tekan untuk halau'); },
};
/* ---------- topping: tawar tambahan masa pelanggan menunggu; kalau setuju, harga naik ---------- */
const TOPPING = { apam: ['Planta', 1], lekor: ['Saiz besar', 2], nasi: ['Telur mata', 1.5], air: ['Saiz besar', 1.5], satay: ['Nasi impit', 1.5], gunting: ['Sos cheese', 1.5], ckt: ['Telur lebih', 1], takoyaki: ['3 biji lagi', 2.5], dessert: ['Topping buah', 1.5], rojak: ['Kuah lebih', 1], rotijohn: ['Cheese', 1.5] };
const rmP = h => 'RM' + (h % 1 ? h.toFixed(2) : h);
const bolehTawar = c => c.st === 'tunggu' && !c.online && !c.tawar && !c.tambah && TOPPING[c.s.id];
function tawar(c) {
  if (!c || !bolehTawar(c)) return; c.tawar = 1; const [nm, h] = TOPPING[c.s.id], p = c.t / c.sabar; tkKotor = true;
  if (R() < .2 + .55 * p) { c.tambah = { nm, h }; cakap(c, pilihR(['Boleh, tambah!', 'Okey, letak sekali.', 'Sedap tu, tambah!', 'Boleh juga, taukeh.'])); bunyi.ting(); }
  else { cakap(c, p < .3 ? 'Tak payah, cepat sikit!' : pilihR(['Tak apa, biasa je.', 'Takpe, cukup dah.'])); if (p < .3) c.t -= 3; bunyi.pop(); }
}
/* ---------- tempahan online: telefon berbunyi, masak dulu, rider datang ambil dan bayar tanpa tunai ---------- */
const NAMA_ON = ['Aina', 'Farid', 'Mei Ling', 'Kumar', 'Syafiq', 'Nurul', 'Hafiz', 'Siti', 'Danial', 'Priya', 'Wei Jie', 'Izzah'], BONUS_ON = 2;
function tempahOnline() {
  const op = stesen.filter(s => bakiStok(s.id) >= 1); if (!op.length) return; const s = pilihR(op), t = bikinPesanan(s.id, bakiStok(s.id)); if (t.qty === 1 && s.id !== 'nasi' && s.id !== 'kuih' && bakiStok(s.id) >= 2 && R() < .55) t.qty = t.lagi = 2;
  const pesan = [t], lain = op.filter(o => o !== s); if (lain.length && R() < .3) { const o = pilihR(lain); pesan.push(bikinPesanan(o.id, bakiStok(o.id))); }
  const tiba = 40 + R() * 22, c = { online: 1, g: null, s, slot: -1, pesan, sabar: 1, t: 1, st: 'online', tiba, tiba0: tiba, id: ++N.id, nama: pilihR(NAMA_ON) }; N.online.push(c); tkKotor = tabKotor = true;
  bunyi.ting(); setTimeout2(.25, () => bunyi.ting()); umum(`Tempahan online! ${c.nama}: ${pesan.map(sebut).join(' dan ')}`); if (!S.tipOn) { S.tipOn = 1; setTimeout2(3.2, () => umum('Masak dulu sementara rider dalam perjalanan')); }
}
/* topi keledar dan kotak hantar pada pejalan kaki yang jadi rider */
function pakaiRider(c) {
  const k = new A.Kit(); k.add(A.kubah(.2, .5, 22, 10), ['#0f7a3a', '#1fae58'], 0, .25, -.035, { r: [-.42, 0, 0], s: [1, 1.05, 1.05] }).add(A.kotakBulat(.2, .014, .07, .006), '#0b5a2b', 0, .345, .15, { r: [.22, 0, 0] }).add(A.kotak(.36, .022, .026), '#ffffff', 0, .3, -.04, { r: [-.42, 0, 0] });
  const h = k.mesh(A.M.kilat); c.g.userData.kepala.add(h); const b = new A.Kit(); b.add(A.kotakBulat(.3, .3, .24, .02), ['#11803e', '#22b35e'], 0, 0, 0).add(A.kotak(.22, .06, .002), '#ffffff', 0, .03, -.121);
  const m = b.mesh(A.M.biasa); m.position.set(0, 1.06, -.205); c.g.add(m); c.rider = [h, m];
}
function bukaRider(c) { if (c.rider) { c.rider.forEach(m => { if (m.parent) m.parent.remove(m); buangGeo(m); }); c.rider = null; } }
function tibaRider(c) {
  const cal = orang.filter(g => g.userData.st === 'jalan' && g.visible), guna = N.pel.filter(x => x.s === c.s).map(x => x.slot), slot = SLOT.findIndex((_, i) => !guna.includes(i)); if (!cal.length || slot < 0) { c.tiba = 1.5; return; }
  const g = cal.sort((a, b) => Math.abs(a.position.x - c.s.x) - Math.abs(b.position.x - c.s.x))[0]; N.online = N.online.filter(x => x !== c);
  Object.assign(c, { g, slot, st: 'datang', sabar: 24 + 5 * c.pesan.reduce((a, t) => a + t.qty, 0) }); c.t = c.sabar; g.userData.st = 'pel'; g.userData.p = c; c.tuju = new T.Vector3(c.s.x + slotX(slot), 0, SLOT[slot][1]); pakaiRider(c); N.pel.push(c); tkKotor = true; umum(`Rider ${c.nama} dah sampai`); bunyi.ting();
}
const RIDER = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><circle cx="8" cy="24" r="5" fill="none" stroke="#17171c" stroke-width="3"/><circle cx="25" cy="24" r="5" fill="none" stroke="#17171c" stroke-width="3"/><path d="M8 24h9l4-8h5l-1 8" fill="none" stroke="#17171c" stroke-width="3" stroke-linejoin="round"/><rect x="3" y="9" width="11" height="10" rx="2" fill="#17a356"/><circle cx="21" cy="8" r="3.4" fill="#17a356"/></svg>';
function bersih() {
  const H = N; H.pel.concat(H.keluar).forEach(c => { if (c.el) c.el.remove(); bukaRider(c); if (c.g) lepas(c.g, true); }); orang.forEach(g => { if (g.userData.st === 'sorok') { g.visible = true; lepas(g, true); } const h = g.userData.hold; kosongTangan(h); g.userData.emosi(1); }); N = null; jadual = []; kucing.visible = false; anak.visible = false; $('gen').hidden = tegurB.hidden = true; $('baki').hidden = true; bunyi.tuangHabis(); hujanM.visible = false; return H;
}
function keMenu() {
  const s = sebenar(); if (N) bersih(); S = s; tukarUpah(S); idx = 0; simpan(); binaGerai(S.milik); setLatar(); tunjuk('tajuk'); $('tajuk').scrollTop = 0;
}
const nasib = (q, h) => { const x = Math.sin(q.id * 971.3 + h * 78.23) * 43758.5; return x - Math.floor(x); }; /* tetap untuk malam itu, jadi buka semula gerai tak mengubahnya */
/* pekerja dari simpanan lama belum ada j: guna nilai b yang lama */
const jenisP = q => q.j || (q.b >= .55 ? 'r' : q.b >= .42 ? 'b' : 'm'), gajiK = k => had((S.gaji || {})[k] || GAJI_ASAL, GAJI_MIN, GAJI_MAKS);
/* atas RM50: lebih = 0 hingga 1. Ponteng, telefon dan silap berkurang, kerja dan masak lebih laju */
/* setiap RM30 lebih daripada gaji asal = 1. RM80 = 1, RM100 = 1.67 */
const lebihG = k => Math.max(0, gajiK(k) - GAJI_ASAL) / 30, lajuG = k => 1 + .45 * lebihG(k);
const sifat = (k, n) => { const [a, t] = PERANGAI[jenisP(S.pekerja[k])][n], G = gajiK(k); return G <= GAJI_ASAL ? a + t * (GAJI_ASAL - G) / (GAJI_ASAL - GAJI_MIN) : n === 'lambat' ? a / lajuG(k) : a * Math.max(.12, 1 - .65 * lebihG(k)); };
const selang = k => { const n = sifat(k, 'telefon'); return n ? 8 - Math.log(1 - R()) * TEMPOH / n : 1e9; }, peluangSilap = k => sifat(k, 'silap');
function masukKerja(k) { N.w[k] = { leka: 0, seli: selang(k), nl: 0, ns: 0, wd: 2 + R() * 1.5, masak: null, di: -1, diT: 0 }; }
function upah(k) { if (S.pekerja[k] || S.wang < gajiK(k) || !bolehUpah(k)) return false; S.pekerja[k] = orangBaru(S)(k); if (N) masukKerja(k); bunyi.menang(); lihatPekerja(); hudKotor = true; return true; }
function buangPekerja(k) { const i = noCalon(k), o = calonKe(k, i); S.calon[k] = i + 1; const q = S.pekerja[k]; if (q) (S.liat = S.liat || {})[k] = jenisP(q) === 'r' ? 0 : (S.liat[k] || 0) + 1; delete S.pekerja[k]; if (o.g) { pentas.remove(o.g); buangGeo(o.g); delete o.g; delete ikon['w:' + k + i]; } lihatPekerja(); }
/* bonus untuk pekerja yang kerja elok tanpa silap: lepas itu dia jadi rajin untuk selamanya dan tak berhenti sebab gaji */
const BONUS_P = 20;
function bagiBonus(b) {
  const k = b.dataset.bn, q = S.pekerja[k]; if (!q || q.bonus) return; if (S.wang < BONUS_P) { b.textContent = 'Duit tak cukup'; b.disabled = true; return; }
  S.wang = sen(S.wang - BONUS_P); q.bonus = 1; q.j = 'r'; q.tak = 0; simpan(); bunyi.menang(); umum(`${siapa(k).nama}: Terima kasih, taukeh! Saya akan terus rajin.`);
  const o = document.createElement('span'); o.className = 'ok'; o.textContent = 'Bonus diberi'; b.replaceWith(o); const e = $('tutupW'); if (e) e.textContent = rm(S.wang); lukisBankT();
}
function silapKerja(k, t) { N.w[k].ns++; umum(`${siapa(k).nama} ${t}`); bunyi.buang(); }
function tegur(k) { const w = N && N.w[k]; if (!w || w.leka <= 0) return; w.leka = 0; w.seli *= 1.4; bunyi.pop(); umum(`${siapa(k).nama}: Maaf, taukeh!`); }
/* butang pecat perlu ditekan dua kali */
const tekanPecat = (b, siap) => { if (!b.dataset.y) { b.dataset.y = 1; b.textContent = 'Pasti pecat?'; return; } buangPekerja(b.dataset.p); bunyi.buang(); simpan(); siap(b); };
const kadPekerja = (gambar, nama, teks, kanan) => `<div><img src="${gambar}" alt=""><span><b>${nama}</b><small>${teks}</small></span>${kanan}</div>`, butangPecat = k => `<button class="btn p" data-p="${k}" aria-label="Pecat ${siapa(k).nama}">Pecat</button>`;
const kalimat = t => t[0].toUpperCase() + t.slice(1);
function tamatNiaga() {
  Object.keys(N.bancuh).forEach(siapBancuh);
  const w = tapakAktif(), basi = S.milik.filter(id => D[id].basi && S.stok[id] > 0).map(id => { const q = S.stok[id]; S.stok[id] = 0; return [id, q, q * D[id].kos]; }); const seri = N.jual + N.tip, rekod = seri > S.rekod; S.rekod = Math.max(S.rekod, seri); S.sejarah.push({ h: S.hari, j: Math.round(seri * 100) / 100, p: N.layan }); S.sejarah = S.sejarah.slice(-30); let mak = 0, gaji = 0; const LP = [];
  for (const k of KP) {
    const q = S.pekerja[k], x = N.w[k], im = mukaPekerja(k), nm = siapa(k).nama; if (!q || !x && !bolehUpah(k)) continue;
    if (!x) { LP.push(kadPekerja(im, nm, `${kalimat(q.akhir)}. Gaji tak dibayar.`, butangPecat(k))); continue; }
    const e = [x.nl && `main telefon ${x.nl} kali`, x.ns && `tersilap ${x.ns} kali`].filter(Boolean).join(', '), n = x.nl + x.ns; q.malam++; q.j = jenisP(q); q.leka += x.nl; q.silap += x.ns; q.akhir = e || 'kerja elok, tiada silap';
    const G = gajiK(k), mahu = PERANGAI[jenisP(q)].harap; if (S.wang < G) { LP.push(kadPekerja(im, nm, 'Berhenti kerja sebab duit tak cukup untuk bayar gaji.', '')); buangPekerja(k); continue; }
    S.wang = Math.round((S.wang - G) * 100) / 100; gaji += G; q.tak = G < mahu ? (q.tak || 0) + 1 : 0;
    /* gaji terlalu rendah: dua malam dia minta naik dulu, lepas itu baru mungkin berhenti */
    if (q.tak > 2 && R() < .4 && !q.bonus) { LP.push(kadPekerja(im, nm, `Berhenti kerja sebab gaji ${ringkas(G)} terlalu rendah. Dia minta ${ringkas(mahu)}.`, '')); buangPekerja(k); continue; }
    LP.push(kadPekerja(im, nm, `${n < 2 ? 'Kerja bagus' : n < 4 ? 'Kerja sederhana' : 'Kerja teruk'}. ${kalimat(q.akhir)}.${q.tak ? ` Dia minta gaji ${ringkas(mahu)}.` : ''}${q.bonus ? ' Dah dapat bonus, sentiasa rajin.' : ''}`, (!n && q.malam >= 2 && !q.bonus ? `<div style="display:grid;gap:6px"><button class="btn" data-bn="${k}" aria-label="Bagi bonus ${rmP(BONUS_P)} kepada ${nm}">Bonus ${rmP(BONUS_P)}</button>${butangPecat(k)}</div>` : butangPecat(k))));
  }
  /* cukup atau tidak dikira selepas nasi dan kuih basi dibuang */
  if (tersekat()) { mak = 60; S.wang += 60; }
  const bayar = Math.min(S.hutang || 0, Math.max(0, Math.floor(S.wang - MODAL_MAK))); if (bayar) { S.wang = Math.round((S.wang - bayar) * 100) / 100; S.hutang -= bayar; }
  const H = bersih(); S.hari++; simpan(); if (H.layan) bunyi.menang();
  const kom = H.komen.sort(() => R() - .5).slice(0, 3), b = bintang().toFixed(1);
  $('tutup').innerHTML = `<div class="buku"><header><div class="d"><h2>Malam ke-${S.hari - 1} selesai</h2><p>${H.layan ? `${H.layan} pelanggan dilayan${H.lari ? `, ${H.lari} lari` : ', tiada yang lari'}. ${rekod && S.hari > 2 ? 'Jualan paling tinggi setakat ini!' : ''}` : 'Tiada jualan malam ini. Cuba lagi esok.'}</p></div></header>
  <section class="d"><div class="resit"><span>Jualan</span><b>${rm(H.jual)}</b>${S.milik.length > 1 ? S.milik.map(i => `<span style="padding-left:18px">${D[i].nama}</span><b>${rm(H.ikut[i] || 0)}</b>`).join('') : ''}${H.naikN ? `<span style="padding-left:18px">Termasuk ${H.naikN} topping</span><b>${rm(H.naikJ)}</b>` : ''}${H.onN ? `<span style="padding-left:18px">Termasuk ${H.onN} tempahan online<small>Bonus ${rmP(BONUS_ON)} setiap tempahan</small></span><b>${rm(H.onJ)}</b>` : ''}<span>Tip daripada pelanggan<small>${H.tip > 0 ? 'Sebab anda layan baik dan laju' : 'Layan baik dan laju untuk dapat tip'}</small></span><b>${rm(H.tip)}</b><span>Sewa tapak, dah dibayar</span><b>−${rm(w.sewa)}</b>${gaji ? `<span>Gaji pekerja, dah dibayar</span><b>−${rm(gaji)}</b>` : ''}${H.tambahKos ? `<span>Bahan ditambah, dah dibayar</span><b>−${rm(H.tambahKos)}</b>` : ''}${basi.map(([id, q, k]) => `<span>${D[id].nama} basi, ${q} ${D[id].unit}</span><b>rugi ${rm(k)}</b>`).join('')}${H.hangus ? `<span>Masakan hangus</span><b>${H.hangus}</b>` : ''}${mak ? `<span>Mak hulur modal tambahan</span><b>${rm(mak)}</b>` : ''}${bayar ? `<span>Bayar hutang Mak${S.hutang ? `, tinggal ${ringkas(S.hutang)}` : ', dah selesai'}</span><b>−${rm(bayar)}</b>` : ''}<span class="j">Duit di tangan</span><b class="j" id="tutupW">${rm(S.wang)}</b></div><div class="beli" id="bankT" style="margin-top:12px"></div></section>
  ${LP.length ? `<section class="d"><h3>Pekerja malam ini</h3><div class="beli">${LP.join('')}</div></section>` : ''}
  <section class="d"><h3 id="tutupB">${b} bintang, ${pangkat().toLowerCase()}</h3>${kom.length ? `<ul class="ulas">${kom.map(([i, t]) => `<li><img src="${ikon['o:' + i]}" alt=""><span><b>${A.PELAKON[i].nama}</b><br>${t}</span></li>`).join('')}</ul>` : ''}</section>
  <section class="d"><div class="senarai">${kongsi ? '<button class="btn" id="bKongsi">Kongsi gambar gerai</button>' : ''}<button class="btn p" id="keUtamaT">Menu: tukar jualan</button></div></section>
  <div class="kaki"><div class="d"><div><span>Esok</span><b>Hari ${S.hari}</b></div><button class="btn" id="esok">Buka buku kira-kira</button></div></div></div>`;
  $('tutup').querySelectorAll('[data-bn]').forEach(b => b.onclick = () => bagiBonus(b)); $('tutup').querySelectorAll('[data-p]').forEach(b => b.onclick = () => tekanPecat(b, () => { const k = b.dataset.p, kad = b.parentNode, t = document.createElement('div'); t.innerHTML = kadPekerja(mukaPekerja(k), siapa(k).nama, `Calon baru, gaji ${ringkas(gajiK(k))} sehari. Mula kerja esok`, `<button class="btn" ${S.wang < gajiK(k) || !bolehUpah(k) ? 'disabled' : ''}>Upah</button>`); const q = t.firstChild, u = q.querySelector('button'); kad.replaceWith(q); u.onclick = () => { if (!upah(k)) return; simpan(); const o = document.createElement('span'); o.className = 'ok'; o.textContent = 'Mula esok'; u.replaceWith(o); }; })); lukisBankT(); if (kongsi) $('bKongsi').onclick = () => { bunyi.pop(); kongsi.buka('gerai'); }; $('esok').onclick = () => tunjuk('urus'); $('keUtamaT').onclick = () => keMenu(); tunjuk('tutup');
}

/* ---------- skrin ---------- */
function tunjuk(l) { layar = l; $('hiasP').hidden = l !== 'hias'; $('radioB').hidden = l !== 'niaga' || !S.radio; for (const k of ['tajuk', 'urus', 'tutup']) $(k).hidden = k !== l; $('hud').hidden = l !== 'niaga'; $('henti').hidden = true; if (l === 'urus') { notaJ = ''; lukisUrus(); $('urus').scrollTop = 0; } if (l === 'tajuk') { lukisTajuk(); pusat = 0; susunTetamu(); } if (l === 'tutup') $('tutup').scrollTop = 0; radio.segerak(); if (l !== 'niaga') { ajakMuat(); semakVersi(); } JN.bila(l); }
const ikJ = id => ikon[id + ':' + D[id].ikon];
const ikonB = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 52"><rect x="7" y="3" width="42" height="47" rx="6" fill="#0b5557"/><rect x="12" y="8" width="32" height="15" rx="2.500" fill="#e9f5f0"/><path d="M17 13h13M17 18h8" stroke="#0b5557" stroke-width="2.500" stroke-linecap="round"/><rect x="12" y="27" width="32" height="4.500" rx="2" fill="#04191a"/><rect x="17" y="29" width="22" height="13" rx="1.500" fill="#dcf3ef" stroke="#2f9a8f" stroke-width="2"/><circle cx="28" cy="35.500" r="3" fill="#2f9a8f"/><path d="M12 46h32" stroke="#ffd21f" stroke-width="3" stroke-linecap="round"/></svg>');
const lukisSuis = () => { const m = S.bunyi; $('suis').setAttribute('aria-pressed', m); $('suis').setAttribute('aria-label', m ? 'Matikan bunyi' : 'Hidupkan bunyi'); $('suis').classList.toggle('mati', !m); };
$('suis').onclick = () => { S.bunyi = !S.bunyi; bunyi.mula(); bunyi.suis(); simpan(); lukisSuis(); radio.segerak(); };
const GKIRA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 26" aria-hidden="true"><rect x="3" y="1.5" width="18" height="23" rx="3.5" fill="#26262e"/><rect x="6" y="4.5" width="12" height="5" rx="1.2" fill="#cfe3b8"/><path d="M7 13h2.4M10.8 13h2.4M14.6 13H17M7 17h2.4M10.8 17h2.4M14.6 17H17M7 21h2.4M10.8 21h2.4" stroke="#fff" stroke-width="2.4"/><path d="M14.6 21H17" stroke="#ff8a1f" stroke-width="2.4"/></svg>';
/* BERITA: apa yang baru dalam versi ini. Tukar VERSI_GAME (tarikh) dan senarai ini setiap kali ada update.
   Pemain lama nampak sekali sahaja. Pemain baru tak nampak, sebab semuanya memang baru bagi mereka. */
const ADA_AKAUN = !window.claude && /(^|\.)github\.io$|^localhost$/.test(location.hostname);
const IKON_KAD = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="8" y="4" width="32" height="40" rx="5" fill="#fff" stroke="#0f5f5c" stroke-width="3"/><path d="M8 13V9a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v4z" fill="#d8322b"/><rect x="13" y="17" width="22" height="14" rx="2" fill="#7fc4e4"/><path d="M13 31l7-8 5 5 3-3 7 6z" fill="#17835a"/><path d="M14 37h20" stroke="#ffd21f" stroke-width="4" stroke-linecap="round"/></svg>');
const VERSI_GAME = '2027-01-01', BERITA = {
  tarikh: '1 Januari 2027', ucap: ['Selamat Tahun Baru 2027!', 'Terima kasih kerana terus berniaga di Jom Niaga. Semoga tahun ini gerai anda makin laris! Sebagai hadiah, setiap pemain dapat RM10,000 dalam bank, ditambah empat jualan baru pilihan anda sendiri.'], isi: [
    [() => ikJ('takoyaki'), 'Empat jualan baru', 'Takoyaki, Dessert cup, Rojak buah dan Roti John, hasil undian di Threads. Senarai jualan di menu utama kini boleh dileret ke tepi.'],
    [() => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 56"><rect x="6" y="12" width="46" height="32" rx="10" fill="#17835a"/><path d="M19 28h20M29 18v20" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>'), 'Tawar topping', 'Tekan butang hijau pada tiket pelanggan untuk tawar tambahan seperti cheese atau saiz besar. Kalau dia setuju, harga naik. Kalau ada pekerja, dia tolong tawar sendiri.'],
    [() => 'data:image/svg+xml,' + encodeURIComponent(RIDER.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')), 'Tempahan online', 'Telefon berbunyi bila ada tempahan. Masak dulu sementara rider dalam perjalanan, dan dapat bonus RM2 untuk setiap tempahan.']],
};
/* hadiah tahun baru: sekali untuk setiap pemain, masuk bank. Tanda disimpan dalam rekod jualan (bukan P) supaya ikut naik ke akaun dan tak boleh dituntut dua kali dari telefon lain */
const HADIAH = { n: 10000, akhir: Date.UTC(2027, 1, 1) - 8 * 36e5 }, masaHadiah = () => Date.now() < HADIAH.akhir, dahHadiah = () => !!P.hadiah27 || semuaR().some(q => q.hadiah27);
/* hadiah berganda: pemain yang main dalam dua browser sebelum log masuk dapat hadiah dalam dua rekod. Bila rekod digabung, kekalkan yang paling awal, tarik balik yang lain dari bank */
function batalGanda() {
  const L = semuaR().filter(q => q.hadiah27 === 1); if (L.length < 2) return; P.hadiah27 = 1;
  const bila = q => { const x = (q.bankLog || []).find(x => x.k === 'hadiah'); return x ? x.w : Infinity; }; L.sort((a, b) => bila(a) - bila(b));
  for (const q of L.slice(1)) { q.hadiah27 = 2; const n = Math.min(HADIAH.n, jumBank()); if (n > 0 && ambilBank(n)) q.bankLog = [{ k: 'batal', n, w: Date.now() }, ...(q.bankLog || [])].slice(0, 12); }
  simpan();
}
function beriHadiah() {
  if (N || !masaHadiah() || dahHadiah()) return false; const q = S.mula ? S : P.niaga[IDS.find(i => P.niaga[i])]; if (!q) return false;
  q.bank = sen((+q.bank || 0) + HADIAH.n); q.hadiah27 = 1; P.hadiah27 = 1; q.bankLog = [{ k: 'hadiah', n: HADIAH.n, w: Date.now() }, ...(q.bankLog || [])].slice(0, 12); simpan(); return true;
}
const kotak = $('henti').cloneNode(false); kotak.id = 'berita'; kotak.hidden = true; kotak.style.zIndex = 20; kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-modal', 'true'); $('henti').after(kotak);
{ const g = document.createElement('style'); g.textContent = '#berita>div{grid-template-columns:1fr;max-height:100%;overflow-y:auto}#berita ul{list-style:none;margin:0;padding:0;display:grid;gap:12px;text-align:left}#berita li{display:grid;grid-template-columns:58px 1fr;gap:12px;align-items:center}#berita img{width:58px;height:56px;object-fit:contain}#berita b{display:block;font:400 19px/1.15 var(--fon)}#berita span{font:700 15px/1.35 Nunito,sans-serif;color:#6a5c4a}@media(max-height:520px){#berita ul{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}#berita li{grid-template-columns:36px 1fr;gap:8px;align-items:start}#berita img{width:36px;height:36px}#berita b{font-size:16px}#berita span{font-size:14px;line-height:1.3}}#berita .btn{position:sticky;bottom:0}#berita .ucap{margin:0 0 14px;padding:14px 14px 13px;border-radius:14px;background:radial-gradient(circle at 10px 10px,#ffd21f 0 3px,transparent 4px),radial-gradient(circle at calc(100% - 10px) 12px,#ff7aa8 0 3px,transparent 4px),radial-gradient(circle at calc(100% - 12px) calc(100% - 10px),#5ab8ff 0 3px,transparent 4px),radial-gradient(circle at 12px calc(100% - 10px),#5ad07a 0 3px,transparent 4px),linear-gradient(135deg,#1b2a6b,#5a1f6e);color:#fff;text-align:center}#berita .ucap b{font-size:23px;color:#ffd21f}#berita .ucap span{display:block;margin-top:6px;color:#fff;font-size:14px}#berita .ucap .hd{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;padding:8px 10px;border-radius:10px;background:#ffd21f;color:#3a1f00;font:900 15px/1.2 Nunito,sans-serif;font-style:normal}#berita .ucap .hd svg{flex:none}@media(max-height:520px){#berita .ucap{padding:10px 12px;margin-bottom:10px}#berita .ucap b{font-size:19px}#berita .ucap span{font-size:13px}}'; document.head.append(g); }
function tunjukBerita() {
  const dapat = beriHadiah(), hd = dapat ? `RM10,000 dah masuk ke akaun bank anda!` : dahHadiah() ? 'Hadiah RM10,000 dah diterima. Terima kasih!' : masaHadiah() ? 'Mula berniaga untuk terima hadiah RM10,000' : ''; if (dapat) bunyi.menang();
  kotak.innerHTML = `<div><h2>Apa yang baru</h2><p>Update ${BERITA.tarikh}</p>${BERITA.ucap ? `<div class="ucap"><b>${BERITA.ucap[0]}</b><span>${BERITA.ucap[1]}</span>${hd ? `<em class="hd">${GHADIAH}${hd}</em>` : ''}</div>` : ''}<ul>${BERITA.isi.map(([i, t, k]) => `<li><img src="${(typeof i === 'function' ? i() : ikon[i]) || ''}" alt=""><div><b>${t}</b><span>${k}</span></div></li>`).join('')}</ul><button class="btn m">Okey</button></div>`;
  kotak.hidden = false; const b = kotak.querySelector('button'); b.onclick = () => { bunyi.pop(); kotak.hidden = true; if (dapat && layar === 'tajuk') lukisTajuk(); }; b.focus({ preventScroll: true });
}
const GHADIAH = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="#e5322d"/><rect x="2" y="6" width="20" height="5" rx="1.5" fill="#ff5a4a"/><rect x="10.5" y="6" width="3" height="15" fill="#fff3c4"/><path d="M12 6C9 1 5 3 8 6M12 6c3-5 7-3 4 0" fill="none" stroke="#fff3c4" stroke-width="2"/></svg>';
function berita() { if (P.dibaca === VERSI_GAME) return; const lama = Object.keys(P.niaga).length > 0; P.dibaca = VERSI_GAME; simpan(); if (lama) tunjukBerita(); }
/* game yang dibiarkan terbuka: semak kalau versi lebih baru dah dimuat naik. Tak pernah ganggu semasa berniaga */
let semakT = Date.now(), adaBaru = false, tangguh = false;
async function semakVersi() {
  if (window.claude || adaBaru || Date.now() - semakT < 6e5 || !navigator.onLine) return; semakT = Date.now();
  try { const m = /VERSI_GAME = '([^']+)'/.exec(await (await fetch('game.js', { cache: 'no-cache' })).text()); if (m && m[1] > VERSI_GAME) { adaBaru = true; ajakMuat(); } } catch (e) { }
}
function ajakMuat() {
  if (!adaBaru || tangguh || !kotak.hidden || !$('muat').hidden || !['tajuk', 'urus', 'tutup'].includes(layar)) return;
  kotak.innerHTML = '<div><h2>Ada update baru</h2><p>Muat semula untuk main versi terbaru. Rekod anda selamat.</p><button class="btn m">Muat semula</button><button class="btn p">Nanti</button></div>'; kotak.hidden = false;
  const [a, b] = kotak.querySelectorAll('button'); a.onclick = () => { simpan(); location.reload(); }; b.onclick = () => { tangguh = true; kotak.hidden = true; }; a.focus({ preventScroll: true });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) semakVersi(); });
/* JN: pintu untuk akaun.js (simpan rekod ke akaun). Game berjalan seperti biasa kalau fail itu tiada */
const rekodSah = q => q && typeof q === 'object' && q.hari >= 1 && Number.isFinite(q.wang) && Array.isArray(q.milik) && q.milik.length && q.milik.every(i => D[i]);
window.JN = {
  bila() { }, lukisT() { }, sibuk: () => !!N || !['tajuk', 'urus', 'tutup'].includes(layar), ambil: () => { simpan(); return P.niaga; }, aktif: () => P.aktif, nama: i => D[i] ? D[i].nama : i,
  /* ganti rekod dengan yang dari akaun. Tak dibuat semasa berniaga: pulangkan false, dan akaun.js cuba lagi kemudian */
  guna(n, a) {
    if (JN.sibuk()) return false; P.tetapan = tetapanS(); P.niaga = {}; for (const i of IDS) if (rekodSah(n[i])) P.niaga[i] = n[i]; if (D[a]) P.aktif = a;
    if (!P.niaga[P.aktif]) P.aktif = IDS.find(i => P.niaga[i]) || P.aktif; bukaNiaga(P.aktif); batalGanda(); simpan(); idx = 0; binaGerai(S.milik); setLatar(); tunjuk('tajuk'); return true;
  },
};
/* senarai jualan di menu utama: boleh leret ke tepi bila tak muat. Simpan kedudukan leret bila dilukis semula, dan pastikan jualan terpilih nampak */
const BARU_J = ['takoyaki', 'dessert', 'rojak', 'rotijohn'];
function susunPilih(sl) {
  const g = $('pilih').querySelector('.grid6'); if (!g) return; const tepi = () => { const m = g.scrollWidth - g.clientWidth; g.classList.toggle('hujung', m > 4 && g.scrollLeft >= m - 4); g.classList.toggle('tengah', m > 4 && g.scrollLeft > 4 && g.scrollLeft < m - 4); };
  if (sl != null) g.scrollLeft = sl; const b = g.querySelector('.a'); if (b && g.scrollWidth > g.clientWidth) { const a = b.offsetLeft - g.offsetLeft, z = a + b.offsetWidth; if (sl == null || a < g.scrollLeft || z > g.scrollLeft + g.clientWidth) g.scrollLeft = sl == null ? a - (g.clientWidth - b.offsetWidth) / 2 : a < g.scrollLeft ? a - 4 : z - g.clientWidth + 4; }
  g.onscroll = tepi; tepi();
}
function lukisTajuk() {
  const id = P.aktif, ada = !!P.niaga[id], n = Object.keys(P.niaga).length, g0 = $('pilih').querySelector('.grid6'), sl = g0 ? g0.scrollLeft : null;
  $('pilih').innerHTML = `<h2>${n ? 'Pilih jualan' : 'Pilih jualan pertama anda'}</h2><div class="grid6">${IDS.map(i => { const q = P.niaga[i]; return `<button data-j="${i}" class="${i === id ? 'a' : ''}" aria-pressed="${i === id}">${!q && BARU_J.includes(i) ? '<em class="baru">Baru</em>' : ''}<img src="${ikJ(i)}" alt="">${D[i].nama}<small>${q ? `Hari ${q.hari}` : 'Belum mula'}</small></button>`; }).join('')}</div><span class="leret">Leret ke tepi untuk lihat semua ${IDS.length} jualan</span>
  <p>${ada ? `${namaKedai(S.milik)}: ${rm(S.wang)} di tangan, ${jumBank() ? `${rm(jumBank())} dalam bank, ` : ''}${bintang().toFixed(1)} bintang, ${pangkat().toLowerCase()}` : `${D[id].nama}: ${D[id].ket.toLowerCase()}. Modal permulaan ${rm(100)}`}</p>
  <div class="${n ? 'dua' : 'satu'}">${n ? '<button class="btn p" id="bRekod">Rekod jualan</button>' : ''}<button class="btn" id="mula">${ada ? 'Sambung' : 'Mula berniaga'}</button></div><div id="akaunT"></div>${ada ? `<button class="pautan" id="semula">Mula semula ${D[id].nama.toLowerCase()} dari hari pertama</button>` : ''}${n ? '<button class="pautan" id="bBaru">Apa yang baru</button>' : ''}${ADA_AKAUN ? '<a class="pautan" href="tentang.html" style="display:inline-grid;place-items:center;padding:0 12px">Tentang &amp; Privasi</a><a class="pautan" href="https://www.threads.com/@8ballpicto" target="_blank" rel="noopener" style="display:inline-grid;place-items:center;padding:0 12px">Threads @8ballpicto</a>' : ''}`; JN.lukisT();
  setTimeout(() => { if (layar === 'tajuk' && kotak.hidden && !N && P.dibaca === VERSI_GAME && masaHadiah() && !dahHadiah() && (S.mula || Object.keys(P.niaga).length)) tunjukBerita(); }, 400);
  susunPilih(sl); if (n) $('bBaru').onclick = () => { bunyi.pop(); tunjukBerita(); }; lukisSuis(); $('pilih').querySelectorAll('[data-j]').forEach(b => b.onclick = () => { bunyi.pop(); if (S.mula) simpan(); bukaNiaga(b.dataset.j); idx = 0; binaGerai(S.milik); setLatar(); lukisTajuk(); });
  $('mula').onclick = () => { bunyi.mula(); S.mula = 1; simpan(); tunjuk('urus'); }; if (n) $('bRekod').onclick = lukisRekod;
  let y = 0; if (ada) $('semula').onclick = e => { if (!y++) return e.target.textContent = `Rekod ${D[id].nama.toLowerCase()} akan dipadam. Tekan sekali lagi`; P.tetapan = tetapanS(); const bL = P.niaga[id] || {}; delete P.niaga[id]; bukaNiaga(id); if (bL.hadiah27) { S.hadiah27 = bL.hadiah27; S.mula = 1; P.hadiah27 = 1; } if (bL.bank > 0) { S.bank = bL.bank; S.bankLog = bL.bankLog || []; S.guna = bL.guna || {}; S.mula = 1; } if (Object.keys(bL.impian || {}).length) { S.impian = bL.impian; S.mula = 1; } if (Object.keys(bL.rumah || {}).length) { S.rumah = bL.rumah; S.mula = 1; } /* duit dalam bank, rumah dan kahwin kekal */ simpan(); binaGerai([id]); setLatar(); lukisTajuk(); };
}
function lukisRekod() {
  const L = IDS.filter(i => P.niaga[i]), jum = L.reduce((a, i) => a + P.niaga[i].jumlah, 0);
  $('tutup').innerHTML = `<div class="buku"><header><div class="d"><h2>Rekod jualan</h2><p>${L.length} daripada ${IDS.length} jualan dah dibuka. Jumlah semua jualan ${rm(jum)}.${jumBank() ? ` Dalam bank ${rm(jumBank())}.` : ''}</p></div></header>
  <section class="d"><div class="stok">${L.map(i => { const q = P.niaga[i], h = (q.sejarah || []).slice(-7), mx = Math.max(1, ...h.map(x => x.j)), pg = PANGKAT.filter(x => q.jumlah >= x[0]).pop()[1], w = KP.filter(k => (q.pekerja || {})[k]).map(k => calonKe(k, q.pekerja[k].c || 0).nama); return `<article class="rk"><img src="${ikJ(i)}" alt=""><div><h4>${D[i].nama}</h4><small>${pg}, ${had(1 + q.rep / 25, 1, 5).toFixed(1)} bintang${w.length ? `. Pekerja: ${w.join(', ')}` : ''}${q.milik.length > 1 ? `. Jual ${q.milik.map(x => D[x].pendek.toLowerCase()).join(', ')}` : ''}</small></div>
    <dl><div><dt>Jumlah jualan</dt><dd>${rm(q.jumlah)}</dd></div><div><dt>Malam terbaik</dt><dd>${rm(q.rekod)}</dd></div><div><dt>Pelanggan</dt><dd>${q.layan}</dd></div><div><dt>Duit di tangan</dt><dd>${rm(q.wang)}</dd></div></dl>
    ${h.length ? `<div class="bar">${h.map(x => `<span><b>${Math.round(x.j)}</b><i style="height:${Math.max(3, x.j / mx * 56)}px"></i><em>H${x.h}</em></span>`).join('')}</div><small class="nb">Jualan setiap malam dalam RM</small>` : '<small class="nb">Jualan setiap malam akan muncul di sini selepas gerai ditutup.</small>'}
    <button class="btn" data-sb="${i}">Sambung, hari ${q.hari}</button></article>`; }).join('')}</div></section>
  <div class="kaki"><div class="d"><div><span>Semua jualan</span><b>${rm(jum)}</b></div><button class="btn" id="balik">Menu utama</button></div></div></div>`;
  $('balik').onclick = () => tunjuk('tajuk'); $('tutup').querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { bunyi.mula(); bukaNiaga(b.dataset.sb); simpan(); idx = 0; binaGerai(S.milik); setLatar(); tunjuk('urus'); }); tunjuk('tutup');
}
/* ---------- bank: satu akaun untuk semua jualan ----------
   Duit disimpan dalam rekod jualan yang memasukkannya (S.bank), jadi ia ikut naik ke akaun pemain bersama rekod itu.
   Baki yang ditunjuk ialah jumlah semua rekod. Keluar dan belanja ambil dari rekod yang dibuka dulu, kemudian rekod lain */
const sen = n => Math.round(n * 100) / 100, semuaR = () => { const L = IDS.map(i => P.niaga[i]).filter(Boolean); return S.mula ? [S, ...L.filter(q => q !== P.niaga[P.aktif])] : L; }, jumBank = () => sen(semuaR().reduce((a, q) => a + (+q.bank || 0), 0));
const catatB = (k, n) => { S.bankLog = [{ k, n, w: Date.now() }, ...(S.bankLog || [])].slice(0, 12); };
function ambilBank(n) { if (!(n > 0) || n > jumBank() + 1e-6) return false; let b = n; for (const q of semuaR()) { const x = Math.min(b, +q.bank || 0); q.bank = sen((+q.bank || 0) - x); b = sen(b - x); if (b <= 0) break; } return true; }
let bankKe = 'urus';
/* kalau atm.js tiada, game tetap jalan tanpa bank */
const adaATM = typeof ATM === 'function', namaI = (n) => Object.assign([n, '', ''], { sorok: 1 }), bank = !adaATM ? { GUNA: {}, sesuai() { }, kemas() { } } : ATM({
  impian: { kampung: namaI('Rumah kampung'), teres: namaI('Rumah teres'), banglo: namaI('Banglo'), ringkas: namaI('Nikah ringkas'), kenduri: namaI('Kenduri besar') },
  tunai: () => S.wang, baki: jumBank,
  tutup(k, n) { simpan(); sesuai(); if (bankKe === 'impian') { const q = impian.cari(k), j = q ? q[0] : impianJ; bukaImpian(j, k); if (q && n > 0) tanyaImpian(k, Math.min(n, impian.baki(k), Math.floor(S.wang + 1e-6))); return; } if (bankKe === 'tutup') { tunjuk('tutup'); const e = $('tutupW'); if (e) e.textContent = rm(S.wang); lukisBankT(); return; } tunjuk('urus'); $(k ? 'bhgGuna' : 'bhgBank').scrollIntoView({ block: 'center' }); if (k && n > 0) tanyaBayar(k, Math.min(n, Math.floor(S.wang + 1e-6))); },
  simpan(n) { n = Math.min(n, S.wang); if (n <= 0) return false; S.wang = sen(S.wang - n); S.bank = sen((S.bank || 0) + n); catatB('simpan', n); simpan(); return true; },
  keluar(n) { if (!ambilBank(n)) return false; S.wang = sen(S.wang + n); catatB('keluar', n); simpan(); return true; },
  penyata: () => ({ log: semuaR().flatMap(q => q.bankLog || []).filter(x => x.k === 'simpan' || x.k === 'keluar' || x.k === 'hadiah' || x.k === 'batal').sort((a, b) => b.w - a.w).slice(0, 15) }),
  bunyi: { kunci: () => bunyi.kunciATM(), kad: () => bunyi.kadATM(), pintu: () => bunyi.pintuATM(), kira: n => bunyi.kiraATM(n), kertas: () => bunyi.resitATM(), ok: () => bunyi.okATM(), salah: () => bunyi.marah(), duit: () => bunyi.nota(), menang: () => bunyi.menang() },
});
/* urusan di luar mesin ATM: pilih urusan, keluarkan tunai di ATM ikut jumlah yang dia nak, kemudian bayar guna tunai itu */
const jumGuna = k => sen(semuaR().reduce((a, q) => a + (+(q.guna || {})[k] || 0), 0));
function tanyaBayar(k, n) {
  if (!(n > 0)) return; const [nama, gb, ayat] = bank.GUNA[k];
  kotak.innerHTML = `<div class="by"><i>${gb}</i><h2>${nama}</h2><p>${ringkas(n)} dah ada di tangan anda.</p><button class="btn m">Bayar ${ringkas(n)}</button><button class="btn p">Nanti dulu</button></div>`; kotak.hidden = false;
  const [a, b] = kotak.querySelectorAll('button'); a.focus({ preventScroll: true }); b.onclick = () => { bunyi.pop(); kotak.hidden = true; };
  a.onclick = () => {
    if (S.wang + 1e-6 < n) return kotak.hidden = true; S.wang = sen(S.wang - n); S.guna = Object.assign({}, S.guna, { [k]: sen(((S.guna || {})[k] || 0) + n) }); simpan(); bunyi.menang(); lukisUrus();
    kotak.innerHTML = `<div class="by"><i class="ok">${gb}</i><h2>${ayat}</h2><p>${ringkas(n)} dah dibayar. Jumlah ${nama} setakat ini ${ringkas(jumGuna(k))}.</p><button class="btn m">Okey</button></div>`; const o = kotak.querySelector('button'); o.onclick = () => { bunyi.pop(); kotak.hidden = true; }; o.focus({ preventScroll: true });
  };
}
{ const g = document.createElement('style'); g.textContent = '.beli.im{margin-bottom:12px}.gd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media(min-width:720px){.gd{grid-template-columns:repeat(8,minmax(0,1fr))}}.gd button{background:#fff;border:3px solid var(--garis);border-radius:14px;padding:9px 3px;min-height:92px;display:grid;justify-items:center;align-content:center;gap:4px;font:800 14px/1.15 Nunito,sans-serif}.gd button:disabled{color:#7d7264;background:#f4ecdc}.gd svg{width:28px;height:28px;color:#0b5557}.gd button:disabled svg{color:#8d8474}.gd small{font:800 12px/1.1 Nunito,sans-serif;color:var(--hijau)}#berita .by{justify-items:stretch}#berita .by i{justify-self:center;width:78px;height:78px;border-radius:50%;background:#0b5557;color:#fff;display:grid;place-items:center}#berita .by i.ok{background:var(--hijau)}#berita .by i svg{width:42px;height:42px}#berita .by h2{font-size:26px}@media(max-height:520px){#berita .by i{width:52px;height:52px}#berita .by i svg{width:28px;height:28px}}'; document.head.append(g); }
/* ---------- impian: beli rumah dan nak kahwin (impian.js) ----------
   Jumlah dibayar disimpan dalam rekod jualan yang membayarnya (S.impian), dan dikira merentas semua rekod macam baki bank */
const jumImpian = k => sen(semuaR().reduce((a, q) => a + (+(q.impian || {})[k] || 0), 0));
let impianJ = 'rumah';
const adaImpian = adaATM && typeof IMPIAN === 'function', impian = !adaImpian ? null : IMPIAN({
  bayaran: jumImpian, adaBaki: () => jumBank() >= 1, keATM(k, had) { impian.sorok(); bukaBank(k, had); },
  tutup() { tunjuk('urus'); sesuai(); $('bhgGuna').scrollIntoView({ block: 'center' }); },
  tahniah(k, q) { const [j] = impian.cari(k); kotak.innerHTML = `<div class="by"><i class="ok">${IKON_IMP[j]}</i><h2>Tahniah, taukeh!</h2><p>${q[3]}</p><button class="btn m">${j === 'rumah' ? 'Tengok rumah' : 'Tengok majlis'}</button></div>`; kotak.hidden = false; const b = kotak.querySelector('button'); b.onclick = () => { bunyi.pop(); kotak.hidden = true; }; b.focus({ preventScroll: true }); },
  bolehMasuk: k => adaRumah && rumah.ada(k), masuk: k => masukRumah(k),
  bunyi: { pop: () => bunyi.pop(), menang: () => bunyi.menang(), bina: n => bunyi.bina(n) },
});
const IKON_IMP = { rumah: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8M5.500 9.500V21h13V9.500M10 21v-6h4v6"/></svg>', kahwin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.500" cy="15" r="5.500"/><circle cx="15.500" cy="15" r="5.500"/><path d="M6.500 6L8.500 3.500 10.500 6 8.500 8.500z"/></svg>' };
function bukaImpian(j, k) { if (N || !S.mula || !adaImpian) return; impianJ = j; if (!impian.sc.environment) impian.sc.environment = pentas.environment; tunjuk('impian'); impian.mula(j, k); sesuai(); }
function tanyaImpian(k, n) {
  if (!(n > 0)) return; const [j, q] = impian.cari(k), dari = impian.dibayar(k);
  kotak.innerHTML = `<div class="by"><i>${IKON_IMP[j]}</i><h2>${q[0]}</h2><p>${bank.bulat(n)} dah ada di tangan anda. ${n >= impian.baki(k) ? 'Ini bayaran terakhir!' : `Lepas ini tinggal ${bank.bulat(impian.baki(k) - n)}.`}</p><button class="btn m">Bayar ${bank.bulat(n)}</button><button class="btn p">Nanti dulu</button></div>`; kotak.hidden = false;
  const [a, b] = kotak.querySelectorAll('button'); a.focus({ preventScroll: true }); b.onclick = () => { bunyi.pop(); kotak.hidden = true; };
  a.onclick = () => { kotak.hidden = true; if (S.wang + 1e-6 < n) return; S.wang = sen(S.wang - n); S.impian = Object.assign({}, S.impian, { [k]: sen(((S.impian || {})[k] || 0) + n) }); simpan(); bunyi.duit(true); impian.naikkan(k, dari); };
}
/* ---------- dalam rumah (rumah.js) ----------
   Barang disimpan dalam rekod jualan yang dibuka masa membelinya: S.rumah[jenis] = { a: ['kerusi2', ...] dah dibeli, p: { kerusi: 2 } dipakai, w: masa }.
   Yang dah dibeli dikumpul dari semua rekod; susunan yang dipakai ikut perubahan paling baru */
const dataRumah = r => { const L = semuaR().map(q => (q.rumah || {})[r]).filter(Boolean), b = L.reduce((x, y) => !x || (y.w || 0) > (x.w || 0) ? y : x, null); return { a: [...new Set(L.flatMap(q => q.a || []))], p: b && b.p || {} }; };
const potret = (sk, km, w, h, png) => { const by = ren.shadowMap.enabled; if (png) ren.shadowMap.enabled = false; ren.setPixelRatio(1); ren.setSize(w, h, false); ren.render(sk, km); const u = png ? kanvas.toDataURL() : (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(kanvas, 0, 0); return c; })(); ren.shadowMap.enabled = by; sesuai(); return u; };
const adaRumah = adaImpian && typeof RUMAH === 'function', rumah = !adaRumah ? null : RUMAH({
  baki: jumBank, beli(n) { if (!ambilBank(n)) return false; simpan(); return true; }, data: dataRumah, potret, pantul(s) { const g = new T.PMREMGenerator(ren), e = g.fromScene(s, .05).texture; g.dispose(); return e; }, bolehEsc: () => kotak.hidden && $('kongsiP') ? $('kongsiP').hidden : true,
  catat(r, t, i, baru) { const d = dataRumah(r), a = ((S.rumah || {})[r] || {}).a || []; S.rumah = Object.assign({}, S.rumah, { [r]: { a: baru ? [...new Set([...a, t + i])] : a, p: Object.assign({}, d.p, { [t]: i }), w: Date.now() } }); simpan(); },
  tutup(r) { bukaImpian('rumah', r); }, kongsi(r) { if (!kongsi) return; rumahK = r; kongsi.buka('rumah'); }, bunyi: { pop: () => bunyi.pop(), menang: () => bunyi.menang() },
});
function masukRumah(r) { if (N || !adaRumah || !rumah.ada(r) || !impian.siap(r)) return; impian.sorok(); tunjuk('rumah'); rumah.mula(r); sesuai(); }
/* ---------- kad kongsi (kongsi.js) ---------- */
/* gambar gerai dari depan, tanpa tukar skrin yang pemain sedang tengok */
function fotoGerai(w, h) {
  const l = layar, k = [pentas.fog.near, pentas.fog.far], i0 = idx, c0 = [cuba, cubaW, tabH, hiasS, hiasS1]; layar = 'hias'; cuba = cubaW = ''; tabH = 'h'; hiasS = 0; pentas.fog.near = 26; pentas.fog.far = 90; for (const L of [depanK, orang, tetamu]) L.forEach(g => g.visible = false); latarK[S.tapak].rotation.y = tali.rotation.y = Math.PI;
  binaGerai(S.milik); pusat = xT(); susunTetamu(); for (let i = 0; i < 24; i++) kemas(.05); if (kam.view) kam.clearViewOffset(); kam.fov = 44; kam.aspect = w / h; const n = S.milik.length, Lb = n * JARAK + (n - 1) * CELAH, tg = 2 * Math.tan(kam.fov * Math.PI / 360), j = Math.max(3.5 / tg, (Lb + 2.1) / (tg * kam.aspect)), y = -.24, tz = -1.4; kam.position.set(xT() + Math.sin(y) * j, 1.95, tz - Math.cos(y) * j); kam.up.set(0, 1, 0); kam.lookAt(xT(), 1.5, tz); kam.updateProjectionMatrix(); /* latar gelap legap: kalau langit atau jalan tak sempat dilukis di sesetengah telefon, gambar jadi malam, bukan lut sinar */ const cw = ren.getClearColor(new T.Color()), ca = ren.getClearAlpha(); ren.setClearColor('#0d1a2b', 1); const u0 = potret(pentas, kam, w, h); ren.setClearColor(cw, ca); const u = document.createElement('canvas'); u.width = w; u.height = h; { const x = u.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1a2c'); g.addColorStop(.55, '#1d2b3a'); g.addColorStop(1, '#2b2d33'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.drawImage(u0, 0, 0); }
  layar = l; [cuba, cubaW, tabH, hiasS, hiasS1] = c0; [pentas.fog.near, pentas.fog.far] = k; for (const L of [depanK, orang]) L.forEach(g => g.visible = true); for (const q in latarK) latarK[q].rotation.y = 0; tali.rotation.y = 0; kamX = 0; pusat = 0; idx = i0; binaGerai(S.milik); susunTetamu(); if (kam.view) kam.clearViewOffset(); sesuai(); if (l !== 'rumah' && l !== 'impian' && l !== 'bank') { kam.position.set(0, kam.userData.y, kam.userData.z); kam.rotation.set(kam.userData.p, 0, 0, 'YXZ'); } return u;
}
let rumahK = 'kampung'; const rumahAda = () => ['banglo', 'teres', 'kampung'].find(r => adaRumah && rumah.ada(r) && impian.siap(r)), kongsi = typeof KONGSI !== 'function' ? null : KONGSI({
  adaRumah() { if (layar !== 'rumah') rumahK = rumahAda() || rumahK; return !!rumahAda(); }, nama: () => P.nama || '', simpanNama(n) { P.nama = n; simpan(); }, bunyi: { pop: () => bunyi.pop() },
  gambar(j, w, h) { if (j === 'rumah') return rumah.potretRumah(rumahK, w, h); return fotoGerai(w, h); },
  isi(j, n) {
    const jum = semuaR().reduce((a, q) => a + (+q.jumlah || 0), 0), rr = x => 'RM' + Math.round(x).toLocaleString('en-MY'), hr = Math.max(1, S.hari - (layar === 'tutup' ? 1 : 0)), a = S.sejarah[S.sejarah.length - 1];
    if (j === 'rumah') { const [b, c] = rumah.bil(rumahK); return { tajuk: `${rumah.RUANG[rumahK].nama} ${n || 'taukeh'}`, angka: [['Jumlah jualan', rr(jum)], ['Hari berniaga', hr], ['Perabot', `${b}/${c}`]], ayat: 'Jom tengok rumah saya dalam Jom Niaga! Hasil berniaga pasar malam.' }; }
    return { tajuk: n ? `Gerai ${n}` : namaKedai(S.milik), angka: [a && layar === 'tutup' ? ['Jualan malam ni', rr(a.j)] : ['Jumlah jualan', rr(S.jumlah)], ['Hari berniaga', hr], ['Bintang', bintang().toFixed(1)]], ayat: 'Ini gerai saya dalam Jom Niaga! Boleh kalahkan tak?' };
  },
});
const ikonImp = j => 'data:image/svg+xml,' + encodeURIComponent(IKON_IMP[j].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor', '#0b5557'));
const kadImpian = () => !adaImpian ? '' : `<div class="beli im">${Object.entries(impian.SENARAI).map(([j, J]) => { const K = Object.keys(J.p), dah = K.filter(impian.siap), jln = K.find(k => impian.dibayar(k) > 0 && !impian.siap(k)); return kadPekerja(ikonImp(j), J.nama, jln ? `${J.p[jln][0]}, ${impian.ringgit(impian.dibayar(jln))} daripada ${impian.ringgit(impian.harga(jln))}` : dah.length ? `Dah ada: ${dah.map(k => J.p[k][0].toLowerCase()).join(', ')}` : j === 'rumah' ? 'Pilih rumah kampung, teres atau banglo. Bayar sikit demi sikit' : 'Nikah ringkas atau kenduri besar. Kumpul duit sampai cukup', `<button class="btn" data-im="${j}">${jln ? 'Sambung' : dah.length ? 'Tengok' : 'Pilih'}</button>`); }).join('')}</div>`;
const bhgGuna = () => { if (!adaATM) return ''; const ada = jumBank() >= 1; return `<section class="d" id="bhgGuna"><h3>Guna duit</h3>${kadImpian()}<div class="gd">${Object.entries(bank.GUNA).filter(x => !x[1].sorok).map(([k, q]) => { const n = jumGuna(k); return `<button data-gn="${k}" ${ada ? '' : 'disabled'}>${q[1]}${q[0]}${n ? `<small>RM${Math.round(n).toLocaleString('en-MY')}</small>` : ''}</button>`; }).join('')}</div><p class="nota">${ada ? 'Pilih satu, kemudian keluarkan duit di ATM ikut jumlah yang anda nak.' : 'Simpan duit dalam bank dulu, baru boleh guna.'}</p></section>`; };
function bukaBank(k, hadT) { if (N || !S.mula) return; bankKe = layar === 'tutup' || layar === 'impian' ? layar : 'urus'; bunyi.mula(); bunyi.pop(); simpan(); tunjuk('bank'); if (!bank.sc.environment) bank.sc.environment = pentas.environment; bank.mula(typeof k === 'string' ? k : '', hadT); sesuai(); }
const kadBank = () => { const b = jumBank(); return kadPekerja(ikonB, `Baki RM${b.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, perluBank() ? 'Duit di tangan tak cukup untuk berniaga. Keluarkan dulu dari bank' : b > 0 ? 'Satu akaun untuk semua jualan. Masukkan atau keluarkan duit di ATM' : 'Simpan duit niaga di ATM. Satu akaun untuk semua jualan', '<button class="btn" data-bk="1">Pergi ATM</button>'); };
const lukisBankT = () => { const e = $('bankT'); if (e && adaATM) { e.innerHTML = kadBank(); e.querySelector('button').onclick = bukaBank; } };
/* tersekat: walaupun di tapak paling murah, duit tak cukup untuk beli stok paling sedikit atau bayar sewa.
   Mak pinjamkan modal supaya permainan tak pernah mati. Hutang dibayar sikit demi sikit bila gerai tutup */
const MODAL_MAK = 70, SEWA_MIN = Math.min(...TAPAK.map(t => t.sewa)), stokKecil = id => (id === 'kuih' ? 20 : 5) * D[id].kos;
const adaStok = () => S.milik.some(i => S.stok[i] > 0), mampuStok = sewa => S.milik.some(i => S.wang - sewa >= stokKecil(i)), sangkut = w => adaStok() ? w < SEWA_MIN : !S.milik.some(i => w - SEWA_MIN >= stokKecil(i));
/* duit dalam bank dikira juga: Mak hanya bagi pinjam kalau tunai dan bank memang tak cukup */
const tersekat = () => sangkut(S.wang + jumBank()), perluBank = () => adaATM && !tersekat() && sangkut(S.wang);
function pinjamMak() { if (!tersekat()) return; S.wang += MODAL_MAK; S.hutang = (S.hutang || 0) + MODAL_MAK; S.tapak = 'taman'; setLatar(); bunyi.menang(); }
/* jualan tambahan boleh dihentikan dan disambung semula tanpa bayar modal lagi (S.rehat). Jualan asal gerai kekal */
let notaJ = ''; const rehatJ = () => S.rehat || [], utama = () => S.milik.includes(P.aktif) ? P.aktif : S.milik[0];
function hentiJual(id) {
  if (id === utama() || !S.milik.includes(id) || S.milik.length < 2) return; const q = S.stok[id] || 0, balik = Math.round(q * D[id].kos * 100) / 100;
  S.milik = S.milik.filter(i => i !== id); S.rehat = rehatJ().filter(i => i !== id).concat(id); S.stok[id] = 0; S.wang = Math.round((S.wang + balik) * 100) / 100; notaJ = `${D[id].nama} dah dihentikan.${balik ? ` Baki stok dipulangkan ${rm(balik)}.` : ''}`; idx = 0; bunyi.pop(); binaGerai(S.milik);
}
function sambungJual(id) { if (!rehatJ().includes(id) || S.milik.length >= MAKS_JUAL) return; S.rehat = rehatJ().filter(i => i !== id); S.milik.push(id); S.stok[id] = S.stok[id] || 0; notaJ = `${D[id].nama} dijual semula. Jangan lupa beli stok.`; bunyi.menang(); binaGerai(S.milik); }
const barisGaji = k => { const n = gajiK(k); return `<div class="gj"><span>Gaji sehari<small>${n > GAJI_ASAL ? 'Lebih laju, jarang ponteng' : n >= 45 ? 'Semangat kerja tinggi' : n >= 35 ? 'Semangat sederhana' : 'Rendah, mudah ponteng'}</small></span><div class="lk"><button data-gj="${k}" data-d="-1" ${n <= GAJI_MIN ? 'disabled' : ''} aria-label="Kurangkan gaji ${siapa(k).nama}">−</button><output>RM${n}</output><button data-gj="${k}" data-d="1" ${n >= GAJI_MAKS ? 'disabled' : ''} aria-label="Naikkan gaji ${siapa(k).nama}">+</button></div></div>`; };
{ const g = document.createElement('style'); g.textContent = '.resit small{display:block;font:800 14px/1.3 Nunito,sans-serif;color:var(--hijau)}@media(max-width:374px){.sk .r.rs{grid-template-columns:1fr;gap:3px}.sk .r.rs .lk{justify-content:space-between}}.lk.st output{min-width:44px}.lk.st button.z{padding:0 9px;min-width:44px}.beli .gj{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:2px solid var(--garis);padding-top:8px;font:800 15px/1.25 Nunito,sans-serif}.beli .gj small{display:block}.beli .gj .lk,.beli .gj .lk button{flex:none}.beli .gj .lk output{min-width:58px}.pr{display:inline-block;padding:2px 7px;border-radius:6px;background:#efe4cf;color:#17171c;font-weight:900}.pr.r{background:#cfeedd;color:#0b5236}.pr.m{background:#fbd9d3;color:#8a1a12}'; document.head.append(g); }
function lukisUrus() {
  const y = $('urus').scrollTop, t = tapakAktif(), stokAda = adaStok(), bol = S.wang >= t.sewa, sk = tersekat(), sebab = stokAda ? 'Tak cukup sewa' : mampuStok(t.sewa) ? 'Beli stok dulu' : 'Pilih tapak lebih murah';
  $('urus').innerHTML = `<div class="buku"><header><div class="d kepala"><h2>${namaKedai(S.milik)}, hari&nbsp;${S.hari}</h2><button class="btn" id="keUtama">Menu</button><p>${pangkat()}, ${bintang().toFixed(1)} bintang. ${ramalan() ? 'Langit mendung, mungkin hujan malam ni.' : 'Cuaca baik malam ni.'}</p></div></header>
  ${sk || S.hutang ? `<section class="d"><h3>Pinjaman Mak</h3><div class="beli">${kadPekerja(ikon.mak, sk ? 'Duit tak cukup nak berniaga' : `Hutang ${rm(S.hutang)}`, sk ? `Mak boleh pinjamkan ${ringkas(MODAL_MAK)} buat modal. Bayar balik bila gerai dah untung.` : `Dibayar sendiri bila gerai tutup, selagi duit di tangan lebih ${ringkas(MODAL_MAK)}`, sk ? '<button class="btn" data-m="1">Pinjam</button>' : '')}</div></section>` : ''}
  ${perluBank() ? `<section class="d" id="bhgBank"><h3>RGB Bank</h3><div class="beli">${kadBank()}</div></section>` : ''}<section class="d"><h3>Stok dan harga</h3><div class="stok">${S.milik.map(id => { const d = D[id], n = id === 'kuih' ? 20 : 5, h = harga(id), r = h / d.harga; return `<div class="sk"><img src="${ikJ(id)}" alt=""><div><h4>${d.nama}</h4><small>${senaraiHarga(id)[0].toUpperCase() + senaraiHarga(id).slice(1)}${d.basi ? '. Baki basi esok' : ''}</small></div>
    <div class="r rs"><span>Stok, modal ${rm(d.kos)}/${d.unit}</span><div class="lk st"><button class="z" data-s="${id}" data-n="${-Math.min(n, S.stok[id] || 0)}" ${S.stok[id] > 0 ? '' : 'disabled'} aria-label="Pulangkan ${n} stok ${d.nama}">−${n}</button><output>${S.stok[id] || 0}</output><button class="z" data-s="${id}" data-n="${n}" ${S.wang - t.sewa < n * d.kos ? 'disabled' : ''}>+${n}</button><button class="z" data-s="${id}" data-n="${n * 4}" ${S.wang - t.sewa < n * 4 * d.kos ? 'disabled' : ''}>+${n * 4}</button></div></div>
    <div class="r"><span>Harga ${id === 'kuih' ? 'sebiji' : id === 'satay' ? '5 cucuk' : id === 'gunting' ? 'ayam lidi' : id === 'ckt' ? 'biasa' : D[id].hargaKet || 'asas'}<small>${r > 1.12 ? 'Mahal, pelanggan berkurang' : r < .9 ? 'Murah, ramai akan singgah' : 'Harga biasa pasar malam'}</small></span><div class="lk"><button data-h="${id}" data-d="-1" ${h <= d.julat[0] ? 'disabled' : ''} aria-label="Kurangkan harga">−</button><output>${rm(h)}</output><button data-h="${id}" data-d="1" ${h >= d.julat[1] ? 'disabled' : ''} aria-label="Naikkan harga">+</button></div></div></div>`; }).join('')}</div></section>
  <section class="d"><h3>Tapak malam ini</h3><div class="tapak">${TAPAK.map(p => `<button data-t="${p.id}" class="${p.id === S.tapak ? 'a' : ''}" aria-pressed="${p.id === S.tapak}" ${bintang() < p.bintang ? 'disabled' : ''}><b>${p.nama}</b>${bintang() < p.bintang ? `Buka bila cukup ${p.bintang} bintang` : `Sewa ${rm(p.sewa)}. ${p.ket}`}</button>`).join('')}</div></section>
  ${naikPenuh() || S.milik.length > 1 || rehatJ().length ? `<section class="d" id="tambahJ"><h3>Tambah atau henti jualan</h3>${notaJ ? `<p class="nota" style="margin:0 0 10px" role="status">${notaJ}</p>` : ''}<div class="beli">${S.milik.filter(i => i !== utama()).map(i => kadPekerja(ikJ(i), D[i].nama, 'Sedang dijual', `<button class="btn p" data-hj="${i}" aria-label="Berhenti jual ${D[i].nama}">Berhenti</button>`)).join('')}${rehatJ().map(i => kadPekerja(ikJ(i), D[i].nama, 'Dah dibeli. Boleh jual semula bila-bila masa', `<button class="btn" data-sj="${i}" aria-label="Jual semula ${D[i].nama}" ${S.milik.length >= MAKS_JUAL ? 'disabled' : ''}>Jual semula</button>`)).join('')}${naikPenuh() ? IDS.filter(i => !S.milik.includes(i) && !rehatJ().includes(i)).map(i => kadPekerja(ikJ(i), D[i].nama, D[i].ket, `<button class="btn" data-g="${i}" aria-label="Tambah ${D[i].nama}" ${S.milik.length >= MAKS_JUAL || S.wang < D[i].modal ? 'disabled' : ''}>RM${D[i].modal}</button>`)).join('') : ''}</div><p class="nota">${S.milik.length < MAKS_JUAL ? `Satu gerai boleh jual sampai ${MAKS_JUAL} jenis serentak.` : `Gerai dah penuh dengan ${MAKS_JUAL} jenis. Hentikan satu dulu kalau nak tukar.`} Bila berhenti, duit, rekod dan bintang kekal, baki stok dipulangkan jadi duit.</p>${S.milik.length > 1 ? '<p class="nota">Semasa berniaga, leret skrin atau tekan gambar makanan di bawah untuk tukar meja.</p>' : ''}</section>` : ''}
  ${perluBank() || !adaATM ? '' : `<section class="d" id="bhgBank"><h3>RGB Bank</h3><div class="beli">${kadBank()}</div></section>`}
  ${bhgGuna()}
  <section class="d" id="bhgHias"><h3>Hias kedai</h3><div class="beli">${kadPekerja(ikon['h:' + (Object.keys(HIAS).find(k => (S.hias || {})[k]) || 'tanglung')], tarikan() ? `Tarikan +${tarikan()}%` : 'Kedai belum dihias', tarikan() ? 'Lebih ramai orang singgah. Tengok kedai dari depan dan tambah hiasan' : 'Beli hiasan guna duit di tangan, dan tulis ayat sendiri di kain depan. Kedai cantik tarik lebih ramai pelanggan', '<button class="btn" data-hs="1">Hias kedai</button>')}</div></section>
  <section class="d"><h3>Pekerja</h3>${S.notaUpah ? `<p class="nota" style="margin:0 0 10px">Pekerja kini dibayar gaji harian. Upah lama ${rm(S.notaUpah)} dah dipulangkan.</p>` : ''}<div class="beli">${KP.filter(k => S.pekerja[k] || bolehUpah(k)).map(k => { const q = S.pekerja[k], o = siapa(k); return kadPekerja(mukaPekerja(k), o.nama, !q ? PEKERJA[k].ket : !bolehUpah(k) ? `Bercuti tanpa gaji, sebab gerai jual kurang daripada ${PEKERJA[k].min} jenis` : !q.malam && !q.ponteng ? 'Mula kerja malam ini' : `${q.malam > 1 ? `<strong class="pr ${jenisP(q)}">${PERANGAI[jenisP(q)].nama}${q.bonus ? ', dapat bonus' : ''}</strong> ` : ''}Datang ${q.malam} malam, tak datang ${q.ponteng} malam${q.j ? `. Malam lepas: ${q.akhir}` : ''}${q.tak ? `. Dia minta gaji ${ringkas(PERANGAI[jenisP(q)].harap)}` : ''}`, (q ? butangPecat(k) : `<button class="btn" data-w="${k}" ${S.wang < gajiK(k) ? 'disabled' : ''}>Upah</button>`) + (bolehUpah(k) ? barisGaji(k) : '')); }).join('')}</div><p class="nota">Gaji dibayar bila gerai tutup, dan hanya kalau dia datang. Pekerja rajin tak pernah main telefon. Perangai pekerja nampak selepas dua malam. Gaji rendah buat mereka lebih kerap ponteng, silap dan lambat, dan boleh berhenti. Pekerja yang kerja elok tanpa silap boleh diberi bonus bila gerai tutup, dan dia akan terus rajin. Pekerja juga tolong tawar topping kepada pelanggan.${S.milik.length < MAKS_JUAL ? ` Pekerja ${S.milik.length < 2 ? 'ketiga dan keempat' : 'keempat'} boleh diupah bila gerai jual ${S.milik.length < 2 ? 'dua dan tiga' : 'tiga'} jenis makanan.` : ''}</p></section>
  <section class="d"><h3>Naik taraf gerai</h3><div class="beli t">${Object.entries(NAIK).map(([k, [n, h, x]]) => `<div><span><b>${n}</b><small>${x}</small></span>${S.naik[k] ? '<span class="ok">Dah ada</span>' : `<button class="btn" data-u="${k}" ${S.wang < h ? 'disabled' : ''}>RM${h}</button>`}</div>`).join('')}</div>${naikPenuh() ? '' : `<p class="nota">Lengkapkan semua naik taraf (${bilNaik()} daripada ${Object.keys(NAIK).length}) untuk buka jualan kedua dan ketiga di gerai ini.</p>`}</section>
  <section class="d"><h3>Radio gerai</h3><div class="beli">${kadPekerja(ikon.radio, S.radio && S.siaran ? S.siaran.n.replace(/[<>&"]/g, '') : 'Radio', !bolehRadio ? 'Siaran langsung hanya boleh dimainkan di qiemx.github.io/jom-niaga' : S.radio ? S.siaran ? 'Radio terpasang di gerai' : 'Belum pilih siaran' : 'Pasang siaran radio Malaysia secara langsung. Pelanggan sabar 10% lebih lama', !bolehRadio ? '' : S.radio ? '<button class="btn" data-r="1">Pilih siaran</button>' : `<button class="btn" data-r="1" ${S.wang < HARGA_RADIO ? 'disabled' : ''}>RM${HARGA_RADIO}</button>`)}</div></section>
  <div class="kaki"><div class="d"><div><span>Duit di tangan</span><b>${rm(S.wang)}</b></div>${sk ? `<button class="btn" data-m="1">Pinjam ${ringkas(MODAL_MAK)} dari Mak</button>` : ''}${perluBank() ? '<button class="btn" data-bk="1">Pergi ATM</button>' : ''}<button class="btn" id="buka" ${sk || perluBank() ? 'hidden' : ''} ${stokAda && bol ? '' : 'disabled'}>${stokAda && bol ? 'Buka gerai' : sebab}</button></div></div></div>`;
  $('urus').scrollTop = y; $('keUtama').onclick = () => keMenu(); $('buka').onclick = () => { bunyi.mula(); simpan(); mulaNiaga(); };
}
$('urus').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; let ok = 1; if (d.hs) return bukaHias(); if (d.bk) return bukaBank(); if (d.gn) return bukaBank(d.gn); if (d.im) { bunyi.pop(); return bukaImpian(d.im); } if (d.r && S.radio) return bukaRadio(); if (d.p) return tekanPecat(b, () => { binaGerai(S.milik); lukisUrus(); });
  notaJ = ''; if (d.hj || d.sj) { d.hj ? hentiJual(d.hj) : sambungJual(d.sj); simpan(); lukisUrus(); return; }
  if (d.m) { pinjamMak(); simpan(); lukisUrus(); $('urus').scrollTop = 0; return; }
  if (d.s) { /* nombor negatif: pulangkan stok terlebih, duit balik ikut modal */ const q = Math.max(+d.n, -(S.stok[d.s] || 0)); S.wang = Math.round((S.wang - q * D[d.s].kos) * 100) / 100; S.stok[d.s] = (S.stok[d.s] || 0) + q; } else if (d.h) { const h = D[d.h].harga; S.harga[d.h] = had(Math.round((harga(d.h) + d.d * (h < 2 ? .1 : .5)) * 10) / 10, ...D[d.h].julat); } else if (d.gj) { (S.gaji = S.gaji || {})[d.gj] = had(gajiK(d.gj) + 5 * d.d, GAJI_MIN, GAJI_MAKS); } else if (d.t) { S.tapak = d.t; setLatar(); } else if (d.w) { ok = upah(d.w); if (ok) binaGerai(S.milik); } else if (d.r) { if (S.wang < HARGA_RADIO) return; S.wang -= HARGA_RADIO; S.radio = 1; bunyi.menang(); binaGerai(S.milik); setTimeout(bukaRadio, 250); } else if (d.g) { if (!naikPenuh() || S.milik.length >= MAKS_JUAL || S.milik.includes(d.g) || S.wang < D[d.g].modal) return; S.wang -= D[d.g].modal; S.milik.push(d.g); S.stok[d.g] = stokMula(d.g); bunyi.menang(); binaGerai(S.milik); } else if (d.u) { S.wang -= NAIK[d.u][1]; S.naik[d.u] = 1; bunyi.menang(); } else ok = 0;
  if (ok) { S.wang = Math.round(S.wang * 100) / 100; if (!d.w && !d.u && !d.g && !d.r) bunyi.pop(); simpan(); lukisUrus(); if (d.u && naikPenuh()) $('tambahJ').scrollIntoView({ block: 'center' }); if (d.g) $('urus').scrollTop = 0; }
};

/* ---------- hias kedai: tengok gerai dari depan ----------
   Tekan hiasan untuk cuba dulu di gerai, kemudian beli guna duit di tangan */
{
  const g = document.createElement('style'); g.textContent = `
#hiasP{position:fixed;inset:0;z-index:10;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between}#hiasP .ats{display:flex;gap:8px;align-items:center;padding:10px 12px;pointer-events:none}#hiasP .ats .btn{margin-left:auto;pointer-events:auto;padding:8px 18px}#hiasP .kad small{font:800 13px/1 Nunito,sans-serif;color:#6a5c4a;display:block}
#hiasP .bwh{pointer-events:auto;background:var(--kertas);border-radius:18px 18px 0 0;padding:12px 12px max(12px,env(safe-area-inset-bottom));display:grid;gap:10px;width:100%;max-width:760px;margin:0 auto;box-shadow:0 -4px 0 rgba(0,0,0,.25)}
#hiasP .tb{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#hiasTx{width:100%;height:52px;align-self:center;flex:1;border:3px solid var(--garis);border-radius:12px;background:#fff;color:var(--hitam);padding:0 12px;font:800 18px/1.2 Nunito,sans-serif;user-select:text;-webkit-user-select:text;touch-action:auto}#hiasTx:focus{outline:0;border-color:var(--merah)}#hiasL.tx{overflow:visible}#hiasP .tb button{min-height:44px;border-radius:11px;background:#efe4cf;font:400 17px/1 var(--fon)}#hiasP .tb button.a{background:var(--merah);color:#fff}
#hiasL{display:flex;gap:8px;overflow-x:auto;touch-action:pan-x;padding:3px 3px 6px;scrollbar-width:thin}#hiasL button{flex:none;width:104px;border-radius:13px;background:#fff;border:3px solid var(--garis);padding:4px 4px 7px;font:800 14px/1.15 Nunito,sans-serif;display:grid;justify-items:center;align-content:start;gap:2px;min-height:126px}#hiasL button.a{border-color:var(--merah);background:#fff3c4}#hiasL img{width:66px;height:60px;object-fit:contain}#hiasL i{width:52px;height:44px;border-radius:10px;margin:6px 0;box-shadow:inset 0 -7px 0 rgba(0,0,0,.16)}#hiasL em{font:400 14px/1.1 var(--fon);color:#6a5c4a}#hiasL em.ok{color:var(--hijau)}
#hiasA{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;min-height:52px}#hiasA b{font:400 19px/1.15 var(--fon);display:block}#hiasA small{font:700 14px/1.3 Nunito,sans-serif;color:#6a5c4a;display:block}#hiasA .btn{min-width:112px;font-size:18px;padding:8px 12px}
@media(max-height:520px) and (orientation:landscape){#hiasP{display:block}#hiasP .ats{position:absolute;left:0;right:min(44vw,372px);top:0;padding-left:max(12px,env(safe-area-inset-left))}#hiasP .bwh{position:absolute;right:0;top:0;bottom:0;width:min(44vw,372px);border-radius:16px 0 0 16px;grid-template-rows:auto 1fr auto;padding:9px max(10px,env(safe-area-inset-right)) 10px 10px;gap:7px}#hiasL{flex-wrap:wrap;overflow:hidden auto;touch-action:pan-y;align-content:flex-start;gap:6px}#hiasL button{width:calc(33.33% - 4px);font-size:13px;min-height:0}#hiasL img{width:46px;height:40px}#hiasL i{width:40px;height:30px}#hiasA b{font-size:17px}#hiasA small{font-size:13px}#hiasA .btn{min-width:96px;font-size:16px;min-height:46px}}`; document.head.append(g);
  const p = document.createElement('div'); p.id = 'hiasP'; p.hidden = true; p.innerHTML = '<div class="ats"><div class="kad" style="color:var(--hijau)"><small>Duit di tangan</small><span id="hiasW"></span></div><div class="kad"><small>Tarikan</small><span id="hiasT"></span></div><button class="btn m" id="hiasX">Siap</button></div><div class="bwh"><div class="tb"><button data-tb="h">Hiasan</button><button data-tb="k">Warna</button><button data-tb="t">Tulisan</button></div><div id="hiasL"></div><div id="hiasA"></div></div>'; document.body.append(p);
  $('hiasX').onclick = () => tutupHias(); p.querySelector('.tb').onclick = e => { const b = e.target.closest('[data-tb]'); if (!b || b.dataset.tb === tabH) return; tabH = b.dataset.tb; bunyi.pop(); $('hiasL').scrollLeft = $('hiasL').scrollTop = 0; pilihH(''); };
  $('hiasL').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { bunyi.pop(); pilihH(b.dataset.k); } }; $('hiasA').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.asal !== undefined) { S.ayat = ''; bunyi.pop(); tulisKain(); simpan(); lukisHias(); } else buatHias(b); };
  /* papan kekunci telefon: naikkan panel supaya kotak tulisan dan gerai masih nampak */
  const vv = window.visualViewport; if (vv) { const atur = () => { if (layar !== 'hias') return; const t = rendah() || !document.activeElement || document.activeElement.id !== 'hiasTx' ? 0 : Math.max(0, innerHeight - vv.height - vv.offsetTop), a = t > 80 ? vv.offsetTop : 0; p.style.bottom = (t > 80 ? t : 0) + 'px'; p.style.top = a + 'px'; sesuai(); }; vv.addEventListener('resize', atur); vv.addEventListener('scroll', atur); }
  /* leret untuk pusing pandangan */
  let x0 = null; kanvas.addEventListener('pointerdown', e => { if (layar === 'hias') { x0 = e.clientX; try { kanvas.setPointerCapture(e.pointerId); } catch (_) { } } }); kanvas.addEventListener('pointermove', e => { if (layar !== 'hias' || x0 === null) return; hiasS = had(hiasS + (e.clientX - x0) * .005, -.7, .7); x0 = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, () => x0 = null);
}
let tabH = 'h', hiasS = 0, hiasS1 = 0, hiasJ = 8, hiasD = 8, hiasY = 1.55, kabusL = null; const xT = () => xMeja(S.milik.length - 1) / 2;
function sesuaiHias() {
  const w = innerWidth, h = innerHeight, b = $('hiasP').querySelector('.bwh').getBoundingClientRect(), at = $('hiasP').querySelector('.ats').getBoundingClientRect().bottom, rd = rendah(), x1 = rd ? b.left : w, y0 = rd ? 52 : at, y1 = rd ? h : b.top;
  ren.setPixelRatio(S.ringan ? 1 : Math.min(devicePixelRatio || 1, had2())); ren.setSize(w, h, false); kam.aspect = w / h; kam.fov = 44; const n = S.milik.length, L = n * JARAK + (n - 1) * CELAH, tg = 2 * Math.tan(kam.fov * Math.PI / 360);
  hiasJ = (tabH === 't' ? Math.max(1.75 * h / (y1 - y0), (L + .7) * h / x1) : Math.max(3.95 * h / (y1 - y0), (L + 2.35) * h / x1)) / tg; /* menulis: dekatkan pandangan ke kain depan */ kam.setViewOffset(w, h, w / 2 - x1 / 2, h / 2 - (y0 + y1) / 2, w, h); kam.updateProjectionMatrix();
}
function kamHias(dt) { { const e = 1 - Math.exp(-dt * 9); hiasS1 += (hiasS - hiasS1) * e; hiasD += (hiasJ - hiasD) * e; hiasY += ((tabH === 't' ? .62 : 1.55) - hiasY) * e; } const c = Math.cos(hiasS1), s = Math.sin(hiasS1), tz = -1.4; kam.position.set(xT() + s * hiasD, hiasY + .4, tz - c * hiasD); kam.up.set(0, 1, 0); kam.lookAt(xT(), hiasY, tz); kamX = xT(); }
function bukaHias() {
  cuba = cubaW = ''; tabH = 'h'; hiasS = 0; hiasS1 = .35; kabusL = [pentas.fog.near, pentas.fog.far]; pentas.fog.near = 26; pentas.fog.far = 90; depanK.forEach(g => g.visible = false); orang.forEach(g => g.visible = false); tetamu.forEach(g => g.visible = false); const l = latarK[S.tapak]; l.rotation.y = tali.rotation.y = Math.PI; bunyi.pop();
  binaGerai(S.milik); tunjuk('hias'); pusat = xT(); susunTetamu(); lukisHias(); sesuai(); hiasD = hiasJ; hiasY = 1.55;
}
function tutupHias() {
  if (document.activeElement && document.activeElement.id === 'hiasTx') document.activeElement.blur(); $('hiasP').style.top = $('hiasP').style.bottom = '';
  cuba = cubaW = ''; pentas.fog.near = kabusL[0]; pentas.fog.far = kabusL[1]; depanK.forEach(g => g.visible = true); orang.forEach(g => g.visible = true); for (const k in latarK) latarK[k].rotation.y = 0; tali.rotation.y = 0; bunyi.pop(); idx = 0; kamX = 0; tunjuk('urus'); pusat = 0; susunTetamu(); sesuai(); kam.position.set(0, kam.userData.y, kam.userData.z); kam.rotation.set(kam.userData.p, 0, 0, 'YXZ'); binaGerai(S.milik); $('bhgHias').scrollIntoView({ block: 'center' });
}
function pilihH(k) { const w0 = cubaW; cuba = tabH === 'h' ? k : ''; cubaW = tabH === 'k' ? k : ''; if (w0 !== cubaW) binaGerai(S.milik); else binaHias(); lukisHias(); sesuai(); }
const punyaK = k => k === 'kuning' || !!(S.kanopiAda || {})[k];
function lukisHias() {
  const H = S.hias || {}, y = [$('hiasL').scrollLeft, $('hiasL').scrollTop], k = cuba || cubaW, w = !!cubaW, ada = w ? punyaK(k) : k in H, h = w ? HARGA_KANOPI : k && HIAS[k][1];
  $('hiasW').textContent = rm(S.wang); $('hiasT').textContent = `+${tarikan()}%`; $('hiasP').querySelectorAll('[data-tb]').forEach(b => { b.classList.toggle('a', b.dataset.tb === tabH); b.setAttribute('aria-pressed', b.dataset.tb === tabH); });
  $('hiasL').innerHTML = tabH === 'h' ? Object.entries(HIAS).map(([i, q]) => `<button data-k="${i}" class="${i === k ? 'a' : ''}" aria-pressed="${i === k}"><img src="${ikon['h:' + i]}" alt="">${q[0]}<em class="${H[i] ? 'ok' : ''}">${H[i] ? 'Dipasang' : i in H ? 'Disimpan' : 'RM' + q[1]}</em></button>`).join('') : tabH === 't' ? '<input id="hiasTx" type="text" maxlength="' + AYAT_MAKS + '" autocomplete="off" enterkeyhint="done" aria-label="Ayat di kain depan gerai">' : Object.entries(KANOPI).map(([i, q]) => `<button data-k="${i}" class="${i === k ? 'a' : ''}" aria-pressed="${i === k}"><i style="background:${q[1]}"></i>${q[0]}<em class="${i === S.kanopi ? 'ok' : ''}">${i === S.kanopi ? 'Dipakai' : punyaK(i) ? 'Dah beli' : 'RM' + HARGA_KANOPI}</em></button>`).join('');
  $('hiasL').classList.toggle('tx', tabH === 't'); if (tabH === 't') {
    const x = $('hiasTx'); x.value = S.ayat || ''; x.placeholder = AYAT_ASAL; let j = 0; const kira = () => { const s = $('hiasA').querySelector('small'); if (s) s.textContent = `${x.value.length} daripada ${AYAT_MAKS} huruf. Percuma, tukar bila-bila masa`; };
    $('hiasA').innerHTML = '<div><b>Tulis ayat kedai anda</b><small></small></div><button class="btn p" data-asal>Ayat asal</button>'; kira();
    x.oninput = () => { S.ayat = x.value; kira(); clearTimeout(j); j = setTimeout(() => { tulisKain(); simpan(); }, 140); }; x.onkeydown = e => { if (e.key === 'Enter') x.blur(); }; x.onblur = () => { S.ayat = x.value.replace(/\s+/g, ' ').trim(); clearTimeout(j); tulisKain(); simpan(); scrollTo(0, 0); }; return;
  }
  $('hiasL').scrollLeft = y[0]; $('hiasL').scrollTop = y[1]; const kurang = !ada && S.wang < h;
  $('hiasA').innerHTML = !k ? `<div style="grid-column:1/-1"><b>${tabH === 'h' ? 'Pilih hiasan untuk cuba' : 'Pilih warna untuk cuba'}</b><small>${tabH === 'h' ? 'Setiap hiasan tarik lebih ramai pelanggan.' : 'Warna untuk cantik sahaja.'} Leret gerai untuk pusing.</small></div>` : `<div><b>${w ? KANOPI[k][0] : HIAS[k][0]}</b><small>${w ? 'Warna kanopi, cantik sahaja' : `${HIAS[k][3]}. Tarikan +${HIAS[k][2]}%`}</small></div>` + (w && k === S.kanopi ? '<span style="font:400 17px/1 var(--fon);color:var(--hijau)">Dipakai</span>' : `<button class="btn ${H[k] ? 'p' : ''}" ${kurang ? 'disabled' : ''}>${kurang ? `Perlu RM${h}` : !ada ? `Beli RM${h}` : w ? 'Guna' : H[k] ? 'Tanggal' : 'Pasang'}</button>`);
}
/* baki yang tinggal mesti cukup untuk sewa dan stok; kalau tak, tanya sekali lagi */
const cukupLepas = h => { const t = tapakAktif().sewa; return S.wang - h >= t + (adaStok() ? 0 : Math.min(...S.milik.map(stokKecil))); };
function buatHias(b) {
  const w = !!cubaW, k = cuba || cubaW; if (!k) return; S.hias = S.hias || {}; const ada = w ? punyaK(k) : k in S.hias, h = w ? HARGA_KANOPI : HIAS[k][1];
  if (!ada) {
    if (S.wang < h) return; if (!cukupLepas(h) && !b.dataset.y) { b.dataset.y = 1; b.textContent = 'Beli juga'; $('hiasA').querySelector('small').textContent = `Tinggal ${rm(S.wang - h)} saja, tak cukup untuk sewa dan stok malam ni.`; return; }
    S.wang = Math.round((S.wang - h) * 100) / 100; if (w) { (S.kanopiAda = S.kanopiAda || {})[k] = 1; S.kanopi = k; } else S.hias[k] = 1; bunyi.menang();
  } else { if (w) S.kanopi = k; else S.hias[k] = S.hias[k] ? 0 : 1; bunyi.pop(); }
  if (!w && !S.hias[k]) cuba = ''; simpan(); binaHias(); lukisHias(); sesuai();
}

/* ---------- HUD ---------- */
let umT = 0, hudKotor = true; function umum(t) { const e = $('umum'); e.textContent = t; e.classList.add('on'); umT = 2.3; }
function skrinPos(v) { const p = v.clone().project(kam), r = $('ruang').getBoundingClientRect(); return [(p.x + 1) / 2 * innerWidth - r.left, (1 - p.y) / 2 * innerHeight - r.top, p.z, r]; }
function naikTeks(g, t, r) { const [x, y, , q] = skrinPos(g.position.clone().setY(1.75)), e = document.createElement('div'); e.className = 'naik' + (r ? ' r' : ''); e.textContent = t; e.style.left = had(x, 60, q.width - 60) + 'px'; e.style.top = had(y, 50, q.height - 20) + 'px'; $('ruang').append(e); setTimeout(() => e.remove(), 1300); }
/* tanda isi apam balik: kedua-dua apam nampak serupa bila dah dilipat, jadi tulis kacang atau jagung */
const ISI = { kacang: 'Kacang', jagung: 'Jagung', gunting: 'Gunting', lidi: 'Lidi', biasa: 'Biasa', udang: 'Udang', kerang: 'Kerang', sotong: 'Sotong', ketam: 'Ketam', cheese: 'Cheese', mangga: 'Mango', oreo: 'Oreo', coklat: 'Coklat', buah: 'Buah', ayam: 'Ayam', daging: 'Daging', sardin: 'Sardin' }, BERTANDA = ['apam', 'gunting', 'ckt', 'takoyaki', 'dessert', 'rojak', 'rotijohn'], tandaIsi = v => `<b class="isi ${v}">${ISI[v]}</b>`;
{ const g = document.createElement('style'); g.textContent = '.isi{font:400 14px/1 var(--fon);padding:4px 6px;border-radius:6px;background:#8a4b1f;color:#fff}.isi.jagung{background:#ffd23a;color:#17171c}.isi.gunting{background:#8a3f0c}.isi.lidi{background:#17835a}.isi.biasa{background:#1d1512}.isi.udang{background:#1c5fb8}.isi.kerang{background:#a8231a}.isi.sotong{background:#7a3fa8}.isi.ketam{background:#c8200f}.isi.cheese{background:#ffc82a;color:#17171c}.isi.mangga{background:#ff9d1a;color:#17171c}.isi.oreo{background:#1d1512}.isi.coklat{background:#6a3416}.isi.buah{background:#3f8f2e}.isi.ayam{background:#b87a1a}.isi.daging{background:#5e2c12}.isi.sardin{background:#c8401f}#pilih .grid6{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,auto);grid-template-columns:none;grid-auto-columns:calc((100% - 26px) / 4.3);gap:8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding:0 4px;padding:2px 4px 6px;margin:0 -4px;scrollbar-width:none;overscroll-behavior-x:contain;-webkit-mask-image:linear-gradient(90deg,#000 0,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 0,#000 88%,transparent)}#pilih .grid6.hujung{-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000);mask-image:linear-gradient(90deg,transparent,#000 12%,#000)}#pilih .grid6.tengah{-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}#pilih .grid6::-webkit-scrollbar{display:none}#pilih .grid6 button{padding:4px 3px 8px;font-size:13px;scroll-snap-align:start;position:relative}#pilih .grid6 img{height:58px}#pilih .grid6 .baru{position:absolute;top:3px;right:3px;font:900 10px/1 Nunito,sans-serif;background:#e5322d;color:#fff;padding:3px 5px;border-radius:6px;letter-spacing:.2px}#pilih .leret{display:block;text-align:right;font-size:12px;opacity:.75;margin:-2px 2px 4px}@media(min-width:720px){#pilih .grid6{grid-auto-flow:row;grid-template-rows:none;grid-template-columns:repeat(6,minmax(0,1fr));overflow:visible;-webkit-mask-image:none;mask-image:none}#pilih .leret{display:none}#pilih{max-width:920px}}@media(max-height:660px) and (orientation:portrait){#pilih .grid6 img{height:42px}#pilih .grid6 small{display:none}#pilih .grid6 button{padding-bottom:6px}}@media(max-height:520px){#pilih .grid6{grid-auto-flow:column;grid-template-rows:auto;grid-template-columns:none;grid-auto-columns:calc((100% - 56px) / 7.4);overflow-x:auto}#pilih .grid6 img{height:46px}#pilih .leret{display:none}}.tk .tw{display:block;margin:0 0 4px;padding:3px 4px;border-radius:6px;background:#17835a;color:#fff;font:900 11px/1.15 Nunito,sans-serif;text-align:center}.tk .tw.ok{background:#fff3c4;color:#5a3a00;box-shadow:inset 0 0 0 1.5px #f0a800}.tk.on{border-top-color:#17835a}.tk .rd{display:inline-grid;place-items:center;width:29px;height:29px;margin:-2px 0 0 -3px;flex:none}.tk .cd{display:block;text-decoration:none;font:900 11px/1.1 Nunito,sans-serif;color:#17835a;margin:0 0 4px}@media(max-height:520px){.tk .tw,.tk .cd{font-size:10px;padding:2px 3px;margin-bottom:3px}.tk .rd{display:none}}.it .isi{margin:1px 3px 1px 1px}#siap .isi{position:absolute;left:0;right:0;bottom:0;font-size:11px;padding:2px 0;border-radius:0 0 10px 10px;text-align:center}#siap .bu .isi{display:none}@media(max-height:520px){.it .isi{font-size:13px;padding:3px 5px}.tk .o.dua2{flex-wrap:wrap;gap:2px 1px}.tk .o.dua2 .it{flex:none;padding-right:1px}.tk .o.dua2 .it img{width:19px;height:20px}}'; document.head.append(g); }
const butir = t => { const im = (k, n) => `<span class="it ${t.lagi ? '' : 's'}"><img src="${ikon[k]}" alt="">${n > 1 ? n : ''}</span>`; if (t.id === 'nasi') { const [n, l] = t.v.split('|'); return im('n:' + n) + l.split(',').map(x => im('l:' + x)).join(''); } if (t.id === 'kuih') return t.v.split(',').map(x => { const [k, n] = x.split(':'); return `<span class="it ${t.lagi ? '' : 's'}"><img src="${ikon['q:' + k]}" alt="">${n}</span>`; }).join(''); if (BERTANDA.includes(t.id)) { const n = t.lagi || t.qty; return `<span class="it ${t.lagi ? '' : 's'}"><img src="${ikon[t.id + ':' + t.v]}" alt="">${tandaIsi(t.v)}${n > 1 ? n : ''}</span>`; } return im(t.id + ':' + t.v, t.lagi || t.qty); };
const bolehSerah = c => c.st === 'tunggu' && c.pesan.some(t => t.lagi && N.siap.some(s => s.k === t.id + ':' + t.v));
function lukisHud() {
  if (tkKotor) { tkKotor = false; const L = N.pel.filter(c => c.st !== 'datang' || c.online).concat(N.online); if (!S.tipTw && L.some(bolehTawar)) { S.tipTw = 1; umum('Tekan butang hijau pada tiket untuk tawar topping. Kalau setuju, harga naik'); } $('tiket').innerHTML = L.map(c => { const nm = c.online ? c.nama : c.g.userData.nama, tp = TOPPING[c.s.id]; return `<button class="tk ${bolehSerah(c) ? 'ada' : ''} ${c.online ? 'on' : ''}" data-c="${c.id}" style="--w:${D[c.s.id].warna}" aria-label="${c.online ? 'Tempahan online' : 'Pesanan'} ${nm}: ${c.pesan.map(sebut).join(', ')}"><span class="n">${c.online ? `<span class="rd">${RIDER}</span>` : `<img src="${ikon['o:' + c.g.userData.i]}" alt="">`}${nm}</span><span class="o ${c.pesan.length > 1 && c.pesan.some(t => BERTANDA.includes(t.id)) ? 'dua2' : ''}">${c.st === 'bayar' ? `<span class="it">${c.online ? 'Bayar online' : 'Kira baki'}</span>` : c.pesan.map(butir).join('')}</span>${c.st === 'online' || c.st === 'datang' ? `<u class="cd">${c.st === 'online' ? 'Rider tiba ' + Math.ceil(c.tiba) + 's' : 'Rider sampai'}</u>` : ''}${c.tambah ? `<span class="tw ok">${c.tambah.nm} +${rmP(c.tambah.h)}</span>` : bolehTawar(c) ? `<span class="tw" data-tw="${c.id}" role="button" aria-label="Tawar ${tp[0]}, tambah ${rmP(tp[1])}">+ ${tp[0]} ${rmP(tp[1])}</span>` : ''}<i><b></b></i></button>`; }).join(''); if (N.lukisT) $('tiket').querySelectorAll('.tk').forEach(e => { if (N.lukisT.has(e.dataset.c)) e.style.animation = 'none'; }); N.lukisT = new Set(L.map(c => '' + c.id)); }
  for (const c of N.online) { const q = $('tiket').querySelector(`[data-c="${c.id}"]`); if (!q) continue; const u = q.querySelector('.cd'), t = 'Rider tiba ' + Math.max(1, Math.ceil(c.tiba)) + 's'; if (u && u.textContent !== t) u.textContent = t; const e = q.querySelector('i b'); e.style.width = c.tiba / c.tiba0 * 100 + '%'; e.style.background = '#17835a'; }
  for (const c of N.pel) { const e = $('tiket').querySelector(`[data-c="${c.id}"] i b`); if (e) { const p = c.t / c.sabar; e.style.width = p * 100 + '%'; e.style.background = p > .5 ? '#17835a' : p > .25 ? '#f0a800' : '#d8322b'; } }
  if (siapKotor) { siapKotor = false; $('siap').innerHTML = N.siap.length ? N.siap.map((s, i) => `<button data-i="${i}" aria-label="${sebut(Object.assign({ qty: 1 }, s))}"><img src="${ikon[s.id === 'nasi' ? 'nasi:x' : s.id === 'kuih' ? 'kuih:x' : s.k]}" alt="">${BERTANDA.includes(s.id) ? tandaIsi(s.v) : ''}</button>`).join('') : '<span>Yang siap dimasak muncul di sini</span>'; }
  if (tabKotor) { tabKotor = false; const u = {}; N.pel.concat(N.online).forEach(c => c.pesan.forEach(t => { if (t.lagi) u[t.id] = (u[t.id] || 0) + 1; })); if (stesen.length === 1) { const s = stesen[0], q = S.stok[s.id] || 0; $('tab').innerHTML = `<div class="satuT ${q < 4 ? 'hb' : ''}"><img src="${ikJ(s.id)}" alt=""><span>${rendah() ? D[s.id].pendek : D[s.id].nama}</span>${KP.filter(kerja).map(k => `<img class="wj" src="${mukaPekerja(k)}" alt="${siapa(k).nama} sedang bekerja">`).join('')}<b>Stok ${q}</b></div>`; } else $('tab').innerHTML = stesen.map((s, i) => `<button data-i="${i}" class="${i === idx ? 'a' : ''} ${(S.stok[s.id] || 0) < 4 ? 'hb' : ''}" aria-label="${D[s.id].nama}, stok ${S.stok[s.id]}"><img src="${ikJ(s.id)}" alt=""><u>${rendah() ? '' : D[s.id].pendek + ' '}${S.stok[s.id]}</u>${u[s.id] ? `<em>${u[s.id]}</em>` : ''}</button>`).join('') + (bilPekerja() ? `<span style="display:grid;grid-auto-flow:column;grid-template-rows:auto auto;align-content:center;gap:2px">${KP.filter(kerja).map(k => `<img style="${rendah() ? 'width:24px;height:23px' : 'width:32px;height:30px'};object-fit:contain" src="${mukaPekerja(k)}" alt="${siapa(k).nama} sedang bekerja">`).join('')}</span>` : ''); }
  { const k = KP.find(k => N.w[k] && N.w[k].leka > 0); tegurB.hidden = !k; if (k && tegurB.dataset.k !== k + noCalon(k)) { tegurB.dataset.k = k + noCalon(k); tegurB.textContent = `Tegur ${siapa(k).nama}!`; } }
  $('wang').textContent = rm(S.wang); $('bin').textContent = bintang().toFixed(1); const j = 18 * 60 + Math.min(1, N.t / TEMPOH) * 270, h = Math.floor(j / 60), mn = Math.floor(j % 60 / 5) * 5; $('jamT').textContent = N.t >= TEMPOH ? 'Pelanggan terakhir' : `${h - 12}:${('' + mn).padStart(2, '0')} ${h < 19 ? 'petang' : 'malam'}`; $('jamB').style.width = Math.min(100, N.t / TEMPOH * 100) + '%'; $('laungI').style.transform = `scaleX(${N.laung / 14})`;
  const s = stesen[idx], [tx, sasar, lama] = petuaKini(s); if ($('petua').textContent !== tx) $('petua').textContent = tx; $('kosong').hidden = !s.isiAda();
  const bc = N.bancuh[s.id], sk = S.stok[s.id] || 0, eb = $('bancuh'), n = kelompok(s.id); eb.hidden = !bc && sk > (s.id === 'kuih' ? 12 : 5); if (!eb.hidden) { const a = D[s.id].buat, b = bc ? `Siap ${Math.ceil(bc.d - bc.t)} saat` : n < 1 ? 'Duit tak cukup' : `+${n}, ${rm(n * D[s.id].kos)}`; if (eb.dataset.k !== a + b) { eb.dataset.k = a + b; $('bancuhT').textContent = a; $('bancuhH').textContent = b; } eb.classList.toggle('gesa', !bc && !sk && n > 0); $('bancuhI').style.transform = `scaleX(${bc ? 1 - bc.t / bc.d : 0})`; } const o = s.sasar[sasar || lama]; anak.visible = !!o && !(tekan && tekan.tahan) && (!!lama || (S.mahir[s.id] || 0) < 5); if (o) { o.getWorldPosition(anak.position); anak.position.y += .05 + Math.sin(G.masa * 6) * .018; anak.rotation.y = G.masa * 2; }
}
function perlu(id) { const ada = {}; N.siap.forEach(s => ada[s.k] = (ada[s.k] || 0) + 1); let p = null, n = 0; N.pel.filter(c => c.st === 'tunggu').sort((a, b) => a.t - b.t).concat(N.online || []).forEach(c => c.pesan.forEach(t => { if (t.id !== id || !t.lagi) return; let k = t.lagi; const g = Math.min(k, ada[id + ':' + t.v] || 0); ada[id + ':' + t.v] -= g; k -= g; if (k) { n += k; p = p || { v: t.v }; } })); return p && Object.assign(p, { lagi: n }); }
function petuaKini(s) {
  const c = N.pel.find(bolehSerah), p = perlu(s.id), h = s.petua(p); if (!c && !(S.stok[s.id] > 0) && !s.wip() && !s.isiAda()) return [N.bancuh[s.id] ? `${D[s.id].buat}: tunggu sekejap…` : `${D[s.id].habis}! Tekan ${D[s.id].buat}`, null]; if (h[1] && !(!p && s.id === 'satay')) return h; if (c) return [`Siap! Tekan ${c.g.userData.nama} untuk serah`, null]; if (!p) { const l = stesen.find(o => o !== s && perlu(o.id)); if (l) return [`Ada pesanan ${D[l.id].nama.toLowerCase()}`, null]; if (!N.pel.length && stesen.every(o => bakiStok(o.id) < 1)) return ['Stok habis. Tambah stok, atau jeda dan tutup gerai awal', null]; if (!N.pel.length && N.laung <= 0) return ['Tak ada orang? Tekan Laung untuk panggil', null]; } return h;
}
function hala(s, senyap) { const i = typeof s === 'number' ? s : s.i; if (i === idx || i < 0 || i >= stesen.length) return; idx = i; tabKotor = true; if (!senyap) bunyi.pop(); }
$('tab').onclick = e => { const b = e.target.closest('[data-i]'); if (b) hala(+b.dataset.i); };
$('tiket').onclick = e => { const tw = e.target.closest('[data-tw]'); if (tw) return tawar(N.pel.find(c => c.id === +tw.dataset.tw)); const b = e.target.closest('[data-c]'), c = b && (N.pel.find(c => c.id === +b.dataset.c) || N.online.find(c => c.id === +b.dataset.c)); if (!c) return; if (bolehSerah(c)) serah(c); else { const t = c.pesan.find(t => t.lagi); hala(t ? st(t.id) : c.s); } };
$('siap').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const s = N.siap[+b.dataset.i], c = N.pel.filter(c => c.st === 'tunggu' && c.pesan.some(t => t.lagi && t.id + ':' + t.v === s.k)).sort((a, b) => a.t - b.t)[0]; if (c) return serah(c); if (b.classList.contains('bu')) { N.siap.splice(+b.dataset.i, 1); siapKotor = tkKotor = true; bunyi.buang(); } else { b.classList.add('bu'); umum('Tiada yang pesan ini. Tekan lagi untuk buang'); setTimeout(() => b.classList.remove('bu'), 2200); } };
$('bancuh').onclick = () => G.tambahStok(stesen[idx].id);
$('kosong').onclick = () => { stesen[idx].kosongkan(); bunyi.buang(); };
/* ayat umum yang sesuai dengan jualan di depan pemain. umum1 sebut "panas-panas" dan umum3 "baru angkat", jadi bukan untuk air balang dan kuih.
   Gerai jiran pun guna senarai yang sama, supaya laungan mereka tak disangka laungan gerai pemain */
/* jualan yang sudah ada suara laungan sendiri; yang lain guna laungan umum sampai fail suaranya siap */
const SUARA = new Set(['apam', 'lekor', 'nasi', 'kuih', 'air', 'satay', 'gunting', 'ckt']);
const TAK_PANAS = ['air', 'kuih', 'dessert', 'rojak'], ayatUmum = id => TAK_PANAS.includes(id) ? ['umum2', 'umum4'] : ['umum1', 'umum2', 'umum3', 'umum4'];
let laungLepas = ''; const laungUmum = id => { const L = ayatUmum(id).filter(n => n !== laungLepas); return laungLepas = L[Math.floor(R() * L.length)]; };
$('laung').onclick = () => { if (!N || N.laung > 0) return; N.laung = 14; N.giliran = (N.giliran || 0) + 1; const lg = N.giliran % 2 && SUARA.has(stesen[idx].id) ? stesen[idx].id : laungUmum(stesen[idx].id); umum(KATA.laung[lg]); bunyi.laung(lg); N.jiran = 12; N.lahir = Math.min(N.lahir, .4); N.tarik = 5; };
$('gen').onclick = () => { if (N.padam > 0 && --N.padam === 0) { $('gen').hidden = true; umum('Lampu hidup balik!'); bunyi.enjin(); } else { bunyi.tarik(); $('gen').textContent = `Tarik lagi! ${N.padam} kali`; } };
/* skrin pilih siaran: dibina di sini supaya index.html tak perlu diubah */
{
  const g = document.createElement('style'); g.textContent = `
#radioB{position:absolute;right:12px;bottom:8px;z-index:2;padding:0}#radioB img{width:38px;height:36px;object-fit:contain}#radioB.main{background:var(--kuning)}
#radioP{z-index:12}#radioP>div{display:flex;flex-direction:column;align-items:stretch;text-align:left;width:min(100%,560px);max-height:100%;padding:14px 16px 0;gap:10px;overflow:hidden}
#radioP h2,#radioP .kepalaR p{grid-column:1}#radioP h2{font-size:24px}#radioP h3{font-size:17px;margin:12px 0 7px}#radioP .kepalaR{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center}#radioP .kepalaR p{font-size:15px;min-height:21px}#radioP .kepalaR .btn{grid-row:1/3;grid-column:2}
#radioP .btn{font-size:16px;min-height:44px;padding:6px 14px}#senaraiR{overflow-y:auto;flex:1;min-height:0;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding:0 2px 16px}
#senaraiR .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}#senaraiR .g button{min-height:46px;border-radius:12px;background:#fff;border:3px solid var(--garis);padding:4px 8px;font:800 14px/1.15 Nunito,sans-serif;overflow-wrap:anywhere}#senaraiR .g button.a{background:var(--kuning);border-color:#b98a00}
#senaraiR small{display:block;font:700 14px/1.35 Nunito,sans-serif;color:#6a5c4a;margin-top:12px}
@media(max-height:520px) and (orientation:landscape){#ruang #radioB{top:6px;bottom:auto;right:calc(var(--tn) + 122px)}#radioB img{width:34px;height:32px}#radioP>div{width:min(100%,760px);height:100%}}`; document.head.append(g);
  const b = document.createElement('button'); b.id = 'radioB'; b.className = 'ikon'; b.hidden = true; b.setAttribute('aria-label', 'Radio: pilih siaran'); b.onclick = () => bukaRadio(); $('ruang').append(b);
  const p = document.createElement('div'); p.id = 'radioP'; p.className = 'skrin tengah'; p.hidden = true; p.innerHTML = '<div><div class="kepalaR"><h2>Pilih siaran</h2><p id="statusR" role="status"></p><button class="btn m" id="tutupR">Siap</button></div><div class="lrs" id="lrR"></div><div id="senaraiR"></div></div>'; document.body.append(p); $('tutupR').onclick = () => tutupRadio();
  $('senaraiR').onclick = e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.k === 'mati') return radio.pilih(null); if (x.dataset.k === 'cuba') return radio.muat(); const [i, j] = x.dataset.k.split('.'), q = i === 'l' ? radio.lain[j] : { n: SIARAN[i][1][j][0], u: SIARAN[i][1][j][1] }; radio.pilih(q); };
}
/* laras kuat radio dan suara orang ramai: dalam skrin pilih siaran */
{
  const g = document.createElement('style'); g.textContent = '.lrs{display:grid;gap:8px}.lrs[hidden]{display:none}.lr{display:grid;grid-template-columns:minmax(0,1fr) 46px 52px 46px;gap:4px;align-items:center;background:#fff;border:3px solid var(--garis);border-radius:12px;padding:3px 3px 3px 12px;text-align:left}.lr b{font:400 17px/1.1 var(--fon)}.lr output{font:900 16px/1 Nunito,sans-serif;text-align:center}.lr button{height:46px;border-radius:9px;background:var(--kuning);font:400 25px/1 var(--fon);padding:0}.lr button:disabled{background:#ddd2bf;color:#7d7264}.lrs small{font:700 14px/1.35 Nunito,sans-serif;color:#6a5c4a}@media(min-width:560px){.lrs{grid-template-columns:repeat(2,minmax(0,1fr))}.lrs small{align-self:center}}'; document.head.append(g);
  const L = $('lrR');
  const baris = (k, n, min) => { const v = Math.round(had(+S[k] || 0, 0, 1) * 10); return `<div class="lr"><b>${n}</b><button data-lr="${k}" data-n="-1" aria-label="${n}: perlahankan" ${v <= min ? 'disabled' : ''}>−</button><output>${v * 10}%</output><button data-lr="${k}" data-n="1" aria-label="${n}: kuatkan" ${v >= 10 ? 'disabled' : ''}>+</button></div>`; };
  radio.laras = () => { const ada = bolehRadio && S.radio && S.siaran, h = !ada ? '' : (radio.bolehKuat() ? baris('kuatR', 'Radio', 1) : '') + baris('kuatO', 'Orang ramai', 0) + (radio.bolehKuat() ? '' : '<small>Di iPhone, kuat radio ikut butang di telefon. Perlahankan orang ramai supaya radio lebih jelas.</small>'); L.hidden = !ada; L.innerHTML = h; };
  L.onclick = x => { const b = x.target.closest('button'); if (!b) return; const k = b.dataset.lr, n = b.dataset.n; S[k] = had(Math.round((+S[k] || 0) * 10) + +n, k === 'kuatR' ? 1 : 0, 10) / 10; radio.kuat(); simpan(); radio.laras(); const f = L.querySelector(`[data-lr="${k}"][data-n="${n}"]`); if (f) f.focus({ preventScroll: true }); };
}
/* kalkulator untuk kira baki. layar 'kira' menghentikan masa game: makanan tak hangus dan pelanggan tak lari */
{
  const g = document.createElement('style'); g.textContent = `
.kiraB{flex:none;margin-left:auto;display:grid;justify-items:center;gap:1px;min-width:52px;min-height:50px;padding:4px 6px;border-radius:12px;background:var(--kuning);color:#17171c;box-shadow:0 3px 0 #b98a00;font:400 14px/1 var(--fon)}.kiraB svg{width:24px;height:26px}
#kiraP{z-index:12}#kiraP>div{display:grid;grid-template-columns:1fr;gap:9px;width:min(100%,400px);max-height:100%;padding:14px;text-align:left;overflow-y:auto}#kiraP .atasK{display:flex;align-items:center;gap:10px}#kiraP h2{font-size:23px;flex:1;text-align:left}#kiraP p{margin:0;font:700 14px/1.3 Nunito,sans-serif;color:#6a5c4a;text-align:left}#kiraP .kiri{display:grid;gap:9px;align-content:start}
#kiraP .btn{font-size:17px;min-height:46px;padding:5px 6px}#kiraP .atasK .btn{padding:5px 14px;font-size:16px}#kiraP .cip{display:grid;grid-template-columns:1fr 1fr;gap:8px}#kiraP .cip div{font:400 19px/1.2 var(--fon);color:#17171c}#kiraP .cip small{display:block;font:700 13px/1.2 Nunito,sans-serif;color:#6a5c4a}
#skrinK{background:#dfe8d2;border:3px solid #b9c6a6;border-radius:12px;padding:6px 12px;text-align:right;color:#17171c;font:400 32px/1.1 var(--fon);overflow:hidden;white-space:nowrap}#skrinK small{display:block;min-height:19px;font:700 15px/19px Nunito,sans-serif;color:#4b5540}
#kunciK{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(44px,52px);gap:7px}#kunciK button{border-radius:12px;background:#fff;border:3px solid var(--garis);font:400 23px/1 var(--fon);color:#17171c;padding:0;touch-action:manipulation}#kunciK button.o{background:#ffe48a;border-color:#dcb52f}#kunciK button.s{background:var(--hijau);border-color:#0e5a3c;color:#fff;grid-row:span 2}#kunciK button:active{transform:translateY(2px)}
@media(max-height:520px){.kiraB{min-width:46px;min-height:46px;font-size:13px}.kiraB svg{width:20px;height:22px}#kiraP>div{grid-template-columns:1fr 1fr;width:min(100%,680px);padding:9px 12px;gap:12px;align-items:start}#kiraP h2{font-size:20px}#kiraP .kiri{gap:7px}#skrinK{font-size:27px;padding:4px 10px}#kunciK{grid-auto-rows:minmax(44px,50px);gap:6px}#ruang #baki p img,#hud #baki p img{display:none}#hud #baki .btn{font-size:15px;padding:2px 0}}
@media(max-height:660px) and (orientation:portrait){#kiraP p{display:none}#kiraP>div{padding:8px 12px 12px;gap:7px}#kiraP .kiri{gap:7px}#skrinK{font-size:27px;padding:3px 10px}#kunciK{grid-auto-rows:44px;gap:5px}#kiraP .btn{min-height:44px}}`; document.head.append(g);
  const p = document.createElement('div'); p.id = 'kiraP'; p.className = 'skrin tengah'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Kalkulator');
  p.innerHTML = `<div><div class="kiri"><div class="atasK"><h2>Kalkulator</h2><button class="btn" id="tutupK">Tutup</button></div><p id="notaK"></p><div class="cip" id="cipK"></div><div id="skrinK" role="status"></div></div><div id="kunciK">${['C', '⌫', '÷', '×', '7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '=', '0', '00', '.'].map(k => `<button data-k="${k}" class="${'÷×−+C⌫'.includes(k) ? 'o' : k === '=' ? 's' : ''}" aria-label="${{ C: 'Padam semua', '⌫': 'Padam satu', '÷': 'bahagi', '×': 'darab', '−': 'tolak', '+': 'tambah', '=': 'sama dengan', '.': 'titik' }[k] || k}">${k}</button>`).join('')}</div></div>`; document.body.append(p);
  $('tutupK').onclick = () => tutupKira(); $('kunciK').onclick = e => { const b = e.target.closest('[data-k]'); if (b) tekanKira(b.dataset.k); };
}
let K = { a: '', o: '', b: '', siap: 0 };
const hitungK = () => { const a = +K.a || 0, b = +K.b || 0, x = K.o === '+' ? a + b : K.o === '−' ? a - b : K.o === '×' ? a * b : b ? a / b : NaN; return Number.isFinite(x) && Math.abs(x) < 1e7 ? String(Math.round(x * 100) / 100) : ''; };
const papar = v => v.replace('-', '−'), duaT = v => papar(/\.\d$/.test(v) ? v + '0' : v);
function lukisKira() { $('skrinK').innerHTML = `<small>${K.siap ? `${duaT(K.siap[0])} ${K.siap[1]} ${duaT(K.siap[2])} =` : K.o ? `${duaT(K.a)} ${K.o}` : ''}</small>${K.siap ? papar((+K.a).toFixed(2)) : papar(K.o ? K.b || '0' : K.a || '0')}`; }
function tekanKira(k) {
  bunyi.pop(); const kosong = () => K = { a: '', o: '', b: '', siap: 0 };
  if (k === 'C') kosong();
  else if (k === '=') { if (K.o && K.b) { const r = hitungK(), l = [K.a || '0', K.o, K.b]; kosong(); if (r) { K.a = r; K.siap = l; } } }
  else if ('+−×÷'.includes(k)) { if (K.o && K.b) { const r = hitungK(); kosong(); K.a = r; } K.siap = 0; if (K.a) K.o = k; }
  else if (k === '⌫') { if (K.siap) kosong(); else if (K.b) K.b = K.b.slice(0, -1); else if (K.o) K.o = ''; else K.a = K.a.slice(0, -1); }
  else { if (K.siap) kosong(); const m = K.o ? 'b' : 'a', v = K[m]; if (k === '.') { if (!v.includes('.')) K[m] = (v || '0') + '.'; } else if (!/\.\d\d$/.test(v) && v.length < 7) K[m] = (v === '0' ? '' : v) + (k === '00' && (!v || v === '0' || /\.\d$/.test(v)) ? '0' : k); }
  lukisKira();
}
function bukaKira() {
  const c = N && N.baki[0]; if (!c || layar !== 'niaga') return; layar = 'kira'; K = { a: '', o: '', b: '', siap: 0 };
  $('notaK').textContent = 'Game dijeda. Lepas kira, tutup dan pilih baki.'; $('cipK').innerHTML = `<div><small>Duit diberi</small>${rm(c.beri)}</div><div><small>Harga asal</small>${rm(c.jum)}</div>`; lukisKira(); $('kiraP').hidden = false; $('tutupK').focus({ preventScroll: true }); radio.segerak();
}
function tutupKira() { $('kiraP').hidden = true; if (layar === 'kira') layar = 'niaga'; radio.segerak(); }
let asalR = '';
function bukaRadio() { if (!S.radio || !bolehRadio || !$('radioP').hidden) return; asalR = layar; if (layar === 'niaga') layar = 'radio'; $('radioP').hidden = false; radio.laras(); senaraiSiaran(); $('senaraiR').scrollTop = 0; radio.muat(); radio.segerak(); }
function tutupRadio() { $('radioP').hidden = true; if (layar === 'radio') layar = 'niaga'; if (asalR === 'urus') lukisUrus(); radio.segerak(); }
function senaraiSiaran() {
  const u = S.siaran && S.siaran.u, bt = (n, k, a) => { const e = document.createElement('button'); e.textContent = n; e.dataset.k = k; if (a) e.className = 'a'; e.setAttribute('aria-pressed', !!a); return e; }, L = $('senaraiR'), y = L.scrollTop; L.textContent = '';
  const kump = (t, B) => { const h = document.createElement('h3'), d = document.createElement('div'); h.textContent = t; d.className = 'g'; d.append(...B); L.append(h, d); }, nota = t => { const m = document.createElement('small'); m.textContent = t; L.append(m); };
  { const d = document.createElement('div'); d.className = 'g'; d.append(bt('Tutup radio', 'mati', !u)); L.append(d); }
  SIARAN.forEach(([t, B], i) => kump(t, B.map((x, j) => bt(x[0], i + '.' + j, x[1] === u))));
  if (!radio.lain) nota('Mencari siaran lain…'); else if (radio.lain.length) kump('Siaran lain', radio.lain.map((x, j) => bt(x.n, 'l.' + j, x.u === u))); else { nota('Senarai siaran lain tak dapat dibuka sekarang.'); const d = document.createElement('div'); d.className = 'g'; d.append(bt('Cuba lagi', 'cuba')); L.append(d); }
  nota('Radio perlukan internet dan guna data, kira-kira 30 hingga 60 MB sejam. Siaran datang terus dari stesen masing-masing. Senarai siaran lain: radio-browser.info'); L.scrollTop = y;
}
radio.lukis = () => { radio.laras();
  const s = radio.status, n = S.siaran && S.siaran.n; $('statusR').textContent = !S.bunyi ? 'Bunyi game dimatikan. Hidupkan dalam menu jeda' : !n ? 'Radio ditutup' : s === 'main' ? `Sedang dimainkan: ${n}` : s === 'gagal' ? `${n} tak dapat dimainkan sekarang. Cuba siaran lain` : s === 'tekan' ? `Tekan sekali lagi untuk dengar ${n}` : s === 'sambung' ? `Menyambung ke ${n}…` : n;
  $('radioB').classList.toggle('main', s === 'main'); if (!$('radioP').hidden) senaraiSiaran(); if (s === 'main' && layar === 'niaga' && radio.umumkan) { radio.umumkan = 0; umum(`Radio: ${n}`); }
};
/* butang tegur dibuat di sini supaya index.html tak perlu diubah */
const tegurB = document.createElement('button'); tegurB.className = 'btn m'; tegurB.id = 'tegur'; tegurB.hidden = true; tegurB.style.cssText = 'justify-self:center;grid-column:1/-1'; $('gen').after(tegurB); tegurB.onclick = () => tegur(KP.find(k => N && N.w[k] && N.w[k].leka > 0));
const jeda = () => { if (layar !== 'niaga') return; layar = 'jeda'; $('henti').hidden = false; bunyi.henti(); radio.segerak(); lukisTetapan(); }, sambung = () => { layar = 'niaga'; $('henti').hidden = true; bunyi.mula(); radio.segerak(); };
const lukisTetapan = () => { $('bunyi').textContent = 'Bunyi: ' + (S.bunyi ? 'hidup' : 'mati'); $('muzik').textContent = 'Muzik: ' + (S.muzik ? 'hidup' : 'mati'); $('grafik').textContent = 'Grafik: ' + (S.ringan ? 'ringan' : 'cantik'); $('menu').textContent = 'Menu: tukar jualan'; $('menu').dataset.y = ''; const k = KP.find(k => !S.pekerja[k] && bolehUpah(k)); $('upah').hidden = !k || !N; if (k) { $('upah').textContent = S.wang >= gajiK(k) ? `Upah ${siapa(k).nama}, ${ringkas(gajiK(k))} sehari` : `Upah pekerja, perlu ${ringkas(gajiK(k))}`; $('upah').disabled = S.wang < gajiK(k); } };
$('upah').onclick = () => { const k = KP.find(k => !S.pekerja[k] && bolehUpah(k)); if (k && upah(k)) { tabKotor = true; lukisTetapan(); umum(`${siapa(k).nama} mula kerja!`); } };
const setGrafik = () => { ren.shadowMap.enabled = !S.ringan; pentas.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); sesuai(); };
$('jeda').onclick = jeda; $('sambung').onclick = sambung; $('bunyi').onclick = () => { S.bunyi = !S.bunyi; bunyi.suis(); simpan(); lukisTetapan(); }; $('muzik').onclick = () => { S.muzik = !S.muzik; bunyi.suis(); simpan(); lukisTetapan(); }; $('grafik').onclick = () => { S.ringan = !S.ringan; setGrafik(); simpan(); lukisTetapan(); }; $('menu').onclick = e => { if (!e.target.dataset.y) { e.target.dataset.y = 1; e.target.textContent = 'Malam ini tak dikira. Tekan lagi'; return; } bunyi.mula(); keMenu(); }; $('awal').onclick = () => { bunyi.mula(); layar = 'niaga'; tamatNiaga(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (layar === 'radio') tutupRadio(); jeda(); bunyi.henti(); radio.henti(); } else if (layar !== 'jeda' && bunyi.uji().c && !bunyi.ios) bunyi.mula(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) radio.segerak(); });
/* Safari hanya menghidupkan bunyi pada touchend atau click, bukan pointerdown */
for (const e of ['touchend', 'click', 'keydown']) document.addEventListener(e, () => { if ($('muat').hidden && layar !== 'jeda' && layar !== 'muat') { bunyi.mula(); radio.segerak(); } }, { capture: true, passive: true });

/* ---------- sentuhan ---------- */
const sinar = new T.Raycaster(), tp = new T.Vector2(); let tekan = null;
/* rumah dan majlis kahwin: leret untuk pusing */
if (adaImpian) { kanvas.addEventListener('pointerdown', e => { if (layar === 'impian') { impian.seret.mula(e.clientX); try { kanvas.setPointerCapture(e.pointerId); } catch (_) { } } }); kanvas.addEventListener('pointermove', e => { if (layar === 'impian') impian.seret.gerak(e.clientX); }); for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, () => impian.seret.lepas()); }
if (adaRumah) { kanvas.addEventListener('pointerdown', e => { if (layar === 'rumah') { rumah.seret.mula(e.clientX); try { kanvas.setPointerCapture(e.pointerId); } catch (_) { } } }); kanvas.addEventListener('pointermove', e => { if (layar === 'rumah') rumah.seret.gerak(e.clientX); }); for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, () => rumah.seret.lepas()); }
/* tekan lama: gerai yang ada undur() (kotak kuih) letak balik barang satu demi satu selagi jari ditahan */
const TAHAN = .45, ULANG = .4;
kanvas.addEventListener('pointerdown', e => { tekan = { x: e.clientX, y: e.clientY, t: performance.now() }; if (layar !== 'niaga') return; tp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); sinar.setFromCamera(tp, kam); const h = sinar.intersectObjects(stesen.flatMap(s => s.hits), false)[0], u = h && h.object.userData; if (u && u.nama === 'kotak' && u.st.undur && u.st.isiAda()) tekan.tahan = { s: u.st, t: 0, n: 0 }; });
kanvas.addEventListener('contextmenu', e => e.preventDefault());
const lepasTahan = () => { if (tekan && tekan.tahan) { tekan.tahan.s.tahan(0); tekan.tahan = null; } };
function kemasTahan(dt) { const h = tekan && tekan.tahan; if (!h) return; h.t += dt; if (h.t >= TAHAN) { h.t = TAHAN - ULANG; h.n++; tekan.dah = 1; if (!h.s.undur()) return lepasTahan(); } h.s.tahan(h.n ? 1 : had(h.t / TAHAN, 0, 1)); }
kanvas.addEventListener('pointermove', e => { if (tekan && tekan.tahan && Math.hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 28) lepasTahan(); if (e.pointerType === 'mouse' && !tekan) { sway.x = (e.clientX / innerWidth - .5); sway.y = (e.clientY / innerHeight - .5); } });
kanvas.addEventListener('pointercancel', () => { lepasTahan(); tekan = null; });
kanvas.addEventListener('pointerup', e => { if (tekan && layar === 'bank') { tekan = null; return bank.sentuh(e.clientX, e.clientY); } if (!tekan || layar !== 'niaga') return tekan = null; const dx = e.clientX - tekan.x, dy = e.clientY - tekan.y, dah = tekan.dah; lepasTahan(); tekan = null; if (dah) return; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) return hala(idx + (dx < 0 ? 1 : -1)); sentuh(e.clientX, e.clientY); });
function sentuh(x, y) {
  tp.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); sinar.setFromCamera(tp, kam); const L = stesen.flatMap(s => s.hits).concat(N.pel.map(c => c.g.userData.hit), N.kc ? [kucingHit] : [], KP.filter(k => N.w[k] && N.w[k].leka > 0).map(k => siapa(k).g.userData.hit), []), h = sinar.intersectObjects(L, false)[0] || (radioHit && sinar.intersectObject(radioHit, false)[0]); if (!h) return; const u = h.object.userData;
  if (u.kucing) { N.kc.st = 2; bunyi.halau(); umum('Syuh! Kucing lari'); return; } if (u.radio) return bukaRadio(); if (u.pekerja) return tegur(u.pekerja); if (u.orang) { const c = u.orang.userData.p; if (c) serah(c); return; } u.st.tap(u.nama); capai(h.point, u.st.alat); hala(u.st, 1);
}
let cap = null; function capai(p, alat) { cap = { p: p.clone(), t: 0 }; }
addEventListener('keydown', e => { if (layar === 'kira') { const k = { Enter: '=', '/': '÷', '*': '×', '-': '−', Backspace: '⌫', Delete: 'C', ',': '.' }[e.key] || e.key; if (e.key === 'Escape') tutupKira(); else if ('0123456789.+−×÷=⌫C'.includes(k) && !(e.key === 'Enter' && document.activeElement.closest('#kiraP button'))) { e.preventDefault(); tekanKira(k); } return; } if (layar === 'jeda' && (e.key === 'Escape' || e.key === 'p')) return sambung(); if (layar !== 'niaga') return; if (e.key === 'ArrowRight') hala(idx + 1); else if (e.key === 'ArrowLeft') hala(idx - 1); else if (+e.key) hala(+e.key - 1); else if (e.key === 'Backspace' && stesen[idx] && stesen[idx].undur) { e.preventDefault(); stesen[idx].undur(); } else if (e.key === ' ' && document.activeElement === kanvas) { const c = N.pel.find(bolehSerah); if (c) serah(c); } else if (e.key === 'Escape' || e.key === 'p') jeda(); });
addEventListener('resize', () => { sesuai(); tabKotor = tkKotor = true; if (N) N.pel.concat(N.keluar).forEach(c => { if (c.el) c.el._w = 0; }); });

/* ---------- gelung ---------- */
function gerakOrang(g, dt) {
  const u = g.userData, basah = N && N.hujan > .3; if (u.st === 'jalan') { const hx = pusat, v = u.lajuJ * (basah ? 1.7 : 1); g.position.x += u.arah * v * dt; g.position.z += (u.lorong - g.position.z) * dt; if (g.position.x > hx + 7.5) g.position.x = hx - 7.4; if (g.position.x < hx - 7.5) g.position.x = hx + 7.4; const r = u.arah * Math.PI / 2; g.rotation.y += Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)) * Math.min(1, dt * 6); u.anim(dt, v); u.payung.visible = !!basah && u.i % 4 !== 1; return; }
  const c = u.p; if (!c) return; const d = c.tuju.clone().sub(g.position); d.y = 0; const j = d.length(); let r = 0, v = 0; if (j > .05) { v = Math.min(j / dt, c.st === 'pergi' ? 1.3 : 1.75); g.position.addScaledVector(d.normalize(), v * dt); r = Math.atan2(d.x, d.z); } else if (c.st === 'datang') { c.st = 'tunggu'; tkKotor = tabKotor = true; cakap(c, c.online ? `Ambil tempahan ${c.nama}, ya!` : pilihR(KATA.minta).replace('{x}', c.pesan.map(sebut).join(' dan ')).replace(/^./, x => x.toUpperCase()), 3.6); bunyi.ting(); } else if (c.st === 'pergi') { N.keluar = N.keluar.filter(x => x !== c); if (c.el) c.el.remove(); bukaRider(c); lepas(g); const h = u.hold; while (h.children.length) { buangGeo(h.children[0]); h.remove(h.children[0]); } u.beg.visible = c.jum > 0 || u.beg.visible; u.emosi(1); return; } else r = (kamX - g.position.x) * .15;
  g.rotation.y += Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)) * Math.min(1, dt * 9); u.anim(dt, v, u.hold.children.length > 0); u.payung.visible = !!basah && c.st !== 'tunggu' && c.st !== 'bayar';
}
/* pesanan yang belum siap dan belum diambil oleh tukang masak lain */
function belumSiap(id) { const ada = {}; N.siap.forEach(s => ada[s.k] = (ada[s.k] || 0) + 1); for (const k of TUKANG) { const m = N.w[k] && N.w[k].masak; if (m && m.id === id) ada[id + ':' + m.v] = (ada[id + ':' + m.v] || 0) + 1; } const L = []; N.pel.filter(c => c.st === 'tunggu').sort((a, b) => a.t - b.t).concat(N.online || []).forEach(c => c.pesan.forEach(t => { if (t.id !== id) return; for (let q = 0; q < t.lagi; q++) { const k = id + ':' + t.v; if (ada[k]) ada[k]--; else L.push(t); } })); return L; }
function kerjaPekerja(dt) {
  const sibuk = k => siapa(k).g.userData.sibuk = .7, lambat = k => sifat(k, 'lambat');
  for (const k of KP) { const w = N.w[k]; if (!w) continue; if (w.leka > 0) w.leka -= dt; else if (N.t < TEMPOH && (w.seli -= dt) <= 0) { w.leka = 14; w.nl++; w.seli = selang(k); umum(`${siapa(k).nama} main telefon!`); } }
  if (tekun('kaunter') && (N.wk -= dt) <= 0) { N.wk = 1.5 * lambat('kaunter'); if (N.baki.length) { const c = N.baki[0]; if (c.wk) { N.baki.shift(); let x = 0; if (R() < peluangSilap('kaunter')) { x = Math.min(c.jum, pilihR([1, 2, 5])); silapKerja('kaunter', `terlebih bagi baki ${ringkas(x)}`); } selesai(c, c.jum - x); lukisBaki(); sibuk('kaunter'); } else c.wk = 1; } else { const c = N.pel.find(bolehSerah); if (c) { serah(c, 1); sibuk('kaunter'); } } }
  /* pekerja tolong tawar topping kepada pelanggan yang baru menunggu. Kaunter dulu, kalau tiada, pekerja dapur. Pekerja malas kadang lupa */
  { const k = ['kaunter', ...TUKANG].find(tekun); if (k && (N.wt = (N.wt || 2) - dt) <= 0) { N.wt = 2.2 * lambat(k); const c = N.pel.find(c => bolehTawar(c) && !c.wt && c.t / c.sabar < .92 && c.t / c.sabar > .45); if (c) { c.wt = 1; const j = jenisP(S.pekerja[k]); if (R() < (j === 'r' ? 1 : j === 'b' ? .75 : .45)) { if (!N.tawarW) { N.tawarW = 1; umum(`${siapa(k).nama} tolong tawar topping`); } tawar(c); sibuk(k); } } } }
  for (const k of TUKANG) if (tekun(k)) masakOleh(k, dt, lambat(k));
}
function masakOleh(k, dt, lb) {
  const w = N.w[k], satu = stesen.length === 1, sibuk = () => siapa(k).g.userData.sibuk = .7; w.diT -= dt;
  const tambah = id => { diam = true; if (N.buka[id] && G.tambahStok(id)) sibuk(); diam = false; };
  if (w.masak) { /* nasi dan kuih: masak satu pesanan penuh sendiri, tanpa mengusik kotak pemain */
    w.masak.t -= dt * lajuG(k); if (R() < dt * 2) sibuk(); if (w.masak.t > 0) return; const m = w.masak, id = m.id; w.masak = null; w.wd = 1.5 * lb; tabKotor = true;
    if (R() < peluangSilap(k) * .6) return silapKerja(k, id === 'nasi' ? 'silap lauk, kena buat balik' : 'silap kuih, kena buat balik');
    diam = true; const ok = belumSiap(id).some(t => t.v === m.v) && G.siapkan(id, m.v, new T.Vector3(st(id).x + .5, 1.15, ZG - .2), m.unit); diam = false; if (ok) G.buat(id); else S.stok[id] += m.unit; return;
  }
  if (satu && stesen[0].id === 'air' && stesen[0].wip()) { w.wd = .5 * lb; return; } /* paip ditutup sendiri bila cawan penuh; tunggu dulu */
  if ((w.wd -= dt) > 0) return;
  /* banyak meja: jangan berebut meja yang sedang dijaga tukang masak lain. Cukup orang: jaga meja terdekat. Tak cukup: ambil giliran, dahulukan meja yang pemain tak jaga */
  const n = stesen.length, T_ = TUKANG.filter(tekun), cukup = T_.length >= n, ambil = new Set(T_.filter(o => o !== k && (N.w[o].masak || N.w[o].diT > 0)).map(o => N.w[o].di)), mula = (w.gl ?? 0) + 1, x = tempatKerja(k)[0];
  const L = stesen.map((_, i) => stesen[(mula + i) % n]).sort((a, b) => ambil.has(a.i) - ambil.has(b.i) || (cukup ? Math.abs(a.x - x) - Math.abs(b.x - x) : (a.i === idx) - (b.i === idx))); w.wd = satu ? (['nasi', 'kuih'].includes(stesen[0].id) ? 1 : (D[stesen[0].id].kerja || (stesen[0].id === 'ckt' ? 1.3 : 2.4)) * lb) : .6;
  for (const s of L) if (kerjaDi(s)) { w.gl = w.di = s.i; w.diT = 3.5; if (!satu && !w.masak) w.wd = 1.5 * lb; return; }
  function kerjaDi(s) {
    const id = s.id, stok = S.stok[id] || 0;
    if (id === 'nasi' || id === 'kuih') {
      if (stok < (id === 'kuih' ? 8 : 2) && !N.bancuh[id] && N.buka[id] && N.t < TEMPOH - 30) { tambah(id); return !!N.bancuh[id]; }
      const B = belumSiap(id), t = B[B.length - 1]; if (!t || (B.length === 1 && s.isiAda())) return false; if (stok < t.unit) { if (!N.bancuh[id]) tambah(id); return false; }
      S.stok[id] -= t.unit; tabKotor = true; w.masak = { id, v: t.v, unit: t.unit, t: id === 'nasi' ? t.v.includes('gepuk') ? 8.5 : 7 : 2.5 + t.unit * 1.1 }; return true;
    }
    if (id === 'air' && s.wip()) return false;
    if (stok > 0 && N.pel.some(c => c.s === s) && R() < peluangSilap(k) * .1) { S.stok[id]--; tabKotor = true; silapKerja(k, `tertumpah bahan, rugi 1 ${D[id].unit}`); return true; }
    if (!stok && !N.bancuh[id] && !s.wip()) { tambah(id); return !!N.bancuh[id]; }
    const p = perlu(id), h = s.petua(p)[1]; if (!h || !(p || s.wip())) return false; diam = true; const ok = s.tap(h); diam = false; if (ok) sibuk(); return !!ok;
  }
}
function niaga(dt) {
  N.t += dt; N.laung = Math.max(0, N.laung - dt); N.viral = Math.max(0, N.viral - dt); N.tarik = Math.max(0, (N.tarik || 0) - dt); for (const j of jadual.slice()) { j.t -= dt; if (j.t <= 0) { jadual.splice(jadual.indexOf(j), 1); j.f(); if (!N) return; } }
  for (const id of Object.keys(N.bancuh)) { const q = N.bancuh[id]; q.t += dt; q.b -= dt; if (q.b <= 0) { q.b = .7; bunyi.tabur(); } if (q.t >= q.d) { const n = q.n; siapBancuh(id); bunyi.ting(); umum(`Siap! ${D[id].nama} tambah ${n} ${D[id].unit}`); } }
  if (!N.bagiTahu && S.wang >= 150 && !KP.some(k => S.pekerja[k])) { N.bagiTahu = 1; umum('Boleh upah pekerja di menu jeda'); }
  N.acara = N.acara.filter(([t, n]) => { if (N.t < t) return true; ACARA[n](); return false; });
  if (N.t < TEMPOH) { N.lahir -= dt; if (N.lahir <= 0) { const ok = datang(); const s = (9.6 - S.rep / 100 * 3 - Math.min(10, S.hari) * .15) / tapakAktif().ramai / (1 + .22 * bilPekerja()) / (1 + .4 * (stesen.length - 1)) / (S.naik.lampu ? 1.18 : 1) / (1 + tarikan() / 100) / (N.orang.x + .5 * (N.orang.j === 'lengang' ? pulih() : 0)) * (N.hujan > .3 ? (S.naik.kanopi ? 1.1 : 1.75) : 1) * (N.viral ? .5 : 1) * (N.tarik ? .5 : 1); /* malam lengang terasa juga di gerai besar: ada had paling laju orang boleh datang */ const lg = N.orang.j === 'lengang' ? (6.6 - .7 * stesen.length) * (.45 + .55 * sepi()) * (N.viral ? .5 : 1) * (N.tarik ? .5 : 1) : 0; N.lahir = ok ? Math.max(s, lg) * (.65 + R() * .7) : 1.6; } } else if (!N.pel.length && !N.keluar.length && !N.online.length) return tamatNiaga();
  for (const c of N.online.slice()) { c.tiba -= dt; if (c.tiba <= 0) tibaRider(c); }
  N.jiran = (N.jiran ?? 9) - dt; if (N.jiran <= 0) { N.jiran = 15 + R() * 16; if (radio.ramai() > .15) bunyi.jiran([laungUmum(stesen[idx].id)], radio.ramai()); }
  if (bilPekerja()) kerjaPekerja(dt);
  for (const c of N.pel.slice()) {
    if (c.st !== 'tunggu') continue; c.t -= dt * (N.padam ? 1.5 : 1) * (N.t > TEMPOH ? 1.35 : 1); const p = c.t / c.sabar; if (p < .5 && !c.a1) { c.a1 = 1; c.g.userData.emosi(0); } if (p < .24 && !c.a2) { c.a2 = 1; c.g.userData.emosi(-1); cakap(c, pilihR(KATA.cepat)); }
    c.cek = (c.cek || 0) - dt; if (c.cek <= 0) { c.cek = 1; const t = c.pesan.find(t => t.lagi && (S.stok[t.id] || 0) < (st(t.id).isiAda() ? 0 : t.unit) && !st(t.id).wip() && !st(t.id).isiAda() && !N.siap.some(s => s.id === t.id) && !N.bancuh[t.id] && !TUKANG.some(k => N.w[k] && N.w[k].masak && N.w[k].masak.id === t.id)); c.kering = t ? (c.kering || 0) + 1 : 0; if (t && c.kering > 14) { cakap(c, KATA.habis); S.rep = had(S.rep - 1, 0, 100); N.lari++; pergi(c, 0); continue; } }
    if (c.t <= 0) { const m = c.online ? 'Lambat sangat, saya batalkan.' : pilihR(KATA.marah); cakap(c, m); N.komen.push([c.g.userData.i, m, false]); S.rep = had(S.rep - (c.online ? 1.5 : 2.5), 0, 100); N.lari++; N.combo = 0; bunyi.marah(); naikTeks(c.g, 'Lari!', 1); pergi(c, 0); }
  }
  if (N.kc) { const k = N.kc; k.t += dt; const tx = k.st === 2 ? k.s.x - 1.6 : k.s.x - .05; k.x += Math.sign(tx - k.x) * Math.min(Math.abs(tx - k.x), dt * (k.st === 2 ? 2 : .42)); kucing.position.set(k.x, MEJA + Math.abs(Math.sin(k.t * 9)) * .012, ZG - .43); kucing.rotation.y = k.st === 2 ? Math.PI : 0; if (k.st === 0 && k.t > 7) { k.st = 2; const q = Math.min(2, S.stok[k.s.id] || 0); S.stok[k.s.id] -= q; tabKotor = true; umum(q ? `Kucing curi ${q} ${D[k.s.id].unit}!` : 'Kucing merajuk, tak ada apa nak curi'); bunyi.meow(); } if (k.st === 2 && k.x < k.s.x - 1.5) { N.kc = null; kucing.visible = false; } }
  N.hujan = lerp(N.hujan, N.hujanKe, dt * .8);
}
/* gelembung cakap: yang terbaharu dahulu; yang bertindih disembunyikan supaya tak menghalang kerja.
   Dalam skrin melintang ia duduk di bawah muka, bukan di atas kepala. */
function susunCakap(dt) {
  const rd = rendah(), L = N.pel.concat(N.keluar).filter(c => { if (!c.el) return false; c.elT -= dt; if (c.elT > 0) return true; c.el.remove(); c.el = null; return false; }).sort((a, b) => b.elN - a.elN), guna = [], u = $('umum'), alas = rd || !stesen[idx] ? 1e9 : skrinPos(new T.Vector3(kamX, MEJA + (stesen[idx].id === 'kuih' ? .27 : .06), ZG - .5))[1] - 8; /* belon cakap jangan tutup barang atas meja */
  if (u.classList.contains('on')) guna.push([innerWidth / 2 - u.offsetWidth / 2, u.offsetTop, innerWidth / 2 + u.offsetWidth / 2, u.offsetTop + u.offsetHeight]);
  for (const c of L) {
    const e = c.el, tg = c.g.userData.o.tinggi || 1, [x, y, z, r] = skrinPos(c.g.position.clone().setY((rd ? 1.3 : 1.78) * tg)); if (!e._w) { e.style.left = e.style.top = 0; e.classList.toggle('dw', rd); e._w = e.offsetWidth / 2; e._h = e.offsetHeight; }
    const tepi = rd ? 236 : 6, cx = had(x, e._w + tepi, Math.max(e._w + tepi, r.width - e._w - tepi)), atas = rd ? y : Math.max(0, Math.min(y - 4, alas) - e._h), k = [cx - e._w, atas, cx + e._w, atas + e._h];
    const tunjukkan = z < 1 && x > (rd ? tepi - 20 : -40) && x < r.width - (rd ? tepi - 20 : -40) && !guna.some(q => k[0] < q[2] && k[2] > q[0] && k[1] < q[3] && k[3] > q[1]); e.style.visibility = tunjukkan ? 'visible' : 'hidden'; if (tunjukkan) guna.push(k);
    e.style.left = cx + 'px'; e.style.top = (rd ? atas : atas + e._h) + 'px';
  }
}
/* sebelum dan selepas berniaga: tiada bunyi pasar malam, hanya lagu muka depan. Majlis kahwin ada kompang dan suasana kenduri sendiri */
function suaraLuar() { const k = layar === 'impian' ? impian.meriah() : 0; bunyi.latar({}); bunyi.suasana(true); bunyi.kenduri(k); if (!k && layar !== 'jeda' && $('muat').hidden && !radio.hidup()) bunyi.muzik(); }
const rupa = () => layar === 'bank' ? ren.render(bank.sc, bank.kam) : layar === 'impian' ? ren.render(impian.sc, impian.kam) : layar === 'rumah' ? ren.render(rumah.sc, rumah.kam) : ren.render(pentas, kam);
function kemas(dt) {
  if (layar === 'bank' || layar === 'impian' || layar === 'rumah') { suaraLuar(); return layar === 'bank' ? bank.kemas(dt) : layar === 'rumah' ? rumah.kemas(dt) : impian.kemas(dt); }
  G.masa += dt; const t = G.masa, jalan = layar === 'niaga'; if (N && jalan) { niaga(dt); if (N) kemasTahan(dt); } if (N) { stesen.forEach(s => jalan && s.update(dt)); }
  if (layar === 'hias') kamHias(dt); else {
  const u = kam.userData, br = Math.sin(t * .9) * .004; let tx, ty, tz, p, yaw = 0; if (layar === 'tajuk') { const po = kam.aspect < .9; tx = po ? -8.6 : -7.4; ty = 2.32; tz = po ? -3.7 : -4.1; p = po ? -.05 : -.03; yaw = -Math.PI / 2 - (po ? .1 : .08) + Math.sin(t * .16) * .05; } else { tx = stesen[idx] ? stesen[idx].x : 0; ty = u.y; tz = u.z; p = u.p; if (stesen.length > 1 && kam.aspect > 1.1) tx = lerp(tx, xMeja(stesen.length - 1) / 2, .12); }
  const e = 1 - Math.exp(-dt * 7); kamX += (tx - kamX) * e; kam.position.set(kamX + sway.x * .05, lerp(kam.position.y, ty, e) + br * .3, lerp(kam.position.z, tz, e)); kam.rotation.order = 'YXZ'; kam.rotation.x = lerp(kam.rotation.x, p - sway.y * .05, e); kam.rotation.y = lerp(kam.rotation.y, yaw - sway.x * .12, e);
  }
  if (hiasG) { const q = hiasG.userData; q.lambai.forEach(m => { m.userData.lambai.rotation.z = -.5 + Math.sin(t * 5) * .28; m.rotation.z = Math.sin(t * 2.5) * .025; }); }
  const px = layar === 'tajuk' ? 0 : kamX; pusat = px; lampu.position.set(px - .75, 3.9, .55); lampu.target.position.set(px, .9, -1); muka.position.set(px, 2.05, -1.35); if (layar === 'hias') { lampu.position.set(xT() - 1.6, 4.2, -4.6); lampu.target.position.set(xT(), .7, -1.5); muka.position.set(xT(), 1.7, -3.2); } lor.forEach((l, i) => { l.position.x = px + (i - 1) * 4.4; l.position.z = layar === 'tajuk' ? -4 : -5.6; }); langit.position.x = px;
  orang.forEach(g => gerakOrang(g, dt)); gerakJiran(dt); if (N) susunCakap(dt);
  for (const f of terbang.slice()) { f.t += dt / f.d; const k = Math.min(1, f.t), b = f.b || f.ke.position.clone().add(new T.Vector3(0, 1.0 * (f.ke.userData.o.tinggi || 1), .33)); f.m.position.lerpVectors(f.a, b, k); f.m.position.y += Math.sin(k * Math.PI) * .22; f.m.rotation.y = k * 3; if (k >= 1) { terbang.splice(terbang.indexOf(f), 1); f.akhir(); } }
  for (const s of asapP) if (s.visible) { const q = s.userData; q.t += dt / q.d; if (q.t >= 1) { s.visible = false; continue; } s.position.x += q.vx * dt; s.position.y += q.vy * dt; const z = q.s * (1 + q.t * 2.4); s.scale.set(z, z, 1); s.material.opacity = Math.sin(q.t * Math.PI) * .3; }
  for (const k of KP) { const g = siapa(k).g, u = g.userData, lk = !!N && !!N.w[k] && N.w[k].leka > 0; if (g.visible) { /* berdiri sebelah dalam, menghadap pelanggan; berpaling bila main telefon */ const [px_, pz_, sb] = tempatKerja(k), hd = Math.PI + (sb || 1) * (lk ? 1.35 : sb ? .22 : 0); g.position.x = px_; g.position.z = ZG - pz_; g.rotation.y += Math.atan2(Math.sin(hd - g.rotation.y), Math.cos(hd - g.rotation.y)) * Math.min(1, dt * 6); u.sibuk = Math.max(0, u.sibuk - dt); u.anim(dt, 0, lk || u.sibuk > 0); u.telefon.visible = lk; if (lk) u.kepala.rotation.x += .4; } }
  /* tangan */
  const al = stesen[idx] ? stesen[idx].alat : 'tiada'; for (const k in tangan.userData.alat) tangan.userData.alat[k].visible = k === al; tangan.visible = layar !== 'tajuk' && layar !== 'hias'; const po = kam.aspect < .9, rehat = new T.Vector3(kamX + (po ? .3 : .42), MEJA + .13 + Math.sin(t * 1.4) * .006, po ? -.12 : -.22); if (cap) { cap.t += dt / .34; const k = Math.sin(Math.min(1, cap.t) * Math.PI); tangan.position.lerpVectors(rehat, cap.p, k * .96); tangan.position.y += k * .02; if (cap.t >= 1) cap = null; } else tangan.position.lerp(rehat, 1 - Math.exp(-dt * 14)); tangan.rotation.y = .28;
  /* cahaya, malam, hujan */
  const ml = N ? had(N.t / (TEMPOH * .45), 0, 1) : layar === 'tajuk' ? .1 : layar === 'hias' ? .62 : 0, pd = N && N.padam ? 1 : 0; langit.userData.malam.material.opacity = lerp(langit.userData.malam.material.opacity, ml, .05); langit.userData.bintang.material.opacity = ml * (N && N.hujan > .3 ? 0 : .8); const q = lampu.userData.q = lerp(lampu.userData.q ?? 1, pd ? .1 : 1, .2); lampu.intensity = 1.55 * q; muka.intensity = 1.1 * q; hemi.intensity = lerp(.62, .24, ml) * lerp(.5, 1, q); lor.forEach(l => l.intensity = lerp(1.1, 1.35, ml) * lerp(.12, 1, q)); A.M.nyala.color.setScalar(lerp(.22, 1.12, q)); A.M.mentol.color.setScalar(lerp(.12, 1, q)); halo.forEach((h, i) => { h.material.opacity = .5 * q; }); stesen.forEach(s => s.halo.forEach(h => h.material.opacity = .55 * q)); pentas.fog.color.copy(C('#6b4c4e')).lerp(C('#152430'), ml);
  const hj = N ? N.hujan : 0; hujanM.visible = hj > .05; if (hujanM.visible) { hujanM.position.x = kamX; hujanM.material.opacity = hj * .5; const a = hujanM.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { let y = a.getY(i) - dt * 8; if (y < 0) y += 5; a.setY(i, y); a.setY(i + 1, y + .2); } a.needsUpdate = true; } lantai.material.roughness = lerp(.92, .3, hj); lantai.material.envMapIntensity = lerp(.5, 1.5, hj);
  G.billboard.forEach(c => c.quaternion.copy(kam.quaternion)); if (N && jalan) lukisHud(); if (umT > 0 && (umT -= dt) <= 0) $('umum').classList.remove('on');
  const sr = { goreng: 0, bara: 0, didih: 0 }; if (N && jalan) stesen.forEach((s, i) => { const q = s.suara(), w = i === idx ? 1 : .28; for (const k in q) sr[k] = Math.min(1, sr[k] + q[k] * w); });
  if (N) { bunyi.latar({ ramai: (layar === 'niaga' || layar === 'radio' ? .62 - .26 * sepi() + Math.min(.3, N.pel.length * .04) + (N.viral ? .25 : 0) : .3) * (1 - hj * .4) * radio.ramai(), hujan: hj * .85, goreng: sr.goreng * .5, bara: sr.bara * .6, didih: sr.didih * .4, jenset: pd ? 0 : (layar === 'niaga' ? .16 : .06) * (S.naik.gen ? .4 : 1) }); bunyi.suasana(false); if (layar !== 'jeda' && $('muat').hidden && !radio.hidup()) bunyi.muzik(); } else suaraLuar(); if (radioM) { const q = radio.main() ? Math.sin(t * 13) : 0; radioM.scale.set(.4 * (1 - q * .012), .4 * (1 + q * .025), .4); }
}
let akhirT = 0, purata = 16, kira = 0, henti = false;
function gelung(t) { if (henti) return; requestAnimationFrame(gelung); const d = t - akhirT; akhirT = t; if (layar === 'muat') return; const bk = layar === 'urus' || layar === 'tutup'; if (!bk || kira % 6 === 0) { kemas(Math.min(.05, d / 1000 || .016)); rupa(); } kira++;
  if (layar === 'niaga' && d < 200) { purata = lerp(purata, d, .03); if (kira % 150 === 0 && purata > 30 && !S.ringan) { if (resHad > 1.1) { resHad = Math.max(1, resHad - .4); sesuai(); purata = 20; } else { ren.shadowMap.enabled = false; pentas.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); purata = 20; } } } }

/* browser hanya benarkan bunyi selepas sentuhan pertama, jadi pemain menekan sekali untuk masuk.
   Kalau bunyi dah dibenarkan (contohnya app yang diinstall), terus masuk. */
async function masuk() {
  $('radioB').innerHTML = `<img src="${ikon.radio}" alt="">`; const buka = () => { bunyi.mula(); $('muat').hidden = true; berita(); }; if (!bunyi.ios) bunyi.mula(); /* iPhone: tunggu sentuhan dulu */ await new Promise(r => setTimeout(r, 250)); const c = bunyi.uji().c; if ((!c && !bunyi.ios) || c && c.state === 'running' || !S.bunyi) return buka();
  $('muatB').parentNode.hidden = true; $('muatT').textContent = 'Pasar Malam Simulator'; const b = $('masuk'); b.hidden = false; $('muat').onclick = buka;
}
async function mula(d) {
  const p = d && d.P || baca(KUNCI), l = !p && (d && d.S || baca(KUNCI_LAMA)); if (p && p.v === 2 && p.niaga) P = Object.assign(P, p); else if (l && l.v === 1 && Array.isArray(l.milik)) pindah(l); if (!D[P.aktif]) P.aktif = 'apam'; bukaNiaga(P.aktif); if (l) simpan(); if (semuaR().some(q => q.hadiah27)) { P.hadiah27 = 1; batalGanda(); }
  const maju = (p, t) => { $('muatB').style.width = p * 100 + '%'; $('muatT').textContent = t; return new Promise(r => setTimeout(r, 30)); };
  try { await maju(.1, 'Pasang kanopi…'); await Promise.race([Promise.all(['40px "Lilita One"', '40px "Permanent Marker"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => { }); await binaDunia(maju); idx = 0; binaGerai(S.milik); setLatar(); sesuai(); { const po = kam.aspect < .9; kamX = po ? -8.6 : -7.4; kam.position.set(kamX, 2.32, po ? -3.7 : -4.1); kam.rotation.set(-.05, -Math.PI / 2 - .1, 0, 'YXZ'); } tunjuk('tajuk'); requestAnimationFrame(gelung); masuk(); if (ADA_AKAUN) { const k = document.createElement('script'); k.src = 'akaun.js'; document.body.append(k); } }
  catch (e) { console.error(e); $('muatT').textContent = 'Game tak dapat dibuka. Muat semula halaman, atau guna pelayar lain yang menyokong WebGL.'; }
}
window.PM = { bunyi, get S() { return S; }, get N() { return N; }, get P() { return P; }, get stesen() { return stesen; }, kam, ren, pentas, serah, hala, kemas, tunjuk, lukisHud, ACARA, henti: () => henti = true, rupa, bank, impian, rumah, masukRumah, potret, kongsi, fotoGerai, sasaran: n => { const v = new T.Vector3(); stesen[idx].hits.find(h => h.userData.nama === n).getWorldPosition(v); v.project(kam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; } };
window.claude?.hot?.snapshot?.(() => ({ P: simpanan() }));
window.claude?.hot?.ready ? window.claude.hot.ready(mula) : mula(window.claude?.hot?.data ?? {});
}
