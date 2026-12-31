'use strict';
/* aset.js: semua model 3D pasar malam dibina dengan kod Three.js (tiada fail luar).
   Kit menggabungkan banyak bentuk asas menjadi satu mesh berwarna supaya ringan di telefon. */
const ASET = (() => {
  const T = THREE, PI = Math.PI;
  const C = h => new T.Color(h).convertSRGBToLinear();
  let benih = 7;
  const rnd = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const V2 = (x, y) => new T.Vector2(x, y);

  /* ---------- bahan ---------- */
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .72, metalness: 0, envMapIntensity: .55 }, o));
  const M = {
    biasa: std({}),
    kilat: std({ roughness: .28, envMapIntensity: .9 }),
    besi: std({ roughness: .3, metalness: .75, envMapIntensity: 1.25 }),
    jauh: new T.MeshLambertMaterial({ vertexColors: true }),
    nyala: new T.MeshBasicMaterial({ vertexColors: true }),
    mentol: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    kaca: new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .2, roughness: .05, envMapIntensity: 1.6, depthWrite: false }),
  };

  /* ---------- bentuk asas ---------- */
  const kotak = (w, h, d) => new T.BoxGeometry(w, h, d);
  const sil = (a, b, h, s = 20, buka = false) => new T.CylinderGeometry(a, b, h, s, 1, buka);
  const bola = (r, a = 16, b = 12) => new T.SphereGeometry(r, a, b);
  const kubah = (r, p = .5, a = 20, b = 10) => new T.SphereGeometry(r, a, b, 0, PI * 2, 0, PI * p);
  const donat = (r, t, a = 10, b = 24, arc = PI * 2) => new T.TorusGeometry(r, t, a, b, arc);
  const larik = (pts, s = 24) => new T.LatheGeometry(pts.map(p => V2(p[0], p[1])), s);
  const kapsul = (r, l, s = 12) => {
    const p = [];
    for (let i = 0; i <= 5; i++) { const a = -PI / 2 + i / 5 * PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r - l / 2]); }
    for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r + l / 2]); }
    return larik(p, s);
  };
  const tekan = (bentuk, d, bevel = .006) => new T.ExtrudeGeometry(bentuk, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 });
  const kotakBulat = (w, h, d, r = .012) => {
    const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y);
    const g = tekan(s, Math.max(.001, d - 2 * r), r); g.translate(0, 0, -(d - 2 * r) / 2); return g;
  };

  class Kit {
    constructor() { this.b = []; }
    /* warna: '#hex' atau ['#bawah','#atas']; o.r putaran, o.s skala, o.j bintik warna */
    add(geo, warna, x = 0, y = 0, z = 0, o = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3);
      const a = C(Array.isArray(warna) ? warna[0] : warna), b = Array.isArray(warna) ? C(warna[1]) : null, c = new T.Color();
      let lo = 1e9, hi = -1e9;
      if (b) for (let i = 0; i < n; i++) { const yy = p.getY(i); lo = Math.min(lo, yy); hi = Math.max(hi, yy); }
      for (let i = 0; i < n; i++) {
        c.copy(a); if (b) c.lerp(b, (p.getY(i) - lo) / (hi - lo || 1));
        if (o.j) { const h = Math.sin(p.getX(i) * 912.3 + p.getY(i) * 517.7 + p.getZ(i) * 733.1) * 4375.5; c.multiplyScalar(1 + (h - Math.floor(h) - .5) * 2 * o.j); }
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const s = o.s === undefined ? [1, 1, 1] : Array.isArray(o.s) ? o.s : [o.s, o.s, o.s], r = o.r || [0, 0, 0];
      g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(r[0], r[1], r[2])), new T.Vector3(s[0], s[1], s[2])));
      this.b.push([g.attributes.position.array, g.attributes.normal.array, col]);
      return this;
    }
    geo() {
      let n = 0; for (const b of this.b) n += b[0].length;
      const P = new Float32Array(n), N = new Float32Array(n), W = new Float32Array(n); let k = 0;
      for (const b of this.b) { P.set(b[0], k); N.set(b[1], k); W.set(b[2], k); k += b[0].length; }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(W, 3));
      return g;
    }
    mesh(mat = M.biasa, bayang = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = bayang; m.receiveShadow = bayang; return m; }
  }
  const kump = (...m) => { const g = new T.Group(); m.forEach(x => x && g.add(x)); return g; };

  /* ---------- papan tanda & tekstur kanvas ---------- */
  const FON = '"Lilita One","Arial Black",sans-serif', TULIS = '"Permanent Marker","Lilita One",cursive';
  function kanvas(w, h, lukis) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; lukis(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function papan(teks, w, h, bg, fg, o = {}) {
    const ph = 160, pw = Math.round(ph * w / h);
    const tex = kanvas(pw, ph, (x) => {
      x.fillStyle = bg; x.fillRect(0, 0, pw, ph);
      if (o.jalur) { x.fillStyle = o.jalur; x.fillRect(0, 0, pw, 16); x.fillRect(0, ph - 16, pw, 16); }
      const b = teks.split('\n'); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
      let s = Math.min(110, 130 / b.length); x.font = `${s}px ${o.tulis ? TULIS : FON}`;
      const lebar = Math.max(...b.map(t => x.measureText(t).width)); if (lebar > pw - 30) { s *= (pw - 30) / lebar; x.font = `${s}px ${o.tulis ? TULIS : FON}`; }
      b.forEach((t, i) => x.fillText(t, pw / 2, ph / 2 + (i - (b.length - 1) / 2) * s * 1.02 + 4));
    });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, side: o.dua ? T.DoubleSide : T.FrontSide }));
    if (o.malap) m.material.color.setScalar(o.malap); return m;
  }
  /* logo bulat di papan tanda: satu lukisan untuk setiap jenis jualan, dalam bulatan berjejari 1 */
  const LUKIS = x => {
    const b = (f, s, w = .07) => { if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(); } };
    return {
      o: (cx, cy, a, c, f, s, r = 0, w) => { x.beginPath(); x.ellipse(cx, cy, a, c, r, 0, Math.PI * 2); b(f, s, w); },
      p: (t, f, s, w, tutup = true) => { x.beginPath(); t.forEach((q, i) => q.length > 4 ? x.bezierCurveTo(...q) : q.length > 2 ? x.quadraticCurveTo(...q) : i ? x.lineTo(...q) : x.moveTo(...q)); if (tutup) x.closePath(); b(f, s, w); },
      g: (t, s, w) => { x.beginPath(); t.forEach((q, i) => q.length > 2 ? x.quadraticCurveTo(...q) : i ? x.lineTo(...q) : x.moveTo(...q)); b(0, s, w); },
      k: (cx, cy, w, h, j, f, s, r = 0, t) => { x.save(); x.translate(cx, cy); x.rotate(r); x.beginPath(); x.moveTo(-w / 2 + j, -h / 2); x.arcTo(w / 2, -h / 2, w / 2, h / 2, j); x.arcTo(w / 2, h / 2, -w / 2, h / 2, j); x.arcTo(-w / 2, h / 2, -w / 2, -h / 2, j); x.arcTo(-w / 2, -h / 2, w / 2, -h / 2, j); x.closePath(); b(f, s, t); x.restore(); },
      u: (cx, cy, r, f, s, w) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI); x.closePath(); b(f, s, w); },
    };
  };
  const LOGO = {
    apam(x) { x.fillStyle = '#e8a33c'; x.beginPath(); x.arc(0, .3, .72, Math.PI, 0); x.fill(); x.fillStyle = '#b5651d'; x.fillRect(-.72, .26, 1.44, .16); x.fillStyle = '#ffd21f'; for (let i = -2; i < 3; i++) { x.beginPath(); x.arc(i * .26, .34, .1, 0, 7); x.fill(); } },
    lekor(x, l) { for (const [a, b, c] of [[-.3, -.18, -1.25], [.3, -.18, -1.9], [0, -.26, -1.57]]) { l.k(a, b, 1, .3, .15, '#b9702f', '#7a4218', c); l.k(a, b, .62, .06, .03, '#dd9a55', 0, c); } l.p([[-.5, .12], [.5, .12], [.36, .74], [-.36, .74]], '#fff', '#b02a20'); l.p([[-.47, .26], [.47, .26], [.42, .5], [-.42, .5]], '#e0342b'); },
    nasi(x, l) { l.p([[-.82, .3], [0, .82, .82, .3], [.6, .02], [-.6, .02]], '#2f9a4c', '#1c6b33'); x.beginPath(); x.arc(-.12, .28, .5, Math.PI, 0); x.closePath(); x.fillStyle = '#fffdf4'; x.fill(); x.strokeStyle = '#b9ad92'; x.lineWidth = .06; x.stroke(); for (const [a, b] of [[-.3, .1], [-.1, -.04], [.08, .12], [-.16, .16]]) l.k(a, b, .1, .04, .02, '#d9ceb2', 0, a * 3); l.o(.44, .22, .24, .19, '#fff', '#c9b98f', -.2, .05); l.o(.45, .23, .11, .1, '#ff9d1f'); l.o(-.2, .37, .34, .13, '#c4201c'); l.o(-.3, .34, .05, .03, '#ff7a5a'); l.o(.2, .42, .13, .09, '#a9d95c', '#3f8a2c', 0, .04); },
    kuih(x, l) { ['#ff7fae', '#fff', '#5cc46a', '#fff', '#ff7fae'].forEach((w, i) => l.k(-.2, -.36 + i * .16, .82, .165, .02, w)); l.k(-.2, -.04, .84, .82, .05, 0, '#a83a68', 0, .06); for (const [a, b] of [[.18, .48], [.55, .42], [.4, .12]]) { l.o(a, b, .22, .22, '#3f9d3a', '#22671f', 0, .05); for (const [c, d] of [[-.08, -.08], [.07, -.02], [-.02, .09]]) l.k(a + c, b + d, .09, .035, .015, '#fff', 0, c * 9); } },
    air(x, l) { l.g([[.1, -.3], [.24, -.84], [.44, -.84]], '#1c6fd0', .1); l.p([[-.42, -.4], [.42, -.4], [.3, .76], [-.3, .76]], '#ffe0e6'); l.p([[-.39, -.16], [.39, -.16], [.3, .76], [-.3, .76]], '#ef3f62'); l.k(-.12, .02, .2, .2, .04, '#ffd3dc', 0, .3); l.k(.14, .14, .2, .2, .04, '#ffd3dc', 0, -.35); l.p([[-.42, -.4], [.42, -.4], [.3, .76], [-.3, .76]], 0, '#8e1a34'); l.k(0, -.42, 1, .14, .06, '#fff', '#8e1a34', 0, .06); },
    satay(x, l) { for (const d of [-.36, 0, .36]) { x.save(); x.translate(d * .75, d * .75); x.rotate(-.785); l.g([[-.84, 0], [.76, 0]], '#c9964e', .07); for (let i = 0; i < 4; i++) { l.k(-.2 + i * .23, 0, .23, .25, .08, '#a8561f', '#5e2a0c', 0, .05); l.k(-.2 + i * .23, -.05, .1, .05, .02, '#e59a4a'); } x.restore(); } },
    buah(x, l) { l.u(0, -.24, .82, '#1f8a3c'); l.u(0, -.24, .69, '#eaf7c8'); l.u(0, -.24, .6, '#ee3a3f'); for (const [a, b] of [[-.32, -.06], [0, -.1], [.32, -.06], [-.16, .14], [.16, .14]]) l.o(a, b, .04, .07, '#2a1410'); },
    goreng(x, l) { x.save(); x.rotate(.7); l.k(0, .5, .16, .56, .08, '#fff6e4', '#8a6a44', 0, .06); l.o(-.09, .78, .12, .1, '#fff6e4', '#8a6a44', 0, .06); l.o(.09, .78, .12, .1, '#fff6e4', '#8a6a44', 0, .06); l.k(0, .6, .11, .3, .05, '#fff6e4'); l.p([[-.12, .4], [-.62, .16, -.6, -.76, 0, -.76], [.6, -.76, .62, .16, .12, .4]], '#d57a22', '#8a3f0c'); for (const [a, b] of [[-.2, -.4], [.16, -.5], [.22, -.12], [-.12, -.02], [0, -.26]]) l.o(a, b, .07, .05, '#f5b04e', 0, a * 3); x.restore(); },
    belon(x, l) { for (const [a, b, w, s] of [[-.4, -.22, '#1c8fe0', '#0f5c96'], [.4, -.22, '#ffc61a', '#b88200'], [0, -.4, '#ef3f7f', '#9c1a48']]) { l.g([[a, b + .36], [a * .4, .4, 0, .82]], '#5a5a66', .05); l.p([[a - .08, b + .42], [a, b + .3], [a + .08, b + .42]], w, s, .04); l.o(a, b, .28, .35, w, s, 0, .05); l.o(a - .1, b - .13, .05, .09, 'rgba(255,255,255,.8)', 0, .4); } },
    baju(x, l) { l.p([[-.26, -.6], [0, -.36, .26, -.6], [.46, -.54], [.84, -.16], [.58, .1], [.42, -.06], [.42, .66], [-.42, .66], [-.42, -.06], [-.58, .1], [-.84, -.16], [-.46, -.54]], '#1c6fd0', '#0f3f7c'); l.k(0, .16, .82, .16, .01, '#ffd21f'); },
    murtabak(x, l) { x.save(); x.rotate(-.14); l.k(0, .06, 1.24, 1.02, .12, '#eda63a', '#8f4a10'); for (const [a, b] of [[-.42, -.24], [.02, -.28], [.44, -.2], [-.4, .3], [.06, .34], [.42, .28]]) { l.o(a, b, .12, .09, '#b9651b', 0, a); l.o(a + .09, b + .1, .04, .03, '#3f9a3a'); } l.g([[-.21, -.44], [-.21, .56]], '#8f4a10', .05); l.g([[.21, -.44], [.21, .56]], '#8f4a10', .05); l.g([[-.61, .06], [.61, .06]], '#8f4a10', .05); x.restore(); },
    roti(x, l) { x.save(); x.rotate(-.3); l.k(0, .24, 1.5, .34, .16, '#d98f3c', '#8a4a14'); l.p([[-.74, .1], [-.5, .26, -.32, .1], [-.1, .28, .1, .1], [.34, .28, .52, .1], [.66, .22, .76, .1], [.7, -.06], [-.7, -.06]], '#4fae3c'); l.k(0, .02, 1.4, .14, .06, '#8a3d1a'); l.k(0, -.2, 1.5, .42, .2, '#efab52', '#8a4a14'); l.g([[-.54, -.14], [-.36, -.3], [-.18, -.14], [0, -.3], [.18, -.14], [.36, -.3], [.54, -.14]], '#d8241c', .075); x.restore(); },
    kasut(x, l) { l.p([[-.78, -.34], [-.6, -.22, -.4, -.4], [-.24, -.44], [.02, -.06, .4, .04], [.82, .1, .8, .38], [-.78, .38]], '#e5322d', '#7c1210'); l.p([[-.8, .34], [.82, .34], [.8, .56, .62, .56], [-.64, .56], [-.82, .54, -.8, .34]], '#fff', '#33333c', .06); for (const a of [0, .15, .3]) l.g([[-.16 + a, -.2 + a * .62], [-.3 + a, -.04 + a * .62]], '#fff', .07); l.g([[-.66, .16], [-.3, .26, .1, .16]], '#fff', .09); },
  };
  LOGO.gunting = LOGO.goreng;
  /* empat jualan undian pemain */
  LOGO.takoyaki = (x, l) => { l.p([[-.84, .08], [.84, .08], [.62, .6], [-.62, .6]], '#e9cf9e', '#8a6a3a'); for (const [a, b] of [[-.44, .02], [0, -.04], [.44, .02], [-.22, -.3], [.22, -.3]]) { l.o(a, b, .25, .23, '#d9953f', '#8a4a14', 0, .05); l.o(a, b - .08, .18, .1, '#4a210c'); } l.g([[-.6, -.06], [-.4, -.2], [-.2, -.06], [0, -.2], [.2, -.06], [.4, -.2], [.6, -.06]], '#fffbef', .06); l.g([[.34, -.36], [.78, -.84]], '#e6c48a', .06); for (const [a, b] of [[-.3, -.4], [.08, -.42], [.46, -.1]]) l.o(a, b, .06, .03, '#3f8a2c', 0, a * 4); };
  LOGO.dessert = (x, l) => { l.p([[-.5, -.42], [.5, -.42], [.36, .8], [-.36, .8]], '#e9eef2', '#5a6470'); l.p([[-.47, -.3], [.47, -.3], [.44, -.02], [-.44, -.02]], '#fdf8ee'); l.p([[-.44, -.02], [.44, -.02], [.41, .32], [-.41, .32]], '#ffb22e'); l.p([[-.41, .32], [.41, .32], [.37, .76], [-.37, .76]], '#f2efe6'); for (const [a, b] of [[-.2, .5], [.05, .6], [.24, .46], [-.06, .4]]) l.o(a, b, .05, .05, '#fff', '#c9c0ae', 0, .03); l.p([[-.56, -.42], [-.46, -.84, .46, -.84, .56, -.42]], 'rgba(230,238,244,.9)', '#5a6470', .05); l.k(-.08, -.5, .16, .16, .03, '#ff951a', 0, .5); l.k(.14, -.46, .14, .14, .03, '#ffb22e', 0, 1.1); l.g([[.16, -.36], [.5, -.9]], '#ff7aa8', .07); };
  LOGO.rojak = (x, l) => { l.u(0, -.06, .8, '#c99a5b'); l.u(0, -.06, .68, '#e0b878'); l.p([[-.66, -.06], [-.4, -.36, 0, -.36], [.4, -.36, .66, -.06]], '#4a2410', '#2a1208'); for (const [a, b, w, r] of [[-.36, -.24, '#4fa33a', .4], [-.04, -.36, '#ffd43a', -.3], [.3, -.26, '#e8506a', .2], [.1, -.14, '#a8d45a', .8], [-.18, -.08, '#ffd43a', 0]]) l.k(a, b, .2, .18, .03, w, '#2a1208', r, .03); for (let i = 0; i < 9; i++) l.o(-.44 + i * .11, -.3 - (i % 3) * .07, .035, .028, '#e8c08a'); l.g([[.12, -.24], [.5, -.86]], '#e6c48a', .06); };
  LOGO.rotijohn = LOGO.roti;
  LOGO.ckt = (x, l) => { l.p([[-.82, -.02], [-.62, .66, 0, .7], [.62, .66, .82, -.02]], '#33302f', '#15100e'); for (const [a, b, r] of [[-.36, .04, .2], [.02, .1, .24], [.38, .03, .2], [-.16, -.08, .2], [.2, -.1, .2]]) { l.o(a, b, r, r * .62, '#b8692a', '#7a3c10', a, .05); l.o(a, b, r * .5, r * .26, '#dc9448'); } l.g([[-.34, -.2], [-.46, -.44, -.28, -.7]], '#ff7a1c', .12); l.g([[0, -.26], [-.14, -.54, .08, -.86]], '#ffb31c', .13); l.g([[.32, -.2], [.22, -.44, .4, -.7]], '#ff7a1c', .12); l.o(-.1, .02, .12, .1, '#ff8a5a', '#c8481c', 0, .05); l.g([[.1, .16], [.34, .22]], '#3f9a34', .08); };
  /* sepanduk bercetak: jalur warna, tajuk bergaris luar, baris kecil dan lukisan makanan ringkas */
  function sepanduk(tajuk, kecil, w, h, a, b, fg = '#ffffff', hias = '#ffd21f', bungkus = false, logo = ['apam']) {
    const ph = 256, pw = Math.min(2048, Math.round(ph * w / h));
    const t = kanvas(pw, ph, x => {
      const g = x.createLinearGradient(0, 0, 0, ph); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, pw, ph);
      x.fillStyle = hias; x.beginPath(); x.moveTo(0, ph); x.lineTo(0, ph * .8); x.bezierCurveTo(pw * .3, ph * .62, pw * .6, ph * 1.02, pw, ph * .74); x.lineTo(pw, ph); x.fill();
      x.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(pw * (i + .5) / 9, i % 2 ? 26 : ph * .66, 20 + (i * 7) % 26, 0, 7); x.fill(); }
      const bulat = (cx, cy, q, j) => { x.save(); x.translate(cx, cy); x.scale(q, q); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.lineJoin = x.lineCap = 'round'; (LOGO[j] || LOGO.apam)(x, LUKIS(x)); x.restore(); };
      const q = ph * .27, luas = pw > ph * 2.6; if (luas) { bulat(q * 1.2, ph * .45, q, logo[0]); bulat(pw - q * 1.2, ph * .45, q, logo[logo.length - 1]); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const had = pw - (luas ? q * 5.2 : 40); let s = 118; x.font = `${s}px ${FON}`; const l = x.measureText(tajuk).width; if (l > had) s *= had / l; x.font = `${s}px ${FON}`;
      /* bungkus: ayat panjang dipecah dua baris supaya huruf kekal besar */
      let B = [kecil], yt = .4; if (bungkus) { x.font = `44px ${FON}`; if (x.measureText(kecil).width > had * 1.12 && /\S\s+\S/.test(kecil)) { const m = kecil.length / 2, i = [...kecil.matchAll(/\s+/g)].map(q => q.index).sort((p, q) => Math.abs(p - m) - Math.abs(q - m))[0]; B = [kecil.slice(0, i), kecil.slice(i).trim()]; yt = .31; } x.font = `${s}px ${FON}`; }
      x.strokeStyle = 'rgba(20,10,8,.75)'; x.lineWidth = s * .17; x.strokeText(tajuk, pw / 2, ph * yt); x.fillStyle = fg; x.fillText(tajuk, pw / 2, ph * yt);
      B.forEach((t, i) => { const y = ph * (B.length > 1 ? [.65, .85][i] : .77), z = B.length > 1 ? 48 : 44; x.font = `${z}px ${FON}`; const k = Math.min(1, had / Math.max(1, x.measureText(t).width)); x.font = `${z * k}px ${FON}`; x.lineWidth = 9; x.strokeText(t, pw / 2, y); x.fillStyle = '#fff'; x.fillText(t, pw / 2, y); });
    });
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }));
  }
  const texGlow = kanvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const cahaya = (warna, s, op = .7) => { const m = new T.Sprite(new T.SpriteMaterial({ map: texGlow, color: C(warna), transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); m.scale.set(s, s, 1); return m; };

  /* ---------- MAKANAN ---------- */
  const setengah = (r, tebal, bevel = .008) => { const s = new T.Shape(); s.absarc(0, 0, r, 0, PI, false); s.closePath(); return tekan(s, tebal, bevel); };
  const rawak = (n, r, f) => { for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; f(Math.cos(a) * d, Math.sin(a) * d, i); } };

  function apamLipat(v) {
    const k = new Kit();
    k.add(setengah(.125, .012), ['#e8a33c', '#a85a18'], 0, .008, .004, { r: [-PI / 2, 0, 0], j: .12 });
    const isi = v === 'jagung' ? '#ffd23a' : '#c98a45';
    for (let i = 0; i < 26; i++) { const a = PI * (i + .5) / 26, r = .112 + rnd() * .012; k.add(bola(.0115, 7, 5), i % 4 == 0 && v !== 'jagung' ? '#fff3d6' : isi, Math.cos(a) * r, .03, -Math.sin(a) * r, { s: [1, .8, 1.2], j: .1 }); }
    k.add(setengah(.125, .012), ['#f0b04a', '#8c4512'], 0, .036, .004, { r: [-PI / 2 - .09, 0, 0], j: .16 });
    return k.mesh();
  }
  const topping = v => { const k = new Kit(); rawak(46, .105, (x, z, i) => v === 'jagung' ? k.add(bola(.01, 7, 5), '#ffcf2e', x, .006, z, { s: [1, .8, 1.3], j: .1 }) : k.add(kotak(.012, .008, .009), i % 3 ? '#b87333' : '#fff6e0', x, .006, z, { r: [rnd(), rnd() * 3, rnd()] })); return k.mesh(M.biasa); };

  function lekorTimbun(n, r, lapis = 3) {
    const k = new Kit();
    for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; k.add(sil(.017, .019, .085 + rnd() * .03, 9), ['#ffffff', '#d8d8d8'], Math.cos(a) * d, .018 + (i / n) * lapis * .022, Math.sin(a) * d, { r: [PI / 2 + (rnd() - .5) * .5, 0, rnd() * PI], j: .13 }); }
    return k;
  }
  const bahanMasak = w => std({ color: C(w), roughness: .5 });

  const beras = (k, w, r, t, n = 90) => {
    k.add(kubah(1), w, 0, 0, 0, { s: [r, t, r], j: .05 });
    for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, e = rnd() * PI / 2 * .95; k.add(bola(.0062, 5, 4), w, Math.cos(a) * Math.cos(e) * r, Math.sin(e) * t, Math.sin(a) * Math.cos(e) * r, { s: [1.9, .8, .8], r: [rnd() * 3, rnd() * 3, 0], j: .14 }); }
  };
  const WNASI = { putih: '#fffaf0', kerabu: '#6d8fe0' };

  const LAUK = {
    ayam: (k, x, y, z, s = 1, ry = 0) => {
      const c = Math.cos(ry), t = Math.sin(ry), at = (lx, ly, lz) => [x + (lx * c + lz * t) * s, y + ly * s, z + (-lx * t + lz * c) * s];
      k.add(bola(.036, 12, 9), ['#7a3410', '#d9822b'], ...at(0, .028, 0), { s: [1.25 * s, .85 * s, s], r: [0, ry, 0], j: .22 });
      k.add(sil(.011, .02, .05, 9), '#c26d22', ...at(.05, .026, 0), { r: [0, ry, -PI / 2], s, j: .15 });
      k.add(bola(.012, 8, 6), '#fff1d8', ...at(.08, .026, 0), { s });
    },
    ikan: (k, x, y, z, s = 1, ry = 0) => {
      const c = Math.cos(ry), t = Math.sin(ry), at = (lx, ly, lz) => [x + (lx * c + lz * t) * s, y + ly * s, z + (-lx * t + lz * c) * s];
      k.add(bola(.05, 14, 9), ['#5a3a22', '#c08a4a'], ...at(0, .02, 0), { s: [1.3 * s, .36 * s, .55 * s], r: [0, ry, 0], j: .22 });
      k.add(new T.ConeGeometry(.03, .045, 4), '#8c5a2c', ...at(-.078, .02, 0), { s: [s, s, .3 * s], r: [PI / 2, 0, -PI / 2 + ry] });
      for (let i = 0; i < 3; i++) k.add(kotak(.004, .004, .04), '#4a2510', ...at(-.015 + i * .02, .038, 0), { r: [0, ry + .4, 0], s });
      k.add(bola(.005, 6, 5), '#ffffff', ...at(.046, .032, .012), { s });
    },
    telur: (k, x, y, z, s = 1, ry = 0) => {
      k.add(kubah(.03, .5, 14, 7), '#fffdf5', x, y + .024 * s, z, { r: [PI, ry, 0], s: [1.25 * s, .8 * s, s] });
      k.add(sil(.0299, .0299, .002, 18), '#fffdf5', x, y + .024 * s, z, { r: [0, ry, 0], s: [1.25 * s, s, s] });
      k.add(kubah(.015, .5, 12, 6), '#ffa21c', x, y + .024 * s, z, { s: [s, .5 * s, s] });
    },
    sayur: (k, x, y, z, s = 1) => {
      for (let i = 0; i < 9; i++) { const a = i * 2.4; k.add(donat(.018, .005, 5, 10, PI * 1.4), i % 3 ? '#3f8f2e' : '#79b93c', x + Math.cos(a) * .022 * s, y + (.012 + (i % 3) * .008) * s, z + Math.sin(a) * .022 * s, { r: [PI / 2 + rnd(), rnd() * 3, 0], s, j: .1 }); }
      k.add(kotak(.022, .004, .007), '#f2772b', x + .01 * s, y + .034 * s, z, { r: [0, 1, .2], s }); k.add(kotak(.022, .004, .007), '#f2772b', x - .016 * s, y + .032 * s, z + .012 * s, { r: [0, -.6, .1], s });
    },
    sambal: (k, x, y, z, s = 1) => {
      k.add(kubah(1, .5, 14, 7), ['#8e1408', '#d42a14'], x, y, z, { s: [.034 * s, .024 * s, .03 * s], j: .22 });
      for (let i = 0; i < 6; i++) k.add(bola(.004, 5, 4), '#ffb35c', x + (rnd() - .5) * .04 * s, y + .02 * s, z + (rnd() - .5) * .03 * s, { s });
    },
    /* ayam gepuk: ayam goreng yang ditumbuk pecah, disapu sambal */
    gepuk: (k, x, y, z, s = 1, ry = 0) => {
      const c = Math.cos(ry), t = Math.sin(ry), at = (lx, ly, lz) => [x + (lx * c + lz * t) * s, y + ly * s, z + (-lx * t + lz * c) * s];
      [[0, 0, .036, 1.35, 1.05], [-.036, .014, .024, 1.2, 1], [.03, -.022, .022, 1.1, 1.2], [-.018, -.03, .02, 1.3, .9], [.02, .028, .021, 1, 1.1]].forEach(([a, b, r, u, v], i) => k.add(bola(r, 11, 8), ['#8a430f', i % 2 ? '#eaa544' : '#d98a2e'], ...at(a, .014, b), { s: [u * s, .42 * s, v * s], r: [0, ry + i, 0], j: .26 }));
      for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .02 + rnd() * .036; k.add(kotak(.009, .005, .007), i % 3 ? '#f0b75a' : '#b5651d', ...at(Math.cos(a) * r * 1.2, .026 + rnd() * .005, Math.sin(a) * r), { r: [rnd(), rnd() * 3, rnd()], s, j: .2 }); }
      k.add(sil(.007, .009, .045, 8), '#fff1d8', ...at(.066, .017, .006), { r: [0, ry, -PI / 2], s }).add(bola(.011, 8, 6), '#fff1d8', ...at(.09, .018, .006), { s });
      for (let i = 0; i < 6; i++) k.add(bola(.012, 8, 6), ['#8e1408', '#d42a14'], ...at(-.028 + i * .011, .027, Math.sin(i * 1.9) * .014), { s: [1.2 * s, .5 * s, s], j: .2 });
    },
  };
  const KUIH = {
    karipap: (k, x, y, z, s = 1, ry = 0) => {
      k.add(setengah(.036, .008, .009), ['#d98a2e', '#f0b558'], x, y + .008 * s, z + .012 * s, { r: [-PI / 2, 0, ry], s, j: .1 });
      k.add(kubah(1, .5, 14, 6), ['#c9791f', '#f5bf62'], x - Math.sin(ry) * .004, y + .014 * s, z - .004 * s, { s: [.027 * s, .017 * s, .015 * s], r: [0, ry, 0], j: .1 });
      for (let i = 0; i < 9; i++) { const a = PI * i / 8, lx = Math.cos(a) * .043, lz = .012 - Math.sin(a) * .043; k.add(bola(.0062, 6, 5), '#c97d22', x + (lx * Math.cos(ry) + (lz - .012) * Math.sin(ry)) * s, y + .013 * s, z + .012 * s + (-lx * Math.sin(ry) + (lz - .012) * Math.cos(ry)) * s, { s }); }
    },
    serimuka: (k, x, y, z, s = 1) => {
      k.add(kotakBulat(.05, .02, .042, .003), '#fff8ea', x, y + .011 * s, z, { s, j: .06 });
      k.add(kotakBulat(.05, .018, .042, .004), ['#4f9a2f', '#7cc24a'], x, y + .03 * s, z, { s });
    },
    onde: (k, x, y, z, s = 1) => {
      k.add(bola(.022, 14, 10), ['#4d9a34', '#86c94f'], x, y + .021 * s, z, { s });
      for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, e = (rnd() - .25) * PI / 2; k.add(kotak(.009, .0022, .0022), '#fffdf4', x + Math.cos(a) * Math.cos(e) * .0225 * s, y + .021 * s + Math.sin(e) * .0225 * s, z + Math.sin(a) * Math.cos(e) * .0225 * s, { r: [rnd() * 3, rnd() * 3, rnd() * 3], s }); }
    },
    lapis: (k, x, y, z, s = 1) => { for (let i = 0; i < 6; i++) k.add(kotak(.048, .0062, .04), i % 2 ? '#fff3ee' : i === 0 ? '#c91f4e' : '#f2608a', x, y + (.004 + i * .0062) * s, z, { s }); k.add(kotak(.0482, .003, .0402), '#d81e50', x, y + .0385 * s, z, { s }); },
    ketayap: (k, x, y, z, s = 1, ry = 0) => {
      k.add(sil(.0165, .0165, .062, 14), ['#5aa63a', '#74bd48'], x, y + .017 * s, z, { r: [PI / 2, 0, ry + PI / 2], s, j: .07 });
      for (const e of [-1, 1]) k.add(sil(.011, .011, .004, 10), '#7a4319', x + e * .0305 * s * Math.cos(ry), y + .017 * s, z - e * .0305 * s * Math.sin(ry), { r: [PI / 2, 0, ry + PI / 2], s, j: .2 });
    },
    donat: (k, x, y, z, s = 1) => { k.add(donat(.022, .0125, 10, 20), ['#c47a2c', '#c47a2c'], x, y + .0125 * s, z, { r: [PI / 2, 0, 0], s }); k.add(donat(.022, .0115, 8, 20), '#fff7e8', x, y + .0155 * s, z, { r: [PI / 2, 0, 0], s, j: .04 }); },
  };
  const AIR = { bandung: '#ff8fae', tebu: '#d3d957', cincau: '#4a2412', mangga: '#ffab1f' };

  function cawan(v, isi = 1) {
    const g = new T.Group();
    const cecair = new T.Mesh(larik([[0, 0], [.03, 0], [.04, .1], [0, .1]], 20), new T.MeshStandardMaterial({ color: C(AIR[v]), roughness: .2 })); cecair.position.y = .004; cecair.scale.y = Math.max(.01, isi); g.add(cecair);
    if (v === 'cincau') { const k = new Kit(); for (let i = 0; i < 6; i++) k.add(kotak(.011, .011, .011), '#120a08', (rnd() - .5) * .04, .1, (rnd() - .5) * .04, { r: [rnd(), rnd(), 0] }); const m = k.mesh(M.kilat, false); g.add(m); m.visible = isi >= .9; }
    const kaca = new T.Mesh(larik([[0, 0], [.033, 0], [.045, .125], [.047, .125]], 20), M.kaca.clone()); kaca.material.side = T.DoubleSide; kaca.material.opacity = .28; g.add(kaca);
    const garis = new T.Mesh(donat(.0425, .0014, 6, 24), new T.MeshBasicMaterial({ color: C('#ff2b2b') })); garis.rotation.x = PI / 2; garis.position.y = .098; g.add(garis);
    const bibir = new T.Mesh(donat(.0465, .0016, 6, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); bibir.rotation.x = PI / 2; bibir.position.y = .125; g.add(bibir);
    g.userData = { cecair, garis }; return g;
  }
  function airSiap(v) {
    const g = cawan(v, 1); g.userData.garis.visible = false;
    const k = new Kit(); k.add(sil(.004, .004, .17, 8), v === 'mangga' ? '#1c7fe0' : '#e5322d', .012, .1, 0, { r: [0, 0, -.16] });
    for (let i = 0; i < 4; i++) k.add(kotakBulat(.018, .018, .018, .003), '#eefaff', (rnd() - .5) * .045, .106, (rnd() - .5) * .045, { r: [rnd(), rnd(), rnd()] }); g.add(k.mesh(M.kilat)); return g;
  }
  function balang(v) {
    const g = new T.Group(), k = new Kit();
    k.add(sil(.09, .098, .05, 24), '#d63a2e', 0, .025, 0).add(sil(.1, .1, .018, 24), '#d63a2e', 0, .345, 0).add(sil(.03, .034, .022, 16), '#ffd21f', 0, .365, 0);
    k.add(sil(.011, .011, .04, 10), '#ffffff', 0, .09, .11, { r: [PI / 2, 0, 0] }).add(sil(.009, .009, .028, 10), '#ffffff', 0, .076, .128).add(kotak(.03, .007, .01), '#e5322d', 0, .107, .122);
    g.add(k.mesh(M.kilat));
    const c = new T.Mesh(sil(.09, .09, .245, 28), new T.MeshStandardMaterial({ color: C(AIR[v]), roughness: .15, envMapIntensity: .8, emissive: C(AIR[v]), emissiveIntensity: .12 })); c.position.y = .175; g.add(c);
    const e = new Kit(); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = .02 + rnd() * .055; e.add(kotakBulat(.03, .03, .03, .005), v === 'cincau' && i % 2 ? '#1a0d08' : '#f4fbff', Math.cos(a) * r, .3, Math.sin(a) * r, { r: [rnd() * 2, rnd() * 2, 0] }); } g.add(e.mesh(M.kilat, false));
    const gl = new T.Mesh(sil(.097, .097, .29, 28, true), M.kaca); gl.position.y = .195; gl.renderOrder = 2; g.add(gl);
    return g;
  }

  function sataySet(v, n = 5) {
    /* cucuk menghala ke pemain (+z). Daging putih supaya bahan boleh berubah warna semasa masak */
    const kd = new Kit(), kl = new Kit();
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * .03;
      kl.add(sil(.0025, .0025, .27, 6), '#e6c48a', x, .012, .045, { r: [PI / 2, 0, 0] });
      for (let j = 0; j < 4; j++) kd.add(bola(.0155, 9, 7), ['#d9d9d9', '#ffffff'], x + (rnd() - .5) * .003, .013, -.075 + j * .027, { s: [.88, .72, 1.05], r: [0, rnd() * .5, 0], j: .16 });
    }
    const daging = kd.mesh(std({ color: C(v === 'ayam' ? '#f0b35e' : '#a8483a'), roughness: .42 })), g = kump(kl.mesh(), daging); g.userData.daging = daging; return g;
  }
  const RONA = { satay: { ayam: ['#f3c27c', '#c9731c'], daging: ['#b4524a', '#6e2f14'] } };

  /* ---------- AYAM GUNTING DAN AYAM LIDI ----------
     Warna putih/kelabu supaya bahan boleh berubah dari pucat ke keemasan semasa digoreng */
  RONA.gunting = ['#f3dfc0', '#d98a2b', '#6e3a12'];
  const tepiF = x => (.062 + .011 * Math.sin(x * 47 + 1) + .007 * Math.sin(x * 101)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / .118, 3.2)));
  /* satu jalur ayam dari x = a hingga b: dagingnya leper, bersalut tepung bergerutu */
  function jalurAyam(k, a, b, x = 0, y = 0, z = 0, r = 0, n = 16) {
    const s = new T.Shape(), m = 7; for (let i = 0; i <= m; i++) { const q = a + (b - a) * i / m; s[i ? 'lineTo' : 'moveTo'](q, tepiF(q)); } for (let i = m; i >= 0; i--) { const q = a + (b - a) * i / m; s.lineTo(q, -tepiF(q + .013)); } s.closePath();
    const c = Math.cos(r), t = Math.sin(r), at = (px, pz) => [x + px * c + pz * t, z - px * t + pz * c]; k.add(tekan(s, .012, .005), ['#e2e2e2', '#ffffff'], x, y + .005, z, { r: [-PI / 2, 0, r], j: .16 });
    for (let i = 0; i < n; i++) { const q = a + (b - a) * rnd(), w = (rnd() * 2 - 1) * tepiF(q) * .96, [px, pz] = at(q, w); k.add(new T.IcosahedronGeometry(.0065 + rnd() * .006, 0), i % 3 ? '#ffffff' : '#cfcfcf', px, y + .019 + rnd() * .004, pz, { r: [rnd() * 3, rnd() * 3, 0], s: [1.2, .7, 1], j: .15 }); } return k;
  }
  const BAHAGI = [-.114, -.055, 0, .055, .114];
  /* sekeping penuh, empat jalur berasingan supaya terbelah bila digunting */
  function ayamKeping() { const g = new T.Group(), m = std({ color: C(RONA.gunting[0]), roughness: .6 }); g.userData = { m, jalur: [] }; for (let i = 0; i < 4; i++) { const j = jalurAyam(new Kit(), BAHAGI[i], BAHAGI[i + 1]).mesh(m); g.userData.jalur.push(j); g.add(j); } return g; }
  /* ayam lidi: jalur isi beralun pada cucuk buluh, hujung lidi menghala ke pemain */
  function ayamLidi(n = 5, lebar = .034) {
    const kd = new Kit(), kl = new Kit(); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * lebar; kl.add(sil(.0028, .0028, .25, 6), '#e6c48a', x, .014, .05, { r: [PI / 2, 0, 0] });
      for (let j = 0; j < 8; j++) kd.add(kotakBulat(.027 + rnd() * .004, .0105, .024, .004), ['#d2d2d2', '#ffffff'], x + (rnd() - .5) * .005, .016 + (j % 2) * .002, -.092 + j * .0165, { r: [j % 2 ? .62 : -.5, (rnd() - .5) * .35, (rnd() - .5) * .2], j: .14 }); for (let j = 0; j < 12; j++) kd.add(new T.IcosahedronGeometry(.0042, 0), j % 3 ? '#ffffff' : '#cfcfcf', x + (rnd() - .5) * .026, .025 + rnd() * .004, -.095 + rnd() * .12, { r: [rnd() * 3, rnd() * 3, 0], j: .2 }); }
    const m = std({ color: C(RONA.gunting[0]), roughness: .6 }), g = kump(kl.mesh(), kd.mesh(m)); g.userData = { m }; return g;
  }
  const guntingBesar = () => { const g = new T.Group(), b = []; for (const s of [-1, 1]) { const k = new Kit(), q = new T.Shape(); q.moveTo(-.006, 0); q.lineTo(.007, 0); q.lineTo(.001, .1); q.lineTo(-.002, .1); q.closePath(); k.add(tekan(q, .003, .001), '#dfe5ea', 0, 0, 0).add(kotak(.011, .05, .005), '#dfe5ea', 0, -.022, .001).add(donat(.02, .0065, 8, 18), '#e5322d', s * .008, -.064, .001, { s: [.9, 1.25, 1] }); const m = k.mesh(M.kilat); m.position.z = s * .003; b.push(m); g.add(m); } g.add(new Kit().add(sil(.006, .006, .012, 12), '#8a9098', 0, 0, 0, { r: [PI / 2, 0, 0] }).mesh(M.besi)); g.userData.b = b; g.userData.buka = a => { b[0].rotation.z = a; b[1].rotation.z = -a; }; g.userData.buka(.22); return g; };
  const papanPotong = (w = .36, d = .24) => { const k = new Kit(); k.add(kotakBulat(w, .022, d, .006), ['#a86d35', '#d9a462'], 0, .011, 0, { j: .05 }); for (let i = -2; i <= 2; i++) k.add(kotak(w * .94, .0008, .002), '#b67c40', 0, .0226, i * d * .17); k.add(sil(.012, .012, .024, 14), '#5a3617', w * .42, .0112, -d * .36); return k.mesh(); };
  /* kuali petak bertiga ruang, macam penggoreng gerai ayam gunting */
  function penggoreng(w = .98, d = .34, n = 3) {
    const g = new T.Group(), k = new Kit(), h = .1; k.add(kotak(w, .012, d), '#b9c0c7', 0, .02, 0); for (const s of [-1, 1]) { k.add(kotak(w, h, .012), ['#9aa2aa', '#dfe4e8'], 0, .02 + h / 2, s * d / 2).add(kotak(.012, h, d), ['#9aa2aa', '#dfe4e8'], s * w / 2, .02 + h / 2, 0).add(kotak(w + .03, .008, .024), '#f1f4f6', 0, .02 + h, s * d / 2).add(kotak(.024, .008, d + .03), '#f1f4f6', s * w / 2, .02 + h, 0); }
    for (let i = 1; i < n; i++) k.add(kotak(.012, h, d), '#cfd5da', -w / 2 + i * w / n, .02 + h / 2, 0); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; k.add(sil(.015, .015, .012, 14), '#e5322d', x, .055, d / 2 + .01, { r: [PI / 2, 0, 0] }); } g.add(k.mesh(M.besi));
    const m = new T.Mesh(new T.PlaneGeometry(w - .014, d - .014), new T.MeshStandardMaterial({ color: C('#d9961f'), roughness: .08, transparent: true, opacity: .86, envMapIntensity: 1.2 })); m.rotation.x = -PI / 2; m.position.y = .088; g.add(m); g.userData.minyak = m; return g;
  }
  const serbukCili = (k, n, w, y, d) => { for (let i = 0; i < n; i++) k.add(kotak(.0045, .0022, .0045), i % 3 ? '#c8200f' : '#ff7a2a', (rnd() - .5) * w, y + rnd() * .004, (rnd() - .5) * d, { r: [rnd(), rnd() * 3, 0] }); return k; };
  function ayamGuntingSiap() {
    const k = new Kit(), a = new Kit(); k.add(sil(.086, .062, .075, 4), '#fff6e4', 0, .038, 0, { r: [0, PI / 4, 0] }).add(sil(.0835, .073, .03, 4), '#e8451c', 0, .046, 0, { r: [0, PI / 4, 0], s: 1.012 }).add(sil(.0028, .0028, .17, 6), '#e6c48a', .03, .12, .012, { r: [.25, 0, -.35] });
    for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * .034, z = (Math.floor(i / 3) - 1) * .032, h = .062 + rnd() * .03; a.add(kotakBulat(.031, h, .02, .006), ['#c9c9c9', '#ffffff'], x, .06 + h * .42, z, { r: [(rnd() - .5) * .7, rnd() * 3, (rnd() - .5) * .7], j: .2 }); for (let q = 0; q < 3; q++) a.add(new T.IcosahedronGeometry(.0065, 0), '#ffffff', x + (rnd() - .5) * .025, .075 + rnd() * h * .7, z + (rnd() - .5) * .026, { j: .2 }); }
    serbukCili(k, 26, .1, .118, .09); return kump(k.mesh(), a.mesh(bahanMasak(RONA.gunting[1])));
  }
  function ayamLidiSiap() { const l = ayamLidi(5), k = new Kit(); l.userData.m.color.copy(C(RONA.gunting[1])); k.add(kotak(.22, .004, .2), ['#c99a5b', '#e0b878'], 0, .002, -.02).add(kotak(.23, .02, .006), '#e0b878', 0, .01, -.12).add(kotak(.23, .02, .006), '#e0b878', 0, .01, .08).add(sil(.026, .021, .022, 16), '#ffffff', .09, .013, .05).add(sil(.0235, .0235, .004, 16), '#c8200f', .09, .024, .05); serbukCili(k, 18, .15, .03, .1); return kump(k.mesh(), l); }

  /* ---------- CHAR KUEY TEOW ---------- */
  RONA.ckt = ['#fff4de', '#8a4314', '#1d120c'];
  /* reben kuey teow: gelang leper yang bertindih */
  function kueyTeow(n = 34, r = .1, t = .05) { const k = new Kit(); for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r * .62, q = .022 + rnd() * .03; k.add(donat(q, .0088, 4, 11, PI * (1 + rnd() * .8)), ['#d9d9d9', '#ffffff'], Math.cos(a) * d, .008 + (1 - d / r) * t * rnd() + i / n * t * .4, Math.sin(a) * d, { r: [PI / 2 + (rnd() - .5) * .9, (rnd() - .5) * .8, rnd() * 6], s: [1, 1, .36], j: .1 }); } return k; }
  const CKT = {
    telur: (k, r, y, n = 9) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(), d = Math.sqrt(rnd()) * r; k.add(bola(.017, 8, 6), i % 3 ? '#ffd45a' : '#fff6e2', Math.cos(a) * d, y + rnd() * .012, Math.sin(a) * d, { s: [1.3, .4, .9], r: [rnd(), rnd() * 3, 0], j: .08 }); }
      for (let i = 0; i < n * 1.6; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r; i % 2 ? k.add(sil(.0028, .0032, .04, 6), '#fffdf2', Math.cos(a) * d, y + .004 + rnd() * .014, Math.sin(a) * d, { r: [PI / 2 + (rnd() - .5), 0, rnd() * 6] }).add(bola(.005, 6, 5), '#f3e27a', Math.cos(a) * d + .012, y + .01 + rnd() * .012, Math.sin(a) * d) : k.add(kotak(.007, .0022, .042), '#3f8f2e', Math.cos(a) * d, y + .006 + rnd() * .014, Math.sin(a) * d, { r: [(rnd() - .5) * .8, rnd() * 6, 0], j: .12 }); } },
    udang: (k, r, y, n = 5, s = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + .5, d = r * (n > 1 ? .35 + .6 * ((i * 7) % n) / n : 0), x = Math.cos(a) * d, z = Math.sin(a) * d, q = rnd() * 6; k.add(donat(.0195, .0092, 8, 14, PI * 1.25), ['#ff7a3c', '#ffc09a'], x, y + .008, z, { r: [PI / 2, 0, q], s }); for (let b = 0; b < 3; b++) { const c = -q + b * 1.05 + .5; k.add(donat(.0093, .0016, 5, 12), '#ffffff', x + Math.cos(c) * .0195 * s, y + .008, z + Math.sin(c) * .0195 * s, { r: [0, PI / 2 - c, 0], s: 1.03 * s }); } k.add(new T.ConeGeometry(.0105, .016, 5), '#e8481c', x + Math.cos(-q) * .0195 * s, y + .008, z + Math.sin(-q) * .0195 * s + .006, { r: [PI / 2, 0, q], s: [s, s, .45 * s] }); } },
    kerang: (k, r, y, n = 9, s = 1) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt((i + .3) / n) * r, x = Math.cos(a) * d, z = Math.sin(a) * d, q = rnd() * 3; k.add(bola(.0155, 10, 7), ['#8a3214', '#d9662c'], x, y + .007, z, { s: [1.15 * s, .62 * s, .85 * s], r: [0, q, 0], j: .1 }).add(bola(.0075, 7, 5), '#3a1a10', x + Math.cos(q) * .011 * s, y + .012, z - Math.sin(q) * .011 * s, { s: [1.3 * s, .7 * s, s] }).add(bola(.005, 6, 5), '#ffb27a', x - Math.cos(q) * .006 * s, y + .016, z, { s }); } },
  };
  /* kerang mentah dalam bekas masih berkulit */
  function kulitKerang(k, x, y, z, s = 1, r = 0) { k.add(kubah(.024, .5, 14, 7), ['#8d8579', '#d9d0c0'], x, y, z, { s: [1.15 * s, .8 * s, s], r: [0, r, 0] }); for (let i = -3; i <= 3; i++) k.add(donat(.0243, .0017, 4, 12, PI), '#746b5f', x + Math.sin(r) * i * .0055 * s, y, z + Math.cos(r) * i * .0055 * s, { s: [1.12 * s * Math.sqrt(1 - i * i / 14), .8 * s * Math.sqrt(1 - i * i / 14), s], r: [0, r, 0] }); }
  function cktSiap(v) {
    const k = new Kit(), m = kueyTeow(40, .088, .045).mesh(bahanMasak(RONA.ckt[1])), t = new Kit(); m.position.y = .022; k.add(kotakBulat(.205, .034, .165, .012), '#fdfdfb', 0, .017, 0).add(kotak(.176, .002, .136), '#3f8f34', 0, .0355, 0, { j: .1 });
    m.position.y = .034; CKT.telur(t, .066, .066, 4); if (v === 'udang') CKT.udang(t, .055, .084, 4, 1.35); if (v === 'kerang') CKT.kerang(t, .055, .082, 8, 1.15); return kump(k.mesh(), m, t.mesh(M.kilat));
  }
  /* api marak: menjilat keliling kuali dan menyambar ke dalamnya setiap kali dibalik */
  function apiMarak(r = .19) {
    const k = new Kit(), g = new T.Group(), lidah = (x, z, y, h, w, cx, cz, q) => k.add(larik([[0, 0], [w * .7, h * .08], [w, h * .24], [w * .78, h * .5], [w * .34, h * .78], [0, h]], 7), q, x, y, z, { r: [cx, 0, cz] });
    /* lidah api luar jingga, teras kuning di dalamnya */
    for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, h = .17 + rnd() * .1, w = .034 + rnd() * .012, c = Math.cos(a), t = Math.sin(a); lidah(c * r, t * r, -.01, h, w, t * .22, -c * .22, ['#ff7a12', '#ff2f05']); lidah(c * r * .985, t * r * .985, -.012, h * .55, w * .62, t * .22, -c * .22, ['#fff0a0', '#ffb01c']); }
    for (let i = 0; i < 8; i++) { const a = i * 2.4, d = .03 + i * .011, h = .2 + rnd() * .15, w = .036 + rnd() * .014; lidah(Math.cos(a) * d, Math.sin(a) * d, .1, h, w, 0, 0, ['#ff8a1a', '#ff3407']); lidah(Math.cos(a) * d, Math.sin(a) * d + .012, .1, h * .55, w * .62, 0, 0, ['#fff2ae', '#ffb826']); }
    const m = k.mesh(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), false), c = cahaya('#ff7a1a', .8, .4); c.position.y = .16; m.renderOrder = 6; g.add(m, c); g.userData = { m, c }; g.visible = false; return g;
  }

  /* hasil siap (untuk ikon, dan untuk dihulur kepada pelanggan) */
  function produk(id, v) {
    if (id === 'apam') { const a = apamLipat(v), k = new Kit(); k.add(kotak(.3, .003, .2), '#fff', 0, .001, -.05); return kump(k.mesh(), a); }
    if (id === 'lekor') {
      const k = new Kit(); k.add(sil(.075, .06, .06, 4, false), '#fffaf0', 0, .03, 0, { r: [0, PI / 4, 0] });
      const m = lekorTimbun(v === 'goreng' ? 15 : 9, .05, 2).mesh(bahanMasak(v === 'goreng' ? '#d08a35' : '#cfc3b4')); m.position.y = .045;
      k.add(kubah(1), '#c8200f', .035, .06, .035, { s: [.022, .016, .022] }); return kump(k.mesh(), m);
    }
    if (id === 'nasi') {
      const k = new Kit(); k.add(kotak(.18, .004, .16), '#c99a5b', 0, .002, 0); k.add(kotakBulat(.13, .06, .1, .018), ['#a8763c', '#d3a566'], 0, .033, 0, { j: .05 });
      k.add(donat(.056, .0035, 6, 24), '#e5322d', 0, .036, 0, { r: [0, PI / 2, 0], s: [1, .62, 1] }); return k.mesh();
    }
    if (id === 'kuih') { const k = new Kit(); k.add(kotakBulat(.17, .035, .12, .008), '#ffffff', 0, .018, 0); [['karipap', -.045, -.022], ['serimuka', .01, -.022], ['onde', .055, -.022], ['lapis', -.045, .028], ['ketayap', .01, .03], ['donat', .058, .028]].forEach(([n, x, z]) => KUIH[n](k, x, .034, z, .95)); return k.mesh(); }
    if (id === 'air') return airSiap(v);
    if (id === 'gunting') return v === 'lidi' ? ayamLidiSiap() : ayamGuntingSiap();
    if (id === 'ckt') return cktSiap(v);
    if (id === 'satay') { const s = sataySet(v), k = new Kit(); s.userData.daging.material.color.copy(C(RONA.satay[v][1])); k.add(kotak(.2, .003, .27), '#4b9c3a', 0, .001, .01, { j: .1 }); k.add(sil(.03, .024, .025, 16), '#ffffff', .1, .014, .09).add(sil(.027, .027, .004, 16), '#b5651d', .1, .026, .09, { j: .2 }); return kump(k.mesh(), s); }
  }
  function bahagian(jenis, n) {
    const k = new Kit();
    if (jenis === 'nasi') { beras(k, WNASI[n], .06, .045, 80); if (n === 'kerabu') for (let i = 0; i < 6; i++) k.add(kotak(.014, .003, .003), i % 2 ? '#3f8f2e' : '#e5322d', (rnd() - .5) * .04, .046, (rnd() - .5) * .04, { r: [0, rnd() * 3, 0] }); }
    if (jenis === 'lauk') LAUK[n](k, 0, 0, 0, 1.3, .5);
    if (jenis === 'kuih') KUIH[n](k, 0, 0, 0, 1.5, .4);
    return k.mesh(M.kilat);
  }

  /* ---------- PERKAKAS ---------- */
  function dulang(w, d, h = .03, warna = '#c9ced4') {
    const k = new Kit(), t = .006; k.add(kotak(w, t, d), warna, 0, t / 2, 0);
    for (const s of [-1, 1]) { k.add(kotak(t, h, d), warna, s * w / 2, h / 2, 0).add(kotak(w, h, t), warna, 0, h / 2, s * d / 2).add(kotak(.014, .004, d + .02), '#eef1f4', s * (w / 2 + .004), h, 0).add(kotak(w + .02, .004, .014), '#eef1f4', 0, h, s * (d / 2 + .004)); }
    return k;
  }
  const dulangBulat = (r, warna = '#dfe5e8') => new Kit().add(larik([[0, 0], [r * .96, 0], [r, .02], [r * .985, .022], [r * .94, .006], [0, .006]], 36), warna).add(larik([[0, .0075], [r * .93, .0075], [r * .9, .009], [0, .009]], 30), '#f6fbff').mesh(M.kilat);
  function bakul(w, d, h, warna) { const k = new Kit(); k.add(kotak(w, .006, d), warna, 0, .004, 0); for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) k.add(kotak(w, h * .2, .007), warna, 0, h * (.14 + i * .34), q * d / 2).add(kotak(.007, h * .2, d), warna, q * w / 2, h * (.14 + i * .34), 0); for (let i = 0; i <= 8; i++) k.add(kotak(.007, h, .006), warna, -w / 2 + i * w / 8, h / 2, q * d / 2).add(kotak(.006, h, .007), warna, q * w / 2, h / 2, -d / 2 + i * d / 8); k.add(kotak(w + .016, .008, .016), warna, 0, h, q * d / 2).add(kotak(.016, .008, d + .016), warna, q * w / 2, h, 0); } return k.mesh(M.kilat); }
  function bekasPutih() { const k = new Kit(); for (let i = 0; i < 4; i++) k.add(kotakBulat(.15, .034, .13, .008), i % 2 ? '#ffffff' : '#eef1f0', (i % 2) * .006, .018 + i * .037, 0, { r: [0, (i - 1.5) * .06, 0] }); return k.mesh(); }
  const mangkuk = (r, h, warna) => new Kit().add(larik([[0, 0], [r * .55, 0], [r * .85, h * .45], [r, h], [r * .94, h], [r * .78, h * .5], [r * .5, .006], [0, .006]], 24), warna).mesh(M.kilat);
  /* lesung batu dan alu untuk menggepuk ayam */
  function lesung(r = .092) {
    const k = new Kit(), w = ['#5f6167', '#8d9097']; k.add(larik([[0, 0], [r * .8, 0], [r * .86, .012], [r * .72, .022], [r * .98, .055], [r * 1.04, .078], [r * .92, .08], [r * .74, .05], [r * .4, .034], [0, .032]], 26), w, 0, 0, 0, { j: .12 }); return k.mesh();
  }
  const alu = () => new Kit().add(larik([[0, 0], [.024, .004], [.03, .022], [.022, .05], [.014, .09], [.016, .145], [.02, .155], [0, .165]], 16), ['#74777e', '#a3a6ad'], 0, 0, 0, { j: .1 }).mesh();
  function acuan(r = .135) {
    const k = new Kit(); k.add(larik([[0, 0], [r, 0], [r + .008, .02], [r, .02], [r - .008, .007], [0, .007]], 32), '#3a3230');
    k.add(donat(r + .003, .004, 6, 32), '#c98d3a', 0, .02, 0, { r: [PI / 2, 0, 0] }); k.add(kapsul(.009, .07, 8), '#1d1918', 0, .012, r + .04, { r: [PI / 2, 0, 0] }); return k.mesh(M.besi);
  }
  function kuali(r = .21) {
    const g = new T.Group(), k = new Kit(); const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI * .42; p.push([Math.sin(a) * r * 1.03, (1 - Math.cos(a)) * r * .95]); }
    const q = p.slice().reverse().map(([x, y]) => [x * .97, y + .006]);
    k.add(larik(p.concat(q), 32), '#35302e'); for (const s of [-1, 1]) k.add(donat(.028, .006, 6, 14, PI), '#35302e', s * r * .98, .145, 0, { r: [0, 0, -s * PI / 2] }); g.add(k.mesh(M.besi));
    const m = new T.Mesh(new T.CircleGeometry(r * .8, 32), new T.MeshStandardMaterial({ color: C('#d9961f'), roughness: .08, transparent: true, opacity: .88, envMapIntensity: 1.2 })); m.rotation.x = -PI / 2; m.position.y = .085; g.add(m); g.userData.minyak = m; return g;
  }
  function dapur(w, d, n = 1) {
    const k = new Kit(); k.add(kotakBulat(w, .06, d, .012), ['#8f979f', '#c7ced4'], 0, .03, 0); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w / n; k.add(sil(.06, .06, .01, 20), '#2a2624', x, .064, 0).add(sil(.014, .014, .014, 10), '#e5322d', x, .03, d / 2 + .004, { r: [PI / 2, 0, 0] }); } return k.mesh(M.besi);
  }
  const apiBiru = (r, n = 14) => { const k = new Kit(); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; k.add(new T.ConeGeometry(.008, .026, 6), ['#2f7bff', '#aee3ff'], Math.cos(a) * r, .013, Math.sin(a) * r); } return k.mesh(M.nyala, false); };
  function pengukus(r = .14) {
    const k = new Kit(); k.add(larik([[0, 0], [r, 0], [r, .1], [r - .008, .1], [r - .01, .03], [0, .03]], 30), '#d5dadf'); k.add(donat(r, .005, 6, 30), '#ffffff', 0, .1, 0, { r: [PI / 2, 0, 0] }); for (const s of [-1, 1]) k.add(donat(.025, .005, 6, 12), '#20262c', s * (r + .012), .07, 0, { r: [PI / 2, 0, 0] }); return k.mesh(M.besi);
  }
  function periuk(jenis) {
    const g = new T.Group(), k = new Kit(), r = .125; k.add(larik([[0, 0], [r * .92, 0], [r, .03], [r, .13], [r - .01, .13], [r - .012, .06], [0, .06]], 28), jenis === 'putih' ? '#d8413a' : '#2f62c4'); k.add(donat(r, .005, 6, 28), '#f0f0f0', 0, .13, 0, { r: [PI / 2, 0, 0] }); g.add(k.mesh(M.kilat));
    const n = new Kit(); beras(n, WNASI[jenis], r * .88, .05, 170); const m = n.mesh(); m.position.y = .085; g.add(m); return g;
  }
  function pemanggang(w = .86, d = .22) {
    const g = new T.Group(), k = new Kit(); k.add(kotak(w, .06, d), '#3d3633', 0, .05, 0).add(kotak(w + .02, .008, d + .02), '#5a504b', 0, .02, 0); for (const s of [-1, 1]) { k.add(kotak(w + .03, .03, .012), '#6b625c', 0, .09, s * d / 2); k.add(kotak(.012, .03, d), '#6b625c', s * w / 2, .09, 0); } g.add(k.mesh(M.besi));
    const a = new Kit(); for (let i = 0; i < 120; i++) a.add(new T.IcosahedronGeometry(.016 + rnd() * .008, 0), rnd() < .5 ? '#ff5a14' : rnd() < .5 ? '#ffb03a' : '#3a1712', (rnd() - .5) * (w - .05), .082, (rnd() - .5) * (d - .04), { r: [rnd() * 3, rnd() * 3, 0] }); const bara = a.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false); g.add(bara); g.userData.bara = bara; return g;
  }
  function kipas() { const k = new Kit(); k.add(sil(.075, .075, .006, 6), '#d9a24a', 0, .05, -.03, { s: [1, 1, .85], j: .12 }); for (let i = -2; i <= 2; i++) k.add(kotak(.003, .009, .12), '#a86f22', i * .025, .05, -.03); k.add(kapsul(.008, .1, 8), '#e5322d', 0, .05, .08, { r: [PI / 2, 0, 0] }); return k.mesh(); }
  function botol(w) { const k = new Kit(); k.add(larik([[0, 0], [.024, 0], [.026, .02], [.025, .09], [.012, .12], [.005, .145], [0, .145]], 16), w).add(sil(.0255, .0255, .035, 16), '#ffe14a', 0, .05, 0); return k.mesh(M.kilat); }
  const daun = (w, d) => { const k = new Kit(); k.add(kotak(w, .002, d), '#3b8a34', 0, .001, 0, { j: .1 }); for (let i = 0; i < 8; i++) k.add(kotak(.0025, .0005, d), '#5aaa4a', -w / 2 + (i + .5) * w / 8, .0025, 0); return k.mesh(); };

  /* ---------- ORANG ---------- */
  function rambut(k, o) {
    const w = o.rambut || '#1c1512', g = o.gaya;
    const topi = (r, p, rx, c, y = .213) => k.add(kubah(r, p, 22, 12), c, 0, y, -.006, { r: [rx, 0, 0], s: [1, 1.1, 1.02] });
    if (g === 'pendek' || g === 'topi' || g === 'songkok' || g === 'panjang' || g === 'sanggul' || g === 'ekor') topi(.176, .57, -.52, w);
    if (g === 'pendek') k.add(bola(.06, 12, 8), w, .035, .35, .095, { s: [1.75, .42, .7], r: [.5, 0, -.12] });
    if (g === 'panjang') k.add(bola(1, 16, 12), w, 0, .15, -.075, { s: [.165, .2, .1] }).add(bola(.08, 12, 8), w, -.07, .355, .08, { s: [1.4, .5, .8], r: [0, 0, .3] });
    if (g === 'sanggul') k.add(bola(.075, 14, 10), w, 0, .4, -.1).add(donat(.045, .012, 8, 16), '#e5322d', 0, .37, -.085, { r: [.9, 0, 0] });
    if (g === 'ekor') k.add(bola(1, 14, 10), w, 0, .2, -.22, { s: [.05, .15, .05], r: [.35, 0, 0] }).add(donat(.03, .012, 8, 14), '#ffd21f', 0, .3, -.18, { r: [.7, 0, 0] });
    if (g === 'kerinting') for (let i = 0; i < 34; i++) { const a = i * 2.399, e = 1 - i / 34 * 1.12, r = Math.sqrt(Math.max(0, 1 - e * e)); if (Math.sin(a) * r > .55 && e < .55) continue; k.add(bola(.048, 9, 7), w, Math.cos(a) * r * .16, .215 + e * .165, Math.sin(a) * r * .16 - .01); }
    if (g === 'botak') k.add(donat(.158, .022, 8, 22, PI * 1.15), '#b9b3ad', 0, .19, -.005, { r: [PI / 2, 0, PI * .925] });
    if (g === 'songkok') k.add(sil(.158, .172, .115, 28), '#141217', 0, .355, -.01, { s: [1, 1, 1.1] });
    if (g === 'kopiah') { topi(.176, .5, -.3, '#5b5450'); k.add(kubah(.172, .46, 24, 10), '#ffffff', 0, .245, -.008, { s: [1, 1, 1.03] }).add(donat(.17, .006, 6, 26), '#d9d2c2', 0, .262, -.008, { r: [PI / 2, 0, 0] }); }
    if (g === 'topi') k.add(kubah(.19, .5, 26, 12), o.aksen || '#1c6fd0', 0, .228, -.007, { r: [-.12, 0, 0], s: [1, 1.08, 1.04] }).add(sil(.1, .1, .01, 20), o.aksen || '#1c6fd0', 0, .275, .16, { s: [1.15, 1, .95], r: [.12, 0, 0] }).add(bola(.014, 8, 6), '#fff', 0, .432, -.03);
    if (g === 'tudung') {
      const t = o.tudung;
      k.add(bola(.192, 24, 18), t, 0, .205, -.043, { s: [1, 1.12, 1] });
      k.add(donat(.128, .016, 8, 30), t, 0, .2, .102, { s: [1, 1.16, 1], r: [-.03, 0, 0] });
      k.add(larik([[.24, -.23], [.225, -.12], [.165, -.01], [.12, .07], [.06, .1]], 26), [t, t], 0, 0, .0, { s: [1, 1, .84] });
      k.add(bola(.012, 8, 6), '#ffe9a8', .06, .0, .142);
    }
  }
  function orang(o) {
    const g = new T.Group(), mat = M.biasa, kulit = o.kulit, dl = new Kit();
    if (o.kurung) {
      dl.add(larik([[0, .07], [.205, .07], [.19, .3], [.165, .72], [0, .72]], 22), o.kain, 0, 0, 0, { s: [1, 1, .78] });
      dl.add(larik([[.225, .46], [.205, .72], [.165, .98], [.178, 1.17], [.1, 1.285], [0, 1.29]], 24), o.baju, 0, 0, 0, { s: [1, 1, .76] });
      if (o.corak) for (let i = 0; i < 30; i++) { const a = -PI * .5 + (i % 6) / 5 * PI + (Math.floor(i / 6) % 2) * .25, y = .52 + Math.floor(i / 6) * .14, r = y < .72 ? .218 : y < .98 ? .19 : .176; dl.add(bola(.02, 7, 5), o.corak, Math.sin(a) * r, y, Math.cos(a) * r * .77, { s: [1, 1, .35], r: [0, a, 0] }); }
    } else {
      dl.add(larik([[0, .7], [.15, .7], [.158, .8], [0, .84]], 20), o.seluar, 0, 0, 0, { s: [1, 1, .76] });
      dl.add(larik([[0, .76], [.172, .76], [.165, .95], [.182, 1.16], [.1, 1.285], [0, 1.29]], 24), o.baju, 0, 0, 0, { s: [o.gemuk || 1, 1, .76 * (o.gemuk || 1)] });
      if (o.corak) for (let i = 0; i < 24; i++) { const a = -PI * .5 + (i % 6) / 5 * PI + (Math.floor(i / 6) % 2) * .26, y = .82 + Math.floor(i / 6) * .105, r = .177 * (o.gemuk || 1); dl.add(bola(.021, 7, 5), o.corak, Math.sin(a) * r, y, Math.cos(a) * r * .77, { s: [1, 1, .35], r: [0, a, 0] }); }
      if (o.jalur) for (let i = 0; i < 3; i++) dl.add(donat(.178 * (o.gemuk || 1), .012, 6, 26), o.jalur, 0, .84 + i * .11, 0, { r: [PI / 2, 0, 0], s: [1, .77, 1] });
      dl.add(donat(.075, .016, 8, 20), o.kolar || o.baju, 0, 1.272, .006, { r: [PI / 2 - .15, 0, 0] });
    }
    g.add(dl.mesh(mat));
    /* kepala */
    const kp = new Kit();
    kp.add(sil(.055, .06, .12, 12), kulit, 0, .02, 0).add(bola(.165, 26, 20), kulit, 0, .2, 0, { s: [1, 1.12, 1] });
    if (o.gaya !== 'tudung') for (const s of [-1, 1]) kp.add(bola(.034, 10, 8), kulit, s * .163, .19, -.005, { s: [.6, 1.1, .9] });
    const c = new T.Color(kulit), gelap = '#' + c.clone().multiplyScalar(.84).getHexString(), pipi = '#' + c.clone().lerp(new T.Color('#e8503c'), .3).getHexString();
    kp.add(bola(.023, 10, 8), gelap, 0, .178, .163, { s: [1.15, .9, 1] });
    for (const s of [-1, 1]) {
      kp.add(bola(.031, 12, 9), '#ffffff', s * .061, .226, .139, { s: [.95, 1.15, .5], r: [0, s * .36, 0] });
      kp.add(bola(.0195, 12, 9), '#17100d', s * .058, .224, .152, { s: [.95, 1.2, .5], r: [0, s * .3, 0] });
      kp.add(bola(.006, 6, 5), '#ffffff', s * .058 + .006, .234, .163);
      kp.add(kapsul(.0068, .04, 6), o.gaya === 'botak' || o.tua ? '#8d8580' : '#1c1512', s * .063, .29, .143, { r: [0, 0, PI / 2 - s * .14] });
      kp.add(bola(.026, 9, 7), pipi, s * .102, .158, .121, { s: [1, .7, .35], r: [0, s * .7, 0] });
      if (o.kaca) kp.add(donat(.041, .0055, 7, 20), '#1b1b22', s * .063, .225, .166, { r: [0, s * .22, 0] });
    }
    if (o.kaca) kp.add(kotak(.03, .006, .006), '#1b1b22', 0, .23, .176);
    if (o.misai) kp.add(kapsul(.012, .055, 8), o.tua ? '#a39c96' : '#1c1512', 0, .152, .164, { r: [0, 0, PI / 2] });
    if (o.anting) for (const s of [-1, 1]) kp.add(donat(.014, .004, 6, 12), '#ffd21f', s * .168, .15, .01);
    if (o.bindi) kp.add(bola(.0085, 8, 6), '#c8201a', 0, .272, .156);
    rambut(kp, o);
    const kepala = new T.Group(); kepala.position.y = 1.3; kepala.add(kp.mesh(mat)); g.add(kepala);
    const mulut = new T.Mesh(donat(.034, .0075, 7, 14, PI), new T.MeshBasicMaterial({ color: C('#7c1f1a') })); mulut.position.set(0, .122, .15); mulut.rotation.x = -.25; kepala.add(mulut);
    /* tangan & kaki */
    const lengan = s => { const k = new Kit(), p = o.kurung || o.panjang; k.add(kapsul(.05, .1, 10), o.baju, 0, -.055, 0); if (p) k.add(sil(.047, .056, .3, 12), o.baju, 0, -.25, 0); else k.add(sil(.052, .06, .08, 12), o.baju, 0, -.14, 0); k.add(kapsul(.034, .28, 10), kulit, 0, -.27, 0).add(bola(.043, 10, 8), kulit, 0, -.465, .006, { s: [.85, 1.15, 1] }); const G = new T.Group(); G.position.set(s * .205 * (o.gemuk || 1), 1.2, 0); G.rotation.z = s * .1; G.add(k.mesh(mat)); g.add(G); return G; };
    const kaki = s => { const k = new Kit(); if (!o.kurung) k.add(sil(.078, .062, .64, 12), o.seluar, 0, -.34, 0); if (o.pendek) k.add(sil(.05, .045, .3, 10), kulit, 0, -.55, 0); k.add(kapsul(.045, .09, 10), o.kasut || '#2a2523', 0, -.71, .035, { r: [PI / 2, 0, 0], s: [1, 1, .8] }); const G = new T.Group(); G.position.set(s * .083, .76, 0); G.add(k.mesh(mat)); g.add(G); return G; };
    const tL = lengan(-1), tR = lengan(1), kL = kaki(-1), kR = kaki(1);
    /* beg plastik & payung */
    const bg = new Kit(); bg.add(bola(.085, 12, 9), o.beg || '#e5322d', 0, -.62, .01, { s: [.85, 1.15, .6], j: .1 }).add(donat(.028, .005, 5, 12, PI), o.beg || '#e5322d', 0, -.52, .01); const beg = bg.mesh(mat); beg.visible = false; tL.add(beg);
    const py = new Kit(), wp = o.payung || ['#1c6fd0', '#ffffff']; for (let i = 0; i < 8; i++) py.add(new T.ConeGeometry(.52, .2, 1, 1, true, i * PI / 4, PI / 4), wp[i % 2], 0, .62, 0); py.add(sil(.008, .008, .75, 8), '#ddd', 0, .28, 0); const pm = py.mesh(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), false); const payung = kump(pm); payung.position.set(.2, 1.12, .14); payung.visible = false; g.add(payung);
    const hold = new T.Group(); hold.position.set(0, 1.0, .33); g.add(hold);
    g.scale.setScalar(o.tinggi || 1);
    const u = g.userData = { o, kepala, mulut, tL, tR, kL, kR, beg, payung, hold, fasa: rnd() * 6, gerak: 0 };
    u.emosi = m => { mulut.rotation.z = m > 0 ? PI : 0; mulut.scale.set(1, m === 0 ? .12 : m > 1 ? 1.15 : .7, 1); mulut.position.y = m > 0 ? .13 : m < 0 ? .1 : .118; };
    u.emosi(1);
    u.anim = (dt, laju, pegang) => {
      u.gerak += ((laju > .05 ? 1 : 0) - u.gerak) * Math.min(1, dt * 8); u.fasa += dt * (laju > .05 ? 7.5 : 1.6);
      const s = Math.sin(u.fasa), a = u.gerak; kL.rotation.x = s * .5 * a * (o.kurung ? .45 : 1); kR.rotation.x = -kL.rotation.x;
      const py = payung.visible, tg = pegang ? -1.25 : 0; tL.rotation.x = T.MathUtils.lerp(tL.rotation.x, pegang ? tg : -s * .45 * a, .3); tR.rotation.x = T.MathUtils.lerp(tR.rotation.x, pegang ? tg : py ? -1.1 : s * .45 * a, .3);
      kepala.rotation.z = Math.sin(u.fasa * .5) * .03; kepala.rotation.x = Math.sin(u.fasa * .7) * .02; g.position.y = Math.abs(Math.cos(u.fasa)) * .022 * a;
    };
    return g;
  }
  const PELAKON = [
    { nama: 'Kak Ros', kulit: '#d9a077', gaya: 'tudung', tudung: '#f0648c', kurung: 1, baju: '#fbe3ea', kain: '#d8456e', corak: '#e5749a' },
    { nama: 'Pak Mail', kulit: '#a8714a', gaya: 'songkok', baju: '#2f8f83', seluar: '#3a3f4c', misai: 1, tua: 1, panjang: 1 },
    { nama: 'Mei Ling', kulit: '#f3cdaa', gaya: 'panjang', baju: '#ffd84d', seluar: '#4a72b8', jalur: '#ffffff', kaca: 1 },
    { nama: 'Uncle Muthu', kulit: '#6f4529', gaya: 'pendek', baju: '#ffffff', seluar: '#5b4636', misai: 1, gemuk: 1.15, kolar: '#dfe4ea' },
    { nama: 'Abang Din', kulit: '#b98255', gaya: 'topi', aksen: '#d8322b', baju: '#26262e', seluar: '#6b7685', kolar: '#ffd21f' },
    { nama: 'Siti', kulit: '#e2ae85', gaya: 'tudung', tudung: '#4a4650', kurung: 1, baju: '#26242c', kain: '#26242c', kaca: 1 },
    { nama: 'Adik Haziq', kulit: '#c48f64', gaya: 'pendek', baju: '#ff8a1f', seluar: '#3558a8', pendek: 1, tinggi: .74, jalur: '#ffffff' },
    { nama: 'Aunty Devi', kulit: '#84532f', gaya: 'sanggul', kurung: 1, baju: '#8a2fa0', kain: '#f2a51d', corak: '#ffd21f', anting: 1, bindi: 1 },
    { nama: 'Mak Jah', kulit: '#b67f56', gaya: 'tudung', tudung: '#f4e6c8', kurung: 1, baju: '#3f7a3a', kain: '#2c5a2a', corak: '#ffe27a', tua: 1, gemuk: 1.1 },
    { nama: 'Ah Seng', kulit: '#ecc09a', gaya: 'botak', baju: '#e8eef2', seluar: '#87694a', pendek: 1, gemuk: 1.2, tua: 1 },
    { nama: 'Nabil', kulit: '#9c683f', gaya: 'kerinting', baju: '#d8322b', seluar: '#23262e', jalur: '#ffd21f' },
    { nama: 'Priya', kulit: '#8d5a36', gaya: 'ekor', baju: '#1fa5a0', seluar: '#f1e2c6', anting: 1 },
    { nama: 'Jonas', kulit: '#c08a5e', gaya: 'pendek', baju: '#1c6fd0', seluar: '#c7b08a', corak: '#ffd21f', kolar: '#ffffff', rambut: '#2b1b12' },
    { nama: 'Dayang', kulit: '#e6b48c', gaya: 'sanggul', baju: '#161a22', seluar: '#8f1f2c', corak: '#f2a51d', rambut: '#24130d' },
    { nama: 'Cikgu Lim', kulit: '#efc7a2', gaya: 'pendek', baju: '#cfe4f7', seluar: '#2c3444', kaca: 1, panjang: 1, kolar: '#ffffff', rambut: '#4b4643' },
    { nama: 'Tok Wan', kulit: '#a87148', gaya: 'kopiah', kurung: 1, baju: '#5a2038', kain: '#5a2038', misai: 1, tua: 1, kaca: 1, panjang: 1 },
  ];

  function kucing() {
    const k = new Kit(), o = '#e8892b', t = '#b85c12', p = '#fff2dc'; k.add(bola(.075, 16, 12), o, 0, .1, 0, { s: [1.7, .95, .95] }).add(bola(.06, 14, 10), p, .05, .075, .015, { s: [1.2, .7, .9] });
    for (const x of [-.04, 0, .04]) k.add(donat(.069, .008, 6, 18, PI), t, x - .01, .102, 0, { r: [0, PI / 2, 0] });
    k.add(bola(.06, 16, 12), o, .135, .165, 0).add(bola(.026, 10, 8), p, .18, .15, 0, { s: [.8, .8, 1.3] }).add(bola(.008, 6, 5), '#e86a6a', .202, .16, 0);
    for (const s of [-1, 1]) { k.add(new T.ConeGeometry(.024, .045, 4), o, .13, .222, s * .035).add(bola(.012, 8, 6), '#c9e04a', .178, .18, s * .026).add(bola(.007, 6, 5), '#14100c', .187, .18, s * .027); for (const x of [-.08, .08]) k.add(kapsul(.017, .06, 8), x > 0 ? p : o, x, .04, s * .035); }
    for (let i = 0; i < 9; i++) k.add(bola(.018 - i * .0006, 8, 6), i % 3 == 2 ? t : o, -.12 - Math.sin(i * .28) * .06, .12 + i * .022, Math.sin(i * .4) * .02); return k.mesh();
  }

  /* tangan peniaga; hujung alat berada di titik (0,0,0) */
  function tangan() {
    const g = new T.Group(), k = new Kit(), kulit = '#c08a5e'; k.add(kapsul(.032, .3, 12), kulit, .02, .13, .36, { r: [1.15, 0, -.08] }).add(sil(.055, .062, .12, 16), '#e5322d', .035, .215, .55, { r: [1.15, 0, -.08] });
    k.add(bola(.045, 14, 10), kulit, .008, .062, .2, { s: [.95, .62, 1.15] }); for (let i = 0; i < 4; i++) k.add(kapsul(.0115, .045, 8), kulit, -.024 + i * .019, .052, .15, { r: [1.9, 0, 0] }); k.add(kapsul(.0125, .035, 8), kulit, -.036, .052, .19, { r: [1.3, 0, .9] }); g.add(k.mesh());
    const alat = {}, a = (n, f, m = M.besi) => { const q = new Kit(); f(q); alat[n] = q.mesh(m); alat[n].visible = false; g.add(alat[n]); };
    a('sudip', q => q.add(kotakBulat(.075, .005, .085, .002), '#d5dadf', 0, 0, .01).add(kotak(.012, .006, .15), '#d5dadf', 0, .025, .11, { r: [.38, 0, 0] }));
    a('penyepit', q => { for (const s of [-1, 1]) q.add(kotak(.01, .004, .2), '#d5dadf', s * .014, .02, .09, { r: [.32, s * .06, 0] }).add(bola(.013, 8, 6), '#d5dadf', s * .02, 0, 0, { s: [.6, .5, 1.2] }); });
    a('senduk', q => q.add(larik([[0, 0], [.03, .008], [.04, .026], [.037, .026], [.026, .011], [0, .004]], 18), '#e2b45e', 0, 0, 0).add(kotak(.011, .007, .16), '#e2b45e', 0, .045, .11, { r: [.42, 0, 0] }), M.biasa);
    a('tiada', () => { }); g.userData.alat = alat; return g;
  }

  /* cincin masa masak */
  const gLatar = new T.RingGeometry(.026, .042, 36, 1), bLatar = new T.MeshBasicMaterial({ color: 0x14100e, transparent: true, opacity: .75, depthTest: false });
  function cincin() {
    const g = new T.Group(), a = new T.Mesh(gLatar, bLatar), geo = new T.RingGeometry(.0285, .0395, 48, 1, PI / 2, PI * 2), b = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); a.renderOrder = 9; b.renderOrder = 10; b.scale.x = -1; b.material.side = T.DoubleSide; g.add(a, b); g.visible = false;
    g.userData.set = (p, w) => { g.visible = p !== null; if (p === null) return; geo.setDrawRange(0, Math.ceil(T.MathUtils.clamp(p, 0, 1) * 48) * 6); b.material.color.copy(w); }; return g;
  }

  /* ---------- SUASANA ---------- */
  const DUA = [['#d8322b', '#fff6e4'], ['#1c6fd0', '#fff6e4'], ['#f2b21d', '#d8322b'], ['#1f9a6d', '#fff6e4'], ['#e85a94', '#ffe27a'], ['#6a3fb0', '#ffd21f'], ['#ef7a1c', '#fff6e4']];
  function kanopi(k, x, y, z, w, d, warna, dalam) {
    const n = Math.round(w / .24), lw = w / n; for (let i = 0; i < n; i++) { const c = warna[i % 2], cx = x - w / 2 + (i + .5) * lw; k.add(kotak(lw, .015, d), c, cx, y + d * .17, z + (dalam ? d / 2 : -d / 2), { r: [dalam ? -.33 : .33, 0, 0] }); k.add(kotak(lw, .1, .012), c, cx, y - .05, z).add(new T.CircleGeometry(lw / 2, 12, PI, PI), c, cx, y - .1, z + .007).add(new T.CircleGeometry(lw / 2, 12, PI, PI), c, cx, y - .1, z - .007, { r: [0, PI, 0] }); }
  }
  /* ---- kanopi lipat: kaki dan rangka besi bersilang, bumbung piramid, kain tepi rata ---- */
  const segi = (...p) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); return g; };
  const ATAS = new T.Vector3(0, 1, 0), eu = new T.Euler(), qt = new T.Quaternion();
  function batang(k, a, b, t, w) { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = v.length(); eu.setFromQuaternion(qt.setFromUnitVectors(ATAS, v.normalize())); k.add(kotak(t, l, t), w, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { r: [eu.x, eu.y, eu.z] }); }
  const gelapkan = (h, f) => '#' + new T.Color(h).multiplyScalar(f).getHexString(), cerahkan = (h, f) => '#' + new T.Color(h).lerp(new T.Color('#ffffff'), f).getHexString();
  /* kr: rangka, kn: kain. x tengah, z tepi depan (arah +z), menganjur ke belakang sejauh d */
  function kanopiLipat(kr, kn, x, z, w, d, warna, o = {}) {
    const y = o.y || 2.3, tp = y + (o.t || .72), a = x - w / 2, b = x + w / 2, zb = z - d, cz = z - d / 2, R = '#26282d', rb = .22, luar = [gelapkan(warna, .78), warna], dalam = [cerahkan(warna, .22), gelapkan(warna, .82)];
    for (const px of [a, b]) for (const pz of [z, zb]) { if (o.kaki !== false || pz === zb) { kr.add(kotak(.042, y, .042), R, px, y / 2, pz).add(kotak(.1, .015, .1), '#5a5e66', px, .008, pz).add(kotak(.058, .1, .058), '#3c4048', px, y - .3, pz); } }
    const silang = (p, q, n) => { for (let i = 0; i < n; i++) { const m = (t, yy) => [p[0] + (q[0] - p[0]) * t, yy, p[1] + (q[1] - p[1]) * t], t0 = i / n, t1 = (i + 1) / n; batang(kr, m(t0, y - .03), m(t1, y - .03 - rb), .02, '#3a3d44'); batang(kr, m(t0, y - .03 - rb), m(t1, y - .03), .02, '#3a3d44'); } };
    const nx = Math.max(2, Math.round(w / .75)); silang([a, z], [b, z], nx); silang([a, zb], [b, zb], nx); silang([a, z], [a, zb], 3); silang([b, z], [b, zb], 3);
    silang([x, z], [x, zb], 3); batang(kr, [x, y - .1, cz], [x, tp - .03, cz], .03, R); for (const [px, pz] of [[a, z], [b, z], [a, zb], [b, zb]]) batang(kr, [px, y, pz], [x, tp - .04, cz], .022, '#3a3d44');
    const A1 = [a, y, z], B1 = [b, y, z], A2 = [a, y, zb], B2 = [b, y, zb], P = [x, tp, cz];
    kn.add(segi(A1, B1, P), luar).add(segi(B1, B2, P), [gelapkan(warna, .7), gelapkan(warna, .92)]).add(segi(B2, A2, P), luar).add(segi(A2, A1, P), [gelapkan(warna, .7), gelapkan(warna, .92)]);
    kn.add(segi(B1, A1, P), dalam).add(segi(B2, B1, P), [cerahkan(warna, .1), gelapkan(warna, .74)]).add(segi(A2, B2, P), dalam).add(segi(A1, A2, P), [cerahkan(warna, .1), gelapkan(warna, .74)]);
    const h = .17; kn.add(kotak(w + .03, h, .012), [gelapkan(warna, .84), warna], x, y - h / 2 + .02, z + .012).add(kotak(w + .03, h, .012), [gelapkan(warna, .8), warna], x, y - h / 2 + .02, zb - .012); for (const px of [a - .012, b + .012]) kn.add(kotak(.012, h, d), [gelapkan(warna, .7), gelapkan(warna, .9)], px, y - h / 2 + .02, cz);
  }
  const plastikGantung = (k, x, y, z, n = 5) => { for (let i = 0; i < n; i++) k.add(bola(.055, 9, 7), ['#e5322d', '#f0483c', '#c9241f'][i % 3], x + (i % 3 - 1) * .055, y - .09 - (i % 2) * .05, z + (i % 2) * .04, { s: [.7, 1.75, .5], r: [0, i, (i % 3 - 1) * .12], j: .16 }).add(kotak(.012, .06, .006), '#c9241f', x + (i % 3 - 1) * .045, y + .01, z + (i % 2) * .04); };
  const KEDAI = {
    buah: ['BUAH PAK LONG', 'Manis dan segar, sekilo RM5', '#1f9a4a', '#0f6b34'], baju: ['BUNDLE KAKAK', '3 helai RM20', '#1c5fb8', '#123c80'], belon: ['DUNIA MAINAN', 'Semua RM5', '#e0318c', '#a01763'], air: ['AIR BALANG KAW', 'Sejuk dan segar RM3', '#d8322b', '#97170f'],
    goreng: ['AYAM RANGUP ABAH', 'Panas-panas, 5 ketul RM10', '#c4201c', '#7e0f0d'], kasut: ['KASUT MURAH', 'RM10 sepasang', '#26262e', '#111116'], murtabak: ['MURTABAK MEGA', 'Ayam, daging, keju', '#ef7a1c', '#b8480c'], roti: ['ROTI JOHN PADU', 'Sos melimpah RM7', '#7a1f5c', '#4a0f38'],
  };
  /* satu gerai penuh; hadapannya menghala +z, tepi kanopi di z = 0 */
  function geraiSeberang(jenis, i) {
    const akar = new T.Group(), k = new Kit(), kn = new Kit(), w = 2.55, x = 0, z = -.28, W = ['#1c5fb8', '#d8322b', '#ffc61a', '#1c5fb8', '#8f1d2c', '#ffc61a', '#1c5fb8', '#1f8a5a'][i % 8], [N, K, c1, c2] = KEDAI[jenis];
    kanopiLipat(k, kn, 0, 0, w, 2.3, W); const tw = w - .24;
    k.add(kotak(tw, .035, .8), '#eef1ee', x, .8, z - .1).add(kotak(tw, .78, .02), c2, x, .4, z - .48); for (let q = 0; q < 9; q++) k.add(kotak(tw / 18, .004, .8), ['#3aa562', '#e5524a', '#3f7fd0'][i % 3], x - tw / 2 + (q + .5) * tw / 9, .82, z - .1);
    for (const q of [-1, 1]) k.add(kotak(.02, .78, .78), c2, q * tw / 2, .4, z - .1);
    const y = .82;
    if (jenis === 'buah') { const b = ['#e5322d', '#ffab1f', '#7cc24a', '#ffd84d', '#a01f3e', '#f27a1a']; for (let c = 0; c < 6; c++) { const cx = x - .92 + c * .37; k.add(kotak(.34, .07, .5), '#a8713a', cx, y + .035, z - .08); for (let q = 0; q < 14; q++) k.add(bola(.055, 9, 7), b[c], cx - .11 + (q % 3) * .11, y + .11 + Math.floor(q / 12) * .08, z - .26 + Math.floor(q / 3) % 4 * .11, { j: .06 }); } }
    if (jenis === 'baju') { k.add(sil(.015, .015, w - .2, 6), '#ddd', x, 1.86, z, { r: [0, 0, PI / 2] }); const b = ['#e5322d', '#1c6fd0', '#ffd21f', '#1f9a6d', '#fff', '#e85a94', '#26262e', '#ef7a1c']; for (let c = 0; c < 8; c++) { const cx = x - .88 + c * .25; k.add(kotak(.2, .42, .03), b[c], cx, 1.6, z).add(kotak(.09, .14, .03), b[c], cx - .11, 1.74, z, { r: [0, 0, -.6] }).add(kotak(.09, .14, .03), b[c], cx + .11, 1.74, z, { r: [0, 0, .6] }); } for (let c = 0; c < 18; c++) k.add(kotak(.22, .035, .2), b[(c * 3) % 8], x - .9 + (c % 9) * .225, y + .02 + Math.floor(c / 9) * .036, z - .1); }
    if (jenis === 'belon') { const b = ['#e5322d', '#ffd21f', '#1c6fd0', '#e85a94', '#7cc24a', '#ef7a1c']; for (let c = 0; c < 13; c++) { const cx = x + Math.cos(c * 2.4) * .75, cy = 1.45 + (c % 4) * .14; k.add(bola(.13, 14, 10), b[c % 6], cx, cy, z + .2 + (c % 3) * .1, { s: [1, 1.15, 1] }).add(sil(.003, .003, .7, 4), '#fff', cx, cy - .48, z + .2 + (c % 3) * .1); } for (let c = 0; c < 10; c++) k.add(c % 2 ? kotakBulat(.13, .13, .13, .02) : bola(.08, 10, 8), b[c % 6], x - .9 + c * .2, y + .08, z); }
    if (jenis === 'air') { const b = ['#ff8fae', '#d3d957', '#5a2c17', '#ffab1f', '#e5322d', '#8fe0d0']; for (let c = 0; c < 6; c++) { const cx = x - .9 + c * .36; k.add(sil(.13, .13, .38, 18), b[c], cx, y + .23, z - .05).add(sil(.14, .14, .04, 18), '#fff', cx, y + .44, z - .05).add(sil(.14, .14, .04, 18), '#fff', cx, y + .02, z - .05); } }
    if (jenis === 'goreng') { for (let c = 0; c < 4; c++) { const cx = x - .82 + c * .55; k.add(kotak(.48, .05, .55), '#cfd4d8', cx, y + .025, z - .08); for (let q = 0; q < 14; q++) k.add(bola(.055, 8, 6), ['#d9822b', '#c4541e', '#e8b04a', '#9a4a18'][c], cx - .16 + (q % 4) * .11, y + .08 + (q > 11 ? .06 : 0), z - .25 + Math.floor(q / 4) % 3 * .15, { s: [1.1, .8, 1], j: .2 }); } }
    if (jenis === 'kasut') { const b = ['#e5322d', '#1c6fd0', '#26262e', '#fff', '#ffd21f']; for (let c = 0; c < 20; c++) { const cx = x - .95 + (c % 10) * .21; k.add(kotakBulat(.08, .06, .2, .02), b[(c * 2) % 5], cx, y + .05 + (c > 9 ? .02 : 0), z + (c > 9 ? -.25 : .08)).add(bola(.045, 8, 6), b[(c * 2) % 5], cx, y + .1 + (c > 9 ? .02 : 0), z + (c > 9 ? -.32 : .01)); } }
    if (jenis === 'murtabak' || jenis === 'roti') { const wr = [['#ff8a1f', '#d9822b'], ['#ffd21f', '#e8b04a'], ['#ff8a1f', '#b5541e'], ['#ffd21f', '#d99a3a']]; for (let c = 0; c < 4; c++) { const cx = x - .84 + c * .56; for (const q of [-1, 1]) k.add(kotak(.5, .09, .015), wr[c][0], cx, y + .045, z - .08 + q * .29).add(kotak(.015, .09, .58), wr[c][0], cx + q * .25, y + .045, z - .08); for (let q = 0; q < 18; q++) k.add(jenis === 'roti' ? kapsul(.045, .13, 8) : kotakBulat(.14, .05, .12, .015), wr[c][1], cx - .15 + (q % 3) * .15, y + .07 + Math.floor(q / 12) * .06, z - .28 + Math.floor(q / 3) % 4 * .13, { r: jenis === 'roti' ? [Math.PI / 2, 0, .2] : [0, rnd() * .5, 0], j: .2 }); } }
    plastikGantung(k, -w / 2 + .22, 2.02, -.06, 6); if (i % 2) plastikGantung(k, w / 2 - .3, 2.02, -.06, 5);
    const L = new Kit(); for (const q of [-.85, 0, .85]) { L.add(bola(.052, 12, 9), '#ffffff', q, 1.93, -.16); k.add(sil(.024, .03, .06, 8), '#dfe3e6', q, 1.985, -.16).add(sil(.004, .004, .12, 4), '#16171b', q, 2.06, -.16); }
    akar.add(k.mesh(M.jauh, false), kn.mesh(M.nyala, false), L.mesh(M.mentol, false));
    if (i % 3 !== 2) { const f = sepanduk(N, K, w - .12, .36, c1, c2, '#ffffff', '#ffd21f', false, [jenis]); f.position.set(0, 2.17, .03); akar.add(f); } else { const f = papan(N, w * .7, .15, W, W === '#ffc61a' ? '#8e1712' : '#ffffff'); f.position.set(0, 2.235, .022); akar.add(f); }
    const kaki = sepanduk(N, K, tw, .74, c1, c2, '#ffffff', i % 2 ? '#ffd21f' : '#ffffff', false, [jenis]); kaki.position.set(0, .41, z + .312); akar.add(kaki);
    const halo = []; for (const q of [-.85, 0, .85]) { const h = cahaya('#fff0cf', 1.05, .5); h.position.set(q, 1.93, -.08); akar.add(h); halo.push(h); } return { g: akar, halo };
  }
  /* langit senja: awan berjalur (hingar berlapis) yang disimbah cahaya jingga dari ufuk */
  function awan() {
    const w = 512, h = 256, K = 64, L = Array.from({ length: K * K }, () => rnd()), hal = t => t * t * (3 - 2 * t), hg = (u, v, p) => { const a = Math.floor(u), b = Math.floor(v), f = hal(u - a), g = hal(v - b), q = (i, j) => L[((j % K + K) % K) * K + ((i % p + p) % p)]; return (q(a, b) * (1 - f) + q(a + 1, b) * f) * (1 - g) + (q(a, b + 1) * (1 - f) + q(a + 1, b + 1) * f) * g; };
    const st = [[0, [44, 74, 122]], [.24, [92, 116, 158]], [.36, [176, 138, 160]], [.43, [240, 146, 112]], [.485, [255, 178, 96]], [.52, [255, 204, 140]], [1, [70, 52, 56]]], dasar = v => { let i = 0; while (i < st.length - 2 && v > st[i + 1][0]) i++; const t = (v - st[i][0]) / (st[i + 1][0] - st[i][0]); return [0, 1, 2].map(c => st[i][1][c] + (st[i + 1][1][c] - st[i][1][c]) * t); };
    return kanvas(w, h, x => { const im = x.createImageData(w, h); for (let j = 0; j < h; j++) { const v = j / h, b = dasar(v), e = Math.max(.03, .5 - v), py = 3.4 / (e + .1); for (let i = 0; i < w; i++) { const u = i / w; let n = 0, a = .5; for (let o = 0; o < 4; o++) { const p = 8 << o; n += a * hg(u * p, py * (1 << o) * .55, p); a *= .5; } let c = v < .5 ? Math.min(1, Math.max(0, (n - .43) * 4.6)) : 0; c *= Math.min(1, (.5 - v) * 14); const pj = Math.min(1, Math.max(0, (n - .56) * 5)), dk = 1 - Math.min(1, e * 2.6), q = [lerpA(255, 128, pj), lerpA(168 - 30 * (1 - dk), 104, pj), lerpA(120 + 40 * (1 - dk), 128, pj)], k = (j * w + i) * 4; for (let t = 0; t < 3; t++) im.data[k + t] = b[t] + (q[t] - b[t]) * c * .86; im.data[k + 3] = 255; } } x.putImageData(im, 0, 0); });
  }
  const lerpA = (a, b, t) => a + (b - a) * t;
  function langit() {
    const buat = (st) => kanvas(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); st.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const geo = new T.SphereGeometry(60, 24, 24);
    const senja = new T.Mesh(geo, new T.MeshBasicMaterial({ map: awan(), fog: false, toneMapped: false, side: T.BackSide, depthWrite: false }));
    const malam = new T.Mesh(geo, new T.MeshBasicMaterial({ map: buat([[0, '#04101c'], [.35, '#0b2338'], [.48, '#1d4256'], [.52, '#2a4d58'], [1, '#101418']]), side: T.BackSide, fog: false, transparent: true, opacity: 0, depthWrite: false })); senja.renderOrder = -3; malam.renderOrder = -2;
    const b = new Float32Array(240 * 3); for (let i = 0; i < 240; i++) { const a = rnd() * 6.28, e = .12 + rnd() * 1.2; b.set([Math.cos(a) * Math.cos(e) * 55, Math.sin(e) * 55, Math.sin(a) * Math.cos(e) * 55], i * 3); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(b, 3)); const bintang = new T.Points(bg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 }));
    const bulan = new T.Mesh(new T.CircleGeometry(1.7, 32), new T.MeshBasicMaterial({ color: C('#fff4d2'), fog: false })); bulan.position.set(8, 17, -50); const hb = cahaya('#ffe9b0', 11, .35); hb.position.copy(bulan.position);
    const g = kump(senja, malam, bintang, bulan, hb); g.userData = { malam, bintang }; return g;
  }
  function latar(jenis) {
    const g = new T.Group(), k = new Kit(), win = new Kit();
    if (jenis !== 'pantai') for (let i = 0; i < (jenis === 'bandar' ? 13 : 9); i++) {
      const w = 3 + rnd() * 2, h = jenis === 'bandar' ? 7 + rnd() * 12 : 3 + (i % 3) * 3.2, x = -27 + i * (jenis === 'bandar' ? 4.4 : 6.6), z = -19 - rnd() * 8; k.add(kotak(w, h, 2), [i % 2 ? '#3a3a4a' : '#45404c', '#2a3040'], x, h / 2, z);
      const nx = Math.floor(w / .7), ny = Math.floor(h / .9); for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) if (rnd() < .5) win.add(new T.PlaneGeometry(.34, .42), rnd() < .7 ? '#ffcf7a' : rnd() < .5 ? '#bfe3ff' : '#ff9d6a', x - w / 2 + .45 + a * .7, .8 + b * .9, z + 1.01);
    }
    if (jenis !== 'pantai') { const N = ['KEDAI RUNCIT MAJU', 'FARMASI SIHAT', 'TELEFON LAJU', 'DOBI 24 JAM', 'RESTORAN SELERA', 'KEDAI EMAS SERI', 'HARDWARE JAYA', 'BUTIK MELATI', 'KEK & ROTI', 'OPTIK CERAH'], W = ['#e8b23c', '#c9d3b0', '#e88a4a', '#e9dcc2', '#8fb7c9'], T2 = [['#d8322b', '#fff'], ['#1f9a4a', '#fff'], ['#ffffff', '#d8322b'], ['#1c5fb8', '#fff'], ['#ffd21f', '#8e1712']];
      for (let i = 0; i < 12; i++) { const x = -20 + i * 3.6, z = -13, h = jenis === 'bandar' && i % 3 ? 8.4 : 5.8, w = W[i % 5]; k.add(kotak(3.5, h, 3), [gelapkan(w, .62), w], x, h / 2, z).add(kotak(3.6, .16, 3.5), '#6a5a50', x, h, z).add(kotak(3.5, .12, 1), gelapkan(w, .5), x, 2.75, z + 1.9).add(kotak(.22, 2.75, .22), gelapkan(w, .8), x - 1.7, 1.37, z + 2.25);
        for (let q = 0; q < 14; q++) k.add(kotak(2.9, .13, .03), q % 2 ? '#7d858c' : '#959da4', x, .2 + q * .16, z + 1.52); const p = papan(N[i % 10], 3.1, .72, T2[i % 5][0], T2[i % 5][1], { malap: 1 }); p.position.set(x, 3.25, z + 2.42); g.add(p); k.add(kotak(3.2, .82, .08), '#3a3a40', x, 3.25, z + 2.37);
        for (let f = 0; f < (h > 7 ? 2 : 1); f++) for (const q of [-1, 0, 1]) { const y = 4.7 + f * 2.5; (rnd() < .45 ? win : k).add(new T.PlaneGeometry(.8, 1.05), rnd() < .5 ? '#ffd48a' : '#33414f', x + q * 1.05, y, z + 1.52); k.add(kotak(.9, .06, .12), '#ffffff', x + q * 1.05, y - .56, z + 1.55); if (q === 1 && i % 2) k.add(kotak(.55, .36, .3), '#e3e6e8', x + q * 1.05, y - .85, z + 1.7); } } }
    if (0) for (let i = 0; i < 12; i++) { const x = -16.5 + i * 3; k.add(kotak(2.9, 2.2, 1), ['#c9b29a', '#b8c4b4', '#d2b9b0'][i % 3], x, 1.1, -12).add(kotak(3, .12, 2.2), '#8c3f2c', x, 2.55, -12, { r: [.55, 0, 0] }); if (i % 4) win.add(new T.PlaneGeometry(.8, .7), '#ffd48a', x - .5, 1.25, -11.48); win.add(new T.PlaneGeometry(.45, .7), '#ffedc0', x + .75, 1.25, -11.48); }
    if (jenis === 'pantai') { k.add(kotak(90, .1, 40), '#1b5a66', 0, -.3, -34); for (let i = 0; i < 26; i++) win.add(new T.PlaneGeometry(1 + rnd() * 2, .05), '#8fd3cf', (rnd() - .5) * 50, .05 + rnd() * 1.1, -20 - rnd() * 4); for (let i = 0; i < 3; i++) { const x = -9 + i * 9; k.add(sil(.3, .5, 1.6, 4), ['#d8322b', '#1f9a6d', '#ffd21f'][i], x, .9, -17, { r: [0, 0, PI / 2], s: [1, 2.2, 1] }); win.add(bola(.12, 8, 6), '#fff2b8', x, 2, -17); } }
    const np = jenis === 'pantai' ? 9 : 0; for (let i = 0; i < np; i++) { const x = -13 + i * (26 / Math.max(1, np - 1)) + rnd(), z = -10.4 - rnd() * 1.5, h = 4.2 + rnd() * 1.6; for (let s = 0; s < 6; s++) k.add(sil(.1, .13, h / 6 + .05, 7), '#5c4634', x + s * s * .02, (s + .5) * h / 6, z); for (let f = 0; f < 9; f++) { const a = f * PI * 2 / 9; for (let q = 0; q < 4; q++) { const d = .3 + q * .42; k.add(kotak(.48, .03, .3 - q * .05), '#2f6a3a', x + .5 + Math.cos(a) * d, h + .15 - q * q * .1, z + Math.sin(a) * d, { r: [0, -a, -.12 - q * .22] }); } } }
    g.add(k.mesh(M.jauh, false), win.mesh(M.nyala, false)); return g;
  }
  function lorong() {
    const tex = kanvas(512, 512, (x) => { x.fillStyle = '#4b4a4e'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { const v = 55 + Math.random() * 55; x.fillStyle = `rgba(${v},${v},${v + 4},.5)`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } x.strokeStyle = 'rgba(25,24,28,.55)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); let a = Math.random() * 512, b = Math.random() * 512; x.moveTo(a, b); for (let j = 0; j < 6; j++) x.lineTo(a += (Math.random() - .5) * 80, b += Math.random() * 40); x.stroke(); } x.fillStyle = '#d9b23a'; x.fillRect(0, 250, 512, 9); }); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 10);
    const m = new T.Mesh(new T.PlaneGeometry(60, 40), new T.MeshStandardMaterial({ map: tex, roughness: .92, envMapIntensity: .5 })); m.rotation.x = -PI / 2; m.position.z = -12; m.receiveShadow = true; return m;
  }
  function lampuTali() {
    const g = new T.Group(), k = new Kit(), t = new Kit(), w = ['#ff5a4a', '#ffd76a', '#5ad07a', '#5ab8ff', '#fff3d0'];
    for (let i = 0; i < 6; i++) { const x = -13 + i * 5.4; t.add(sil(.07, .1, 6.4, 8), ['#54463c', '#6b5b4e'], x, 3.2, -9.7).add(kotak(1.2, .09, .09), '#4a3e35', x, 6, -9.7); }
    const tali = (a, b, l, n, mentol) => { let p = a; for (let i = 1; i <= n; i++) { const s = i / n, q = [lerpA(a[0], b[0], s), lerpA(a[1], b[1], s) - Math.sin(s * PI) * l, lerpA(a[2], b[2], s)]; batang(t, p, q, .012, '#17181c'); if (mentol && i < n) k.add(bola(.05, 8, 6), w[i % 5], q[0], q[1] - .06, q[2]); p = q; } };
    for (let i = 0; i < 6; i++) tali([-13 + i * 5.4, 5.3, -9.7], [-15.6 + i * 5.4, 3.1, -1.6], .55, 18, 1); for (let i = 0; i < 5; i++) { tali([-13 + i * 5.4, 6, -9.3], [-7.6 + i * 5.4, 6, -9.3], .3, 8); tali([-13 + i * 5.4, 5.8, -10.1], [-7.6 + i * 5.4, 5.8, -10.1], .35, 8); } g.add(k.mesh(M.mentol, false), t.mesh(M.jauh, false)); return g;
  }
  function kainMeja(id) {
    const a = { apam: '#c9382f', lekor: '#2a69b4', nasi: '#2f9150', kuih: '#2f9150', air: '#d68b0c', satay: '#c9382f', gunting: '#e07a1a', ckt: '#1b8184' }[id] || (typeof GERAI !== 'undefined' && GERAI.DATA[id] && GERAI.DATA[id].warna) || '#c9382f';
    /* alas plastik belang lebar yang berkilat */
    const t = kanvas(512, 512, x => { x.fillStyle = '#e6e9e3'; x.fillRect(0, 0, 512, 512); x.fillStyle = a; for (let i = -2; i < 6; i++) { x.save(); x.translate(i * 128 + 30, 0); x.transform(1, 0, .12, 1, 0, 0); x.fillRect(0, 0, 62, 512); x.restore(); } x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const p = rnd() * 512, q = rnd() * 512; x.beginPath(); x.moveTo(p, q); x.lineTo(p + 60 + rnd() * 90, q + rnd() * 26 - 13); x.stroke(); } x.strokeStyle = 'rgba(40,40,40,.08)'; for (let i = 0; i < 12; i++) { const p = rnd() * 512, q = rnd() * 512; x.beginPath(); x.moveTo(p, q); x.lineTo(p + rnd() * 100 - 50, q + rnd() * 100); x.stroke(); } });
    return new T.MeshStandardMaterial({ map: t, roughness: .3, envMapIntensity: .75 });
  }
  function persekitaran(renderer) {
    const s = new T.Scene(), q = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.background = C('#2b3b4a');
    q(3, .8, -2, 5, -1, '#ffe2a8', 9); q(3, .8, 2.5, 5, 1, '#ffe2a8', 9); q(6, 2, 0, 1.5, -6, '#ff9a4a', 2.2); q(2, 4, -7, 2, 0, '#ff6a5a', 1.4); q(2, 4, 7, 2, 0, '#5aa8ff', 1.4); q(14, 14, 0, -5, 0, '#5a4636', 1);
    const p = new T.PMREMGenerator(renderer), e = p.fromScene(s, .03).texture; p.dispose(); return e;
  }

  /* ---------- HIASAN KEDAI ----------
     Dibina menghala +z (ke arah pelanggan), z = 0 di garisan depan kanopi. L: panjang meja */
  const RONA_H = ['#e5322d', '#ffd21f', '#1fa463', '#2f8fe0', '#f0569a', '#ff8a1f'];
  const HIASAN = {
    karpet(L) { const k = new Kit(), w = L + .1; k.add(kotak(w, .014, 1.2), ['#8f1420', '#c4202c'], 0, .012, .62); for (const s of [-1, 1]) k.add(kotak(.035, .017, 1.2), '#ffcf3a', s * (w / 2 - .06), .012, .62); k.add(kotak(w, .017, .035), '#ffcf3a', 0, .012, 1.16); return k.mesh(); },
    bendera(L, o) {
      const hw = L / 2 + .2, k = new Kit(), n = Math.round(L * 7), Y = t => 3.34 - Math.sin(t * PI) * .27, kc = o.kecil ? .7 : 3.38, q = t => [-hw + t * hw * 2, Y(t), .05];
      for (const s of [-1, 1]) k.add(sil(.016, .022, kc, 8), ['#c9964e', '#e0b571'], s * hw, 3.38 - kc / 2, .05).add(bola(.034, 10, 8), '#ffd21f', s * hw, 3.4, .05);
      for (let i = 0; i < n; i++) { const a = q(i / n), b = q((i + 1) / n), m = q((i + .5) / n), l = hw * 2 / n * .44; batang(k, a, b, .008, '#fff6e4'); for (const d of [1, -1]) k.add(segi([-l * d, 0, 0], [0, -.17, 0], [l * d, 0, 0]), RONA_H[i % 6], m[0], m[1], m[2] + d * .001); }
      return k.mesh(M.biasa, false);
    },
    pokok(L) {
      const k = new Kit(); for (const s of [-1, 1]) { const x = 0, z = 0, asal = k.b.length; k.add(larik([[0, 0], [.085, 0], [.12, .19], [.132, .19], [.132, .225], [.112, .225], [.105, .19], [0, .19]], 20), ['#a8472a', '#d46a40'], x, 0, z).add(sil(.1, .1, .01, 16), '#3a2618', x, .2, z);
        for (let i = 0; i < 26; i++) { const a = i * 2.4, e = .25 + (i % 5) * .13, d = .055 + (i % 3) * .035; k.add(bola(.062, 8, 6), ['#1f7a3c', '#2f9a4c', '#46b45a'][i % 3], x + Math.cos(a) * d * 1.5, .23 + e * .62, z + Math.sin(a) * d * 1.3, { s: [1.25, .42, .75], r: [Math.sin(a) * .7, -a, Math.cos(a) * .7], j: .12 }); }
        for (let i = 0; i < 7; i++) { const a = i * 2.1 + s, y = .38 + (i % 4) * .1, d = .1 + (i % 2) * .035, fx = x + Math.cos(a) * d, fz = z + .03 + Math.abs(Math.sin(a)) * d, w = s < 0 ? '#e8283c' : '#ff5f9e'; for (let q = 0; q < 5; q++) k.add(bola(.026, 8, 6), w, fx + Math.cos(q * 1.257) * .026, y + Math.sin(q * 1.257) * .026, fz, { s: [1, 1, .5] }); k.add(bola(.014, 8, 6), '#ffd21f', fx, y, fz + .016); }
        for (const [p] of k.b.slice(asal)) for (let i = 0; i < p.length; i += 3) { p[i] = p[i] * .74 + s * (L / 2 + .13); p[i + 1] *= .92; p[i + 2] = p[i + 2] * .74 + .2; } }
      return k.mesh();
    },
    menu(L, o) {
      const g = new T.Group(), k = new Kit(), x = -L / 2 - .46, B = o.menu || ['Apam RM3'], h = .74, w = .5; for (const s of [-1, 1]) { const m = new T.Group(); k.add(kotak(w + .07, h + .1, .022), ['#8a5a2c', '#b57a3e'], x, .43, .42 + s * .13, { r: [-s * .24, 0, 0] }); }
      const t = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: kanvas(384, 568, (c, W, H) => { c.fillStyle = '#22372e'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; const tl = (s, y, z, f) => { let q = z; c.font = `${q}px ${TULIS}`; q *= Math.min(1, (W - 40) / c.measureText(s).width); c.font = `${q}px ${TULIS}`; c.fillStyle = f; c.fillText(s, W / 2, y); }; tl('MENU', 78, 104, '#ffd84d'); c.fillRect(60, 142, W - 120, 5); const b = B.flat(), jr = Math.min(104, 390 / b.length); b.forEach((s, i) => tl(s, 190 + jr * (i + .3), Math.min(76, jr * .86), i % 2 ? '#ffd9a0' : '#ffffff')); }) })); t.position.set(x, .43, .42 + .143); t.rotation.x = -.24; g.add(k.mesh(), t); g.rotation.y = .0; return g;
    },
    tanglung(L, o) {
      const k = new Kit(), t = new Kit(), g = new T.Group(), n = o.kecil ? 3 : Math.max(4, Math.round(L / .3)), tl = o.kecil ? .1 : .3; for (let i = 0; i < n; i++) { const x = -L / 2 + (i + .5) * L / n, y = 1.93 - (i % 2) * .02, w = [['#c9201a', '#ff6a3c'], ['#e09a00', '#ffe25a'], ['#c92470', '#ff86b8'], ['#148a50', '#6fe08e']][i % 4];
        k.add(bola(.066, 18, 12), w, x, y, -.02, { s: [1, .82, 1] }); for (let q = 0; q < 8; q++) t.add(donat(.0672, .002, 4, 18), '#8e1712', x, y, -.02, { r: [0, q * PI / 8, 0], s: [1, .82, 1] }); for (const s of [-1, 1]) t.add(sil(.028, .028, .017, 14), '#ffcf3a', x, y + s * .055, -.02); t.add(sil(.003, .003, tl, 4), '#2a1a14', x, y + .06 + tl / 2, -.02).add(sil(.004, .012, .055, 8), '#ffcf3a', x, y - .088, -.02); const c = cahaya(w[1], .4, .28); c.position.set(x, y, -.02); g.add(c); }
      g.add(k.mesh(M.nyala, false), t.mesh(M.biasa, false)); return g;
    },
    belon(L) {
      const k = new Kit(), hw = L / 2 + .33; for (const s of [-1, 1]) { k.add(sil(.13, .15, .05, 18), '#e8eef2', s * hw, .025, .05); for (let i = 0; i < 13; i++) for (let q = 0; q < 4; q++) { const a = q * PI / 2 + i * .55; k.add(bola(.083, 12, 9), RONA_H[(i + q * 2) % 6], s * hw + Math.cos(a) * .078, .13 + i * .148, .05 + Math.sin(a) * .078, { s: [1, 1.08, 1] }); }
        const st = new T.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, d = i % 2 ? .085 : .19; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } st.closePath(); k.add(tekan(st, .05, .02), '#ffd21f', s * hw, 2.22, .02); }
      return k.mesh(M.kilat);
    },
    neon(L) {
      const w = 1.12, h = .36, y = 2.62, g = new T.Group(), k = new Kit(); k.add(kotak(w + .08, h + .08, .04), '#1a1420', 0, y, 0); for (const s of [-1, 1]) k.add(kotak(.025, .4, .025), '#3a3d44', s * .4, y - .28, -.03);
      const tx = kanvas(1024, 330, (x, W, H) => { x.fillStyle = '#1a1420'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const garis = (w1, w2, f) => { for (const [b, l, c] of [[46, 16, w1], [18, 11, w1], [0, 5, w2]]) { x.shadowColor = w1; x.shadowBlur = b; x.lineWidth = l; x.strokeStyle = c; f(); } }; let s = 150; x.font = `${s}px ${FON}`; s *= Math.min(1, 830 / x.measureText('JOM SINGGAH').width); x.font = `${s}px ${FON}`; garis('#ff3d8b', '#ffe3ef', () => x.strokeText('JOM SINGGAH', W / 2, H / 2 + 6)); garis('#25d8ff', '#e6fbff', () => { x.beginPath(); const r = 44, a = 28; x.moveTo(a + r, a); x.arcTo(W - a, a, W - a, H - a, r); x.arcTo(W - a, H - a, a, H - a, r); x.arcTo(a, H - a, a, a, r); x.arcTo(a, a, W - a, a, r); x.closePath(); x.stroke(); }); });
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.set(0, y, .026); const c1 = cahaya('#ff3d8b', 1.5, .3), c2 = cahaya('#25d8ff', 1, .16); c1.position.set(-.25, y, .06); c2.position.set(.35, y, .06); g.add(k.mesh(), m, c1, c2); g.userData.neon = [m, c1, c2]; return g;
    },
    /* Si Ketupat: maskot kembung ciptaan game ini */
    maskot(L) {
      const g = new T.Group(), b = new Kit(), x = L / 2 + .6, W = ['#8fcf3c', '#d9e85a', '#6fb52e']; const n = 6, s = .098; b.add(kotakBulat(n * s, n * s, .2, .05), '#5a9a26', 0, .64, 0, { r: [0, 0, PI / 4] });
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = (i - (n - 1) / 2) * s, v = (j - (n - 1) / 2) * s, c = Math.SQRT1_2, z = (i + j) % 2 ? .1 : .112; for (const d of [1, -1]) b.add(kotakBulat(s * .97, s * .97, .03, .009), W[(i + j) % 2 ? 1 : (i % 4 ? 0 : 2)], (u - v) * c, .64 + (u + v) * c, d * z, { r: [0, 0, PI / 4] }); }
      for (const q of [-1, 1]) { b.add(bola(.062, 16, 12), '#ffffff', q * .1, .71, .125, { s: [.9, 1.15, .45] }).add(bola(.034, 12, 9), '#1a1412', q * .092, .7, .152, { s: [.9, 1.15, .4] }).add(bola(.011, 8, 6), '#ffffff', q * .092 + .012, .72, .167).add(bola(.036, 12, 9), '#ff8f8f', q * .19, .61, .125, { s: [1, .7, .35] }); b.add(kapsul(.042, .12, 10), '#6fb52e', q * .13, .16, 0).add(bola(.07, 14, 10), '#d8322b', q * .135, .055, .03, { s: [1, .68, 1.4] }); }
      b.add(donat(.062, .013, 8, 18, PI), '#7a1a14', 0, .625, .13, { r: [0, 0, PI] }); b.add(sil(.115, .125, .12, 22), ['#15151c', '#2c2c3a'], 0, 1.06, 0).add(sil(.127, .127, .022, 22), '#ffcf3a', 0, 1.012, 0);
      const badan = b.mesh(M.kilat); const tg = q => { const k = new Kit(); k.add(kapsul(.036, .16, 10), '#6fb52e', 0, .1, 0).add(bola(.056, 12, 9), '#ffffff', 0, .23, 0); const m = k.mesh(M.kilat); m.position.set(q * .37, .64, 0); m.rotation.z = -q * (q > 0 ? .5 : 2.3); return m; }, a = tg(1), c = tg(-1); g.add(badan, a, c); g.position.set(x, 0, .42); g.rotation.y = -.16; g.userData.lambai = a; return g;
    },
  };

  return { HIASAN, T, C, M, Kit, kump, std, rnd, kotak, sil, bola, kubah, donat, kapsul, larik, kotakBulat, papan, sepanduk, kanopiLipat, plastikGantung, dulangBulat, bakul, bekasPutih, TULIS, kanvas, cahaya, texGlow, FON, apamLipat, topping, lekorTimbun, bahanMasak, beras, WNASI, LAUK, KUIH, AIR, RONA, cawan, balang, sataySet, ayamKeping, ayamLidi, jalurAyam, guntingBesar, papanPotong, penggoreng, kueyTeow, CKT, kulitKerang, apiMarak, BAHAGI, produk, bahagian, dulang, mangkuk, acuan, kuali, dapur, apiBiru, pengukus, periuk, lesung, alu, pemanggang, kipas, botol, daun, orang, PELAKON, kucing, tangan, cincin, kanopi, geraiSeberang, langit, latar, lorong, lampuTali, kainMeja, persekitaran, DUA };
})();
