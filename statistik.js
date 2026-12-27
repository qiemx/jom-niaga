'use strict';
/* statistik.js: papan statistik untuk pembuat game. Baca GoatCounter setiap 15 saat dengan token "Read statistics" yang ditampal oleh pemilik.
   Token tak pernah ditulis dalam fail ini: ia hanya dalam browser pemilik */
{
  const API = 'https://jomniaga.goatcounter.com/api/v0/', KT = 'jom-niaga-statistik-token', SELA = 15e3, PENUH = 3e5, JAM = 36e5, HARI = 864e5, KL = 8 * JAM;
  const $ = i => document.getElementById(i), nf = new Intl.NumberFormat('en-MY'), n2 = n => nf.format(n);
  const ls = { g: () => { try { return localStorage.getItem(KT) || ''; } catch (e) { return ''; } }, s: v => { try { v ? localStorage.setItem(KT, v) : localStorage.removeItem(KT); } catch (e) { } } };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const tidur = ms => new Promise(r => setTimeout(r, ms));
  let token = ls.g(), beza = KL, idBuka = 0, julat = 7, sesi = 0, jamPoll = 0, penuhPada = 0, okPada = 0, sampel = null, minit = new Map(), D = {}, hariIni = '';

  /* masa: semua dikira ikut waktu Malaysia, walau apa pun zon masa dalam GoatCounter */
  const kl = t => new Date(t + KL), kunci = t => kl(t).toISOString().slice(0, 10), mulaHari = t => Math.floor((t + KL) / HARI) * HARI - KL;
  const BL = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'], HR = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const tkh = t => kl(t).getUTCDate() + ' ' + BL[kl(t).getUTCMonth()], jam12 = h => (h % 12 || 12) + (h < 12 ? ' pagi' : h < 14 ? ' tgh' : h < 19 ? ' ptg' : ' mlm');
  const zon = z => { const m = /[A-Z][A-Za-z_]+\/[A-Za-z_/-]+/.exec(JSON.stringify(z || '')); try { if (!m) return /UTC/.test(JSON.stringify(z || '')) ? 0 : KL; const d = new Date(Math.floor(Date.now() / 6e4) * 6e4), p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: m[0], hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - d; } catch (e) { return KL; } };

  class Ralat extends Error { constructor(k, m) { super(m); this.k = k; } }
  const ambil = async (p, q = {}) => {
    let r; const c = new AbortController(), t = setTimeout(() => c.abort(), 12e3);
    try { r = await fetch(API + p + '?' + new URLSearchParams(q), { headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, signal: c.signal, cache: 'no-store' }); if (r.ok) return await r.json(); }
    catch (e) { throw new Ralat('net', 'Tak dapat sambung ke GoatCounter. Cuba lagi sebentar.'); } finally { clearTimeout(t); }
    if (r.status === 401) throw new Ralat('token', 'Token tak dikenali. Salin semula token penuh dari GoatCounter.');
    if (r.status === 403) throw new Ralat('token', 'Token ini tiada kebenaran "Read statistics". Buat token baru dan tanda pilihan itu.');
    throw new Ralat('net', r.status === 429 ? 'GoatCounter minta perlahankan sebentar. Cuba lagi sendiri.' : 'GoatCounter ada masalah (' + r.status + '). Cuba lagi sendiri.');
  };
  const masa = t => new Date(t).toISOString().slice(0, 19) + 'Z';
  const hits = async (dari, ke) => {
    const j = await ambil('stats/hits', { start: masa(dari), end: masa(ke), limit: 50 }), o = { b: new Map(), m: new Map() };
    for (const h of j.hits || []) { const p = String(h.path || ''), k = h.event ? (p === 'mula-berniaga' ? 'm' : '') : (p.replace(/\/+$/, '') === '/jom-niaga' ? 'b' : ''); if (!k) continue; if (k === 'b') idBuka = h.path_id;
      for (const s of h.stats || []) { const a = Date.parse(s.day + 'T00:00:00Z') - beza; (s.hourly || []).forEach((v, i) => { if (v) { const t = a + i * JAM; o[k].set(t, (o[k].get(t) || 0) + v); } }); } }
    return o;
  };
  const jumlah = (m, a, b) => { let n = 0; for (const [t, v] of m) if (t >= a && t < b) n += v; return n; };

  /* carta turus berpasangan */
  const cantik = m => { if (m <= 4) return 1; const p = 10 ** Math.floor(Math.log10(m / 4)); return [1, 2, 5, 10].map(x => x * p).find(x => x * 4 >= m); };
  const S = (t, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const carta = (kotak, data, o) => {
    kotak._l = [data, o]; const W = kotak.clientWidth; if (!W) return; const H = o.t || 210, at = 20, bw = 24, mx = Math.max(1, ...data.map(d => Math.max(d.m, d.b))), g = cantik(mx), at4 = Math.ceil(mx / g) * g;
    const kr = Math.max(26, n2(at4).length * 7.5 + 10), lb = W - kr, jl = lb / data.length, y = v => at + (H - at - bw) * (1 - v / at4), tb = Math.max(1.5, Math.min(24, (jl * .78 - 2) / 2));
    const s = S('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', tabindex: 0, 'aria-label': o.aria });
    for (let v = 0; v <= at4; v += g) { s.append(S('line', { x1: kr, x2: W, y1: y(v), y2: y(v), stroke: v ? 'var(--grid)' : '#b9ab95', 'stroke-width': 1 })); const t = S('text', { x: kr - 7, y: y(v) + 4, 'text-anchor': 'end' }); t.textContent = n2(v); s.append(t); }
    const jalur = S('rect', { y: at, height: H - at - bw, width: jl, fill: '#1d1512', opacity: 0 }); s.append(jalur);
    const turus = (x, v, w) => { if (!v) return; const a = y(v), h = y(0) - a, r = Math.min(4, tb / 2, h); s.append(S('path', { d: `M${x} ${a + h}V${a + r}Q${x} ${a} ${x + r} ${a}H${x + tb - r}Q${x + tb} ${a} ${x + tb} ${a + r}V${a + h}Z`, fill: w })); };
    data.forEach((d, i) => { const c = kr + jl * (i + .5); turus(c - 1 - tb, d.m, 'var(--main)'); turus(c + 1, d.b, 'var(--buka)'); });
    /* satu label sahaja: turus paling tinggi, supaya tiada turus lain di belakang angka */
    const tp = data.reduce((a, d, i) => Math.max(d.m, d.b) > (a < 0 ? 0 : Math.max(data[a].m, data[a].b)) ? i : a, -1); if (tp >= 0 && !o.senyap) { const d = data[tp], v = Math.max(d.m, d.b), w = n2(v).length * 8, c = kr + jl * (tp + .5) + (d.b >= d.m ? 1 : -1) * (1 + tb / 2), t = S('text', { x: Math.min(W - w / 2, Math.max(kr + w / 2, c)), y: y(v) - 6, 'text-anchor': 'middle', class: 'pt' }); t.textContent = n2(v); s.append(t); }
    data.forEach((d, i) => { if (!d.x) return; const c = kr + jl * (i + .5), L = d.x.length * 6.6 / 2, t = S('text', { x: Math.max(kr + L - 4, Math.min(W - L, c)), y: H - 6, 'text-anchor': 'middle' }); t.textContent = d.x; s.append(t); });
    const tip = el('div', 'tip'); tip.hidden = true; let kini = -1;
    const tunjuk = i => { kini = i; if (i < 0) { tip.hidden = true; jalur.setAttribute('opacity', 0); return; } const d = data[i]; tip.textContent = ''; tip.append(el('b', '', d.n)); for (const [w, n, v] of [['main', 'Mula berniaga', d.m], ['buka', 'Buka game', d.b]]) { const q = el('div', 'nm', n + ': ' + n2(v)); q.style.setProperty('--w', `var(--${w})`); tip.append(q); } tip.hidden = false; jalur.setAttribute('x', kr + jl * i); jalur.setAttribute('opacity', .07); const c = kr + jl * (i + .5), w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, c > W / 2 ? c - w - 14 : c + 14)) + 'px'; };
    const cari = e => { const x = (e.clientX - s.getBoundingClientRect().left) - kr; return x < 0 ? -1 : Math.min(data.length - 1, Math.floor(x / jl)); };
    s.addEventListener('pointermove', e => tunjuk(cari(e))); s.addEventListener('pointerdown', e => tunjuk(cari(e))); s.addEventListener('pointerleave', () => tunjuk(-1)); s.addEventListener('blur', () => tunjuk(-1));
    s.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tunjuk(Math.max(0, Math.min(data.length - 1, kini + d))); } });
    /* jangan lukis semula semasa jari atau kekunci masih di atas carta */
    const fokus = kotak.contains(document.activeElement) && document.activeElement.tagName === 'svg', lama = kotak._k; kotak.replaceChildren(s, tip); kotak._k = () => kini; if (fokus) s.focus({ preventScroll: true }); const i = lama ? lama() : -1; if (i >= 0 && i < data.length) tunjuk(i);
  };
  const jadual = (kotak, kepala, data) => { const t = el('table'), h = el('tr'), b = el('tbody'), th = el('thead'); for (const k of [kepala, 'Mula berniaga', 'Buka game']) h.append(el('th', '', k)); th.append(h); for (const d of data) { const r = el('tr'); r.append(el('td', '', d.n), el('td', '', n2(d.m)), el('td', '', n2(d.b))); b.append(r); } t.append(th, b); kotak.replaceChildren(t); };

  const peratus = (m, b) => b ? Math.min(100, Math.round(m / b * 100)) : 0;
  const lukisHari = () => {
    const a = mulaHari(Date.now()), m = jumlah(D.kini.m, a, a + HARI), b = jumlah(D.kini.b, a, a + HARI); $('hM').textContent = n2(m); $('hB').textContent = n2(b); document.title = n2(m) + ' main hari ini | Jom Niaga!';
    $('tarikh').textContent = HR[kl(a).getUTCDay()] + ', ' + tkh(a); const sm = jumlah(D.lama.m, a - HARI, a), sb = jumlah(D.lama.b, a - HARI, a);
    $('ringkas').textContent = (b ? peratus(m, b) + '% yang buka game terus mula berniaga. ' : 'Belum ada kiraan hari ini. ') + (sm + sb ? `Semalam: ${n2(sm)} main, ${n2(sb)} buka${kunci(a - HARI) === '2026-12-27' ? ' (kiraan bermula 9:51 malam)' : ''}.` : '');
    const d = Array.from({ length: 24 }, (_, h) => ({ n: jam12(h), x: h % 6 ? '' : jam12(h), m: D.kini.m.get(a + h * JAM) || 0, b: D.kini.b.get(a + h * JAM) || 0 })); carta($('cJ'), d, { aria: `Carta turus ikut jam hari ini. ${n2(m)} mula berniaga, ${n2(b)} buka game.` }); jadual($('tJ'), 'Jam', d.filter((q, h) => a + h * JAM <= Date.now()));
  };
  const lukisLama = () => {
    const a = mulaHari(Date.now()), d = Array.from({ length: julat }, (_, i) => { const t = a - (julat - 1 - i) * HARI, src = t === a ? D.kini : D.lama; return { n: HR[kl(t).getUTCDay()] + ', ' + tkh(t), x: julat === 7 ? (innerWidth < 500 ? HR[kl(t).getUTCDay()].slice(0, 3) : tkh(t)) : (julat - 1 - i) % 7 ? '' : tkh(t), m: jumlah(src.m, t, t + HARI), b: jumlah(src.b, t, t + HARI) }; });
    const m = d.reduce((q, x) => q + x.m, 0), b = d.reduce((q, x) => q + x.b, 0); $('jum').textContent = `${n2(m)} kali mula berniaga daripada ${n2(b)} kali buka game dalam ${julat} hari.`; carta($('cH'), d, { aria: `Carta turus ${julat} hari. ${n2(m)} mula berniaga, ${n2(b)} buka game.` }); jadual($('tH'), 'Hari', d.slice().reverse());
  };
  const lukisLangsung = () => {
    const k = Math.floor(Date.now() / 6e4), d = Array.from({ length: 30 }, (_, i) => { const t = k - 29 + i, v = minit.get(t) || { m: 0, b: 0 }, l = 29 - i; return { n: l ? l + ' minit lepas' : 'Minit ini', x: l === 29 ? '29 minit lepas' : l === 15 ? '15 minit' : l === 0 ? 'kini' : '', ...v }; });
    for (const t of minit.keys()) if (t < k - 40) minit.delete(t); const m = d.reduce((q, x) => q + x.m, 0), b = d.reduce((q, x) => q + x.b, 0); $('lM').textContent = n2(m); $('lB').textContent = n2(b); carta($('cL'), d, { t: 120, senyap: 1, aria: `30 minit terakhir: ${n2(m)} mula berniaga, ${n2(b)} buka game.` });
    const l = D.mula ? Math.floor((Date.now() - D.mula) / 6e4) : 0; $('notaL').textContent = l < 30 ? `Dikira sejak halaman ini dibuka, ${l ? l + ' minit lalu' : 'baru sebentar tadi'}. Biar ia terbuka untuk tengok orang masuk.` : 'Kemas kini setiap 15 saat selagi halaman ini terbuka.';
  };
  const RUJUK = [[/threads/i, 'Threads'], [/instagram/i, 'Instagram'], [/makakami/i, 'MakaKami'], [/facebook|fb\.(com|me)/i, 'Facebook'], [/whatsapp|wa\.me/i, 'WhatsApp'], [/tiktok/i, 'TikTok'], [/^t\.co|twitter|^x\.com/i, 'X'], [/google/i, 'Google'], [/github/i, 'GitHub']], SAIZ = { phone: 'Telefon', tablet: 'Tablet', desktop: 'Komputer', desktophd: 'Komputer skrin besar', unknown: 'Tak diketahui' };
  let nn; try { nn = new Intl.DisplayNames(['ms', 'en'], { type: 'region' }); } catch (e) { }
  const nama = { pR: s => { const n = String(s.name || '').replace(/^www\./, ''); if (!n) return 'Terus atau tak diketahui'; const r = RUJUK.find(x => x[0].test(n)); return r ? r[1] : n; }, pN: s => { try { if (nn && /^[A-Z]{2}$/.test(s.id)) return nn.of(s.id); } catch (e) { } return s.name || 'Tak diketahui'; }, pS: s => s.name || 'Tak diketahui', pZ: s => SAIZ[s.id] || s.name || 'Tak diketahui' };
  const pecah = (id, st) => { const g = new Map(); for (const s of st) if (s.count) { const n = nama[id](s); g.set(n, (g.get(n) || 0) + s.count); } let a = [...g].sort((x, y) => y[1] - x[1]); const j = a.reduce((q, x) => q + x[1], 0); if (a.length > 7) a = [...a.slice(0, 6), ['Lain-lain', a.slice(6).reduce((q, x) => q + x[1], 0)]]; const mx = Math.max(1, ...a.map(x => x[1]));
    $(id).replaceChildren(...(a.length ? a.map(([n, v]) => { const l = el('li'), t = el('div', 'a'), b = el('div', 'b'), i = el('i'); t.append(el('span', '', n), el('span', '', n2(v))); t.title = Math.round(v / j * 100) + '%'; i.style.width = v / mx * 100 + '%'; b.append(i); l.append(t, b); return l; }) : [el('li', 'kecil', 'Belum ada data.')])); };

  const hal = (k, t) => { $('hal').className = k; const s = $('hal').lastElementChild; if (s.textContent !== t) s.textContent = t; };
  const detik = () => { if (!okPada || $('papan').hidden) return; const s = Math.round((Date.now() - okPada) / 1e3); if (s < 45) hal('ok', 'Langsung'); else hal('silap', 'Kemas kini ' + (s < 90 ? s + ' saat' : Math.round(s / 60) + ' minit') + ' lepas'); };
  const akhirJam = () => (Math.floor(Date.now() / JAM) + 1) * JAM;
  const pecahan = async s => { const a = mulaHari(Date.now()) - (julat - 1) * HARI, j = julat; for (const [id, p] of [['pR', 'toprefs'], ['pN', 'locations'], ['pS', 'systems'], ['pZ', 'sizes']]) { if (s !== sesi || j !== julat) return; const r = idBuka ? await ambil('stats/' + p, { start: masa(a), end: masa(akhirJam()), include_paths: idBuka, limit: 100 }) : { stats: [] }; if (s !== sesi || j !== julat) return; pecah(id, r.stats || []); await tidur(320); } };
  const ambilPenuh = async s => { const a = mulaHari(Date.now()), l = await hits(a - 29 * HARI, akhirJam()); if (s !== sesi) return; D.lama = l; hariIni = kunci(a); penuhPada = Date.now(); };
  const ambilKini = async s => { const a = mulaHari(Date.now()), k = await hits(a, akhirJam()); if (s !== sesi) return; const t = Date.now(), q = { t, h: kunci(a), m: jumlah(k.m, a, a + HARI), b: jumlah(k.b, a, a + HARI) }; if (sampel && sampel.h === q.h && t - sampel.t < 9e4) { const i = Math.floor(t / 6e4), v = minit.get(i) || { m: 0, b: 0 }; v.m += Math.max(0, q.m - sampel.m); v.b += Math.max(0, q.b - sampel.b); minit.set(i, v); } else { minit.clear(); D.mula = t; } sampel = q; D.kini = k; okPada = t; };

  let gagal = 0, sibuk = 0;
  const pusing = async s => {
    if (s !== sesi || document.hidden || sibuk === s) return; clearTimeout(jamPoll); sibuk = s;
    try { const penuh = !D.lama || Date.now() - penuhPada > PENUH || hariIni !== kunci(Date.now()); if (penuh) { await ambilPenuh(s); await tidur(320); } if (s !== sesi) return; await ambilKini(s); if (s !== sesi) return; gagal = 0; $('silap').hidden = true; $('papan').hidden = false; $('masuk').hidden = true; lukisHari(); lukisLangsung(); lukisLama(); detik(); if (penuh) { await tidur(320); await pecahan(s); } }
    catch (e) { if (s !== sesi) return; if (e.k === 'token') return minta(e.message); if (!(e instanceof Ralat)) console.error(e); gagal++; const t = e instanceof Ralat ? e.message : 'Ada data yang tak dapat dibaca. Cuba lagi sendiri.'; if ($('papan').hidden) { $('silapT').textContent = t; $('silapT').hidden = false; hal('silap', 'Belum disambung'); } else { $('silap').textContent = t; $('silap').hidden = false; detik(); } }
    if (sibuk === s) sibuk = 0; if (s === sesi) { clearTimeout(jamPoll); jamPoll = setTimeout(() => pusing(s), Math.min(3e5, SELA * 2 ** Math.min(4, gagal))); }
  };
  const minta = m => { sesi++; clearTimeout(jamPoll); okPada = 0; sampel = null; minit.clear(); D = {}; idBuka = 0; $('papan').hidden = true; $('masuk').hidden = false; $('silapT').hidden = !m; $('silapT').textContent = m || ''; document.title = 'Statistik pemain | Jom Niaga!'; hal('', 'Belum disambung'); };
  const mula = async () => { const s = ++sesi; gagal = 0; hal('', 'Menyambung…'); try { const me = await ambil('me'); if (s !== sesi) return; beza = zon(me.user && me.user.settings && me.user.settings.timezone); ls.s(token); } catch (e) { if (s !== sesi) return; if (e.k === 'token') { ls.s(''); token = ''; return minta(e.message); } $('masuk').hidden = !!ls.g(); if (!ls.g()) return minta(e.message); $('masuk').hidden = false; $('silapT').textContent = e.message; $('silapT').hidden = false; hal('silap', 'Belum disambung'); jamPoll = setTimeout(mula, 2e4); return; } await tidur(320); pusing(s); };

  $('borang').onsubmit = e => { e.preventDefault(); clearTimeout(jamPoll); token = $('tok').value.trim(); if (!token) return; $('silapT').hidden = true; $('tok').value = ''; mula(); };
  $('keluar').onclick = () => { ls.s(''); token = ''; minta(); };
  document.querySelectorAll('.tab button').forEach(b => b.onclick = () => { julat = +b.dataset.h; document.querySelectorAll('.tab button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (!D.lama) return; lukisLama(); const s = sesi; pecahan(s).catch(e => { if (s !== sesi) return; if (e.k === 'token') return minta(e.message); $('silap').textContent = e.message; $('silap').hidden = false; }); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && token && D.lama) pusing(sesi); });
  let ub; addEventListener('resize', () => { clearTimeout(ub); ub = setTimeout(() => { if (D.kini && !$('papan').hidden) { lukisLama(); for (const i of ['cJ', 'cL']) if ($(i)._l) carta($(i), ...$(i)._l); } }, 150); });
  setInterval(detik, 5e3);
  if (token) mula(); else minta();
}
