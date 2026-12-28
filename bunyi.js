'use strict';
/* bunyi.js: rakaman sebenar dalam folder bunyi/, ditambah kesan yang dijana dengan Web Audio.
   Sumber rakaman (diolah dan digabung):
   ramai   : crowded-bar, crowd, restaurant (projek Moodist; Pixabay Content License / CC0), Restaurant Ambiance oleh stephan (domain awam)
   hujan   : rain-on-tent (Moodist)            goreng : heavy-rain (Moodist) ditapis + Fire Crackling 01 oleh kingsrow, Fire_Loop oleh ReadeOnly (CC0)
   didih   : boiling-water (Moodist)           bara   : Burning Fire oleh Vurca (CC0)
   jenset  : engine2_idle_loop2, engine2_up oleh ReadeOnly (CC0)
   guruh   : 20120202 Bangkok Thunderstorm oleh kijjaz (CC0)
   tuang   : WATER_INTO_GLASS_CLOSE_01 oleh justingregoire (CC0)    limpah : Pouring beer into a glass oleh edhutschek (CC0)
   kucing  : cat meow oleh tuberatanka, Cat wants something oleh Jeanine2012, catAttack oleh Zabuhailo (CC0)
   laung-* : suara dijana dengan ElevenLabs (elevenlabs.io)
   syiling, nota, qr, plastik, kertas, gelas : SFX Kit (CC0) */
const BUNYI = tetapan => {
  /* panjang gelung dalam saat; fail ada lebihan 0.1 saat di kedua-dua hujung supaya sambungan tak berbunyi */
  const GELUNG = { ramai: 40, hujan: 21, goreng: 6, bara: 4.4, didih: 6.2, jenset: 4.6 };
  const KLIP = ['tuang', 'limpah', 'hidup', 'guruh', 'kucing1', 'kucing2', 'kucing3', 'syiling', 'syiling2', 'nota', 'qr', 'plastik', 'kertas', 'gelas'];
  const LAUNG = ['umum1', 'umum2', 'umum3', 'umum4', 'apam', 'lekor', 'nasi', 'kuih', 'air', 'satay', 'gunting', 'ckt']; KLIP.push(...LAUNG.map(n => 'laung-' + n));
  const mentah = {}, ambil = u => { const h = new AbortController(), t = setTimeout(() => h.abort(), 12e3); return fetch(u, { signal: h.signal }).then(r => { clearTimeout(t); return r.ok ? r.arrayBuffer() : null; }).catch(() => null); };
  /* JN_CDN (ditetapkan dalam index.html): bunyi diambil dari jsDelivr supaya kuota GitHub Pages tak habis. Kalau gagal atau tiada jawapan 12 saat, ambil dari laman sendiri.
     Laungan boleh berada di dalam atau di luar folder bunyi */
  const CDN = window.JN_CDN || '', cari = async L => { for (const u of L) { const a = await ambil(u); if (a) return a; } return null; };
  for (const n of Object.keys(GELUNG).concat(KLIP)) { const l = n.startsWith('laung-'), d = `bunyi/${n}.mp3`, a = n + '.mp3'; mentah[n] = cari(CDN ? l ? [CDN + a, a, d] : [CDN + d, d] : l ? [d, a] : [d]); }
  /* tetapan Muzik hanya untuk muzik di gerai. Lagu muka depan sentiasa ada selagi Bunyi hidup, supaya pemain yang matikan muzik untuk dengar radio tak kehilangan lagu itu */
  const mz = () => tajuk || tetapan().muzik;
  let c, m, bL, bK, bM, jauh, tajuk = false, bising, seq = 0, nxt = 0; const B = {}, L = {}, tuang = {}, f = {}, R = Math.random, hidup = () => c && tetapan().bunyi, kini = () => c.currentTime;

  /* ---- iPhone dan iPad ----
     1. Web Audio disenyapkan oleh suis senyap kecuali sesi audio ditetapkan sebagai 'playback'.
     2. Bunyi yang dimulakan sebelum sentuhan, atau yang sedang berjalan semasa app ke latar belakang, boleh kekal senyap.
     Jadi gelung hanya dimulakan bila audio benar-benar berjalan, dan enjin dibina semula selepas jeda atau tukar app. */
  const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let usang = false, senyapEl = null;
  const sesi = () => {
    try { if (navigator.audioSession) { navigator.audioSession.type = tetapan().bunyi ? 'playback' : 'ambient'; return; } } catch (e) { }
    if (!IOS) return; if (!senyapEl) { const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), t = (o, x) => [...x].forEach((q, k) => b[o + k] = q.charCodeAt(0)); t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true); senyapEl = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); senyapEl.loop = true; senyapEl.setAttribute('playsinline', ''); }
    if (tetapan().bunyi) senyapEl.play().catch(() => { }); else senyapEl.pause();
  };
  const gelungkan = () => {
    if (!c || c.state !== 'running') return; for (const n in GELUNG) if (B[n] && !L[n]) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = B[n]; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + GELUNG[n]; g.gain.value = 0; s.connect(g).connect(bL); s.start(0, .1 + R() * GELUNG[n]); L[n] = { s, g, v: 0 }; }
  };
  f.mula = () => {
    if (c && !usang) { if (c.state !== 'running') { sesi(); c.resume().catch(() => { }); } else gelungkan(); return; }
    if (c) { const lama = c; lama.onstatechange = null; try { lama.close(); } catch (e) { } } for (const n in L) delete L[n]; for (const n in tuang) delete tuang[n]; usang = false; nxt = 0; seq = 0;
    sesi(); try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { c = null; return; }
    m = c.createGain(); m.gain.value = tetapan().bunyi ? 1 : 0; const had = c.createDynamicsCompressor(); had.threshold.value = -12; had.ratio.value = 5; m.connect(had).connect(c.destination);
    const bas = v => { const g = c.createGain(); g.gain.value = v; g.connect(m); return g; }; bL = bas(1); bK = bas(1); bM = c.createGain(); bM.gain.value = mz() ? tajuk ? 2.3 : .75 : 0; jauh = c.createBiquadFilter(); jauh.type = 'lowpass'; jauh.frequency.value = tajuk ? 7500 : 2600; bM.connect(jauh).connect(m);
    bising = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = bising.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    const kini_ = c; for (const n in mentah) if (!B[n]) mentah[n].then(a => a && kini_.decodeAudioData(a.slice(0))).then(b => { if (b) { B[n] = b; gelungkan(); } }).catch(() => { });
    c.onstatechange = gelungkan; c.resume().then(gelungkan).catch(() => { }); gelungkan();
  };
  f.henti = () => { if (senyapEl) senyapEl.pause(); if (c && c.state === 'running') c.suspend(); if (IOS) usang = true; };
  f.suis = () => { if (!c) return; sesi(); m.gain.setTargetAtTime(tetapan().bunyi ? 1 : 0, kini(), .05); bM.gain.setTargetAtTime(mz() ? tajuk ? 2.3 : .75 : 0, kini(), .1); };
  f.ios = IOS;
  /* aras gelung latar, dipanggil setiap bingkai; hanya dihantar kalau berubah */
  f.latar = a => { if (!c) return; for (const n in L) { const v = a[n] || 0; if (Math.abs(v - L[n].v) > .012 || (!v && L[n].v)) { L[n].v = v; L[n].g.gain.setTargetAtTime(v, kini(), n === 'ramai' || n === 'hujan' ? .7 : .12); } } };

  const main = (n, v = 1, laju = 1, t = 0, o = {}) => {
    if (!hidup() || !B[n]) return null; const s = c.createBufferSource(), g = c.createGain(), w = kini() + t; s.buffer = B[n]; s.playbackRate.value = laju; g.gain.setValueAtTime(v, w); if (o.lama) { g.gain.setValueAtTime(v, w + o.lama * .25); g.gain.exponentialRampToValueAtTime(.001, w + o.lama); }
    s.connect(g).connect(bK); if (o.gelung) s.loop = true; s.start(w, o.dari || 0); if (o.lama) s.stop(w + o.lama + .02); return { s, g };
  };
  const nada = (hz, t, d, j = 'sine', v = .16, ke, bas) => { if (!hidup()) return; const o = c.createOscillator(), g = c.createGain(); o.type = j; o.frequency.setValueAtTime(hz, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(bas || bK); o.start(t); o.stop(t + d + .02); };
  const desir = (t, d, fr, v, j = 'bandpass', bas) => { if (!hidup()) return; const s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = bising; s.loop = true; a.type = j; a.frequency.value = fr; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .15); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(a).connect(g).connect(bas || bK); s.start(t, R() * 1.5); s.stop(t + d + .02); };
  const buat = g => (...a) => { if (hidup()) g(...a); };

  /* ---- dapur ---- */
  f.desis = buat(() => { if (!main('goreng', 1.05, .95 + R() * .15, 0, { lama: 1.5, dari: .1 + R() * 4 })) desir(kini(), .7, 4200, .28, 'highpass'); });
  f.tabur = buat(() => { for (let i = 0; i < 7; i++) desir(kini() + i * .035 + R() * .015, .045, 2200 + R() * 2600, .16); });
  f.kipas = buat(() => { for (let i = 0; i < 7; i++) desir(kini() + i * .24, .2, 420 + (i % 2) * 220, .42); });
  f.ting = buat(() => { [1, 2.76, 5.4].forEach((k, i) => nada(1180 * k, kini(), .5 / (i + 1), 'sine', .11 / (i + 1))); });
  f.pop = buat(() => nada(300 + R() * 60, kini(), .07, 'sine', .16, 520));
  f.buang = buat(() => { nada(150, kini(), .16, 'sine', .28, 60); desir(kini(), .14, 700, .25); });
  f.bungkus = buat(id => { if (id === 'air') { for (let i = 0; i < 4; i++) main('gelas', .22 + R() * .15, 1.5 + R() * .9, i * .07 + R() * .03); } else if (id === 'kuih') main('plastik', .5, 1.1); else { main('kertas', .75, .9 + R() * .2); main('kertas', .5, 1.15, .16); } });
  f.serah = buat(() => main('plastik', .6, .9 + R() * .25));

  /* ---- tuang air: nada naik apabila cawan makin penuh ---- */
  f.tuangMula = buat(id => {
    f.tuangHenti(id, 1); const x = main('tuang', .0001, .9); if (!x) return; const t = kini(), p = c.createBiquadFilter(); p.type = 'peaking'; p.Q.value = 2.2; p.gain.value = 9; p.frequency.setValueAtTime(420, t); p.frequency.exponentialRampToValueAtTime(1900, t + 3.1); x.s.disconnect(); x.s.connect(p).connect(x.g); x.g.gain.cancelScheduledValues(t); x.g.gain.setValueAtTime(.0001, t); x.g.gain.linearRampToValueAtTime(.4, t + .06); x.g.gain.linearRampToValueAtTime(.27, t + 3.1); x.s.playbackRate.setValueAtTime(.9, t); x.s.playbackRate.linearRampToValueAtTime(1.3, t + 3.1); x.s.loop = true; x.s.loopStart = 1; tuang[id] = x;
  });
  f.tuangHenti = (id, senyap) => { const x = tuang[id]; if (!x) return; delete tuang[id]; const t = kini(); x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, .025); x.s.stop(t + .25); if (!senyap) [0.16, .34, .62].forEach((d, i) => nada(760 + R() * 500, t + d, .06, 'sine', .09 - i * .025, 1700 + R() * 500)); };
  f.tuangHabis = () => { for (const k in tuang) f.tuangHenti(k, 1); };
  f.limpah = buat(() => { main('limpah', .9, 1.05); });

  /* ---- duit dan pelanggan ---- */
  f.nota = buat(() => main('nota', .8, 1));
  f.duit = buat(tunai => { if (tunai ? main('syiling', .8, .95 + R() * .1) : main('qr', .8)) return; [1180, 1570, 2100].forEach((x, i) => nada(x, kini() + i * .07, .28, 'triangle', .13)); });
  f.gunting = buat(() => { desir(kini(), .07, 5200, .32, 'highpass'); nada(2600, kini() + .05, .05, 'square', .05); desir(kini() + .07, .05, 3600, .24, 'highpass'); });
  /* rumah atau majlis naik satu peringkat */
  f.bina = buat(n => { for (let i = 0; i < 4; i++) { nada(190 + i * 12, kini() + i * .13, .05, 'square', .1); desir(kini() + i * .13, .05, 1400, .25); } nada(523 * Math.pow(1.122, n * 2), kini() + .55, .25, 'triangle', .15); });
  /* mesin ATM */
  f.kunciATM = buat(() => nada(1320, kini(), .06, 'square', .035)); f.okATM = buat(() => { nada(880, kini(), .1, 'triangle', .14); nada(1320, kini() + .1, .18, 'triangle', .14); });
  f.kadATM = buat(() => { desir(kini() + .12, .28, 1500, .2); nada(150, kini() + .42, .06, 'square', .08); }); f.pintuATM = buat(() => { desir(kini(), .22, 900, .26); nada(110, kini() + .2, .06, 'square', .07); });
  f.kiraATM = buat(n => { for (let i = 0; i < n; i++) { if (!main('nota', .5, 1.5 + R() * .3, i * .1, { lama: .12 })) desir(kini() + i * .1, .06, 3200, .16); } }); f.resitATM = buat(() => { for (let i = 0; i < 7; i++) desir(kini() + i * .075, .05, 2600, .13); main('kertas', .4, 1.1, .5); });
  f.marah = buat(() => { nada(300, kini(), .18, 'triangle', .12); nada(220, kini() + .16, .28, 'triangle', .12); });
  f.menang = buat(() => [523, 659, 784, 1046].forEach((x, i) => nada(x, kini() + i * .12, .4, 'triangle', .14)));
  /* Laung: suara Bahasa Melayu (fail bunyi/laung-*.mp3); loceng tangan jika fail belum dimuat */
  f.laung = buat(kunci => {
    if (main('laung-' + kunci, 1.05, .98 + R() * .04) || (kunci === 'gunting' || kunci === 'ckt') && main('laung-umum1', 1.05, .98 + R() * .04)) return; /* suara umum jika fail jualan baru belum dimuat naik */
    for (let i = 0; i < 6; i++) [1, 2.02, 3.01, 4.2].forEach((k, j) => nada(880 * k * (i % 2 ? 1.03 : 1), kini() + i * .13, .45 / (j + 1), 'sine', .13 / (j + 1)));
  });
  /* peniaga lain melaung dari jauh */
  f.jiran = (pilih, k = 1) => { /* pilih: senarai laungan yang sesuai dengan jualan pemain */
    const L = Array.isArray(pilih) ? pilih : ['umum2', 'umum4'], x = main('laung-' + L[Math.floor(R() * L.length)], (.13 + R() * .06) * k, .95 + R() * .1); if (!x) return;
    const a = c.createBiquadFilter(), b = c.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 480; b.type = 'lowpass'; b.frequency.value = 2600; x.s.disconnect(); x.s.connect(a).connect(b).connect(x.g); /* sayup, macam pembesar suara */
  };

  /* ---- kejadian ---- */
  f.meow = buat(() => main(R() < .6 ? 'kucing1' : 'kucing2', .8)); f.halau = buat(() => main('kucing3', .55));
  f.guruh = buat(() => { main('guruh', 1.1); main('guruh', .5, .8, 9 + R() * 8); });
  f.padam = buat(() => { const x = main('hidup', .8, 1, 0, { lama: 1.6 }); if (x) { x.s.playbackRate.setValueAtTime(1, kini()); x.s.playbackRate.exponentialRampToValueAtTime(.25, kini() + 1.4); } });
  f.tarik = buat(() => { desir(kini(), .32, 1500, .5); const x = main('hidup', .8, .7, .16, { lama: .5 }); if (!x) nada(90, kini() + .1, .3, 'sawtooth', .15, 60); });
  f.enjin = buat(() => main('hidup', .9));

  /* ---- lagu: melodi akordion, bes dan rentak kompang. Penuh di menu utama, sayup dari pembesar suara jiran semasa berniaga ---- */
  const MEL = [392, 0, 494, 587, 0, 494, 587, 659, 587, 0, 494, 440, 392, 0, 0, 0, 440, 0, 494, 587, 0, 494, 440, 392, 440, 0, 330, 0, 294, 0, 0, 0,
    587, 0, 659, 784, 0, 659, 587, 494, 659, 0, 587, 494, 440, 0, 0, 0, 392, 440, 494, 0, 587, 0, 494, 440, 392, 0, 330, 294, 392, 0, 0, 0];
  const BES = [98, 131, 98, 73.4, 98, 82.4, 73.4, 98], AKOR = [[392, 494], [330, 523], [392, 494], [370, 440], [392, 494], [330, 494], [370, 440], [392, 494]];
  const akordion = (hz, t, d, v) => { const g = c.createGain(), a = c.createBiquadFilter(); a.type = 'lowpass'; a.frequency.value = 2400; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v * .8, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); for (const q of [-7, 6]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz; o.detune.value = q; o.connect(a); o.start(t); o.stop(t + d + .02); } a.connect(g).connect(bM); };
  f.suasana = diTajuk => { if (!c || diTajuk === tajuk) return; tajuk = diTajuk; const t = kini(); jauh.frequency.setTargetAtTime(tajuk ? 7500 : 2600, t, .4); bM.gain.setTargetAtTime(mz() ? tajuk ? 2.3 : .75 : 0, t, tajuk || tetapan().muzik ? .4 : .1); if (tajuk) { seq = 0; nxt = t + .1; } };
  f.muzik = () => {
    if (!hidup() || !mz() || c.state !== 'running') return; const p = .2; if (nxt < kini()) nxt = kini() + .05;
    while (nxt < kini() + .4) {
      const i = seq % 64, b = i % 8, bar = i >> 3, isi = tajuk || seq % 192 < 128;
      if (b === 0 || b === 3 || b === 6) nada(140, nxt, .17, 'sine', .13, 68, bM); if (b === 2 || b === 4 || b === 7) desir(nxt, .055, 1750, .075, 'bandpass', bM); if (b % 2) desir(nxt, .03, 6500, .018, 'highpass', bM);
      if (isi) {
        if (b === 0 || b === 4) nada(BES[bar] * (b ? 1.5 : 1), nxt, .36, 'triangle', .13, 0, bM); if (tajuk && (b === 2 || b === 6)) for (const h of AKOR[bar]) akordion(h / 2, nxt, .16, .016);
        if (MEL[i]) { let n = 1; while (n < 4 && i + n < 64 && !MEL[i + n]) n++; akordion(MEL[i], nxt, p * n * .92, .04); }
      }
      seq++; nxt += p;
    }
  };
  /* ---- majlis kahwin: kompang dan suasana kenduri ----
     Pukulan kompang dijana sebagai gelombang (kulit bergetar + hentakan tangan): 'bum' di tengah, 'pak' di tepi.
     Tiga pemukul bertingkah (melalu, menyilang, menganak), kemudian bersama-sama pada bar akhir */
  const TINGKAH = ['b.pp.pb.b.pp.p.p', '.p..b..p.p..b.p.', 'b..p.p.pb..p.pp.'], SERENTAK = 'b.b.ppp.b.b.p.p.';
  let KP = null, kA = 0, kSeq = 0, kNxt = 0, kR = null;
  const pukulan = (jenis, kadar) => {
    const lama = jenis === 'b' ? .42 : .2, n = Math.floor(kadar * lama), d = new Float32Array(n), M = jenis === 'b' ? [[172, 1, 11], [274, .8, 15], [367, .55, 19], [502, .35, 26], [690, .2, 34]] : [[455, .5, 34], [735, .62, 40], [1120, .5, 48], [1630, .36, 58], [2380, .2, 70]];
    let lp = 0, hp = 0; for (let i = 0; i < n; i++) { const t = i / kadar, lentur = jenis === 'b' ? 1 + .22 * Math.exp(-t * 38) : 1 + .06 * Math.exp(-t * 60); let v = 0; for (const [hz, a, r] of M) v += a * Math.exp(-t * r) * Math.sin(6.2832 * hz * lentur * t); const w = R() * 2 - 1; lp += (w - lp) * (jenis === 'b' ? .12 : .55); hp += (lp - hp) * .06; v += (lp - hp) * (jenis === 'b' ? .9 * Math.exp(-t * 90) : 1.5 * Math.exp(-t * 75)); d[i] = v * Math.min(1, t * 900); }
    for (const [ms, g] of [[19, .22], [33, .15], [52, .1]]) { const q = Math.floor(kadar * ms / 1000); for (let i = n - 1; i >= q; i--) d[i] += d[i - q] * g; } /* pantulan khemah */
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] = d[i] / pk * Math.min(1, (n - i) / (kadar * .03)); return d;
  };
  f.pukulan = pukulan;
  f.kenduri = aras => {
    if (!c || c.state !== 'running') return;
    if (!aras) { if (kR) { const { s, g } = kR; g.gain.setTargetAtTime(0, kini(), .25); s.stop(kini() + 1.5); kR = null; } kA = 0; return; }
    if (!KP || KP.c !== c) { KP = { c }; for (const j of ['b', 'p']) { const d = pukulan(j, c.sampleRate), b = c.createBuffer(1, d.length, c.sampleRate); b.copyToChannel(d, 0); KP[j] = b; } kR = null; }
    if (!kA) { kSeq = 0; kNxt = kini() + .35; } kA = aras; if (!hidup()) return;
    /* tetamu berbual, jauh lebih perlahan daripada kompang */
    if (!kR && B.ramai) { const s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = B.ramai; s.loop = true; s.playbackRate.value = 1.06; a.type = 'lowpass'; a.frequency.value = 1500; g.gain.value = 0; g.gain.setTargetAtTime(.3 * aras, kini(), .6); s.connect(a).connect(g).connect(bK); s.start(0, R() * 30); kR = { s, g }; }
    const p = .13; if (kNxt < kini()) kNxt = kini() + .05; while (kNxt < kini() + .4) {
      const i = kSeq % 16, bar = (kSeq >> 4) % 8, rehat = kSeq >> 4 > 0 && (kSeq >> 4) % 24 > 21; if (!rehat) TINGKAH.forEach((T, o) => { if (aras < 1 && o === 2) return; const x = (bar === 7 ? SERENTAK : T)[i]; if (x === '.') return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = KP[x]; s.playbackRate.value = [1, 1.07, .93][o] * (.985 + R() * .03); g.gain.value = (x === 'b' ? .5 : .3) * (i % 4 ? .82 : 1.08) * (.88 + R() * .2) * (bar === 7 ? .8 : 1) * (aras < 1 ? .85 : 1); s.connect(g); if (c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = [-.35, .4, 0][o]; g.connect(q).connect(bK); } else g.connect(bK); s.start(kNxt + R() * .009); });
      if (R() < .03) { const n = 1 + Math.floor(R() * 2); for (let q = 0; q < n; q++) main('gelas', .1 + R() * .08, 1.6 + R() * .8, .1 + q * .16); } /* sudu dan pinggan */
      kSeq++; kNxt += p;
    }
  };
  f.uji = () => ({ c, B, L, tuang, keluar: m }); return f;
};
