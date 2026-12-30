/* game.js: aturan main, lintasan, kamera, dan tampilan. */
{
const $ = (id) => document.getElementById(id);
const LJ = 2.3;            // jarak antar jalur
const PW = 340;            // panjang satu wilayah (meter)
const NILAI = 500;         // satu koin = Rp500
const G = 38;              // gravitasi
const acak = (a) => a[Math.random() * a.length | 0];
const antara = (a, b) => a + Math.random() * (b - a);
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const rp = (koin) => 'Rp' + (koin * NILAI).toLocaleString('id-ID');
const kalem = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAMA_WILAYAH = ['Kampung Mangga', 'Jalan Raya', 'Desa Sukatani', 'Pantai Dewata'];

/* ---------- Simpanan pemain (di browser ini saja) ---------- */
const KUNCI = 'kabur-udin-v1';
let S = { koin: 0, rekor: 0, tokoh: 'udin', punya: ['udin'], kuda: 3, tk: { magnet: 0, sandal: 0, layangan: 0, jamu: 0 }, lv: 0, prog: [0, 0, 0], bisu: false, ajar: 0 };
try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (d) S = { ...S, ...d, tk: { ...S.tk, ...d.tk } }; } catch {}
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch {} };

const BEKAL = {
  magnet: { nama: 'Magnet', ket: 'Menarik semua koin di sekitar', dasar: 8 },
  sandal: { nama: 'Sandal jepit', ket: 'Lompat setinggi atap truk', dasar: 9 },
  layangan: { nama: 'Layangan', ket: 'Terbang di atas jalan penuh koin', dasar: 6 },
  jamu: { nama: 'Jamu', ket: 'Skor dua kali lipat', dasar: 10 },
};
const lamaDaya = (n) => BEKAL[n].dasar + S.tk[n] * 2;
const MISI = [
  { k: 'koin', t: (n) => `Kumpulkan ${rp(n)}`, n: 60 }, { k: 'lompat', t: (n) => `Lompat ${n} kali`, n: 25 }, { k: 'jarak', t: (n) => `Lari total ${n} meter`, n: 800 },
  { k: 'runduk', t: (n) => `Seluncur ${n} kali`, n: 20 }, { k: 'atap', t: (n) => `Naik ke atap kendaraan ${n} kali`, n: 4 }, { k: 'huruf', t: (n) => `Ambil ${n} huruf MERDEKA`, n: 5 },
  { k: 'daya', t: (n) => `Ambil ${n} bekal di jalan`, n: 5 }, { k: 'kuda', t: (n) => `Naik kuda lumping ${n} kali`, n: 2 }, { k: 'wilayah', t: (n) => `Lewati ${n} gapura`, n: 5 },
];
const misiKini = () => [0, 1, 2].map(i => { const m = MISI[(S.lv * 3 + i) % MISI.length], n = Math.round(m.n * (1 + Math.floor(S.lv / 3) * .6 + S.lv * .1)); return { ...m, n: m.k === 'jarak' ? Math.round(n / 100) * 100 : n }; });
const pengali = () => Math.min(12, 1 + S.lv);
function catat(k, n = 1) {
  misiKini().forEach((m, i) => { if (m.k !== k || S.prog[i] >= m.n) return; S.prog[i] = Math.min(m.n, S.prog[i] + n); if (S.prog[i] >= m.n) { umumkan('Misi beres!'); Suara.main('huruf'); } });
}
function naikMisi() { if (!misiKini().every((m, i) => S.prog[i] >= m.n)) return false; S.lv++; S.prog = [0, 0, 0]; S.koin += 100; simpan(); return true; }

/* ---------- Panggung 3D ---------- */
let r3, adegan, kamera, mat, geoUbin, matJalan, geoJalan, geoPinggir, geoGapura, R, D, latar, matLangit, cahaya, langitC, koinInst, debuInst, bayang, tokoh, pakRT, layang, kudaM, ikon = {};
const warnaL = LANGIT.map(a => a.map(w => new THREE.Color(w)));

function siapkan() {
  r3 = new THREE.WebGLRenderer({ canvas: $('layar'), antialias: devicePixelRatio < 2.5, powerPreference: 'high-performance' });
  r3.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r3.shadowMap.enabled = true; r3.shadowMap.type = THREE.PCFShadowMap;
  adegan = new THREE.Scene(); adegan.fog = new THREE.Fog('#d8f0e4', 55, 128);
  kamera = new THREE.PerspectiveCamera(58, 1, .1, 420);
  mat = lengkungkan(new THREE.MeshLambertMaterial({ map: buatAtlas(), vertexColors: true }));
  geoUbin = buatUbin(); matJalan = buatJalan(); geoPinggir = buatPinggir(); geoGapura = buatGapura(); R = buatRintangan(); D = buatBenda(); latar = buatLatar();
  geoJalan = new THREE.PlaneGeometry(7.5, UBIN, 1, 6); geoJalan.rotateX(-Math.PI / 2); geoJalan.translate(0, 0, -UBIN / 2);
  latar.forEach(l => adegan.add(l));
  matLangit = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: warnaL[0][0].clone() }, b: { value: warnaL[0][1].clone() } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 p; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.06, .5, normalize(p).y)), 1.);\n#include <colorspace_fragment>\n}' });
  const langit = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 16), matLangit); langit.renderOrder = -10; langit.frustumCulled = false; adegan.add(langit); adegan.langit = langit;
  langitC = new THREE.HemisphereLight('#cfeaf5', '#b89a78', 1.9); adegan.add(langitC);
  cahaya = new THREE.DirectionalLight('#fff1d0', 2.6); cahaya.position.set(-11, 20, 10); cahaya.target.position.set(0, 0, -16); cahaya.castShadow = true;
  Object.assign(cahaya.shadow.camera, { left: -26, right: 26, top: 30, bottom: -26, near: 1, far: 70 }); cahaya.shadow.mapSize.set(2048, 2048); cahaya.shadow.bias = -.0006; cahaya.shadow.normalBias = .04;
  adegan.add(cahaya, cahaya.target);
  koinInst = new THREE.InstancedMesh(D.koin, lengkungkan(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#7a4a00', emissiveIntensity: .55 })), 160);
  koinInst.frustumCulled = false; koinInst.castShadow = true; adegan.add(koinInst);
  debuInst = new THREE.InstancedMesh(D.debu, lengkungkan(new THREE.MeshBasicMaterial({ color: '#fff' })), 80); debuInst.frustumCulled = false; adegan.add(debuInst);
  pakRT = buatPakRT(mat); adegan.add(pakRT.akar);
  layang = new THREE.Mesh(D.layangan, mat); layang.scale.setScalar(1.9); layang.visible = false; adegan.add(layang);
  kudaM = new THREE.Mesh(D.kuda, mat); kudaM.castShadow = true; kudaM.visible = false; adegan.add(kudaM);
  gantiTokoh(S.tokoh); buatIkon();
}
function gantiTokoh(id) {
  if (tokoh) { adegan.remove(tokoh.akar); tokoh.akar.traverse(o => o.geometry && o.geometry.dispose()); }
  tokoh = buatTokoh(TOKOH.find(t => t.id === id) || TOKOH[0], mat); adegan.add(tokoh.akar);
}
function buatIkon() { // potret benda 3D untuk tombol dan toko
  const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(30, 1, .1, 50); s.add(new THREE.HemisphereLight('#fff', '#c9a88a', 2.6)); const d = new THREE.DirectionalLight('#fff', 2.6); d.position.set(-2, 4, 5); s.add(d);
  const datar = new THREE.MeshLambertMaterial({ map: mat.map, vertexColors: true }); // tanpa lengkung
  r3.setPixelRatio(1); r3.setSize(192, 192, false); r3.setClearColor(0, 0);
  const foto = (nama, o, y, z, ry = .5) => { o.rotation.y = ry; s.add(o); k.position.set(0, y + z * .12, z); k.lookAt(0, y, 0); r3.render(s, k); ikon[nama] = r3.domElement.toDataURL('image/png'); s.remove(o); };
  for (const n of ['koin', 'magnet', 'sandal', 'layangan', 'jamu', 'kuda']) { const o = new THREE.Mesh(D[n], datar); if (n === 'sandal') o.rotation.x = .7; foto(n, o, n === 'kuda' ? .7 : n === 'sandal' ? 0 : .05, n === 'kuda' ? 4.4 : n === 'koin' ? 1.6 : n === 'layangan' ? 3.4 : 2.5, n === 'kuda' ? 1.3 : n === 'koin' ? .35 : .4); }
  for (const t of TOKOH) foto(t.id, buatTokoh(t, datar).akar, 1.2, 2.9, Math.PI - .45);
  document.querySelectorAll('.uang img,#duit img').forEach(i => i.src = ikon.koin); $('kuda').querySelector('img').src = ikon.kuda;
}
function ukuran() {
  const w = innerWidth, h = innerHeight; r3.setPixelRatio(rasio); r3.setSize(w, h, false);
  kamera.aspect = w / h; kamera.fov = w / h < .75 ? 70 : w / h < 1.2 ? 62 : 54; kamera.updateProjectionMatrix();
}
let rasio = Math.min(devicePixelRatio || 1, 2);

/* ---------- Keadaan permainan ---------- */
let mode = 'menu', jarak = 0, kec = 0, skor = 0, koinLari = 0, waktu = 0, gen = 0, genUbin = 0, genDaya = 0, genHuruf = 0, wil = 0, kejar = 0, kebal = 0, guncang = 0, jatuhT = 0, kaliKopi = 0, hentiT = 0, combo = 0, comboT = 0, kameraT = 1, sebab = '', kudaT = 0, ajarT = 0, rtZ = 9, rtX = 0;
let rintangan = [], koin = [], benda = [], hiasan = [], debu = [], daya = {}, huruf = [];
const p = { lajur: 0, lama: 0, x: 0, y: 0, vy: 0, guling: 0, napak: true, atap: false, miring: 0 };
const zona = (s) => Math.floor(Math.max(0, s) / PW) % 4;
const kecDi = (s) => 14.5 + 16 * (1 - Math.exp(-s / 1500));

function mesh(geo, m = mat) { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; adegan.add(o); return o; }
function bersih() { for (const a of [rintangan, benda, hiasan]) { a.forEach(o => { adegan.remove(o.m); if (o.rm) adegan.remove(o.rm); }); a.length = 0; } koin.length = 0; debu.length = 0; }

function taruh(n, lajur, s, o = {}) {
  const d = R[n], m = mesh(d.geo), e = { n, m, x: lajur * LJ, lajur, s0: s, s1: s + d.panjang, tinggi: d.tinggi, bawah: d.bawah, lebar: d.lebar, injak: d.injak, jenis: d.jenis, laju: 0, tum: false, ...o };
  m.position.x = e.x;
  if (e.ramp) { const pjg = Math.hypot(e.ramp, e.tinggi); e.rm = mesh(R.ramp.geo); e.rm.position.x = e.x; e.rm.scale.z = pjg; e.rm.rotation.x = Math.atan2(e.tinggi, e.ramp); }
  rintangan.push(e); return e;
}
const RENDAH = [['galian', 'ayam', 'pot'], ['galian', 'pot', 'galian'], ['jerami', 'kambing', 'ayam'], ['sajen', 'pot', 'kambing']];
const TINGGI = [['portal', 'jemuran', 'bambu'], ['portal', 'portal', 'jemuran'], ['bambu', 'jemuran', 'bambu'], ['bambu', 'jemuran', 'portal']];
const PENUHI = [['gerobak', 'becak', 'pinang'], ['bajaj', 'gerobak', 'becak'], ['kerbau', 'becak', 'kerbau'], ['payung', 'gerobak', 'payung']];
const PANJANG = [['angkot', 'truk1', 'truk2'], ['bus', 'truk3', 'angkot', 'bus'], ['truk1', 'truk2', 'truk3'], ['truk3', 'angkot', 'truk2']];
const tambahKoin = (lajur, s, n, y = .75, jeda = 1.9) => { for (let i = 0; i < n; i++) koin.push({ s: s + i * jeda, x: lajur * LJ, y: typeof y === 'function' ? y(i / (n - 1 || 1)) : y }); };
const busur = (t) => .85 + Math.sin(t * Math.PI) * 1.75;

/* Pola lintasan. Setiap pola selalu menyisakan paling sedikit satu jalan lolos. */
function buatPola(s) {
  const z = zona(s), v = kecDi(s), jeda = v * .8 + 4, sulit = jepit(s / 2200, 0, 1), L = [-1, 0, 1], bebas = acak(L), lain = L.filter(l => l !== bebas);
  const a = Math.random();
  if (a < .30) { // satuan
    for (const l of lain) if (Math.random() < .62 + sulit * .3) { const b = Math.random(); taruh(acak(b < .36 ? RENDAH[z] : b < .68 ? TINGGI[z] : PENUHI[z]), l, s); }
    if (Math.random() < .25 + sulit * .45) { const low = Math.random() < .55; taruh(acak(low ? RENDAH[z] : TINGGI[z]), bebas, s); if (low) tambahKoin(bebas, s - 4, 6, busur, 1.75); else tambahKoin(bebas, s - 3, 5, .5, 1.6); }
    else tambahKoin(bebas, s - 4, 6);
    return jeda;
  }
  if (a < .55) { // kendaraan parkir, kadang ada papan naik
    let pjg = 0; const dua = Math.random() < .45 + sulit * .4, naik = Math.random() < .55;
    lain.forEach((l, i) => { if (i && !dua) return; const n = acak(PANJANG[z]), ramp = !i && naik ? 5.5 : 0, e = taruh(n, l, s + ramp, { ramp }); pjg = Math.max(pjg, e.s1 - s);
      if (ramp) tambahKoin(l, e.s0 + 1, Math.floor((e.s1 - e.s0) / 1.9), e.tinggi + .75); });
    if (pjg > 8 && Math.random() < .35 + sulit * .4) taruh(acak(Math.random() < .5 ? RENDAH[z] : TINGGI[z]), bebas, s + pjg * .6); else tambahKoin(bebas, s, Math.floor(pjg / 1.9));
    return pjg + jeda * .85;
  }
  if (a < .68) { // satu baris penuh: harus lompat atau seluncur
    if (Math.random() < .4) taruh('spanduk', 0, s); else for (const l of L) taruh(acak(Math.random() < .5 ? RENDAH[z] : TINGGI[z]), l, s);
    tambahKoin(bebas, s + 4, 5); return jeda * 1.1;
  }
  if (a < .84) { // kendaraan melawan arah
    const e = taruh(Math.random() < .55 ? 'ojek' : 'angkotLaju', lain[0], s + 26, { laju: 0 }); e.siap = v * .42;
    if (Math.random() < .3 + sulit * .5) { const f = taruh('ojek', lain[1], s + 30, { laju: 0 }); f.siap = v * .42; }
    tambahKoin(bebas, s, 10, .75, 2.2); return 32 + jeda * .5;
  }
  if (a < .92) { // koin berliku
    let l = bebas; for (let i = 0; i < 3; i++) { tambahKoin(l, s + i * 11, 4); l = l === 0 ? acak([-1, 1]) : 0; } return 34;
  }
  // konvoi: naik lalu loncat antar atap
  let q = s + 5.5; const n = 2 + (Math.random() < .5 ? 1 : 0), l = bebas;
  for (let i = 0; i < n; i++) { const e = taruh(acak(['truk1', 'truk2', 'truk3']), l, q, { ramp: i ? 0 : 5.5 }); tambahKoin(l, q + 1, 4, e.tinggi + .75); if (i < n - 1) tambahKoin(l, e.s1 - .3, 4, (t) => e.tinggi + busur(t), 1.6); q = e.s1 + 4.5; }
  for (let u = s + 10; u < q - 6; u += jeda) taruh(acak(Math.random() < .5 ? RENDAH[z] : TINGGI[z]), acak(lain), u);
  return q - s + jeda * .8;
}
function bangunJalan() {
  while (genUbin < jarak + 135) {
    const z = zona(genUbin + 1), s = genUbin, v = Math.round(s / UBIN);
    const j = mesh(geoJalan, matJalan[z]); j.castShadow = false; hiasan.push({ m: j, s, ujung: s + UBIN });
    const u = mesh(geoUbin[z][Math.abs(v) % 2]); hiasan.push({ m: u, s, ujung: s + UBIN });
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { const d = s + 5 + i * 10, n = geoPinggir[z].length; let q; do q = Math.random() * n | 0; while (q === bangunJalan['a' + k]); bangunJalan['a' + k] = q;
      const m = mesh(geoPinggir[z][q]); m.position.x = k * (z === 2 ? 8.4 : 8.6); m.rotation.y = -k * Math.PI / 2; hiasan.push({ m, s: d, ujung: d + 6 }); }
    if (s >= 0 && s % PW === 0 && s > 0) { const m = mesh(geoGapura[z]); hiasan.push({ m, s, ujung: s + 1 }); }
    genUbin += UBIN;
  }
}
function bangunRintangan() {
  while (gen < jarak + 125) {
    const s = gen; gen += buatPola(s);
    if (s > genDaya) { genDaya = s + antara(170, 260); tambahBenda(acak(['magnet', 'sandal', 'layangan', 'jamu']), s - 7); }
    else if (s > genHuruf && huruf.length < HURUF.length) { genHuruf = s + antara(110, 170); const sisa = [...HURUF].map((_, i) => i).filter(i => !huruf.includes(i) && !benda.some(b => b.n === 'h' + i)); if (sisa.length) tambahBenda('h' + sisa[0], s - 7); }
  }
}
function tambahBenda(n, s) { const l = acak([-1, 0, 1]), m = mesh(D[n]); m.receiveShadow = false; if (n[0] === 'h') m.scale.setScalar(1.15); else m.scale.setScalar(1.35); benda.push({ n, m, s, x: l * LJ, y: 1.1 }); }

/* ---------- Kejadian ---------- */
let tSp, tTr;
function umumkan(t) { $('spanduk').textContent = t; $('spanduk').classList.add('tampil'); clearTimeout(tSp); tSp = setTimeout(() => $('spanduk').classList.remove('tampil'), 1500); }
function teriak(t, l = 1500) { $('teriak').textContent = t; $('teriak').classList.add('tampil'); clearTimeout(tTr); tTr = setTimeout(() => $('teriak').classList.remove('tampil'), l); }
function percik(x, y, z, n, w, k = 4) { for (let i = 0; i < n; i++) debu.push({ x, y, z, vx: antara(-k, k), vy: antara(1, k + 2), vz: antara(-k, k), t: antara(.3, .6), w: new THREE.Color(w) }); }

function mulai() {
  Suara.mulai(); bersih();
  jarak = 0; skor = 0; koinLari = 0; gen = 42; genUbin = -20; genDaya = 150; genHuruf = 70; wil = 0; kejar = 3.2; kebal = 0; guncang = 0; kaliKopi = 0; daya = {}; huruf = []; kudaT = 0; combo = 0; kameraT = 0; ajarT = 0; rtZ = 3; rtX = 1.25;
  Object.assign(p, { lajur: 0, lama: 0, x: 0, y: 0, vy: 0, guling: 0, napak: true, atap: false, miring: 0 });
  kec = kecDi(0); mode = 'main'; Suara.wilayah(0); Suara.tempo(124);
  tokoh.badan.rotation.set(0, 0, 0); tokoh.badan.position.set(0, 0, 0);
  bangunJalan(); bangunRintangan(); tampil(); Suara.main('kentongan'); teriak('WOI! Mangga saya!', 1700); segarHuruf();
}
function tersandung() {
  if (kudaT > 0) return pecahKuda();
  if (kejar > 0) return tamat('tangkap');
  kejar = 5.5; guncang = .35; Suara.main('sandung'); setTimeout(() => Suara.main('kentongan'), 250); percik(p.x, p.y + 1, 0, 10, '#ffd23a'); teriak(acak(['Nah, kena kau!', 'Jangan lari, Din!', 'Sini kamu!', 'Bapakmu saya telepon!']));
}
function pecahKuda() { kudaT = 0; kebal = 1.6; guncang = .4; Suara.main('pecah'); percik(p.x, p.y + 1, 0, 30, '#f5efe0', 7); kilat(); bukaJalan(26); umumkan('Kudanya patah!'); }
function bukaJalan(m) { rintangan = rintangan.filter(o => { if (o.s0 - (o.ramp || 0) < jarak + m && o.s1 > jarak - 3) { percik(o.x, 1.2, jarak - o.s0, 6, '#ffffff', 6); adegan.remove(o.m); if (o.rm) adegan.remove(o.rm); return false; } return true; }); }
function kilat() { $('kilat').style.transition = 'none'; $('kilat').style.opacity = kalem ? .15 : .6; requestAnimationFrame(() => requestAnimationFrame(() => { $('kilat').style.transition = ''; $('kilat').style.opacity = 0; })); }
function tabrakan() { if (kudaT > 0) return pecahKuda(); tamat('tabrak'); }
function tamat(s) { mode = 'jatuh'; sebab = s; jatuhT = 0; guncang = kalem ? 0 : .55; Suara.berhenti(); Suara.main('tabrak'); percik(p.x, p.y + 1, -.4, 22, '#ffd23a', 6); }
const CERITA = {
  tangkap: ['Dihukum nyapu balai RT seminggu.', 'Mangganya disita, telinganya dijewer.', 'Disuruh setor hafalan Pancasila di pos ronda.', 'Dilaporin ke Ibu. Ini yang paling ngeri.'],
  tabrak: ['Benjol sebesar bakso urat.', 'Pak RT malah ikut nolongin. Jadi malu.', 'Mangganya penyok, Udinnya juga.', 'Warga keluar semua, dikira ada gempa.'],
};
function usai() {
  mode = 'usai'; const n = Math.floor(skor), baru = n > S.rekor; S.koin += koinLari; const dapat = koinLari; koinLari = 0; if (baru) S.rekor = n; const naik = naikMisi(); simpan();
  $('ujudul').textContent = sebab === 'tangkap' ? 'Ketangkep!' : 'Gubrak!'; $('ucerita').textContent = acak(CERITA[sebab]); $('uskor').textContent = n.toLocaleString('id-ID'); $('ujarak').textContent = Math.floor(jarak).toLocaleString('id-ID') + ' m'; $('uduit').textContent = rp(dapat);
  $('urekor').textContent = [baru ? 'Rekor baru!' : '', naik ? `Semua misi beres. Pengali skor jadi x${pengali()}, bonus ${rp(100)}` : ''].filter(Boolean).join(' ');
  const h = 40 * 2 ** kaliKopi; $('kopi').textContent = `Traktir Pak RT kopi, lanjut (${rp(h)})`; $('kopi').disabled = S.koin < h; $('kopi').hidden = false; tampil();
}
function traktir() {
  const h = 40 * 2 ** kaliKopi; if (S.koin < h) return; S.koin -= h; kaliKopi++; simpan(); jarak += 0; bukaJalan(40); kebal = 2.2; kejar = 0; rtZ = 9; mode = 'main'; p.lajur = Math.round(jepit(p.x / LJ, -1, 1)); p.lama = p.lajur; p.guling = 0; p.vy = 0; p.y = 0; tokoh.badan.rotation.set(0, 0, 0); tokoh.badan.position.set(0, 0, 0); Suara.lanjut(); teriak('Ya sudah, lari sana!'); tampil();
}
function pakaiKuda() { if (mode !== 'main' || kudaT > 0 || daya.layangan) return; if (S.kuda < 1) { umumkan('Kuda lumping habis'); return; } S.kuda--; kudaT = 20; simpan(); catat('kuda'); Suara.main('ambil'); percik(p.x, p.y + .6, 0, 16, '#ffd23a', 5); umumkan('Kuda lumping!'); }
function ambil(b) {
  if (b.n[0] === 'h') { huruf.push(+b.n[1]); catat('huruf'); Suara.main('huruf'); segarHuruf(); if (huruf.length === HURUF.length) { koinLari += 150; umumkan(`MERDEKA! Bonus ${rp(150)}`); percik(p.x, p.y + 2, -2, 40, '#d7261e', 9); huruf = []; setTimeout(segarHuruf, 1500); } return; }
  catat('daya'); Suara.main('ambil'); daya[b.n] = lamaDaya(b.n); umumkan(BEKAL[b.n].nama + '!');
  if (b.n === 'layangan') { const d = lamaDaya('layangan'), a = jarak + kec * .9, u = jarak + kec * d; p.guling = 0; let l = p.lajur; for (let s = a; s < u; s += 14) { tambahKoin(l, s, 6, 8.9, 2); l = l === 0 ? acak([-1, 1]) : acak([l, 0]); } }
}

/* ---------- Kendali ---------- */
function geser(d) { if (mode !== 'main') return; const l = p.lajur + d; if (l < -1 || l > 1) { guncang = Math.max(guncang, .08); return; } p.lama = p.lajur; p.lajur = l; Suara.main('geser'); }
function lompat() { if (mode !== 'main' || daya.layangan) return; if (!p.napak) { p.antre = .16; return; } p.vy = daya.sandal ? 17.2 : 12.6; p.napak = false; p.guling = 0; catat('lompat'); Suara.main('lompat'); percik(p.x, p.y + .1, 0, 4, '#e8dcc4', 2); }
function runduk() { if (mode !== 'main' || daya.layangan) return; p.antre = 0; if (!p.napak) p.vy = -24; p.guling = .68; catat('runduk'); Suara.main('seluncur'); }
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (mode === 'main') { const f = { arrowleft: () => geser(-1), a: () => geser(-1), arrowright: () => geser(1), d: () => geser(1), arrowup: lompat, w: lompat, ' ': lompat, arrowdown: runduk, s: runduk, k: pakaiKuda, p: jeda, escape: jeda }[k]; if (f) { e.preventDefault(); if (!e.repeat) f(); } }
  else if (k === 'escape') { if (mode === 'jeda') lanjut(); else tutupLembar(); }
});
let sentuh = null, ketukT = 0;
$('layar').addEventListener('pointerdown', (e) => { sentuh = { x: e.clientX, y: e.clientY, id: e.pointerId, gerak: false }; try { $('layar').setPointerCapture(e.pointerId); } catch {} if (mode !== 'main') tutupLembar(); });
$('layar').addEventListener('pointermove', (e) => { if (!sentuh || sentuh.id !== e.pointerId || sentuh.kunci) return; const dx = e.clientX - sentuh.x, dy = e.clientY - sentuh.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; if (Math.abs(dx) > Math.abs(dy)) geser(Math.sign(dx)); else if (dy < 0) lompat(); else runduk(); sentuh.gerak = true; sentuh.kunci = true; });
const lepas = (e) => { if (!sentuh || sentuh.id !== e.pointerId) return; if (!sentuh.gerak && e.type === 'pointerup') { const t = e.timeStamp; if (t - ketukT < 380) { pakaiKuda(); ketukT = 0; } else ketukT = t; } sentuh = null; };
$('layar').addEventListener('pointerup', lepas); $('layar').addEventListener('pointercancel', lepas);

/* ---------- Simulasi ---------- */
function permukaan(d) {
  let h = 0;
  for (const o of rintangan) { if (!o.injak || Math.abs(p.x - o.x) > o.lebar + .2) continue;
    if (d >= o.s0 - .4 && d <= o.s1 + .1) { if (p.y >= o.tinggi - .5) h = Math.max(h, o.tinggi); }
    else if (o.ramp && d >= o.s0 - o.ramp && d < o.s0) { const t = o.tinggi * (d - o.s0 + o.ramp) / o.ramp; if (p.y >= t - .9) h = Math.max(h, t); } }
  return h;
}
function langkah(dt) {
  waktu += dt; kec = kecDi(jarak) * (daya.layangan ? 1.15 : 1); jarak += kec * dt; catat('jarak', kec * dt); skor += kec * dt * pengali() * (daya.jamu ? 2 : 1);
  for (const n in daya) { daya[n] -= dt; if (daya[n] <= 0) { delete daya[n]; if (n === 'layangan') { p.vy = 0; kebal = 1.8; } } }
  kejar = Math.max(0, kejar - dt); kebal = Math.max(0, kebal - dt); if (kudaT > 0) { kudaT -= dt; if (kudaT <= 0) { kudaT = 0; percik(p.x, .6, 0, 8, '#f5efe0'); } }
  comboT -= dt; if (comboT <= 0) combo = 0;
  // pemain
  const tx = p.lajur * LJ, dx = tx - p.x, mx = 15 * dt; p.x += jepit(dx, -mx, mx); p.miring += (jepit(dx, -1, 1) - p.miring) * Math.min(1, dt * 14);
  p.guling = Math.max(0, p.guling - dt); if (p.antre > 0) p.antre -= dt;
  if (daya.layangan) { p.y += (8.1 - p.y) * Math.min(1, dt * 4.5); p.vy = 0; p.napak = false; p.atap = false; }
  else {
    const h = permukaan(jarak);
    if (p.napak && p.y > h + .05) p.napak = false;
    if (!p.napak) { p.vy -= G * dt; p.y += p.vy * dt; if (p.y <= h && p.vy <= 0) { p.y = h; p.vy = 0; p.napak = true; if (p.guling > 0) p.guling = Math.max(p.guling, .5); percik(p.x, p.y + .1, 0, 3, '#e8dcc4', 2); if (p.antre > 0) { p.antre = 0; lompat(); } } }
    else p.y = h;
    const at = p.napak && h > 1.9; if (at && !p.atap) catat('atap'); p.atap = at;
  }
  // rintangan
  const tinggiB = p.guling > 0 ? .8 : 1.6;
  for (const o of rintangan) {
    if (o.siap && o.s0 - jarak < 62) { o.laju = o.siap; if (o.s0 - jarak < 40 && !o.bunyi) { o.bunyi = 1; Suara.main('klakson'); } }
    if (o.laju) { o.s0 -= o.laju * dt; o.s1 -= o.laju * dt; }
    if (mode !== 'main' || daya.layangan) continue;
    if (o.ramp && jarak >= o.s0 - o.ramp + .8 && jarak < o.s0 - .3 && Math.abs(p.x - o.x) < o.lebar + .25) { const t = o.tinggi * (jarak - o.s0 + o.ramp) / o.ramp; if (p.y < t - .9 && kebal <= 0) { p.lajur = p.lama; tersandung(); continue; } }
    const dekat = jarak > o.s0 - .35 && jarak < o.s1 + .2, sudah = o.tum; o.tum = dekat;
    if (!dekat || kebal > 0 || o.lewat) continue;
    const jx = Math.abs(p.x - o.x); if (jx > o.lebar + .3) continue;
    if (p.y >= o.tinggi - (o.injak ? .55 : .3) || p.y + tinggiB <= o.bawah + .05) continue;
    if ((sudah || jx > .8) && o.n !== 'spanduk' && p.lajur !== p.lama) { const b = p.lama; p.lama = p.lajur; p.lajur = b; kebal = .3; tersandung(); }
    else if (sudah) { o.lewat = true; tersandung(); }
    else if (o.injak && p.y > o.tinggi - 1.1) { p.y = o.tinggi; p.vy = 0; p.napak = true; }
    else tabrakan();
    if (mode !== 'main') break;
  }
  // koin
  const tarik = daya.magnet || daya.layangan;
  for (const k of koin) {
    const z = k.s - jarak; if (z > 16) continue;
    if (daya.magnet && z < 13 && z > -2 && Math.abs(k.y - p.y) < 5) k.sedot = 1;
    if (k.sedot) { const f = Math.min(1, dt * 11); k.x += (p.x - k.x) * f; k.y += (p.y + .8 - k.y) * f; k.s += (jarak - k.s) * f; }
    if (Math.abs(k.s - jarak) < (tarik ? 1.2 : .9) && Math.abs(k.x - p.x) < .95 && k.y > p.y - .4 && k.y < p.y + 2) { k.habis = 1; koinLari++; skor += 5 * pengali(); catat('koin'); combo++; comboT = .6; Suara.main('koin', combo % 6); percik(k.x, k.y, 0, 3, '#ffd84a', 3); }
  }
  koin = koin.filter(k => !k.habis && k.s > jarak - 6);
  for (const b of benda) if (Math.abs(b.s - jarak) < 1 && Math.abs(b.x - p.x) < 1.2 && Math.abs(b.y - p.y - .7) < 1.7) { b.habis = 1; percik(b.x, 1.2, 0, 14, '#fff', 5); ambil(b); }
  const buang = (a, uj) => a.filter(o => { if (o.habis || o[uj] < jarak - 12) { adegan.remove(o.m); if (o.rm) adegan.remove(o.rm); return false; } return true; });
  rintangan = buang(rintangan, 's1'); benda = buang(benda, 's'); hiasan = buang(hiasan, 'ujung');
  bangunJalan(); bangunRintangan();
  const w = Math.floor(jarak / PW); if (w !== wil) { wil = w; umumkan(NAMA_WILAYAH[w % 4]); Suara.wilayah(w % 4); catat('wilayah'); }
  Suara.tempo(124 + jepit((kec - 14) * 1.3, 0, 22));
  if (S.ajar < 1) ajari();
}
const AJAR = matchMedia('(hover:none)').matches ? ['Usap kiri atau kanan untuk pindah jalur', 'Usap ke atas untuk lompat', 'Usap ke bawah untuk seluncur', 'Ketuk dua kali untuk kuda lumping'] : ['← → pindah jalur', '↑ atau Spasi untuk lompat', '↓ untuk seluncur', 'K untuk kuda lumping'];
function ajari() { const i = Math.floor(jarak / 38); if (i >= AJAR.length) { S.ajar = 1; simpan(); $('ajar').hidden = true; return; } if ($('ajar').textContent !== AJAR[i] || $('ajar').hidden) { $('ajar').textContent = AJAR[i]; $('ajar').hidden = false; } }

/* ---------- Animasi tubuh ---------- */
function pose(t, f, amp, o = {}) { // siklus lari
  const s = Math.sin(f), c = Math.cos(f);
  t.kaki.forEach((k, i) => { const v = i ? -s : s, u = i ? -c : c; k.a.rotation.x = v * amp; if (k.b) k.b.rotation.x = -Math.max(0, u) * amp * 1.5 - .15; });
  t.tangan.forEach((k, i) => { const v = i ? s : -s; k.a.rotation.set(v * amp * .9, 0, (i ? 1 : -1) * .16); if (k.b) k.b.rotation.x = 1.25; });
  t.badan.position.y = Math.abs(c) * .1 * (o.naik ?? 1); t.badan.rotation.y = s * .1; t.badan.rotation.x = -.16; t.kepala.rotation.set(.1, -s * .08, 0);
}
function gerakkan(dt) {
  const t = tokoh, f = jarak * .62; t.akar.position.set(p.x, p.y, 0); t.akar.rotation.y = 0; t.akar.scale.setScalar(1.1); t.akar.visible = !(kebal > .3 && mode === 'main' && Math.floor(waktu * 14) % 2);
  kudaM.visible = false; layang.visible = false;
  if (mode === 'menu') {
    const w = waktu; t.akar.position.set(0, 0, 0); t.akar.rotation.y = Math.PI - .25; pose(t, 0, 0); t.badan.rotation.set(0, 0, Math.sin(w * 2) * .03); t.badan.position.y = Math.abs(Math.sin(w * 2.6)) * .05;
    t.tangan[1].a.rotation.set(2.5 + Math.sin(w * 2.6) * .12, 0, .5); t.tangan[1].b.rotation.x = .35; t.tangan[0].a.rotation.set(-.25, 0, -.55); t.tangan[0].b.rotation.x = 1.5; t.kepala.rotation.set(.05, Math.sin(w * 1.3) * .22, Math.sin(w * 1.9) * .06); t.kaki.forEach(k => { k.a.rotation.x = 0; k.b.rotation.x = 0; });
    const q = pakRT; q.akar.visible = !lembarBuka; q.akar.position.set(-2.3, 0, -3.8); q.akar.rotation.y = Math.PI - .5; pose(q, w * 7, .22); q.badan.rotation.set(-.05, 0, Math.sin(w * 7) * .04); q.tangan[1].a.rotation.set(2.6 + Math.sin(w * 9) * .4, 0, .3); q.tangan[1].b.rotation.x = .3; q.tangan[0].a.rotation.set(-.3, 0, -.7); q.tangan[0].b.rotation.x = 1.7; return;
  }
  // Pak RT
  const targetZ = mode === 'jatuh' || mode === 'usai' ? 1.25 : kejar > 0 ? 1.7 : 9.5; rtZ += (targetZ - rtZ) * Math.min(1, dt * (mode === 'main' && kejar <= 0 ? 1.1 : 4.5)); rtX += (p.x + (p.x > 1 ? -1.25 : 1.25) - rtX) * Math.min(1, dt * 6);
  const q = pakRT; q.akar.visible = rtZ < 7.2 && !daya.layangan; q.akar.position.set(rtX - (mode === 'main' ? 0 : .5 * Math.sign(rtX - p.x)), mode === 'main' && p.y > 0 ? Math.max(0, p.y - .3) * (p.atap ? 1 : 0) : (p.atap ? p.y : 0), rtZ); q.akar.rotation.y = mode === 'main' ? 0 : .5; pose(q, waktu * 15, mode === 'main' ? .75 : .08); q.sarung.scale.set(1 + Math.abs(Math.sin(waktu * 15)) * .1, 1, 1 + Math.abs(Math.sin(waktu * 15)) * .28); q.tangan[1].a.rotation.set(2.6 + Math.sin(waktu * 16) * .5, 0, .2); q.tangan[1].b.rotation.x = .3;
  if (mode === 'jatuh' || mode === 'usai') {
    const a = Math.min(1, jatuhT * 3.4); pose(t, 1, .2); if (sebab === 'tabrak') { t.badan.rotation.set(a * 1.45, 0, 0); t.badan.position.set(0, .2 * a + Math.sin(a * Math.PI) * .7, a * .5); t.tangan.forEach((k, i) => k.a.rotation.set(.4, 0, (i ? 1 : -1) * 1.5)); t.kaki.forEach((k, i) => { k.a.rotation.set(.5 - i * .3, 0, 0); }); } else { t.badan.rotation.set(-.1, 0, .22 * a); t.badan.position.set(0, .08 * a, 0); t.tangan.forEach((k, i) => k.a.rotation.set(2.6 + Math.sin(waktu * 14 + i) * .3, 0, i ? .4 : -.4)); }
    if (sebab === 'tabrak' && !p.atap) p.y = Math.max(0, p.y - dt * 7); return;
  }
  if (daya.layangan) { pose(t, waktu * 5, .3); t.badan.rotation.set(-.45, 0, -p.miring * .35); t.badan.position.y = 0; t.tangan.forEach((k, i) => { k.a.rotation.set(2.9, 0, i ? .25 : -.25); k.b.rotation.x = .1; }); layang.visible = true; layang.position.set(p.x + Math.sin(waktu * 2) * .15, p.y + 3.5, -.6); layang.rotation.set(-.35, 0, Math.sin(waktu * 3) * .1 - p.miring * .3); return; }
  if (p.guling > 0) { const k = 1 - p.guling / .68; pose(t, 0, 0); t.badan.rotation.set(-k * Math.PI * 2, 0, 0); const a = k * Math.PI * 2, c = .62; t.badan.position.set(0, .42 - Math.cos(a) * c, Math.sin(a) * c); t.badan.scale.set(1.05, .82, 1.05); t.kaki.forEach(q => { q.a.rotation.x = 1.9; q.b.rotation.x = -2.2; }); t.tangan.forEach(q => { q.a.rotation.x = 1.3; }); t.kepala.rotation.x = -.6; }
  else {
    t.badan.scale.set(1, 1, 1); t.badan.position.z = 0;
    if (!p.napak) { const s = jepit(p.vy / 12, -1, 1); pose(t, 1.2, .9); t.badan.position.y = 0; t.kaki[0].a.rotation.x = 1.2; t.kaki[0].b.rotation.x = -1.5; t.kaki[1].a.rotation.x = -.5; t.kaki[1].b.rotation.x = -.8; t.tangan.forEach((q, i) => q.a.rotation.set(1.5 + s * .8, 0, i ? .7 : -.7)); }
    else pose(t, f, .95);
    t.badan.rotation.z = -p.miring * .28; t.badan.rotation.y -= p.miring * .35;
  }
  if (kudaT > 0) { kudaM.visible = !(kudaT < 3 && Math.floor(waktu * 10) % 2); kudaM.position.set(p.x, p.y + Math.abs(Math.sin(f)) * .14 - .05, 0); kudaM.rotation.set(Math.sin(f) * .12, -p.miring * .4, -p.miring * .2); }
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _w = new THREE.Color();
const kamP = new THREE.Vector3(0, 2, 5), kamT = new THREE.Vector3(0, 1.3, 0);
function gambar(dt) {
  for (const h of hiasan) h.m.position.z = jarak - h.s;
  for (const o of rintangan) { o.m.position.z = jarak - o.s0; if (o.rm) o.rm.position.z = jarak - o.s0 + o.ramp; if (o.laju && o.n === 'ojek') o.m.rotation.z = Math.sin(waktu * 5) * .05; }
  for (const b of benda) { b.m.position.set(b.x, b.y + Math.sin(waktu * 4 + b.s) * .14, jarak - b.s); b.m.rotation.y = b.n[0] === 'h' ? Math.sin(waktu * 2.4) * .6 : waktu * 2.6; }
  let n = 0; for (const k of koin) { if (n >= 160) break; const z = jarak - k.s; if (z < -115) continue; _q.setFromEuler(_e.set(0, waktu * 3.4 + k.s * .25, 0)); koinInst.setMatrixAt(n++, _m.compose(_v.set(k.x, k.y, z), _q, _s.set(1, 1, 1))); } koinInst.count = n; koinInst.instanceMatrix.needsUpdate = true;
  debu = debu.filter(d => (d.t -= dt) > 0); n = 0; for (const d of debu) { if (n >= 80) break; d.vy -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += (d.vz + (mode === 'main' ? kec * .3 : 0)) * dt; const s = Math.min(1, d.t * 3); debuInst.setMatrixAt(n, _m.compose(_v.set(d.x, d.y, d.z), _q.setFromEuler(_e.set(d.t * 9, d.t * 7, 0)), _s.set(s, s, s))); debuInst.setColorAt(n++, d.w); } debuInst.count = n; debuInst.instanceMatrix.needsUpdate = true; if (debuInst.instanceColor) debuInst.instanceColor.needsUpdate = true;
  // suasana wilayah
  const z = zona(jarak), f = Math.min(1, dt * 1.4), L = warnaL[z]; matLangit.uniforms.a.value.lerp(L[0], f); matLangit.uniforms.b.value.lerp(L[1], f); adegan.fog.color.lerp(L[1], f); cahaya.color.lerp(L[2], f); langitC.color.lerp(L[3], f);
  latar.forEach((l, i) => { l.material.opacity += ((i === z ? 1 : 0) - l.material.opacity) * f; l.visible = l.material.opacity > .02; });
  BELOK.value.x += ((mode === 'menu' ? 0 : Math.sin(jarak / 170) * .00042) - BELOK.value.x) * f;
  // kamera
  const potret = kamera.aspect < .75; let cx, cy, cz, tx, ty, tz;
  if (mode === 'menu') { const g = lembarBuka; cx = potret ? .5 : .9; cy = 1.75; cz = g ? 4.6 : potret ? 5.4 : 5; tx = potret ? -.1 : -.35; ty = g ? (potret ? .35 : .25) : potret ? .95 : 1.1; tz = -1; if (innerHeight < 560 && !g) { cz = 6.4; ty = .15; } }
  else { const y = daya.layangan ? p.y - 1 : p.y * .72; cx = p.x * .74; cy = 4.25 + y; cz = potret ? 6.9 : 6.1; tx = p.x * .62; ty = 1.55 + y * .92; tz = -6; if (mode === 'jatuh' || mode === 'usai') { cx = p.x + 1.6; cy = 2.7 + p.y; cz = potret ? 5.8 : 5; tx = p.x + .2; ty = (potret ? -.1 : .9) + p.y; tz = 0; } }
  kameraT = Math.min(1, kameraT + dt * 1.2); const kk = Math.min(1, dt * (mode === 'main' ? 4 + kameraT * 9 : 3.5));
  kamP.lerp(_v.set(cx, cy, cz), kk); kamT.lerp(_v.set(tx, ty, tz), kk); guncang = Math.max(0, guncang - dt); const gg = kalem ? 0 : guncang * .7;
  kamera.position.set(kamP.x + antara(-gg, gg), kamP.y + antara(-gg, gg), kamP.z); kamera.lookAt(kamT); kamera.rotation.z -= p.miring * (mode === 'main' ? .018 : 0);
  adegan.langit.position.copy(kamera.position); latar.forEach(l => l.position.set(kamera.position.x * .9 - BELOK.value.x * 60000, kamera.position.y + 12, -205));
  r3.render(adegan, kamera);
}

/* ---------- Tampilan ---------- */
let lembarBuka = null;
function tampil() {
  $('menu').hidden = mode !== 'menu' || !!lembarBuka; $('hud').hidden = !(mode === 'main' || mode === 'jatuh'); $('usai').hidden = mode !== 'usai'; $('henti').hidden = mode !== 'jeda'; if (mode !== 'main') $('ajar').hidden = true;
  for (const l of ['toko', 'misi', 'cara']) $(l).hidden = lembarBuka !== l;
  $('mrekor').textContent = S.rekor.toLocaleString('id-ID'); $('mduit').textContent = $('tduit').textContent = rp(S.koin);
  $('suara').textContent = $('suara2').textContent = 'Suara: ' + (S.bisu ? 'mati' : 'nyala'); $('suara').setAttribute('aria-pressed', !S.bisu);
}
const segarHuruf = () => { $('kata').innerHTML = [...HURUF].map((h, i) => `<i class="${huruf.includes(i) ? 'ada' : ''}">${h}</i>`).join(''); };
let hudKunci = '';
function hud() {
  $('nskor').textContent = Math.floor(skor).toLocaleString('id-ID'); $('nduit').textContent = rp(koinLari); $('kali').textContent = 'x' + pengali() * (daya.jamu ? 2 : 1); $('kali').className = daya.jamu ? 'dobel' : ''; $('nkuda').textContent = S.kuda; $('kuda').className = S.kuda || kudaT > 0 ? '' : 'kosong';
  const a = Object.keys(daya); if (kudaT > 0) a.push('kuda'); const k = a.join(); if (k !== hudKunci) { hudKunci = k; $('daya').innerHTML = a.map(n => `<div><img alt="" src="${ikon[n]}"><span><i data-n="${n}"></i></span></div>`).join(''); }
  $('daya').querySelectorAll('i').forEach(i => { const n = i.dataset.n; i.style.transform = `scaleX(${n === 'kuda' ? kudaT / 20 : (daya[n] || 0) / lamaDaya(n)})`; });
}
function jeda() { if (mode !== 'main') return; mode = 'jeda'; Suara.berhenti(); tampil(); }
function lanjut() { if (mode !== 'jeda') return; mode = 'main'; Suara.siap(); Suara.lanjut(); tampil(); }
function keMenu() { if (mode === 'jeda') { S.koin += koinLari; S.rekor = Math.max(S.rekor, Math.floor(skor)); koinLari = 0; naikMisi(); simpan(); } mode = 'menu'; bersih(); jarak = 0; genUbin = -20; gen = 1e9; daya = {}; kudaT = 0; p.x = p.y = p.lajur = p.miring = 0; tokoh.badan.rotation.set(0, 0, 0); tokoh.badan.position.set(0, 0, 0); tokoh.badan.scale.set(1, 1, 1); bangunJalan(); Suara.wilayah(0); tampil(); }
function buka(l) { lembarBuka = l; if (l === 'toko') isiToko(); if (l === 'misi') isiMisi(); if (l === 'cara') $('lbenda').innerHTML = [...Object.entries(BEKAL), ['kuda', { nama: 'Kuda lumping', ket: 'Melindungi dari satu tabrakan selama 20 detik' }]].map(([n, b]) => `<div><img alt="" src="${ikon[n]}"><span><b>${b.nama}</b>${b.ket}</span></div>`).join('') + `<div><img alt="" src="${ikon.koin}"><span><b>Huruf MERDEKA</b>Lengkapi tujuh huruf dalam sekali lari untuk bonus ${rp(150)}</span></div>`; $(l).scrollTop = 0; tampil(); }
function tutupLembar() { if (lembarBuka) { lembarBuka = null; tampil(); } }
const hargaTk = (n) => 60 * 2 ** S.tk[n];
function isiToko() {
  $('ltokoh').innerHTML = TOKOH.map(t => { const ada = S.punya.includes(t.id), pk = S.tokoh === t.id; return `<div class="${pk ? 'aktif' : ''}"><img alt="" src="${ikon[t.id]}"><b>${t.nama}</b><span>${t.ket}</span><button data-t="${t.id}" class="${ada && !pk ? 'pakai' : ''}" ${pk || (!ada && S.koin < t.harga) ? 'disabled' : ''}>${pk ? 'Dipakai' : ada ? 'Pakai' : rp(t.harga)}</button></div>`; }).join('');
  $('lbekal').innerHTML = `<div><img alt="" src="${ikon.kuda}"><span><b>Kuda lumping</b>Punya ${S.kuda}. Menahan satu tabrakan</span><button data-b="kuda" ${S.koin < 50 ? 'disabled' : ''}>${rp(50)}</button></div>` + Object.entries(BEKAL).map(([n, b]) => { const p = S.tk[n] >= 5; return `<div><img alt="" src="${ikon[n]}"><span><b>${b.nama}</b>${b.ket}, ${lamaDaya(n)} detik<span class="tk">${[0, 1, 2, 3, 4].map(i => `<i class="${i < S.tk[n] ? 'y' : ''}"></i>`).join('')}</span></span><button data-b="${n}" ${p || S.koin < hargaTk(n) ? 'disabled' : ''}>${p ? 'Penuh' : rp(hargaTk(n))}</button></div>`; }).join('');
}
$('toko').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.t) { const t = TOKOH.find(x => x.id === b.dataset.t); if (!S.punya.includes(t.id)) { if (S.koin < t.harga) return; S.koin -= t.harga; S.punya = [...S.punya, t.id]; Suara.main('ambil'); } S.tokoh = t.id; gantiTokoh(t.id); }
  else if (b.dataset.b) { const n = b.dataset.b, h = n === 'kuda' ? 50 : hargaTk(n); if (S.koin < h) return; S.koin -= h; if (n === 'kuda') S.kuda++; else S.tk = { ...S.tk, [n]: S.tk[n] + 1 }; Suara.main('ambil'); } else return;
  simpan(); isiToko(); tampil(); });
function isiMisi() { $('mket').textContent = `Bereskan tiga misi untuk menaikkan pengali skor dari x${pengali()} ke x${Math.min(12, pengali() + 1)} dan dapat ${rp(100)}.`; $('lmisi').innerHTML = misiKini().map((m, i) => { const n = Math.floor(S.prog[i]); return `<div class="${n >= m.n ? 'beres' : ''}"><span><b>${m.t(m.n)}</b><div class="bar"><i style="width:${n / m.n * 100}%"></i></div></span><b>${n >= m.n ? 'Beres' : Math.round(n / m.n * 100) + '%'}</b></div>`; }).join(''); }
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; Suara.siap(); Suara.main('tombol'); b.blur(); if (b.dataset.buka) buka(b.dataset.buka); if (b.classList.contains('tutup')) tutupLembar(); });
const bisu = () => { S.bisu = !S.bisu; Suara.bisu(S.bisu); simpan(); tampil(); };
$('suara').onclick = $('suara2').onclick = bisu; $('main').onclick = $('lagi').onclick = mulai; $('jeda').onclick = jeda; $('lanjut').onclick = lanjut; $('pulang1').onclick = $('pulang2').onclick = keMenu; $('kopi').onclick = traktir; $('kuda').onclick = pakaiKuda; $('utoko').onclick = () => { keMenu(); buka('toko'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { jeda(); simpan(); } }); addEventListener('blur', jeda); addEventListener('pagehide', simpan);

/* ---------- Putaran utama, dengan penurunan mutu otomatis di perangkat lambat ---------- */
let akhir = 0, lambat = 0, hitung = 0, mutu = 0;
function putaran(t) {
  requestAnimationFrame(putaran); const mentah = (t - akhir) / 1000; akhir = t; const dt = jepit(mentah, 0, .05);
  if (mode === 'main') { const n = Math.ceil(dt / .017); for (let i = 0; i < n && mode === 'main'; i++) langkah(dt / n); hud(); }
  else if (mode !== 'jeda') { waktu += dt; if (mode === 'jatuh') { jatuhT += dt; if (jatuhT > 1.25) usai(); } }
  if (mode !== 'jeda') gerakkan(dt); gambar(mode === 'jeda' ? 0 : dt);
  if (mode === 'main' && mentah < .25) { lambat += mentah; if (++hitung >= 90) { if (lambat / 90 > .025 && mutu < 3) { mutu++; if (mutu === 2) { r3.shadowMap.enabled = false; cahaya.castShadow = false; } else { rasio = Math.max(.75, rasio * .7); ukuran(); } } lambat = hitung = 0; } }
}
async function awal() {
  try { await Promise.race([Promise.all([document.fonts.load('40px Chango', 'WARUNG'), document.fonts.load('800 38px "Baloo 2"', 'kopi')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  await new Promise(r => setTimeout(r, 30));
  if (!window.THREE) throw new Error('three');
  siapkan(); ukuran(); addEventListener('resize', ukuran); Suara.bisu(S.bisu); gen = 1e9; genUbin = -20; bangunJalan(); segarHuruf(); tampil();
  latar[0].material.opacity = 1; adegan.fog.color.copy(warnaL[0][1]); $('muat').style.opacity = 0; setTimeout(() => $('muat').remove(), 350); requestAnimationFrame(putaran);
}
awal().catch((e) => { console.error(e); $('mpesan').textContent = 'Game tidak bisa dibuka. Pastikan browser (atau Android System WebView) sudah versi terbaru dan WebGL aktif, lalu buka lagi.'; });

/* Tombol kembali Android. Hasil false berarti sudah di menu utama dan aplikasi boleh ditutup. */
window.tombolKembali = () => {
  if (lembarBuka) tutupLembar(); else if (mode === 'main') jeda(); else if (mode === 'jeda') lanjut(); else if (mode === 'usai') keMenu(); else if (mode === 'menu') return false;
  return true;
};

/* Pegangan untuk pengujian otomatis */
window.Permainan = { mulai, get k() { return { mode, jarak, kec, skor, koinLari, kejar, kebal, kudaT, daya, sebab, p, rintangan, info: r3 && r3.info.render }; }, geser, lompat, runduk, langkah: (n) => { for (let i = 0; i < n && mode === 'main'; i++) langkah(1 / 60); }, lompatKe: (s) => { bersih(); jarak = s; gen = s + 30; genUbin = Math.floor(s / UBIN) * UBIN - 20; bangunJalan(); bangunRintangan(); }, beri: (n) => ambil({ n }), abadi: (t) => { kebal = t; } };
}
