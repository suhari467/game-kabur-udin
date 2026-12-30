/* suara.js: musik dan efek suara, semuanya disintesis langsung di browser. */
const Suara = (() => {
  let ctx, utama, musik, bising, hidup = true, main = false, langkah = 0, berikut = 0, wilayah = 0, tempo = 124, jam = 0;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function siap() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    utama = ctx.createGain(); utama.gain.value = hidup ? .8 : 0;
    const k = ctx.createDynamicsCompressor(); utama.connect(k); k.connect(ctx.destination);
    musik = ctx.createGain(); musik.gain.value = .42; musik.connect(utama);
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    bising = b;
  }
  function nada(f, t, lama, o = {}) {
    const os = ctx.createOscillator(), g = ctx.createGain();
    os.type = o.tipe || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.ke) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.ke), t + lama * (o.cepat || 1));
    if (o.getar) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .014; l.connect(lg); lg.connect(os.frequency); l.start(t + .08); l.stop(t + lama + .1); }
    const v = o.v || .2, a = o.a || .005;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
    if (o.tahan) g.gain.setValueAtTime(v * .8, t + lama * .7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    os.connect(g); g.connect(o.ke2 || utama); os.start(t); os.stop(t + lama + .03);
  }
  function desis(t, lama, f, v, q = 1, ke2) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bising; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    s.connect(fl); fl.connect(g); g.connect(ke2 || utama); s.start(t, Math.random() * .5, lama + .05);
  }
  const lonceng = (n, t, v) => { const f = hz(n); nada(f, t, .9, { v, ke2: musik }); nada(f * 2.76, t, .28, { v: v * .45, ke2: musik }); nada(f * 1.006, t, .8, { v: v * .5, ke2: musik }); };
  const suling = (n, t, l, v) => { nada(hz(n), t, l, { tipe: 'triangle', v, a: .03, getar: 1, tahan: 1, ke2: musik }); desis(t, .06, hz(n) * 2, v * .25, 4, musik); };
  const organ = (n, t, l, v) => { nada(hz(n), t, l, { tipe: 'square', v: v * .32, a: .01, tahan: 1, ke2: musik }); nada(hz(n) * 2, t, l, { v: v * .5, tahan: 1, ke2: musik }); };

  // Kendang koplo 16 ketuk: D = dut (rendah), t = tak, d = dang, . = kosong
  const KENDANG = ['D..tD.t.D.dtD.tt', 'D..tD.t.D.dtDdtt'];
  /* Tiap wilayah: tangga nada, akor, melodi asli (derajat nada, '-' = diam), alat musik */
  const LAGU = [
    { alat: 'suling', skala: [0, 3, 5, 7, 10], dasar: 69, bas: [45, 45, 41, 43], mel: '5-65 4-32 3-45 5--- 6-54 3-23 1-23 1---' },
    { alat: 'organ', skala: [0, 2, 3, 5, 7, 8, 10], dasar: 64, bas: [40, 45, 47, 40], mel: '5555 4-3- 7-65 4--- 6-54 5-43 2-32 1---' },
    { alat: 'suling', skala: [0, 4, 5, 7, 11], dasar: 67, bas: [43, 43, 48, 43], mel: '1-34 5--- 6-54 3--- 4-31 3-45 3-21 1---' },
    { alat: 'lonceng', skala: [0, 1, 3, 7, 8], dasar: 73, bas: [49, 49, 45, 49], mel: '1353 5653 1353 2321 5356 5353 2123 1-1-' },
  ].map(l => ({ ...l, mel: l.mel.replace(/ /g, '') }));
  const derajat = (l, d) => l.dasar + l.skala[(d - 1) % l.skala.length] + 12 * Math.floor((d - 1) / l.skala.length);

  function ketuk(i, t) {
    const l = LAGU[wilayah], s16 = 60 / tempo / 4, bar = Math.floor(i / 16), p = i % 16;
    const k = KENDANG[bar % 4 === 3 ? 1 : 0][p];
    if (k === 'D') nada(130, t, .22, { ke: 58, cepat: .7, v: .55, ke2: musik });
    if (k === 'd') nada(210, t, .16, { ke: 300, v: .28, ke2: musik });
    if (k === 't') { desis(t, .05, 1900, .5, 2, musik); nada(420, t, .05, { ke: 300, v: .16, ke2: musik }); }
    if (p % 4 === 2) desis(t, .04, 8000, .22, 1, musik);
    if (p % 2 === 0) { // bas
      const b = l.bas[bar % 4], pola = [0, null, 0, 7, null, 7, 12, 7][p / 2];
      if (pola !== null) nada(hz(b + pola), t, s16 * 1.8, { tipe: 'triangle', v: .42, ke2: musik });
    }
    // melodi: satu not per 2 ketuk-16, 4 bar, dimainkan 2 kali lalu istirahat 4 bar
    if (p % 2 === 0 && bar % 12 < 8) {
      const n = Math.floor((i % 64) / 2), ch = l.mel[n];
      if (ch && ch !== '-') { let pjg = 1; while (l.mel[n + pjg] === '-' && pjg < 4) pjg++; const m = derajat(l, +ch), lama = s16 * 2 * pjg * .95; if (l.alat === 'suling') suling(m, t, lama, .3); else if (l.alat === 'organ') organ(m, t, lama, .22); else lonceng(m, t, .22); }
    } else if (p % 4 === 0 && bar % 12 >= 8) lonceng(derajat(l, [1, 3, 5, 4][p / 4]) - (wilayah === 3 ? 0 : 12) + 12, t, .13);
    if (wilayah === 3 && p % 2 === 1) lonceng(derajat(l, [5, 3, 2, 3][(p >> 1) % 4]) + 12, t, .06);
    if (p === 0 && bar % 4 === 0) { nada(hz(l.bas[0] - 12), t, 2.4, { v: .3, a: .02, ke2: musik }); nada(hz(l.bas[0] - 12) * 1.52, t, 1.6, { v: .1, ke2: musik }); } // gong
  }
  function putar() {
    if (!ctx || !main) return;
    while (berikut < ctx.currentTime + .18) { ketuk(langkah++, berikut); berikut += 60 / tempo / 4; }
  }
  const efek = {
    koin: (n = 0) => { const t = ctx.currentTime, f = hz(84 + [0, 2, 4, 7, 9, 12][Math.min(5, n)]); nada(f, t, .09, { v: .1, tipe: 'square' }); nada(f * 1.5, t + .05, .16, { v: .1, tipe: 'square' }); },
    lompat: () => nada(260, ctx.currentTime, .2, { ke: 620, tipe: 'triangle', v: .22 }),
    seluncur: () => desis(ctx.currentTime, .3, 900, .3, .7),
    geser: () => desis(ctx.currentTime, .09, 1800, .14, .8),
    ambil: () => [0, 4, 7, 12].forEach((d, i) => nada(hz(76 + d), ctx.currentTime + i * .06, .18, { v: .16, tipe: 'triangle' })),
    huruf: () => [0, 7, 12, 19].forEach((d, i) => lonceng(72 + d, ctx.currentTime + i * .08, .3)),
    sandung: () => { const t = ctx.currentTime; nada(180, t, .2, { ke: 70, v: .4, tipe: 'square' }); desis(t, .12, 500, .5); },
    tabrak: () => { const t = ctx.currentTime; desis(t, .4, 300, .9, .5); nada(140, t, .5, { ke: 40, v: .6 }); [0, 1, 2].forEach(i => nada(hz(64 - i * 2), t + .35 + i * .2, .24, { v: .16, tipe: 'square', ke: hz(62 - i * 2) })); },
    kentongan: () => [0, .13, .26, .5].forEach(d => { nada(740, ctx.currentTime + d, .08, { v: .34, tipe: 'triangle' }); desis(ctx.currentTime + d, .03, 1500, .4, 5); }),
    klakson: () => { const t = ctx.currentTime; for (const d of [0, .17]) { nada(420, t + d, .12, { v: .1, tipe: 'square', tahan: 1 }); nada(530, t + d, .12, { v: .1, tipe: 'square', tahan: 1 }); } },
    pecah: () => { desis(ctx.currentTime, .35, 2400, .6, .6); nada(500, ctx.currentTime, .25, { ke: 120, v: .3, tipe: 'square' }); },
    tombol: () => nada(620, ctx.currentTime, .07, { v: .14, tipe: 'triangle' }),
  };
  return {
    siap,
    mulai() { siap(); if (!ctx) return; main = true; langkah = 0; berikut = ctx.currentTime + .1; clearInterval(jam); jam = setInterval(putar, 40); },
    berhenti() { main = false; clearInterval(jam); },
    lanjut() { if (!ctx) return; main = true; berikut = ctx.currentTime + .05; clearInterval(jam); jam = setInterval(putar, 40); },
    wilayah(w) { wilayah = w; },
    tempo(t) { tempo = t; },
    bisu(b) { hidup = !b; if (utama) utama.gain.value = hidup ? .8 : 0; },
    main(n, a) { if (ctx && hidup && ctx.state === 'running') efek[n](a); },
  };
})();
