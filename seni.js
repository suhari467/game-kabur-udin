/* seni.js: semua gambar dan model 3D (atlas papan nama, rumah, kendaraan, tokoh).
   Semua model memakai satu material bersama supaya ringan di HP. */

const HURUF = 'MERDEKA';
const BELOK = { value: new THREE.Vector2(0, 0.0005) }; // kelengkungan dunia (x: belok, y: turun)

/* Membuat dunia terlihat melengkung ke cakrawala, seperti di game lari pada umumnya. */
function lengkungkan(mat) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBelok = BELOK;
    sh.vertexShader = 'uniform vec2 uBelok;\n' + sh.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       float jauhnya = max(0.0, -mvPosition.z - 6.0);
       mvPosition.x += uBelok.x * jauhnya * jauhnya;
       mvPosition.y -= uBelok.y * jauhnya * jauhnya;
       gl_Position = projectionMatrix * mvPosition;`);
  };
  return mat;
}

function kanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function tekstur(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ---------- Atlas: satu gambar besar berisi semua papan nama dan motif ---------- */
const SEL = {};
function buatAtlas() {
  const S = 2048, W = 512, H = 256;
  const cv = kanvas(S, S), c = cv.getContext('2d');
  let i = 0;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';

  const sel = (nama, latar, gambar) => {
    const x = (i % 4) * W, y = Math.floor(i / 4) * H; i++;
    c.save();
    c.beginPath(); c.rect(x, y, W, H); c.clip();
    c.translate(x, y);
    c.fillStyle = latar; c.fillRect(0, 0, W, H);
    if (gambar) gambar();
    c.restore();
    SEL[nama] = [(x + 3) / S, 1 - (y + H - 3) / S, (W - 6) / S, (H - 6) / S];
  };
  const tulis = (t, y, ukuran, isi, garis, tebal = 10, font = 'Chango') => {
    c.font = `${ukuran}px ${font}, "Baloo 2", sans-serif`;
    const lebar = c.measureText(t).width;
    c.save(); c.translate(W / 2, y);
    if (lebar > W - 36) c.scale((W - 36) / lebar, 1);
    if (garis) { c.strokeStyle = garis; c.lineWidth = tebal; c.strokeText(t, 0, 0); }
    c.fillStyle = isi; c.fillText(t, 0, 0);
    c.restore();
  };
  const bingkai = (warna, t = 10) => { c.strokeStyle = warna; c.lineWidth = t; c.strokeRect(t, t, W - 2 * t, H - 2 * t); };
  const BODI = '800 38px "Baloo 2"';

  sel('putih', '#ffffff');
  sel('warung', '#0f7a4a', () => {
    bingkai('#ffd23a'); tulis('WARUNG', 78, 74, '#ffd23a', '#07492b');
    tulis('BU SRI', 150, 62, '#ffffff', '#07492b');
    c.font = BODI; c.fillStyle = '#fff'; c.fillText('kopi · mi rebus · gorengan', W / 2, 212);
  });
  sel('pecel', '#fffdf4', () => {
    tulis('PECEL LELE', 74, 74, '#e02a1f', '#ffd23a', 14);
    tulis('AYAM · TAHU · TEMPE', 150, 40, '#14833f', '#d9f36b', 8);
    // gambar lele
    c.fillStyle = '#37454f'; c.beginPath(); c.ellipse(W / 2, 208, 96, 22, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(335, 208); c.lineTo(392, 180); c.lineTo(392, 236); c.fill();
    c.strokeStyle = '#37454f'; c.lineWidth = 4;
    for (const d of [-22, -8, 8, 22]) { c.beginPath(); c.moveTo(165, 208); c.quadraticCurveTo(130, 208 + d, 104, 208 + d * 1.3); c.stroke(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(182, 202, 6, 0, 7); c.fill();
  });
  sel('bakso', '#1f5fb8', () => {
    bingkai('#fff', 8); tulis('BAKSO', 92, 96, '#ffffff', '#0c2c5c', 14); tulis('MAS YANTO', 186, 50, '#ffd23a', '#0c2c5c');
  });
  sel('tambal', '#f4f0e2', () => { tulis('TAMBAL', 82, 88, '#c4171b', null); tulis('BAN', 180, 104, '#1b1b1b', null); });
  sel('portal', '#ffffff', () => { bingkai('#d7261e', 12); tulis('PORTAL RT 05', 88, 60, '#d7261e', null); tulis('TAMU WAJIB LAPOR', 172, 40, '#1b1b1b', null); });
  sel('galian', '#ffb41a', () => { bingkai('#1b1b1b', 12); tulis('HATI-HATI', 92, 72, '#1b1b1b', null); tulis('ADA GALIAN', 176, 56, '#1b1b1b', null); });
  const truk = (nama, a, b, latar, l2) => sel(nama, latar, () => {
    c.fillStyle = l2; c.beginPath(); c.moveTo(0, 256); c.lineTo(0, 170); c.quadraticCurveTo(256, 90, 512, 170); c.lineTo(512, 256); c.fill();
    c.fillStyle = '#ffd23a'; for (const x of [44, 468]) { c.save(); c.translate(x, 40); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 11 : 26; c.lineTo(Math.sin(k * Math.PI / 5) * r, -Math.cos(k * Math.PI / 5) * r); } c.fill(); c.restore(); }
    tulis(a, 86, 64, '#ffd23a', '#7a1010', 12); tulis(b, 172, 58, '#ffffff', '#7a1010', 12);
  });
  truk('truk1', 'PULANG MALU', 'TAK PULANG RINDU', '#1d8fc4', '#e2571e');
  truk('truk2', 'DOA IBU', 'SEPANJANG JALAN', '#c9322a', '#16894c');
  truk('truk3', 'UTAMAKAN', 'SELAMAT, BANG!', '#17774b', '#2360b0');
  sel('angkot', '#f7f7f0', () => { tulis('M 05', 82, 96, '#c4171b', null); tulis('PASAR – TERMINAL', 186, 48, '#14305e', null); });
  sel('bus', '#e8641b', () => {
    c.fillStyle = '#17303f'; for (let k = 0; k < 5; k++) c.fillRect(14 + k * 100, 34, 86, 92);
    c.fillStyle = '#9ed3e6'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(24 + k * 100, 116); c.lineTo(62 + k * 100, 40); c.lineTo(82 + k * 100, 40); c.lineTo(44 + k * 100, 116); c.fill(); }
    c.fillStyle = '#fff'; c.fillRect(0, 142, 512, 12); tulis('TRANS KOTA', 204, 58, '#ffffff', null);
  });
  sel('hut', '#d7261e', () => { bingkai('#fff', 10); tulis('DIRGAHAYU', 86, 74, '#fff', null); tulis('REPUBLIK INDONESIA', 172, 50, '#ffd23a', null); });
  sel('pulsa', '#6b2fa0', () => { tulis('PULSA', 88, 92, '#ffe34d', '#35105a', 12); tulis('KUOTA · TOKEN', 184, 48, '#fff', null); });
  sel('cendol', '#d7f0c4', () => { tulis('ES CENDOL', 88, 72, '#1b7a37', '#fff', 12); tulis('SEGER, BOS!', 178, 54, '#8a4a1e', '#fff', 10); });
  sel('sarung', '#7d1f2d', () => {
    for (let x = 0; x < W; x += 64) { c.fillStyle = 'rgba(20,28,80,.6)'; c.fillRect(x, 0, 30, H); c.fillStyle = '#e9c46a'; c.fillRect(x + 44, 0, 5, H); }
    for (let y = 0; y < H; y += 64) { c.fillStyle = 'rgba(20,28,80,.5)'; c.fillRect(0, y, W, 30); c.fillStyle = '#e9c46a'; c.fillRect(0, y + 44, W, 5); }
  });
  sel('batik', '#5a3315', () => {
    for (let y = 0; y <= 4; y++) for (let x = 0; x <= 8; x++) {
      const px = x * 64 + (y % 2) * 32, py = y * 64;
      c.strokeStyle = '#f0c987'; c.lineWidth = 5; c.beginPath(); c.arc(px, py, 25, 0, 7); c.stroke();
      c.fillStyle = '#d98b3a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(px + Math.cos(k * 1.571) * 11, py + Math.sin(k * 1.571) * 11, 9, 5, k * 1.571, 0, 7); c.fill(); }
    }
  });
  sel('poleng', '#ffffff', () => { for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#ffffff' : (x % 2 ? '#1c1c1c' : '#8b8b8b'); c.fillRect(x * 64, y * 64, 64, 64); } });
  sel('seng', '#f2f2f2', () => { for (let x = 0; x < W; x += 32) { const g = c.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, '#b9b9b9'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#b9b9b9'); c.fillStyle = g; c.fillRect(x, 0, 32, H); } });
  sel('genteng', '#ffffff', () => {
    for (let y = 0; y < 6; y++) for (let x = -1; x < 12; x++) {
      const px = x * 46 + (y % 2) * 23, py = y * 43, g = c.createLinearGradient(px, 0, px + 46, 0);
      g.addColorStop(0, '#a8a8a8'); g.addColorStop(.45, '#ffffff'); g.addColorStop(1, '#b8b8b8');
      c.fillStyle = g; c.fillRect(px, py, 46, 43); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(px, py + 36, 46, 7);
    }
  });
  sel('gedung', '#e9edf0', () => { for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x * 7 + y * 5) % 6 === 0 ? '#ffe9a8' : (x + y) % 3 ? '#3f6d86' : '#5b90a8'; c.fillRect(x * 64 + 10, y * 64 + 12, 44, 40); } });
  sel('rolling', '#d5d9dc', () => { for (let y = 0; y < H; y += 20) { c.fillStyle = '#9aa1a6'; c.fillRect(0, y, W, 5); } });
  sel('bata', '#efe4dc', () => { for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { c.fillStyle = ['#ffffff', '#e8e8e8', '#d6d6d6'][(x * 3 + y * 5 + 9) % 3]; c.fillRect(x * 68 + (y % 2) * 34 + 3, y * 32 + 3, 62, 26); } });
  sel('fotokopi', '#ffe23a', () => { tulis('FOTOKOPI', 86, 80, '#1b3fa0', null); tulis('CETAK SKRIPSI', 176, 52, '#c4171b', null); });
  sel('lomba', '#ffffff', () => { c.fillStyle = '#d7261e'; c.fillRect(0, 0, W, 116); tulis('LOMBA 17-AN', 62, 68, '#fff', null); tulis('BALAP KARUNG · PANJAT PINANG', 184, 46, '#d7261e', null); });
  sel('kelapa', '#fff3d6', () => { bingkai('#1d8a4c', 12); tulis('KELAPA', 88, 82, '#1d8a4c', null); tulis('MUDA', 178, 82, '#e2571e', null); });
  const gapura = (n, a, b, l) => sel(n, l, () => { bingkai('#ffd23a', 9); tulis(a, 78, 46, '#fff', null); tulis(b, 162, 74, '#ffd23a', null); });
  gapura('z0', 'SELAMAT DATANG DI', 'KAMPUNG MANGGA', '#b8231c');
  gapura('z1', 'HATI-HATI MASUK', 'JALAN RAYA', '#14507d');
  gapura('z2', 'SELAMAT DATANG DI', 'DESA SUKATANI', '#17663a');
  gapura('z3', 'RAHAJENG RAUH', 'PANTAI DEWATA', '#8a3b12');
  sel('gedek', '#fff', () => { for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#ffffff' : '#c9c9c9'; c.fillRect(x * 32, y * 32, 32, 32); c.fillStyle = 'rgba(0,0,0,.16)'; if ((x + y) % 2) c.fillRect(x * 32, y * 32 + 15, 32, 2); else c.fillRect(x * 32 + 15, y * 32, 2, 32); } });
  sel('huruf', '#d7261e', () => {
    [...HURUF].forEach((h, k) => {
      c.fillStyle = k % 2 ? '#ffffff' : '#d7261e'; c.fillRect(k * 73, 0, 73, H);
      c.font = '92px Chango, sans-serif'; c.fillStyle = k % 2 ? '#d7261e' : '#ffffff';
      c.save(); c.translate(k * 73 + 36, H / 2 + 6); c.scale(.72, 1.9); c.fillText(h, 0, 0); c.restore();
    });
  });
  const [hx, hy, , hh] = SEL.huruf;
  [...HURUF].forEach((h, k) => { SEL['h' + k] = [hx - 3 / S + (k * 73 + 2) / S, hy, 69 / S, hh]; });
  return tekstur(cv);
}

/* ---------- Rakit: gabungkan banyak bentuk menjadi satu geometri ---------- */
class Rakit {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  tambah(geo, x, y, z, warna, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const s = o.s || [1, 1, 1], r = o.r || [0, 0, 0];
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      new THREE.Vector3(...s));
    g.applyMatrix4(m);
    const k = new THREE.Color(warna), a = g.attributes, uv = SEL[o.t || 'putih'];
    for (let i = 0; i < a.position.count; i++) {
      this.p.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i));
      this.n.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i));
      this.c.push(k.r, k.g, k.b);
      if (o.t) this.u.push(uv[0] + a.uv.getX(i) * uv[2], uv[1] + a.uv.getY(i) * uv[3]);
      else this.u.push(uv[0] + uv[2] / 2, uv[1] + uv[3] / 2);
    }
    return this;
  }
  // y adalah sisi BAWAH untuk kotak, tabung, kerucut; titik tengah untuk bola dan papan
  kotak(w, h, d, x, y, z, warna, o) { return this.tambah(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, warna, o); }
  tabung(ra, rb, h, x, y, z, warna, o = {}) { return this.tambah(new THREE.CylinderGeometry(ra, rb, h, o.n || 10), x, y + h / 2, z, warna, o); }
  kerucut(r, h, x, y, z, warna, o = {}) { return this.tambah(new THREE.ConeGeometry(r, h, o.n || 10), x, y + h / 2, z, warna, o); }
  bola(r, x, y, z, warna, o = {}) { return this.tambah(new THREE.SphereGeometry(r, o.n || 10, o.m || 8), x, y, z, warna, o); }
  papan(w, h, x, y, z, t, o = {}) { return this.tambah(new THREE.PlaneGeometry(w, h), x, y, z, o.warna || '#fff', { ...o, t }); }
  cincin(r, t, x, y, z, warna, o = {}) { return this.tambah(new THREE.TorusGeometry(r, t, 6, 14, o.a || Math.PI * 2), x, y, z, warna, o); }
  jadi() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    return g;
  }
}
const rakit = (f) => { const r = new Rakit(); f(r); return r.jadi(); };
const R90 = Math.PI / 2;

/* ---------- Bagian yang sering dipakai ---------- */
function pohon(r, x, z, t = 4, daun = '#3f9a3c', buah) {
  r.tabung(.16, .26, t * .6, x, 0, z, '#7a5230', { n: 7 });
  const b = [[0, t * .78, 0, 1.5], [.9, t * .66, .3, 1.05], [-.95, t * .68, -.2, 1.1], [.1, t * .98, -.3, 1.05]];
  b.forEach(([a, y, c, s], i) => r.bola(s, x + a, y, z + c, i % 2 ? daun : new THREE.Color(daun).offsetHSL(.01, 0, .05), { n: 8, m: 6, s: [1, .8, 1] }));
  if (buah) for (let i = 0; i < 9; i++) { const a = i * 2.4; r.bola(.17, x + Math.cos(a) * 1.35, t * .6 + (i % 3) * .35, z + Math.sin(a) * 1.35, buah, { n: 6, m: 5, s: [.85, 1.2, .85] }); }
}
function kelapa(r, x, z, t = 6, miring = .12) {
  let px = x, py = 0;
  for (let i = 0; i < 5; i++) { r.tabung(.15 - i * .008, .19 - i * .008, t / 5 + .1, px, py, z, i % 2 ? '#9a7a52' : '#8a6b45', { n: 7, r: [0, 0, -miring * i * .5] }); px += Math.sin(miring * i * .5) * t / 5 + miring * .25; py += t / 5; }
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, c = i % 2 ? '#4aa53f' : '#378a3a';
    r.kotak(1.5, .05, .42, px + Math.cos(a) * .7, py + .12, z + Math.sin(a) * .7, c, { r: [0, -a, .12] });
    r.kotak(1.4, .05, .3, px + Math.cos(a) * 1.9, py - .28, z + Math.sin(a) * 1.9, c, { r: [0, -a, -.6] });
  }
  for (const a of [.3, 2.2, 4.4]) r.bola(.2, px + Math.cos(a) * .28, py - .1, z + Math.sin(a) * .28, '#7fae3a', { n: 7, m: 5 });
}
function pisang(r, x, z, t = 2.4) {
  r.tabung(.13, .2, t, x, 0, z, '#8fae5a', { n: 7 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; r.kotak(1.5, .04, .5, x + Math.cos(a) * .65, t + .15, z + Math.sin(a) * .65, i % 2 ? '#6cbf45' : '#57a93d', { r: [0, -a, .25 - (i % 3) * .3] }); }
}
function atap(r, w, d, y, tinggi, warna, x = 0, z = 0) { // atap pelana genteng, bubungan sejajar jalan
  const s = Math.hypot(d / 2 + .5, tinggi), a = Math.atan2(tinggi, d / 2 + .5);
  for (const k of [1, -1]) r.kotak(w + .8, .14, s, x, y + tinggi / 2 - .07, z + k * (d / 4 + .25), warna, { r: [k * a, 0, 0], t: 'genteng' });
  r.kotak(w + .9, .2, .3, x, y + tinggi - .05, z, new THREE.Color(warna).multiplyScalar(.7));
}
function jendela(r, x, y, z, w = 1.1, h = 1.1) {
  r.kotak(w + .2, h + .2, .08, x, y, z, '#fff'); r.kotak(w, h, .1, x, y + .1, z + .02, '#3b6478');
  r.kotak(.06, h, .12, x, y + .1, z + .03, '#fff'); r.kotak(w, .06, .12, x, y + .1 + h / 2, z + .03, '#fff');
}
function roda(r, x, z, j = .36) { r.tabung(j, j, .24, x, j - .12, z, '#1d1d1f', { r: [0, 0, R90], n: 12 }); r.tabung(j * .5, j * .5, .26, x, j - .13, z, '#c9ccd0', { r: [0, 0, R90], n: 8 }); }
function pot(r, x, z, w = '#c4532d') { r.tabung(.26, .18, .4, x, 0, z, w, { n: 8 }); r.bola(.36, x, .62, z, '#4aa53f', { n: 7, m: 5 }); r.bola(.1, x + .15, .9, z + .15, '#ff5d8f', { n: 5, m: 4 }); r.bola(.1, x - .18, .8, z + .2, '#ffd23a', { n: 5, m: 4 }); }

/* ---------- Bangunan di pinggir jalan. Muka bangunan menghadap +z, panjang sejajar x. ---------- */
function buatPinggir() {
  const dua = (r, w, h, x, y, z, t) => { r.papan(w, h, x + .05, y, z, t, { r: [0, R90, 0] }); r.papan(w, h, x - .05, y, z, t, { r: [0, -R90, 0] }); r.kotak(.08, h + .1, w + .1, x, y - h / 2 - .05, z, '#3a3a3a'); };
  const rumah = (dinding, genteng, pintu) => rakit(r => {
    r.kotak(8, 3, 5, 0, 0, -.6, dinding); r.kotak(8.1, .6, 5.1, 0, 0, -.6, new THREE.Color(dinding).multiplyScalar(.72));
    atap(r, 8, 5.4, 3, 1.9, genteng, 0, -.4);
    r.kotak(1.2, 2.2, .1, 0, 0, 1.92, pintu); r.bola(.06, .42, 1.1, 2.02, '#ffd23a', { n: 5, m: 4 });
    jendela(r, -2.5, .9, 1.9); jendela(r, 2.5, .9, 1.9);
    r.kotak(8.2, .25, 2, 0, 0, 2.7, '#b9b2a6');
    for (const x of [-3.7, 3.7]) r.kotak(.2, 2.6, .2, x, .2, 3.4, '#fff');
    r.kotak(8.6, .12, 2, 0, 2.75, 2.8, genteng, { r: [.16, 0, 0], t: 'genteng' });
    pot(r, -3, 3.2); pot(r, 3, 3.2, '#2f7fb8');
    r.kotak(.05, 1.3, .05, 2.2, 4.8, -.4, '#888'); r.kotak(1, .04, .04, 2.2, 5.9, -.4, '#888'); r.kotak(.7, .04, .04, 2.2, 5.6, -.4, '#888');
  });
  const ruko = (dinding, t1, t2, kanopi) => rakit(r => {
    r.kotak(9, 9, 6, 0, 0, -1, dinding); r.kotak(9.3, .4, 6.3, 0, 9, -1, '#e8e3d8');
    for (const x of [-2.2, 2.2]) {
      r.kotak(3.8, 2.6, .12, x, 0, 2, '#fff', { t: 'rolling' });
      for (const y of [4, 6.6]) { jendela(r, x - .9, y, 2, 1.2, 1.3); jendela(r, x + .9, y, 2, 1.2, 1.3); }
    }
    r.papan(4.2, 1.1, -2.2, 3.3, 2.1, t1); r.papan(4.2, 1.1, 2.2, 3.3, 2.1, t2);
    r.kotak(8.8, .08, 1.6, 0, 2.6, 2.7, kanopi, { r: [.18, 0, 0], t: 'seng' });
    dua(r, 2.2, 1.2, -4.3, 4.6, 3.2, t1); dua(r, 2.2, 1.2, 4.3, 4.6, 3.2, t2);
    for (const x of [-3, 1]) r.kotak(.9, .6, .4, x, 5.8, 2.2, '#f1f1f1');
  });
  const gedung = (w, t, a) => rakit(r => {
    r.kotak(8, t, 7, 0, 0, -2.5, w, { t: 'gedung' }); r.kotak(8.3, .5, 7.3, 0, t, -2.5, a); r.kotak(3, 1.6, 3, 0, t + .5, -2.5, w);
    r.kotak(8.4, 3, 7.4, 0, 0, -2.5, a); r.kotak(3, 2.2, .1, 0, 0, 1.25, '#8fd0e6'); r.kotak(4, .2, 1.6, 0, 2.5, 2, '#fff');
    r.kotak(.12, 3, .12, 1, t + 2, -2.5, '#d7261e');
    pohon(r, -3, 2.6, 2.6, '#4d9f45');
  });
  const pinggir = [];
  pinggir[0] = [
    rumah('#f3d9a4', '#c9552f', '#7a4a26'), rumah('#9fd8c8', '#b8452c', '#fff3d6'), rumah('#f2b0a0', '#a8472f', '#2f7fb8'),
    rakit(r => { // warung
      r.kotak(6, 2.8, 3.4, 0, 0, -.6, '#4bab7c'); r.kotak(5.4, 1.5, .1, 0, 1, 1.12, '#3b2a20'); r.kotak(5.8, 1, .7, 0, 0, 1.4, '#d99a4e'); r.kotak(6, .08, .9, 0, 1, 1.4, '#f3d9a4');
      r.kotak(6.8, .1, 3, 0, 2.75, 2.1, '#5aa7e0', { r: [.2, 0, 0], t: 'seng' }); r.kotak(6.6, .1, 4, 0, 2.9, -.6, '#c9ccd0', { t: 'seng' });
      for (const x of [-3.1, 3.1]) r.kotak(.12, 2.5, .12, x, 0, 3.4, '#8a5a34');
      const w = ['#e02a1f', '#ffd23a', '#2f9e44', '#2f7fd8', '#ff7fb0', '#ff8a1f'];
      for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) r.kotak(.24, .26, .03, -2.5 + i * .33, 1.55 + j * .3, 1.25, w[(i + j * 2) % 6]);
      for (let i = 0; i < 5; i++) { r.tabung(.14, .14, .4, -2 + i * .5, 1.08, 1.5, w[(i + 2) % 6], { n: 7 }); r.tabung(.15, .15, .06, -2 + i * .5, 1.48, 1.5, '#d7261e', { n: 7 }); }
      r.papan(3.4, 1.5, 0, 3.9, 1.6, 'warung'); dua(r, 2.4, 1.2, -3.3, 3.4, 2.2, 'warung'); dua(r, 2.4, 1.2, 3.3, 3.4, 2.2, 'warung');
      r.kotak(3.6, .12, .4, 0, .5, 2.8, '#a86f3c'); for (const x of [-1.6, 1.6]) r.kotak(.1, .5, .3, x, 0, 2.8, '#8a5a34');
      for (const x of [2.2, 2.6]) { r.tabung(.16, .16, .5, x, .6, 3, '#e8c93a', { n: 7 }); }
    }),
    rakit(r => { // pos ronda + pohon mangga
      pohon(r, 2.4, -1, 5.4, '#2f8a3c', '#ffb52e');
      r.kotak(3, .6, 2.6, -2, 0, .4, '#b9b2a6'); for (const x of [-3.3, -.7]) for (const z of [-.7, 1.5]) r.kotak(.14, 2, .14, x, .6, z, '#fff');
      r.kotak(3, 1, .1, -2, .6, -.8, '#e02a1f'); r.kotak(3, 1, .1, -2, 1.6, -.8, '#fff'); r.kotak(3.6, .12, 3.4, -2, 2.6, .4, '#c9552f', { t: 'genteng' }); r.kerucut(2.3, 1, -2, 2.7, .4, '#c9552f', { n: 4, r: [0, Math.PI / 4, 0] });
      r.tabung(.14, .14, .8, -.7, 1.4, 1.7, '#a86f3c', { n: 8 }); r.papan(1.8, .5, -2, 2.4, 2.15, 'portal');
      r.kotak(1, .5, .7, -2.6, .6, .2, '#3f7fc0'); pisang(r, 4.2, 1);
    }),
    rakit(r => { // jemuran dan kebun pisang
      r.kotak(8, 1.1, .2, 0, 0, 2, '#d8b28c', { t: 'bata' }); pisang(r, -2.6, -.6, 2.6); pisang(r, -1.2, -1.6, 3.1); pisang(r, 3.4, -1, 2.4);
      for (const x of [-.6, 3]) r.tabung(.05, .05, 2.2, x, 0, .8, '#b08a50', { n: 6 }); r.kotak(3.6, .03, .03, 1.2, 2.1, .8, '#eee');
      ['#e02a1f', '#fff', '#2f7fd8', '#ffd23a', '#7d3fa0'].forEach((w, i) => r.kotak(.52, .8 + (i % 2) * .3, .04, -.2 + i * .68, 1.2 - (i % 2) * .3, .8, w));
      dua(r, 2, 1, -3.8, 1.9, 2.3, 'lomba');
    }),
    rakit(r => { // tambal ban
      r.kotak(5, 2.8, 3, 0, 0, -.4, '#fff', { t: 'gedek', }); r.kotak(3.4, 2, .1, 0, 0, 1.12, '#3b2f28'); r.kotak(5.8, .1, 4.6, 0, 2.8, .2, '#b7643e', { t: 'seng', r: [.1, 0, 0] });
      for (let i = 0; i < 4; i++) r.cincin(.38, .14, 2.1, .16 + i * .27, 2.2, '#222', { r: [R90, 0, 0] }); r.cincin(.42, .15, -1.9, 1.7, 1.3, '#222'); r.cincin(.42, .15, -1.9, .5, 1.5, '#222');
      r.kotak(.9, .7, .5, 0, 0, 2.2, '#e2571e'); r.tabung(.25, .25, .9, 0, .7, 2.2, '#e2571e', { r: [0, 0, R90] });
      dua(r, 1.9, 1.1, -2.7, 2.2, 2.5, 'tambal'); dua(r, 1.9, 1.1, 2.7, 2.2, 2.5, 'tambal'); pohon(r, 4, -1, 3.6, '#4d9f45');
    }),
  ];
  pinggir[1] = [
    ruko('#e9dcc0', 'fotokopi', 'pulsa', '#d7472e'), ruko('#a9cfe0', 'pulsa', 'bakso', '#2f8a5a'), ruko('#f0c0a0', 'bakso', 'fotokopi', '#2f6fb8'),
    gedung('#ffffff', 15, '#8fa3ad'), gedung('#ffe3c2', 20, '#b0563a'), gedung('#cfe9f2', 12, '#3f7a94'),
    rakit(r => { // tenda pecel lele
      for (const x of [-2.8, 2.8]) for (const z of [-1.4, 1.8]) r.kotak(.1, 2.6, .1, x, 0, z, '#999');
      r.kotak(6.2, .1, 3.8, 0, 2.6, .2, '#2f6fd0', { r: [.12, 0, 0] }); r.papan(5.6, 1.5, 0, 1.5, 1.86, 'pecel');
      for (const x of [-2.9, 2.9]) { r.papan(3.2, 1.7, x + .03, 1.55, .2, 'pecel', { r: [0, R90, 0] }); r.papan(3.2, 1.7, x - .03, 1.55, .2, 'pecel', { r: [0, -R90, 0] }); }
      r.kotak(1.6, 1, .8, 3.9, 0, .6, '#e9e9e9'); r.kotak(.9, .06, .9, -3.9, .6, .8, '#e02a1f'); r.kotak(.1, .6, .1, -3.9, 0, .8, '#e02a1f'); pohon(r, 4.3, -2, 4, '#4d9f45');
    }),
    rakit(r => { // halte dan pohon
      r.kotak(6, .4, 2.4, 0, 0, .8, '#c9ccd0'); for (const x of [-2.7, 0, 2.7]) r.kotak(.14, 2.6, .14, x, .4, 0, '#e8641b'); r.kotak(6.4, .16, 2.8, 0, 3, .8, '#e8641b');
      r.kotak(5.4, 1.4, .06, 0, 1.1, -.05, '#a8dcea'); r.kotak(3.6, .1, .5, 0, .9, .6, '#eee'); r.papan(3, .7, 0, 3.6, 1.2, 'bus'); pohon(r, -4.2, -1.4, 5, '#4d9f45'); pohon(r, 4.2, -1.4, 5.4, '#3f9a3c');
    }),
  ];
  pinggir[2] = [
    rakit(r => { // sawah + orang-orangan
      padi(r, 9, 6); r.kotak(.12, 2.4, .12, 0, 0, 0, '#8a5a34'); r.kotak(2.4, .1, .1, 0, 1.6, 0, '#8a5a34'); r.kotak(.9, 1, .3, 0, 1, 0, '#d7261e'); r.kotak(2, .3, .25, 0, 1.5, 0, '#d7261e'); r.bola(.28, 0, 2.3, 0, '#e8c98a', { n: 8 }); r.kerucut(.6, .4, 0, 2.45, 0, '#d8a84e');
    }),
    rakit(r => { // gubuk
      padi(r, 9, 6); for (const x of [-1.3, 1.3]) for (const z of [-1, 1]) r.kotak(.12, 2.8, .12, x, 0, z, '#8a5a34'); r.kotak(3, .12, 2.4, 0, .9, 0, '#c99a5e', { t: 'gedek' }); r.kerucut(2.7, 1.5, 0, 2.7, 0, '#b08a50', { n: 4, r: [0, Math.PI / 4, 0] }); kelapa(r, 3.4, -1.6, 6.4);
    }),
    rakit(r => { padi(r, 9, 6); kelapa(r, -2.6, -1, 7, .14); kelapa(r, 2.2, -2, 6, -.1); pisang(r, .4, -1.6); }),
    rakit(r => { // kerbau dan gunungan jerami
      r.bola(1, -1.8, 1.15, 0, '#6a6460', { s: [1.35, .8, .75] }); r.bola(.45, -3.2, 1.3, .1, '#6a6460', { s: [1.1, 1, .85] }); for (const k of [1, -1]) { r.kerucut(.1, .75, -3.3, 1.5, .1 + k * .42, '#e9e2d0', { r: [k * .9, 0, 0], n: 6 }); }
      for (const x of [-2.6, -1]) for (const z of [-.4, .4]) r.tabung(.16, .13, .7, x, 0, z, '#57514d', { n: 6 }); r.kerucut(1.5, 2.4, 2.4, 0, -.6, '#e0b455', { n: 9 }); r.kerucut(1.1, 1.7, 3.6, 0, .8, '#d3a546', { n: 9 }); padi(r, 9, 2, -3);
    }),
    rakit(r => { // rumah panggung bambu
      r.kotak(6, 2.6, 4, 0, .8, -.6, '#e3b878', { t: 'gedek' }); atap(r, 6, 4.4, 3.4, 2, '#8a5a3c', 0, -.6); for (const x of [-2.7, 0, 2.7]) r.kotak(.2, .8, .2, x, 0, 1.2, '#6d4526'); r.kotak(1.1, 1.9, .1, 0, .8, 1.42, '#6d4526'); jendela(r, -1.9, 1.5, 1.4, .9, .9); jendela(r, 1.9, 1.5, 1.4, .9, .9); r.kotak(1.4, .3, .8, 0, .1, 1.9, '#a87a4a'); pisang(r, 3.8, 1); pot(r, -2.6, 2.2);
    }),
  ];
  pinggir[3] = [
    rakit(r => { // candi bentar
      for (const k of [1, -1]) { let w = 2.2, y = 0; for (let i = 0; i < 6; i++) { r.kotak(w, 1, 2.2 - i * .25, k * (.7 + w / 2), y, 0, i % 2 ? '#c9673f' : '#b9542f', { t: 'bata' }); r.kotak(w + .2, .16, 2.4 - i * .25, k * (.7 + w / 2 + .05), y + .92, 0, '#b9b2a6'); y += 1; w *= .78; } r.kerucut(.3, .8, k * 1, 6, 0, '#e9c46a', { n: 4 }); r.kotak(1, .9, .1, k * 1.8, .6, 1.16, '#fff', { t: 'poleng' }); }
      r.kotak(3, 1.3, .5, 4.4, 0, 0, '#c9673f', { t: 'bata' }); r.kotak(3, 1.3, .5, -4.4, 0, 0, '#c9673f', { t: 'bata' });
    }),
    rakit(r => { // meru
      r.kotak(3.4, 1.4, 3.4, 0, 0, -1, '#b9b2a6', { t: 'bata' }); let w = 3.6, y = 2.8; r.kotak(1.8, 1.6, 1.8, 0, 1.4, -1, '#8a3b22'); for (let i = 0; i < 5; i++) { r.tambah(new THREE.CylinderGeometry(w * .3, w * .78, .8, 4), 0, y + .4, -1, i % 2 ? '#3a2f2a' : '#463830', { r: [0, Math.PI / 4, 0] }); r.kotak(w * .32, .4, w * .32, 0, y + .75, -1, '#c9552f'); y += 1.1; w *= .82; } r.kerucut(.2, .7, 0, y, -1, '#ffd23a', { n: 5 });
      pohon(r, 3.4, 0, 3, '#5aa845', '#fff6e0');
    }),
    rakit(r => { // payung pantai dan warung kelapa
      r.kotak(3, 1, 1.2, -1.6, 0, .4, '#d99a4e', { t: 'gedek' }); r.kerucut(2.6, 1.3, -1.6, 2.5, .2, '#c99a4e', { n: 8 }); for (const x of [-3, -.2]) r.tabung(.06, .06, 2.6, x, 0, .2, '#8a5a34', { n: 6 }); for (let i = 0; i < 4; i++) r.bola(.24, -2.6 + i * .6, 1.2, .5, '#6fae3a', { n: 7, m: 5 }); dua(r, 1.8, 1, -3.6, 2, 1.6, 'kelapa');
      r.tabung(.05, .05, 2.4, 2.8, 0, .4, '#fff', { n: 6 }); r.kerucut(1.6, .7, 2.8, 2.1, .4, '#e02a1f', { n: 8 }); r.kotak(1, .25, 2, 2.6, .1, .6, '#5ac0e0');
    }),
    rakit(r => { kelapa(r, -2.4, -.6, 7, .2); kelapa(r, 2, -1.4, 6, -.16); r.kotak(3.8, .5, .8, 0, .3, 1, '#f2f2f2'); r.kerucut(.4, 1, -2.2, .3, 1, '#2f7fd8', { n: 4, r: [0, 0, 1.3] }); r.kerucut(.4, 1, 2.2, .3, 1, '#2f7fd8', { n: 4, r: [0, 0, -1.3] }); for (const z of [-.1, 2.1]) r.tabung(.06, .06, 3.6, 0, -1.4, z, '#e8c98a', { r: [0, 0, R90], n: 6 }); r.kotak(.08, 2.6, .08, 0, .8, 1, '#8a5a34'); r.tambah(new THREE.ConeGeometry(1.2, 2.2, 3), .3, 2.4, 1, '#ff8a3a', { s: [1, 1, .06] }); }),
    rakit(r => { // bale bali
      r.kotak(5, 1, 4, 0, 0, -.4, '#b9b2a6', { t: 'bata' }); for (const x of [-2, 2]) for (const z of [-1.8, 1]) r.kotak(.2, 2, .2, x, 1, z, '#8a3b22'); r.kotak(4.2, .3, 3, 0, 1, -.6, '#c99a5e'); r.kerucut(4.2, 2.2, 0, 3, -.4, '#7a6040', { n: 4, r: [0, Math.PI / 4, 0] }); r.kotak(1.6, .5, .06, 0, 1.3, 1, '#fff', { t: 'poleng' }); pohon(r, -4, 1, 2.6, '#5aa845', '#ff9ac0');
    }),
  ];
  return pinggir;
}
function padi(r, w, d, z0 = 0) {
  r.kotak(w, .1, d, 0, 0, z0, '#79b83f');
  for (let i = 0; i < 40; i++) r.kerucut(.2, .75, -w / 2 + .5 + (i % 10) * (w - 1) / 9, .05, z0 - d / 2 + .5 + Math.floor(i / 10) * (d - 1) / 3, i % 3 ? '#a5cf4a' : '#e0c84a', { n: 4 });
}

/* ---------- Ubin tanah (20 m) per wilayah, plus tiang listrik ---------- */
const UBIN = 20;
function buatUbin() {
  const tiang = (r, x, z) => {
    r.tabung(.1, .14, 7.4, x, 0, z, '#8d8f8c', { n: 7 }); r.kotak(1.5, .1, .1, x, 6.6, z, '#6d5a45'); r.kotak(1.2, .1, .1, x, 6, z, '#6d5a45'); r.tabung(.22, .22, .6, x + .3, 5.1, z, '#7a8288', { n: 8 });
    [[-.6, 6.7, .9], [.6, 6.7, 1.2], [-.45, 6.1, 1.5], [.45, 6.1, 1], [0, 5.6, 1.9]].forEach(([dx, y, turun]) => {
      for (let i = 0; i < 8; i++) { const a = i / 8, b = (i + 1) / 8, f = (t) => y - turun * 4 * t * (1 - t), dy = f(b) - f(a), L = UBIN / 8; r.kotak(.035, .035, Math.hypot(L, dy), x + dx, (f(a) + f(b)) / 2, z - (a + b) / 2 * UBIN, '#1c1c1c', { r: [Math.atan2(dy, L), 0, 0] }); }
    });
  };
  const dasar = (kiri, kanan, tepi, y = 0) => (r) => {
    r.kotak(56, .1, UBIN, -32.1, -.12, -UBIN / 2, kiri); r.kotak(56, .1, UBIN, 32.1, -.12, -UBIN / 2, kanan);
    for (const k of [-1, 1]) r.kotak(.5, .22 + y, UBIN, k * 3.95, -.02, -UBIN / 2, tepi);
  };
  const umbul = (r, z) => { const w = ['#d7261e', '#ffffff']; for (let i = 0; i < 18; i++) { const t = (i + .5) / 18, x = -5 + t * 10, y = 6 - 1.2 * 4 * t * (1 - t); r.tambah(new THREE.ConeGeometry(.26, .55, 3), x, y - .28, z, w[i % 2], { r: [Math.PI, 0, 0], s: [1, 1, .12] }); } };
  const u = [];
  u[0] = [0, 1].map(v => rakit(r => {
    dasar('#b79a72', '#b79a72', '#a8a397')(r); tiang(r, 4.7, -4);
    for (let i = 0; i < 10; i++) r.kotak(.52, .06, .9, (v ? -3.95 : 3.95), .2, -1 - i * 2, i % 2 ? '#d7261e' : '#fff');
    if (v) { umbul(r, -10); for (const z of [-3, -13]) { r.tabung(.04, .04, 4.4, -4.6, 0, z, '#d8b56a', { n: 5 }); r.kotak(.06, .55, 1.1, -4.6, 3.6, z - .6, '#d7261e'); r.kotak(.06, .55, 1.1, -4.6, 3.05, z - .6, '#fff'); } }
  }));
  u[1] = [0, 1].map(v => rakit(r => {
    dasar('#a9a59b', '#a9a59b', '#d9d6cc')(r); tiang(r, 4.7, -4);
    for (let i = 0; i < 10; i++) for (const k of [-1, 1]) r.kotak(.52, .06, 1, k * 3.95, .2, -1 - i * 2, i % 2 ? '#1f1f1f' : '#fff');
    if (v) { r.tabung(.08, .1, 6, -4.6, 0, -10, '#5a6a70', { n: 6 }); r.kotak(2, .08, .1, -3.7, 5.9, -10, '#5a6a70'); r.kotak(.7, .12, .25, -2.9, 5.8, -10, '#fff6c8'); }
  }));
  u[2] = [0, 1].map(v => rakit(r => {
    dasar('#6fae3c', '#6fae3c', '#8f6a3c')(r);
    for (const k of [-1, 1]) for (let t = 0; t < 3; t++) { r.kotak(7, .5 + t * .55, UBIN, k * (15.5 + t * 7), 0, -UBIN / 2, ['#8cc244', '#a6cc4c', '#77b53f'][t]); r.kotak(.4, .6 + t * .55, UBIN, k * (12 + t * 7), 0, -UBIN / 2, '#9a7442'); }
    if (v) kelapa(r, 11, -6, 7); else kelapa(r, -12.5, -14, 6.4, -.1);
    for (let i = 0; i < 14; i++) r.kerucut(.14, .45, (i % 2 ? 4.4 : -4.4), 0, -.8 - i * 1.4, '#5b9c34', { n: 4 });
  }));
  u[3] = [0, 1].map(v => rakit(r => {
    dasar('#ecd9a6', '#ecd9a6', '#cfc6b4')(r); r.kotak(48, .06, UBIN, 37, -.04, -UBIN / 2, '#2fb0c9'); r.kotak(1.2, .09, UBIN, 12.8, -.04, -UBIN / 2, '#f5ffff'); r.kotak(48, .5, UBIN, -38, 0, -UBIN / 2, '#7fb548');
    const px = v ? 4.7 : -4.7, k = v ? -1 : 1; // penjor
    r.tabung(.05, .08, 5.4, px, 0, -10, '#e3c069', { n: 6 }); for (let i = 0; i < 7; i++) { const a = i * .24; r.kotak(.07, .5, .07, px + k * (1 - Math.cos(a)) * 1.7, 5.3 + Math.sin(a) * 1.7, -10, '#e3c069', { r: [0, 0, -k * a] }); r.kotak(.05, .7, .3, px + k * (1 - Math.cos(a)) * 1.7, 4.7 + Math.sin(a) * 1.6, -10, i % 2 ? '#fff2b8' : '#f2d25a'); }
    r.kotak(.7, .9, .05, px + k * 1.75, 5.2, -10, '#fff6d0'); r.kotak(.5, 1, .5, px, 0, -10, '#fff', { t: 'poleng' });
  }));
  return u;
}

/* ---------- Tekstur jalan per wilayah ---------- */
function buatJalan() {
  const acak = (c, w, h, n, warna) => { for (let i = 0; i < n; i++) { c.fillStyle = warna[i % warna.length]; const s = 1 + Math.random() * 3; c.fillRect(Math.random() * w, Math.random() * h, s, s); } };
  const W = 512, H = 1024;
  const g = [
    c => { c.fillStyle = '#b5a797'; c.fillRect(0, 0, W, H); const w = ['#bfb2a4', '#a99b8c', '#b8785c', '#c4b8ab']; for (let y = 0; y < 32; y++) for (let x = -1; x < 16; x++) { c.fillStyle = w[(x * 7 + y * 3 + 8) % 4 === 2 && (x + y) % 3 ? 0 : (x * 7 + y * 3 + 8) % 4]; c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 32 + 1, 30, 30); } acak(c, W, H, 900, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.14)']); },
    c => { c.fillStyle = '#5d6166'; c.fillRect(0, 0, W, H); acak(c, W, H, 5000, ['#54585c', '#686c71', '#4d5155']); c.fillStyle = '#4b4f53'; c.fillRect(60, 600, 90, 130); c.fillStyle = '#f2efe4'; for (const x of [W / 3, W * 2 / 3]) for (let y = 0; y < 4; y++) c.fillRect(x - 5, y * 256 + 50, 10, 130); c.fillRect(10, 0, 8, H); c.fillRect(W - 18, 0, 8, H); },
    c => { c.fillStyle = '#b98a55'; c.fillRect(0, 0, W, H); acak(c, W, H, 4000, ['#a87a48', '#c89b66', '#9d7040', '#d3aa76']); for (const x of [W / 6, W / 2, W * 5 / 6]) { c.fillStyle = 'rgba(110,72,34,.26)'; c.fillRect(x - 40, 0, 24, H); c.fillRect(x + 16, 0, 24, H); } c.fillStyle = 'rgba(110,160,60,.55)'; for (let i = 0; i < 90; i++) c.fillRect((i % 2 ? W / 3 : W * 2 / 3) - 10 + Math.random() * 20, Math.random() * H, 6, 14); },
    c => { c.fillStyle = '#d2cabb'; c.fillRect(0, 0, W, H); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { c.fillStyle = ['#d9d1c2', '#cbc2b1', '#c3b8a4'][(x * 5 + y * 2) % 3]; c.fillRect(x * 85.4 + 2, y * 64 + 2, 81, 60); } acak(c, W, H, 1600, ['rgba(255,240,200,.5)', 'rgba(120,100,70,.2)']); },
  ];
  return g.map(f => { const cv = kanvas(W, H); f(cv.getContext('2d')); const m = lengkungkan(new THREE.MeshLambertMaterial({ map: tekstur(cv) })); return m; });
}

/* ---------- Gapura penanda wilayah baru ---------- */
function buatGapura() {
  return [0, 1, 2, 3].map(i => rakit(r => {
    const w = ['#d7261e', '#2f6f9e', '#2f8a4a', '#b9542f'][i];
    for (const k of [-1, 1]) {
      r.kotak(1.1, 1, 1.1, k * 4.7, 0, 0, '#b9b2a6'); r.kotak(.8, 5.2, .8, k * 4.7, 1, 0, w, i === 3 ? { t: 'bata' } : {}); for (let y = 0; y < 3; y++) r.kotak(.84, .35, .84, k * 4.7, 1.8 + y * 1.4, 0, '#fff');
      r.kerucut(.62, 1.2, k * 4.7, 6.2, 0, '#ffd23a', { n: 4, r: [0, Math.PI / 4, 0] });
    }
    r.kotak(10, 2.5, .3, 0, 5, 0, w); r.papan(9.6, 2.3, 0, 6.25, .17, 'z' + i); r.kotak(10.6, .25, .6, 0, 7.5, 0, '#ffd23a'); r.kotak(10.6, .2, .5, 0, 4.85, 0, '#ffd23a');
    r.kotak(.06, 1.9, .06, 0, 7.7, 0, '#ddd'); r.kotak(1.2, .35, .05, .62, 9.2, 0, '#d7261e'); r.kotak(1.2, .35, .05, .62, 8.85, 0, '#fff');
  }));
}

/* ---------- Rintangan. Muka depan di z=0, badan memanjang ke -z. ---------- */
function buatRintangan() {
  const B = {};
  const def = (n, sifat, f) => { B[n] = { ...sifat, geo: rakit(f) }; };
  const LOMPAT = { jenis: 'lompat', tinggi: 1, bawah: 0, panjang: .7, lebar: .95 };
  const RUNDUK = { jenis: 'runduk', tinggi: 2.6, bawah: 1.05, panjang: .4, lebar: 1.1 };
  const PENUH = { jenis: 'penuh', tinggi: 2.3, bawah: 0, panjang: 1.8, lebar: .92 };

  def('galian', LOMPAT, r => { for (const x of [-.85, .85]) { r.kotak(.1, 1, .5, x, 0, -.3, '#e9e9e9'); r.bola(.1, x, 1.05, -.3, '#ff7a1a', { n: 7 }); } r.kotak(1.9, .56, .08, 0, .42, -.22, '#ffb41a'); r.papan(1.86, .54, 0, .7, -.17, 'galian'); for (let i = 0; i < 6; i++) r.kotak(.32, .16, .08, -.8 + i * .32, .16, -.22, i % 2 ? '#fff' : '#d7261e'); });
  def('ayam', LOMPAT, r => { // kurungan ayam
    r.bola(.85, 0, .1, -.4, '#8a6a3a', { s: [1, 1.05, .8] }); for (let i = 0; i < 8; i++) r.cincin(.87, .035, 0, .1, -.4, '#e8c98a', { r: [0, i * Math.PI / 8, 0], s: [1, 1.05, .85], a: Math.PI }); for (const y of [.3, .6]) r.cincin(.87 * Math.cos(y), .035, 0, y, -.4, '#e8c98a', { r: [R90, 0, 0] });
    r.bola(.2, -.1, 1.12, -.35, '#fff', { s: [1.3, 1, .9] }); r.bola(.13, .16, 1.34, -.3, '#fff'); r.kotak(.05, .12, .14, .16, 1.42, -.3, '#e02a1f'); r.kerucut(.04, .1, .2, 1.3, -.16, '#ff9f1a', { r: [R90, 0, 0], n: 5 }); });
  def('pot', LOMPAT, r => { // lubang jalan ditanami pohon pisang
    r.tabung(.95, 1, .05, 0, 0, -.4, '#3b2f28', { n: 12, s: [1, 1, .6] }); for (const x of [-.6, .6]) { r.cincin(.3, .13, x, .16, -.35, '#222', { r: [R90, 0, 0] }); r.cincin(.3, .13, x, .4, -.35, '#d7261e', { r: [R90, 0, 0] }); r.bola(.3, x, .78, -.35, '#4aa53f', { n: 7, m: 5 }); } r.kotak(1.2, .1, .1, 0, .5, -.35, '#ffd23a'); });
  def('jerami', LOMPAT, r => { r.tabung(.5, .5, 1.8, 0, -.42, -.4, '#e0b455', { r: [0, 0, R90], n: 12 }); for (const x of [-.55, .55]) r.tabung(.52, .52, .1, x, .43, -.4, '#9a6a2c', { r: [0, 0, R90], n: 12 }); for (const x of [-.91, .91]) r.tabung(.3, .3, .02, x, .47, -.4, '#c4923a', { r: [0, 0, R90], n: 10 }); });
  def('kambing', LOMPAT, r => { r.bola(.45, .05, .68, -.35, '#f4efe4', { s: [1.4, .85, .8] }); r.bola(.24, -.72, .98, -.3, '#f4efe4', { s: [1.1, .95, .85] }); r.bola(.2, .3, .8, -.12, '#7a4a26'); for (const x of [-.35, .45]) for (const z of [-.5, -.2]) r.tabung(.07, .06, .5, x, 0, z, '#d8d0c0', { n: 6 }); for (const z of [-.42, -.18]) r.kerucut(.05, .26, -.66, 1.12, z, '#7d7266', { n: 5, r: [0, 0, -.5] }); r.bola(.04, -.82, 1.04, -.12, '#111', { n: 5, m: 4 }); r.kotak(.05, .18, .05, -.88, .68, -.3, '#cfc7b7'); });
  def('sajen', LOMPAT, r => { r.kotak(1.7, .7, .7, 0, 0, -.4, '#fff', { t: 'poleng' }); r.kotak(1.9, .1, .85, 0, .7, -.4, '#b9b2a6'); for (const x of [-.55, 0, .55]) { r.kotak(.42, .08, .42, x, .8, -.4, '#6fae3a'); r.bola(.09, x - .08, .93, -.36, '#ff5d8f', { n: 6 }); r.bola(.09, x + .1, .93, -.42, '#ffd23a', { n: 6 }); r.bola(.08, x, .93, -.28, '#fff', { n: 6 }); } });

  def('portal', RUNDUK, r => { for (const x of [-1.05, 1.05]) r.kotak(.16, 1.6, .16, x, 0, -.2, '#3a3a3a'); for (let i = 0; i < 7; i++) r.kotak(.31, .24, .16, -.93 + i * .31, 1.14, -.2, i % 2 ? '#fff' : '#d7261e'); r.papan(1.9, .9, 0, 1.95, -.1, 'portal'); r.kotak(1.96, .96, .06, 0, 1.47, -.15, '#d7261e'); });
  def('jemuran', RUNDUK, r => { for (const x of [-1.1, 1.1]) r.tabung(.05, .06, 2.5, x, 0, -.2, '#d8b56a', { n: 6 }); r.kotak(2.2, .03, .03, 0, 2.4, -.2, '#fff'); r.kotak(.7, .95, .05, -.65, 1.42, -.2, '#fff', { t: 'batik' }); r.kotak(.95, .3, .05, -.65, 2.05, -.2, '#fff', { t: 'batik' }); r.kotak(.8, 1.15, .06, .2, 1.24, -.22, '#fff', { t: 'sarung' }); r.kotak(.5, .4, .05, .84, 1.98, -.2, '#ff7fb0'); for (const x of [.72, .96]) r.kotak(.2, .5, .05, x, 1.5, -.2, '#ff7fb0'); });
  def('spanduk', { ...RUNDUK, lebar: 3.6 }, r => { for (const x of [-3.5, 3.5]) r.tabung(.09, .1, 3, x, 0, -.2, '#d8b56a', { n: 7 }); r.kotak(6.9, 1.5, .05, 0, 1.2, -.22, '#fff'); r.papan(6.9, 1.5, 0, 1.95, -.18, 'lomba'); });
  def('bambu', RUNDUK, r => { for (const x of [-1.05, 1.05]) { r.tabung(.08, .09, 2.3, x, 0, -.2, '#a8b84e', { n: 7 }); } for (const y of [1.2, 1.6, 2]) r.tabung(.08, .08, 2.4, 0, y - 1.2, -.2, y === 1.6 ? '#c4c95a' : '#a8b84e', { r: [0, 0, R90], n: 7 }); for (let i = 0; i < 6; i++) r.kotak(.34, .3, .04, -.85 + i * .34, 1.14, -.1, i % 2 ? '#ffd23a' : '#f2e2a0', { r: [0, 0, .78] }); });

  def('gerobak', PENUH, r => { // gerobak bakso
    r.kotak(1.6, .9, 1.4, 0, .6, -.9, '#2f6fc0'); r.papan(1.5, .74, 0, 1.05, -.19, 'bakso'); r.kotak(1.5, .7, .9, 0, 1.5, -1.1, '#a8dcea'); r.kotak(1.6, .08, 1.4, 0, 1.5, -.9, '#e9e9e9'); r.kotak(1.8, .12, 1.8, 0, 2.3, -.9, '#d7261e'); for (const x of [-.75, .75]) r.kotak(.06, .8, .06, x, 1.5, -.25, '#e9e9e9'); r.tabung(.3, .3, .36, .35, 1.56, -.5, '#c9ccd0'); for (let i = 0; i < 5; i++) r.bola(.12, -.5 + i * .16, 1.66, -.45, '#a8825e', { n: 6, m: 5 }); roda(r, -.85, -.9, .42); roda(r, .85, -.9, .42); });
  def('becak', { ...PENUH, tinggi: 2.1, panjang: 2.4 }, r => {
    roda(r, 0, -.5, .5); roda(r, -.75, -1.7, .5); roda(r, .75, -1.7, .5); r.kotak(.08, 1.1, .08, 0, .5, -.6, '#222', { r: [.3, 0, 0] }); r.kotak(.3, .14, .4, 0, 1.2, -.3, '#222'); r.kotak(1.5, .7, 1.1, 0, .6, -1.8, '#2f9e57'); r.papan(1.4, .6, 0, .98, -1.24, 'truk2'); r.kotak(1.5, .14, 1.2, 0, 2, -1.7, '#d7261e'); r.kotak(1.5, .9, .08, 0, 1.2, -1.2, '#ffd23a'); for (const x of [-.7, .7]) r.kotak(.06, .8, .06, x, 1.25, -2.2, '#ddd'); r.kotak(.9, .07, .07, 0, 1.3, -.75, '#c9ccd0'); });
  def('bajaj', { ...PENUH, tinggi: 2, panjang: 2.6 }, r => { r.kotak(1.6, .9, 2.4, 0, .35, -1.3, '#1f6fd0'); r.kotak(1.5, .75, 2.1, 0, 1.2, -1.35, '#2a3a44'); r.kotak(1.62, .12, 2.3, 0, 1.9, -1.35, '#1f6fd0'); r.kotak(1.5, .1, 2, 0, 2, -1.35, '#f2efe4'); r.kotak(1.1, .5, .05, 0, 1.3, -.28, '#8fd0e6'); for (const x of [-.6, .6]) r.kotak(.2, .16, .06, x, .85, -.08, '#ff3b2f'); r.kotak(.6, .2, .05, 0, .55, -.08, '#111'); for (const x of [-.76, .76]) r.kotak(.08, .8, .1, x, 1.2, -.3, '#1f6fd0'); roda(r, -.7, -.7, .3); roda(r, .7, -.7, .3); });
  def('kerbau', { ...PENUH, tinggi: 2.1, panjang: 2.6 }, r => { r.bola(.95, 0, 1.15, -1.5, '#5f5955', { s: [.85, .85, 1.25] }); r.bola(.45, 0, 1.45, -.4, '#6a6460', { s: [.9, .95, 1.1] }); r.bola(.26, 0, 1.28, .02, '#8a827c', { s: [1.1, .8, .7] }); for (const k of [1, -1]) { r.tabung(.05, .13, .7, k * .55, 1.55, -.45, '#e9e2d0', { r: [0, 0, -k * 1.25], n: 6 }); r.kerucut(.07, .5, k * .95, 1.75, -.45, '#e9e2d0', { r: [0, 0, k * .35], n: 6 }); r.bola(.06, k * .24, 1.6, -.02, '#111', { n: 5, m: 4 }); for (const z of [-.8, -2.2]) r.tabung(.2, .17, .8, k * .45, 0, z, '#4d4845', { n: 7 }); } });
  def('pinang', { ...PENUH, tinggi: 6, panjang: .8 }, r => { // panjat pinang
    r.tabung(.16, .22, 6, 0, 0, -.4, '#8a5a34', { n: 8 }); r.cincin(.75, .06, 0, 5.6, -.4, '#d7261e', { r: [R90, 0, 0] }); ['#ffd23a', '#2f7fd8', '#ff7fb0', '#2f9e44', '#fff'].forEach((w, i) => { const a = i * 1.257; r.kotak(.3, .34, .3, Math.cos(a) * .75, 5, -.4 + Math.sin(a) * .75, w); }); r.tabung(.9, 1, .5, 0, 0, -.4, '#fff', { n: 10 }); r.tabung(.92, .92, .2, 0, .3, -.4, '#d7261e', { n: 10 }); });
  def('payung', { ...PENUH, tinggi: 2.6, panjang: 1.2 }, r => { r.kotak(1.6, .9, .9, 0, 0, -.6, '#d99a4e', { t: 'gedek' }); r.papan(1.5, .7, 0, .5, -.13, 'kelapa'); r.tabung(.05, .05, 2.6, 0, 0, -.8, '#fff', { n: 6 }); for (let i = 0; i < 8; i++) r.tambah(new THREE.ConeGeometry(1.2, .6, 3, 1, false, i * Math.PI / 4, Math.PI / 4), 0, 2.5, -.7, i % 2 ? '#fff' : '#ff8a1f'); for (const x of [-.5, 0, .5]) r.bola(.22, x, 1.08, -.5, '#6fae3a', { n: 7, m: 5 }); });

  const truk = (n, tex, w) => def(n, { jenis: 'panjang', injak: true, tinggi: 2.7, bawah: 0, panjang: 8, lebar: 1.02 }, r => {
    r.kotak(1.9, .35, 7.6, 0, .55, -4, '#2b2b2e'); r.kotak(2, 1.8, 5.6, 0, .9, -2.8, w); r.papan(1.96, 1.72, 0, 1.78, .02, tex); r.kotak(1.9, .06, 5.5, 0, 2.66, -2.8, '#c99a5e', { t: 'gedek' });
    for (let i = 0; i < 6; i++) for (const k of [-1, 1]) r.kotak(.06, 1.8, .16, k * 1.02, .9, -.4 - i * .96, '#ffd23a'); r.kotak(1.9, 1.95, 1.9, 0, .7, -6.9, new THREE.Color(w).offsetHSL(.08, 0, .08)); r.kotak(1.94, .7, 1, 0, 1.7, -7.2, '#26404e');
    for (const x of [-.75, .75]) { r.kotak(.26, .16, .06, x, .62, -.02, '#ff3b2f'); r.kotak(.5, .5, .06, x, .1, -.02, '#1a1a1a'); } for (const z of [-1.2, -2.2, -6.6]) { roda(r, -.88, z, .46); roda(r, .88, z, .46); } });
  truk('truk1', 'truk1', '#1d8fc4'); truk('truk2', 'truk2', '#c9322a'); truk('truk3', 'truk3', '#17774b');
  def('bus', { jenis: 'panjang', injak: true, tinggi: 2.9, bawah: 0, panjang: 13, lebar: 1.02 }, r => {
    r.kotak(2, 2.35, 12.8, 0, .5, -6.5, '#e8641b'); r.kotak(1.9, .12, 12.4, 0, 2.8, -6.5, '#f2efe4'); r.kotak(1.6, .9, .06, 0, 1.7, -.09, '#24404e'); r.papan(1.5, .45, 0, 1.2, -.05, 'angkot'); for (const x of [-.8, .8]) r.kotak(.24, .4, .08, x, .7, -.06, '#ff3b2f');
    for (const k of [-1, 1]) for (const z of [-3.4, -9.6]) r.papan(6, 2, k * 1.02, 1.75, z, 'bus', { r: [0, k * R90, 0] }); r.kotak(1.9, .2, .1, 0, .4, -.05, '#222'); for (const z of [-2.4, -10.6]) { roda(r, -.9, z, .48); roda(r, .9, z, .48); } for (const z of [-3, -9]) r.kotak(1.2, .02, 1.6, 0, 2.92, z, '#c9ccd0'); });
  const angkot = (r, depan) => {
    const w = '#38a9dc'; r.kotak(1.8, .85, 4.2, 0, .4, -2.2, w); r.kotak(1.72, .8, 3.7, 0, 1.25, -2.1, '#24404e'); r.kotak(1.8, .16, 3.9, 0, 2.02, -2.1, w); r.kotak(1.84, .16, 4.24, 0, .85, -2.2, '#fff');
    for (const k of [-1, 1]) for (const z of [-.4, -1.6, -2.8, -3.8]) r.kotak(.08, .8, .14, k * .85, 1.25, z, w); roda(r, -.8, -1, .36); roda(r, .8, -1, .36); roda(r, -.8, -3.4, .36); roda(r, .8, -3.4, .36);
    if (depan) { r.kotak(1.5, .62, .06, 0, 1.32, -.24, '#a8dcea'); for (const x of [-.65, .65]) r.tabung(.15, .15, .08, x, .7, -.08, '#fff6c8', { r: [R90, 0, 0], n: 10 }); r.papan(1, .34, 0, .62, -.07, 'angkot'); r.bola(.2, -.4, 1.45, -.3, '#a8703f'); }
    else { r.kotak(1.4, .6, .06, 0, 1.32, -.24, '#6fb6cc'); r.papan(1.2, .42, 0, .7, -.08, 'angkot'); for (const x of [-.78, .78]) r.kotak(.16, .34, .06, x, .7, -.08, '#ff3b2f'); }
  };
  def('angkot', { jenis: 'panjang', injak: true, tinggi: 2.18, bawah: 0, panjang: 4.4, lebar: 1 }, r => angkot(r, false));
  def('angkotLaju', { jenis: 'laju', injak: true, tinggi: 2.18, bawah: 0, panjang: 4.4, lebar: 1 }, r => angkot(r, true));
  def('ojek', { jenis: 'laju', tinggi: 2, bawah: 0, panjang: 2, lebar: .7 }, r => {
    for (const z of [-.3, -1.7]) r.cincin(.32, .1, 0, .38, z, '#1d1d1f', { r: [0, R90, 0] }); r.kotak(.34, .5, 1.1, 0, .5, -1, '#d7261e'); r.kotak(.4, .55, .2, 0, .6, -.42, '#d7261e', { r: [-.3, 0, 0] }); r.tabung(.13, .13, .08, 0, 1.12, -.36, '#fff6c8', { r: [R90, 0, 0], n: 9 }); r.kotak(.95, .07, .07, 0, 1.24, -.5, '#222'); r.kotak(.34, .12, .9, 0, 1, -1.35, '#222');
    r.kotak(.56, .66, .34, 0, 1.08, -1.1, '#1fa14a'); r.kotak(.58, .1, .36, 0, 1.4, -1.1, '#fff'); for (const k of [-1, 1]) { r.kotak(.15, .15, .7, k * .34, 1.38, -.8, '#1fa14a', { r: [.35, 0, 0] }); r.kotak(.18, .5, .2, k * .24, .55, -.85, '#22304a'); } r.bola(.3, 0, 2, -1.05, '#1fa14a'); r.kotak(.4, .2, .1, 0, 1.88, -.8, '#a8dcea'); r.kotak(.6, .55, .5, 0, 1.12, -1.75, '#1fa14a'); });
  B.ramp = { geo: rakit(r => { r.kotak(1.8, .1, 1, 0, -.05, -.5, '#c99a5e', { t: 'gedek' }); r.kotak(.1, .14, 1, -.9, -.05, -.5, '#8a5a34'); r.kotak(.1, .14, 1, .9, -.05, -.5, '#8a5a34'); for (let i = 0; i < 6; i++) r.kotak(1.8, .14, .03, 0, -.05, -.08 - i * .17, '#8a5a34'); }) };
  return B;
}

/* ---------- Benda yang diambil ---------- */
function buatBenda() {
  const D = {};
  D.koin = rakit(r => { r.tabung(.34, .34, .1, 0, -.05, 0, '#ffc21a', { r: [R90, 0, 0], n: 16 }); r.tabung(.25, .25, .13, 0, -.065, 0, '#ffe38a', { r: [R90, 0, 0], n: 14 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; r.tabung(.075, .075, .16, Math.sin(a) * .11, Math.cos(a) * .11 - .08, 0, '#e89a00', { r: [R90, 0, 0], n: 8 }); } });
  D.magnet = rakit(r => { r.cincin(.34, .14, 0, .1, 0, '#d7261e', { a: Math.PI, r: [0, 0, Math.PI] }); for (const x of [-.34, .34]) { r.kotak(.28, .22, .28, x, .1, 0, '#d7261e'); r.kotak(.3, .22, .3, x, .32, 0, '#e9edf0'); } });
  D.sandal = rakit(r => { for (const [x, t] of [[-.24, .12], [.24, -.12]]) { r.tabung(.21, .2, .1, x, -.1, .2, '#fff', { s: [1, 1, 1.2] }); r.kotak(.36, .1, .56, x, -.1, -.08, '#fff'); r.tabung(.18, .18, .1, x, -.1, -.35, '#fff'); r.kotak(.38, .05, .6, x, -.15, -.06, '#2f7fd8'); for (const k of [1, -1]) r.kotak(.06, .06, .4, x + k * .09, .04, .06, '#2f7fd8', { r: [-.3, k * .45, 0] }); r.bola(.05, x, .04, .24, '#2f7fd8', { n: 6 }); } });
  D.layangan = rakit(r => { // layangan wajik empat warna dengan ekor
    const T = [0, .82], K = [0, -.62], l = [-.6, .16], k = [.6, .16], o = [0, .16];
    [[o, k, T, '#d7261e'], [o, T, l, '#ffffff'], [o, l, K, '#ffd23a'], [o, K, k, '#2f7fd8']].forEach(([a, b, c, w]) => {
      for (const balik of [0, 1]) { const g = new THREE.BufferGeometry(), t = balik ? [a, c, b] : [a, b, c]; g.setAttribute('position', new THREE.Float32BufferAttribute(t.flatMap(v => [v[0], v[1], balik ? -.02 : 0]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2)); g.computeVertexNormals(); r.tambah(g, 0, 0, 0, w); }
    });
    r.kotak(.035, 1.44, .035, 0, -.62, -.01, '#8a5a34'); r.kotak(1.2, .035, .035, 0, .14, -.01, '#8a5a34');
    for (let i = 0; i < 5; i++) r.kotak(.2, .08, .03, Math.sin(i * 1.3) * .08, -.76 - i * .16, 0, i % 2 ? '#ffd23a' : '#d7261e', { r: [0, 0, .4] });
  });
  D.jamu = rakit(r => { r.tabung(.22, .24, .55, 0, -.4, 0, '#e8a21a', { n: 12 }); r.tabung(.08, .21, .2, 0, .15, 0, '#f2c45a', { n: 12 }); r.tabung(.08, .08, .2, 0, .33, 0, '#f2c45a', { n: 10 }); r.tabung(.1, .1, .12, 0, .5, 0, '#2f8a3c', { n: 10 }); r.tabung(.245, .245, .26, 0, -.24, 0, '#fff', { n: 12, t: 'batik' }); });
  D.kuda = rakit(r => { // kuda lumping, dilihat dari samping (kepala di -z)
    const h = '#f5efe0'; r.kotak(.1, .62, 1.5, 0, .3, 0, h, { t: 'gedek' }); r.kotak(.1, .8, .42, 0, .6, -.72, h, { r: [-.5, 0, 0], t: 'gedek' }); r.kotak(.1, .32, .6, 0, 1.12, -1.05, h, { r: [-.35, 0, 0] }); r.kotak(.12, .1, 1.5, 0, .24, 0, '#d7261e'); r.kotak(.12, .12, 1.1, 0, .86, .1, '#1c1c1c'); for (let i = 0; i < 7; i++) r.kotak(.08, .3, .12, 0, .75 + i * .1, -.42 - i * .07, i % 2 ? '#d7261e' : '#1c1c1c', { r: [-.5, 0, 0] }); for (let i = 0; i < 5; i++) r.kotak(.06, .5, .08, 0, .25 - i * .05, .8 + i * .05, '#1c1c1c', { r: [-.4, 0, 0] }); for (const x of [.065, -.065]) { r.bola(.05, x, 1.26, -.98, '#111', { n: 6 }); r.kotak(.02, .36, .5, x, .42, .05, '#fff', { t: 'batik' }); r.bola(.07, x, .5, .5, '#ffd23a', { n: 6 }); r.bola(.07, x, .5, -.45, '#ffd23a', { n: 6 }); } });
  [...HURUF].forEach((h, k) => { D['h' + k] = rakit(r => { r.kotak(.8, .95, .16, 0, -.42, 0, '#ffd23a'); r.papan(.68, .82, 0, .05, .085, 'h' + k); r.papan(.68, .82, 0, .05, -.085, 'h' + k, { r: [0, Math.PI, 0] }); }); });
  D.debu = new THREE.BoxGeometry(.14, .14, .14);
  return D;
}

/* ---------- Tokoh ---------- */
const TOKOH = [
  { id: 'udin', nama: 'Udin', ket: 'Kelas 4 SD, hobi manjat', harga: 0, kulit: '#b9784a', baju: '#ffffff', celana: '#c8201c', kaki: 1, topi: 'sd', tas: '#2f6fc0', dasi: 1 },
  { id: 'siti', nama: 'Siti', ket: 'Juara lomba balap karung', harga: 200, kulit: '#c98d5e', baju: '#ffffff', celana: '#c8201c', kaki: 0, topi: 'kerudung', tas: '#ff7fb0', dasi: 1 },
  { id: 'jek', nama: 'Bang Jek', ket: 'Ojek paling hafal gang', harga: 450, kulit: '#9c6238', baju: '#1fa14a', celana: '#22304a', kaki: 0, topi: 'helm', tas: '#12793a' },
  { id: 'gatot', nama: 'Gatot Cilik', ket: 'Ototnya kawat, tulangnya besi', harga: 900, kulit: '#b9784a', baju: '#1d1d28', celana: '#3a2a6a', kaki: 0, topi: 'mahkota', sayap: 1 },
];
function muka(r, y, dz = 0) { // dz: majukan wajah kalau kulit kepala lebih ke depan
  for (const k of [-1, 1]) { r.bola(.075, k * .13, y + .02, -.3 + dz, '#fff', { s: [1, 1.2, .5], n: 8 }); r.bola(.045, k * .125, y + .01, -.335 + dz, '#1a1a1a', { s: [1, 1.2, .5], n: 7 }); r.kotak(.13, .03, .03, k * .13, y + .13, -.31 + dz, '#2a1a10', { r: [0, 0, k * (r.marah ? .3 : -.2)] }); r.bola(.08, k * .34, y - .02, 0, r.kulit, { n: 7, m: 6 }); }
  r.bola(.045, 0, y - .07, -.35 + dz, r.kulit2, { n: 6, m: 5 }); r.kotak(.2, .1, .04, 0, y - .22, -.285 + dz, '#7a2f22'); r.kotak(.17, .045, .04, 0, y - .175, -.292 + dz, '#fff');
}
/* Tokoh menghadap -z. Mengembalikan simpul-simpul yang digerakkan oleh game. */
function buatTokoh(k, mat) {
  const akar = new THREE.Group(), badan = new THREE.Group(); akar.add(badan);
  const mesh = (f) => { const r = new Rakit(); r.kulit = k.kulit; r.kulit2 = new THREE.Color(k.kulit).multiplyScalar(.85); f(r); const m = new THREE.Mesh(r.jadi(), mat); m.castShadow = true; return m; };
  const G = (x, y, z, induk) => { const g = new THREE.Group(); g.position.set(x, y, z); induk.add(g); return g; };
  badan.add(mesh(r => {
    r.tabung(.2, .27, .56, 0, .58, 0, k.baju, { s: [1, 1, .72], n: 12 }); r.tabung(.275, .29, .16, 0, .52, 0, k.celana, { s: [1, 1, .74], n: 12 }); r.tabung(.1, .1, .12, 0, 1.1, 0, k.kulit);
    if (k.dasi) { r.kotak(.1, .32, .03, 0, .78, -.18, '#c8201c', { r: [-.12, 0, 0] }); r.kotak(.3, .06, .25, 0, 1.06, -.02, '#fff'); }
    if (k.tas) { r.kotak(.42, .5, .2, 0, .64, .27, k.tas); r.kotak(.32, .22, .08, 0, .68, .4, new THREE.Color(k.tas).offsetHSL(0, 0, .1)); for (const s of [-.16, .16]) r.kotak(.07, .46, .05, s, .64, -.19, k.tas); }
    if (k.sayap) { r.kotak(.6, .85, .05, 0, .28, .3, '#d7261e', { r: [.3, 0, 0] }); r.kotak(.62, .08, .06, 0, .27, .42, '#ffd23a', { r: [.3, 0, 0] }); r.bola(.12, 0, .88, -.18, '#ffd23a', { n: 5, m: 4, s: [1, 1, .4] }); r.kotak(.5, .1, .4, 0, .56, 0, '#ffd23a'); r.kotak(.24, .5, .03, 0, .14, -.24, '#fff', { t: 'poleng' }); }
    if (k.topi === 'helm') r.kotak(.52, .07, .42, 0, .84, 0, '#fff');
  }));
  const kepala = G(0, 1.42, 0, badan);
  kepala.add(mesh(r => {
    r.bola(.34, 0, 0, 0, k.kulit, { n: 14, m: 10 }); muka(r, 0, { sd: -.05, kerudung: -.085, mahkota: -.055 }[k.topi] || 0);
    if (k.topi === 'sd') { r.bola(.36, 0, .05, .02, '#2a1a10', { n: 12, s: [1, .8, 1] }); r.kulit && r.bola(.335, 0, -.02, -.05, k.kulit, { n: 12 }); r.tabung(.3, .37, .2, 0, .14, .01, '#c8201c', { n: 14 }); r.bola(.3, 0, .33, .01, '#c8201c', { n: 12, s: [1, .35, 1] }); r.kotak(.44, .05, .26, 0, .13, -.42, '#c8201c'); r.kotak(.16, .14, .03, 0, .2, -.35, '#ffd23a'); r.tabung(.375, .375, .04, 0, .14, .01, '#fff', { n: 14 }); }
    if (k.topi === 'kerudung') { r.bola(.39, 0, .02, .05, '#fff', { n: 14, m: 10, s: [1, 1.05, .96] }); r.tabung(.34, .42, .3, 0, -.5, .03, '#fff', { n: 14, s: [1, 1, .8] }); r.bola(.3, 0, -.02, -.12, k.kulit, { n: 12 }); }
    if (k.topi === 'helm') { r.bola(.41, 0, .06, .03, '#1fa14a', { n: 14, m: 10 }); r.kotak(.5, .3, .1, 0, -.12, -.32, k.kulit); r.tabung(.425, .425, .06, 0, .1, .03, '#fff', { n: 14 }); r.kotak(.56, .05, .22, 0, .16, -.42, '#12793a'); muka(r, -.01); for (const s of [-.13, .13]) { r.bola(.07, s, 0, -.375, '#fff', { s: [1, 1.2, .5] }); r.bola(.042, s, 0, -.41, '#1a1a1a', { s: [1, 1.2, .5] }); } }
    if (k.topi === 'mahkota') { r.bola(.36, 0, .04, .04, '#1a1010', { n: 12, s: [1, .95, 1] }); r.bola(.33, 0, -.03, -.06, k.kulit, { n: 12 }); r.tabung(.32, .37, .14, 0, .14, 0, '#ffc21a', { n: 12 }); r.kerucut(.2, .4, 0, .26, .04, '#ffc21a', { n: 8 }); r.bola(.07, 0, .24, -.36, '#d7261e', { n: 6 }); for (const s of [-1, 1]) r.kotak(.05, .4, .3, s * .37, -.04, .1, '#ffc21a', { r: [.3, 0, s * .25] }); r.kotak(.26, .04, .03, 0, -.12, -.345, '#1a1010'); }
  }));
  const tangan = [-1, 1].map(s => { const a = G(s * .27, 1.06, 0, badan); a.add(mesh(r => { r.tabung(.085, .1, .26, 0, -.24, 0, k.baju, { n: 8 }); })); const b = G(0, -.24, 0, a); b.add(mesh(r => { r.tabung(.07, .06, .24, 0, -.24, 0, k.kaki === undefined ? k.kulit : (k.topi === 'helm' ? k.baju : k.kulit), { n: 8 }); r.bola(.085, 0, -.28, 0, k.kulit, { n: 8, m: 6 }); if (k.sayap) r.tabung(.09, .09, .08, 0, -.2, 0, '#ffc21a', { n: 8 }); if (s === 1 && k.id === 'udin') { r.bola(.14, 0, -.42, -.03, '#ffb52e', { s: [.9, 1.15, .9] }); r.kotak(.1, .03, .05, .03, -.27, -.03, '#3f9a3c'); } })); return { a, b }; });
  const kaki = [-1, 1].map(s => { const a = G(s * .13, .58, 0, badan); a.add(mesh(r => { r.tabung(.13, .125, .28, 0, -.27, 0, k.celana, { n: 9 }); })); const b = G(0, -.27, 0, a); b.add(mesh(r => { r.tabung(.085, .075, .26, 0, -.27, 0, k.kaki ? k.kulit : k.celana, { n: 8 }); r.kotak(.16, .07, .3, 0, -.31, -.05, '#fff'); r.kotak(.17, .04, .31, 0, -.33, -.05, '#2f7fd8'); r.bola(.09, 0, -.22, -.08, k.kulit, { s: [.85, .6, 1.3], n: 7, m: 5 }); r.kotak(.15, .03, .08, 0, -.21, -.08, '#2f7fd8'); })); return { a, b }; });
  return { akar, badan, kepala, tangan, kaki };
}
function buatPakRT(mat) {
  const akar = new THREE.Group(), badan = new THREE.Group(); akar.add(badan);
  const kulit = '#a8703f';
  const mesh = (f) => { const r = new Rakit(); r.marah = 1; r.kulit = kulit; r.kulit2 = '#8f5c32'; f(r); const m = new THREE.Mesh(r.jadi(), mat); m.castShadow = true; return m; };
  const G = (x, y, z, induk) => { const g = new THREE.Group(); g.position.set(x, y, z); induk.add(g); return g; };
  badan.add(mesh(r => { r.tabung(.27, .38, .6, 0, .72, 0, '#fff', { n: 14, t: 'batik', s: [1, 1, .85] }); r.bola(.36, 0, .92, -.08, '#fff', { t: 'batik', s: [1, .85, .95] }); r.tabung(.12, .12, .12, 0, 1.3, 0, kulit); }));
  const sarung = G(0, .8, 0, badan); sarung.add(mesh(r => { r.tabung(.37, .42, .62, 0, -.6, 0, '#fff', { n: 14, t: 'sarung', s: [1, 1, .85] }); r.tabung(.39, .38, .12, 0, -.02, 0, '#e9c46a', { n: 14, s: [1, 1, .87] }); }));
  const kepala = G(0, 1.64, 0, badan); kepala.add(mesh(r => { r.bola(.33, 0, 0, 0, kulit, { n: 14, m: 10 }); muka(r, 0, -.03); r.bola(.35, 0, .03, .03, '#5a5048', { n: 12, s: [1, .75, 1] }); r.bola(.325, 0, -.02, -.04, kulit, { n: 12 }); r.tabung(.31, .35, .3, 0, .1, .01, '#17171c', { n: 14 }); for (const k of [-1, 1]) { r.tabung(.045, .05, .2, k * .1, -.2, -.34, '#17120e', { r: [0, 0, R90 + k * .3], n: 6 }); r.kotak(.17, .05, .04, k * .14, .06, -.33, '#17120e', { r: [0, 0, k * .4] }); } r.bola(.1, 0, -.23, -.29, '#6b1c14', { s: [1, .8, .4] }); }));
  const tangan = [-1, 1].map(s => { const a = G(s * .36, 1.22, 0, badan); a.add(mesh(r => r.tabung(.1, .12, .28, 0, -.26, 0, '#fff', { n: 9, t: 'batik' }))); const b = G(0, -.26, 0, a); b.add(mesh(r => { r.tabung(.075, .07, .26, 0, -.26, 0, kulit, { n: 8 }); r.bola(.095, 0, -.3, 0, kulit, { n: 8 }); if (s === 1) { r.kotak(.2, .5, .07, 0, -.8, 0, '#fff'); r.kotak(.22, .52, .04, 0, -.81, .05, '#2f9e44'); r.kotak(.05, .24, .05, .05, -.68, -.06, '#2f9e44', { r: [0, 0, .3] }); r.kotak(.05, .24, .05, -.05, -.68, -.06, '#2f9e44', { r: [0, 0, -.3] }); } })); return { a, b }; });
  const kaki = [-1, 1].map(s => { const a = G(s * .15, .4, 0, badan); a.add(mesh(r => { r.tabung(.08, .075, .3, 0, -.32, 0, kulit, { n: 8 }); r.kotak(.18, .08, .32, 0, -.4, -.06, '#3a2a20'); })); return { a, b: null }; });
  akar.scale.setScalar(1.12);
  return { akar, badan, kepala, tangan, kaki, sarung };
}

/* ---------- Latar cakrawala per wilayah ---------- */
function buatLatar() {
  const W = 2048, H = 700, Y = 504; // Y = garis cakrawala
  const awan = (c, x, y, s, w) => { c.fillStyle = w; for (const [a, b, r] of [[0, 0, 34], [38, -16, 42], [84, -6, 38], [120, 6, 26], [-34, 8, 24]]) { c.beginPath(); c.ellipse(x + a * s, y + b * s, r * s * 1.25, r * s * .8, 0, 0, 7); c.fill(); } };
  const bukit = (c, w, y, a, f, o = 0) => { c.fillStyle = w; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, y - a * (Math.sin(x / W * 6.283 * f + o) * .5 + Math.sin(x / W * 6.283 * f * 2 + o * 2) * .3 + .5)); c.lineTo(W, H); c.fill(); };
  const g = [
    c => { // atap kampung dan masjid
      awan(c, 300, 200, 1.4, '#ffffff'); awan(c, 960, 120, 1.1, 'rgba(255,255,255,.9)'); awan(c, 1500, 230, 1.6, '#ffffff');
      bukit(c, '#a9d3d8', Y - 40, 70, 3); bukit(c, '#8cc3a4', Y - 6, 50, 5, 1);
      for (let i = 0; i < 26; i++) { const x = i * 82, h = 40 + (i * 37 % 40), w = 92; c.fillStyle = ['#f0d8b4', '#d5e3d4', '#ecc4ae'][i % 3]; c.fillRect(x, Y - h, w, h + 30); c.fillStyle = ['#d97a54', '#c9694a', '#e08c5e'][i % 3]; c.beginPath(); c.moveTo(x - 10, Y - h); c.lineTo(x + w / 2, Y - h - 38); c.lineTo(x + w + 10, Y - h); c.fill(); }
      const x = 1190; c.fillStyle = '#f7f4e8'; c.fillRect(x - 60, Y - 96, 120, 110); c.fillRect(x + 92, Y - 190, 20, 200); c.fillStyle = '#2fa58a'; c.beginPath(); c.arc(x, Y - 100, 52, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(x - 20, Y - 146); c.quadraticCurveTo(x, Y - 160, x, Y - 184); c.quadraticCurveTo(x, Y - 160, x + 20, Y - 146); c.fill(); c.beginPath(); c.moveTo(x + 84, Y - 190); c.lineTo(x + 102, Y - 226); c.lineTo(x + 120, Y - 190); c.fill();
      for (const p of [130, 520, 800, 1420, 1840]) { c.strokeStyle = '#5b8f5a'; c.lineWidth = 7; c.beginPath(); c.moveTo(p, Y); c.quadraticCurveTo(p + 8, Y - 70, p - 6, Y - 130); c.stroke(); c.lineWidth = 9; for (let k = 0; k < 7; k++) { const a = -2.9 + k * .45; c.beginPath(); c.moveTo(p - 6, Y - 130); c.quadraticCurveTo(p - 6 + Math.cos(a) * 34, Y - 140 + Math.sin(a) * 30, p - 6 + Math.cos(a) * 52, Y - 118 + Math.sin(a) * 26); c.stroke(); } }
    },
    c => { // Jakarta sore dan Monas
      awan(c, 420, 150, 1.3, 'rgba(255,214,170,.9)'); awan(c, 1400, 100, 1.5, 'rgba(255,205,160,.85)'); awan(c, 1800, 220, 1, 'rgba(255,224,190,.9)');
      for (const [n, w, t] of [[34, '#e8a78a', 150], [28, '#c98582', 105]]) for (let i = 0; i < n; i++) { const b = W / n, h = t * (.5 + ((i * 53) % 17) / 14), x = i * b; if (Math.abs(x + b / 2 - 1024) < 105) continue; c.fillStyle = w; c.fillRect(x, Y - h, b - 6, h + 20); if (i % 4 === 1) c.fillRect(x + b / 2 - 5, Y - h - 34, 5, 36); c.fillStyle = 'rgba(255,240,190,.45)'; for (let y = Y - h + 12; y < Y - 8; y += 18) for (let q = x + 8; q < x + b - 16; q += 16) if ((q * 3 + y * 7 | 0) % 3) c.fillRect(q, y, 7, 8); }
      const x = 1024; c.fillStyle = '#fff4e2'; c.beginPath(); c.moveTo(x - 9, Y - 268); c.lineTo(x + 9, Y - 268); c.lineTo(x + 17, Y - 70); c.lineTo(x - 17, Y - 70); c.fill(); c.fillStyle = '#e3cdb6'; c.beginPath(); c.moveTo(x + 2, Y - 268); c.lineTo(x + 9, Y - 268); c.lineTo(x + 17, Y - 70); c.lineTo(x + 3, Y - 70); c.fill();
      c.fillStyle = '#fff4e2'; c.beginPath(); c.moveTo(x - 86, Y - 82); c.lineTo(x + 86, Y - 82); c.lineTo(x + 48, Y - 34); c.lineTo(x - 48, Y - 34); c.fill(); c.fillRect(x - 26, Y - 40, 52, 44); c.fillRect(x - 60, Y - 6, 120, 16); c.fillRect(x - 24, Y - 280, 48, 13);
      c.fillStyle = '#ffb81a'; c.beginPath(); c.moveTo(x - 15, Y - 280); c.quadraticCurveTo(x - 22, Y - 304, x - 4, Y - 326); c.quadraticCurveTo(x + 2, Y - 312, x + 10, Y - 318); c.quadraticCurveTo(x + 24, Y - 300, x + 15, Y - 280); c.fill(); bukit(c, '#8fae72', Y + 6, 16, 9);
    },
    c => { // dua gunung dan matahari di tengah: gambar pemandangan khas anak SD
      const x = 1024; c.fillStyle = 'rgba(255,240,150,.55)'; for (let i = 0; i < 14; i++) { const a = -Math.PI * (i + .5) / 14; c.beginPath(); c.moveTo(x + Math.cos(a - .05) * 92, Y - 170 + Math.sin(a - .05) * 92); c.lineTo(x + Math.cos(a) * 190, Y - 170 + Math.sin(a) * 190); c.lineTo(x + Math.cos(a + .05) * 92, Y - 170 + Math.sin(a + .05) * 92); c.fill(); }
      c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(x, Y - 170, 76, 0, 7); c.fill(); awan(c, 480, 130, 1.3, '#fff'); awan(c, 1560, 160, 1.4, '#fff');
      const gn = (p, l, t, w, b) => { c.fillStyle = w; c.beginPath(); c.moveTo(p - l, Y + 20); c.quadraticCurveTo(p - l * .32, Y - t * .5, p - 16, Y - t); c.quadraticCurveTo(p, Y - t + 12, p + 16, Y - t); c.quadraticCurveTo(p + l * .32, Y - t * .5, p + l, Y + 20); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(p + 16, Y - t); c.quadraticCurveTo(p + l * .32, Y - t * .5, p + l, Y + 20); c.lineTo(p + l * .22, Y + 20); c.quadraticCurveTo(p + 34, Y - t * .5, p + 16, Y - t); c.fill(); };
      gn(420, 330, 190, '#93bcd8', '#7da8c8'); gn(1640, 340, 200, '#93bcd8', '#7da8c8'); gn(806, 330, 310, '#4f8fc0', '#3d7aab'); gn(1242, 330, 310, '#4f8fc0', '#3d7aab'); bukit(c, '#79b55a', Y - 2, 44, 4); bukit(c, '#93c552', Y + 14, 26, 7, 2);
    },
    c => { // laut dan Gunung Agung
      awan(c, 260, 170, 1.5, 'rgba(255,255,255,.95)'); awan(c, 1250, 110, 1.2, 'rgba(255,255,255,.9)'); awan(c, 1720, 210, 1.3, 'rgba(255,255,255,.95)');
      c.fillStyle = '#8fb9c9'; c.beginPath(); c.moveTo(330, Y); c.quadraticCurveTo(640, Y - 90, 780, Y - 270); c.lineTo(806, Y - 258); c.lineTo(832, Y - 274); c.quadraticCurveTo(960, Y - 90, 1290, Y); c.fill(); c.fillStyle = '#78a7ba'; c.beginPath(); c.moveTo(832, Y - 274); c.quadraticCurveTo(960, Y - 90, 1290, Y); c.lineTo(900, Y); c.quadraticCurveTo(840, Y - 120, 832, Y - 274); c.fill();
      c.fillStyle = '#36b2cb'; c.fillRect(0, Y - 10, W, H); c.fillStyle = '#6fd0de'; for (let i = 0; i < 40; i++) c.fillRect((i * 331) % W, Y - 4 + (i * 13) % 30, 60, 3); c.fillStyle = '#7ab35a'; c.beginPath(); c.ellipse(1560, Y - 6, 190, 44, 0, Math.PI, 0); c.fill(); for (const [p, w] of [[1360, '#ff8a3a'], [190, '#fff'], [1880, '#d7261e']]) { c.fillStyle = w; c.beginPath(); c.moveTo(p, Y - 74); c.lineTo(p + 34, Y - 10); c.lineTo(p, Y - 10); c.fill(); c.fillStyle = '#6d4526'; c.fillRect(p - 20, Y - 8, 60, 8); }
    },
  ];
  return g.map((f, i) => { const cv = kanvas(W, H), c = cv.getContext('2d'); f(c); const t = tekstur(cv); t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(3, 1); t.offset.set(-1, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1380, 157), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false, opacity: 0 })); m.renderOrder = -5 + i; m.frustumCulled = false; return m; });
}
const LANGIT = [ // atas, cakrawala/kabut, cahaya matahari, cahaya langit
  ['#3fb4e6', '#d8f0e4', '#fff1d0', '#cfeaf5'], ['#e8785a', '#ffd9a0', '#ffd09a', '#ffd8c8'], ['#4fb8ee', '#e2f4c8', '#fff4d2', '#d8f2e8'], ['#1f9fd8', '#c8f0ee', '#fff2d8', '#d0f0f8'],
];
