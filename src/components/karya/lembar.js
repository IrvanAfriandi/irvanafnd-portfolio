// My Projects: lima kotak merah berhuruf naik satu per satu, hurufnya terbang ke atas membentuk judul bagiannya,
// dan kotaknya jadi panel di belakang layar PC dan HP.
// t = jarak gulir dalam tinggi layar sejak panggungnya menempel di atas; seluruh adegannya mengikuti gulir, naik maupun turun.
// Digulir naik sesudah jadi: adegannya tidak diputar mundur. Bagiannya ikut bergulir seperti halaman biasa dalam keadaan jadi,
// dan baru dibongkar sesudah seluruhnya keluar dari layar (lihat "ringkas").
// Sesudah jadi, proyeknya diganti dengan menggeser ke samping tanpa ujung (geser.js); menggulir ke bawah lanjut ke Certificates.
import {
  CHATGPT,
  CLAUDE,
  CURSOR,
  DEVIN,
  IRVAN,
  KIMI,
  LLAMA,
  MISTRAL,
  PERPLEXITY,
  QWEN,
  lamaGerak,
  lamaKetik,
  panah,
} from '../hero/alat';
import { tahanHuruf } from '../gulir/huruf';
import { lipatan } from '../../utils/lipatan';
import { sedangMelompat } from '../../utils/scrollToSection';
import { setelahDisentuh } from '../../utils/sentuhanPertama';
import { buatBantuGulir } from '../../utils/bantuGulir';
import { buatGeser } from './geser';

const jepit = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const antara = (v, a, b) => jepit((v - a) / (b - a));
const halus = (q) => q * q * (3 - 2 * q);
const keluar = (q) => 1 - (1 - q) ** 3;
const campur = (a, b, q) => a + (b - a) * q;
const titik = (a, b, q) => [campur(a[0], b[0], q), campur(a[1], b[1], q)];
const mod = (a, n) => ((a % n) + n) % n;

// ---------- jadwal ----------
const JUDUL_LENGKAP = 0.68, // tujuan menu "Projects"
  TERBANG = (i) => [0.76 + i * 0.025, 1.14 + i * 0.025], // hurufnya ke tempat judul
  KELUAR = 1.08, // hurufnya sudah di atas kotak
  TIBA_JUDUL = 1.25,
  JALAN = (i) => [0.8 + Math.abs(i - 2) * 0.02, 1.24 + Math.abs(i - 2) * 0.02], // kotaknya jadi panel
  PANEL = 1.3,
  KEPALA = [1.27, 1.52],
  TOMBOL = [1.4, 1.72],
  PC = [1.36, 1.66],
  HP = [1.48, 1.74],
  CAT_PC = [1.72, 2.1],
  CAT_HP = [1.8, 2.12],
  MIRING = [2.12, 2.34],
  JADI = 2.12, // sejak ini boleh digeser
  TULIS = 2.12, // sejak ini tulisan, pil, dan tombol proyeknya dikerjakan, menurut waktu dan bukan gulir
  HAPUS = 2.23, // digulir naik lewat sini: dihapus lagi
  SIAP = 2.48,
  AKHIR = 2.72,
  PAS = 2.6; // proyeknya utuh dan pas di layar

// ini diberi warna lain dari biasanya supaya labelnya tidak hilang di atas merah
const CODEX = ['Codex', '#fff', '#b91c1c'],
  GEMINI = ['Gemini', '#1d252c', '#fff'],
  COPILOT = ['Copilot', '#fbd5d5', '#1d252c'],
  GROK = ['Grok', '#dc2626', '#fff'],
  DEEPSEEK = ['DeepSeek', '#fbd5d5', '#1d252c'];

const JUDUL = ['My', 'Pr', 'oj', 'ec', 'ts'];
const KANVAS =
  '<pattern id="pr-kisi" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M.5 22V.5H22" fill="none" stroke="#e9ebee"/></pattern>';

/**
 * bagian  : section My Projects
 * saatTiba: dipanggil dengan nomor proyek yang sedang tampil
 * bukaDetail: membuka jendela Lihat Detail proyek ke-i
 */
export function buatLembar(bagian, saatTiba, bukaDetail) {
  const satu = (q) => bagian.querySelector(q),
    gerbang = satu('.pr-gerbang'),
    panggung = satu('.pr-panggung'),
    lapisJudul = satu('.pr-judul'),
    lapisKursor = satu('.pr-kursor'),
    kepala = satu('.pr-kepala'),
    pager = satu('.pr-pager'),
    hitung = satu('.pr-hitung b'),
    garisHitung = satu('.pr-garis i'),
    baris = [...bagian.querySelectorAll('.pj-baris')],
    ISI = baris.map((b) => ({
      gadget: b.querySelector('.pr-gadget'),
      pc: b.querySelector('.pr-pc'),
      hp: b.querySelector('.pr-hp'),
      bayangPc: b.querySelector('.pr-bayang.pc'),
      bayangHp: b.querySelector('.pr-bayang.hp'),
      teks: b.querySelector('.pj-teks'),
      // tiap tulisan, pil, dan tombol dikerjakan satu kursor
      tulisan: [...b.querySelectorAll('.pj-kategori, .pj-nama, .pj-uraian, .pj-tag li, .pj-aksi > *')],
    })),
    namaJudul = satu('.pr-nama'),
    TULISAN_KEPALA = [satu('.pr-kepala small'), ...pager.children],
    N = baris.length,
    tenang = matchMedia('(prefers-reduced-motion: reduce)').matches,
    bermouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const tambah = (induk, kelas, tag = 'div') => {
    const e = document.createElement(tag);
    e.className = kelas;
    induk.append(e);
    return e;
  };
  // menulis gaya hanya kalau isinya berubah
  const ingat = new Map();
  const gaya = (e, sifat, v) => {
    let k = ingat.get(e);
    if (!k) ingat.set(e, (k = {}));
    if (k[sifat] === v) return;
    k[sifat] = v;
    if (sifat.startsWith('--')) e.style.setProperty(sifat, v);
    else e.style[sifat] = v;
  };
  const lihat = (e, ya) => gaya(e, 'visibility', ya ? '' : 'hidden');

  // ---------- benda ----------
  // hurufnya ada dua lapis: berwarna di belakang kotak, putih di dalam tiap kotak (terpotong tepi kotaknya).
  // Jadi warnanya berganti persis di tepi kotak saat hurufnya keluar.
  const buatHuruf = (induk, i, kelas = '') => {
    const e = tambah(induk, `pr-huruf ${kelas}`);
    e.textContent = JUDUL[i];
    return e;
  };
  const berwarna = JUDUL.map((_, i) => buatHuruf(lapisJudul, i, i ? 'merah' : 'tinta')),
    potongan = JUDUL.map((_, j) => {
      const e = tambah(lapisJudul, 'pr-potong');
      return { e, putih: JUDUL.map((_, i) => buatHuruf(e, i, i === j ? '' : 'tamu')) };
    }),
    kotak = Array.from({ length: 14 }, () => {
      const e = tambah(lapisKursor, 'kb-kotak');
      e.innerHTML = '<u></u><u></u><u></u><u></u><em></em>';
      return { e, em: e.lastChild };
    }),
    buatKursor = (daftar, kelas = 'cur hd') =>
      Object.fromEntries(
        Object.entries(daftar).map(([k, n]) => {
          const e = tambah(lapisKursor, kelas);
          e.innerHTML = panah(...n);
          return [k, e];
        }),
      ),
    // yang ini jalannya mengikuti gulir
    kursor = buatKursor({ IRVAN, CLAUDE, CODEX, GEMINI, COPILOT, CHATGPT, CURSOR, GROK, DEEPSEEK }),
    // yang ini mengerjakan tulisan proyeknya, menurut waktu
    penulis = buatKursor({ PERPLEXITY, MISTRAL, LLAMA, QWEN, KIMI, DEVIN }, 'cur hd pembawa'),
    // yang ini membongkar tulisan proyek yang ditinggalkan, bersamaan dengan penulisnya
    pembongkar = buatKursor({ CLAUDE, GEMINI, CHATGPT, CODEX }, 'cur hd pembawa'),
    kamu = tambah(lapisKursor, 'cur hd pr-kamu');
  kamu.innerHTML = panah('Kamu', '#1d252c', '#fff');
  const labelKamu = kamu.querySelector('b');

  // ---------- ukuran menurut layar ----------
  const uji = document.createElement('canvas').getContext('2d');
  let W, T, U;
  const lebarTulisan = (t) => uji.measureText(t).width / 100 - 0.05 * t.length;
  // letak elemen di panggung tanpa menghitung transform
  const letak = (e) => {
    let x = 0,
      y = 0;
    const r = { w: e.offsetWidth, h: e.offsetHeight };
    for (let k = e; k && k !== panggung; k = k.offsetParent) {
      x += k.offsetLeft;
      y += k.offsetTop;
    }
    return { x, y, ...r };
  };
  const susunLembar = () => {
    uji.font = `800 100px ${getComputedStyle(panggung).fontFamily}`;
    const L = lebarTulisan,
      s = U.hp
        ? { x: 14, y: 92, w: W - 28, h: T - 116 }
        : U.samping
          ? { x: 20, y: 84, w: W - 40, h: T - 104 }
          : { x: W * 0.044, y: 104, w: W * 0.912, h: T - 156 };
    if (U.hp) {
      const r = s.h / 3,
        a = 17,
        f = Math.min((s.w - 34) / L('ects'), r / 1.52),
        mid = a + Math.max(L('Pr'), L('ec')) * f + f * 0.02;
      U.f = f;
      U.potong = [
        [0, 0, s.w, a],
        [0, 1, mid, a],
        [mid, 1, s.w - mid, a + L('Pr') * f - mid],
        [0, 2, mid, a],
        [mid, 2, s.w - mid, a + L('ec') * f - mid],
      ].map(([x, b, w, hx]) => ({ x: s.x + x, y: s.y + b * r, w, h: r, hx }));
    } else {
      const j = 'My Projects',
        f = Math.min((s.w * 0.939) / L(j), s.h / 1.4),
        a = (s.w - L(j) * f) / 2 - f * 0.02;
      U.f = f;
      let mulai = 0;
      U.potong = [3, 5, 7, 9, 11].map((akhir, i) => {
        const di = (n) => a + L(j.slice(0, n)) * f + f * 0.018,
          x0 = i ? di(mulai) : 0,
          x1 = i < 4 ? di(akhir) : s.w,
          p = {
            x: s.x + x0,
            y: s.y,
            w: x1 - x0,
            h: s.h,
            hx: a + L(j.slice(0, mulai)) * f - x0,
          };
        mulai = akhir;
        return p;
      });
    }
    [...berwarna, ...potongan.flatMap((p) => p.putih)].forEach((e) => (e.style.fontSize = `${U.f}px`));
    U.lebarHuruf = berwarna.map((e) => e.offsetWidth);
    // tempat tiap potong huruf di judul bagiannya
    const P = panggung.getBoundingClientRect(),
      hf = parseFloat(getComputedStyle(namaJudul).fontSize),
      [my, projects] = teksDi(namaJudul);
    U.judul = JUDUL.map((_, i) => {
      const n = i ? projects : my,
        k = i ? (i - 1) * 2 : 0;
      rentang.setStart(n, k);
      rentang.setEnd(n, k + 1);
      const b = rentang.getBoundingClientRect();
      return { x: b.left - P.left, y: b.top - P.top + b.height / 2 - hf * 0.6, s: hf / U.f };
    });
    // potongan yang merenggang
    const D = U.hp
      ? [
          [0, -8],
          [-6, 1],
          [8, 8],
          [-4, 9],
          [6, 16],
        ]
      : [
          [-34, -14],
          [-17, 30],
          [0, -22],
          [17, 22],
          [34, -6],
        ].map((d) => d.map((v) => (v * W) / 1366));
    U.renggang = U.potong.map((p, i) => ({
      x: p.x + D[i][0],
      y: p.y + D[i][1],
      w: p.w,
      h: p.h - (U.hp ? 14 : 34),
    }));
  };
  // titik gulir saat tombol "See more" / "See less" sampai di tengah layar: dari sini "My" mulai jatuh
  const mulaiJatuh = () => {
    const tombol = document.querySelector('.exp-lagi')?.getBoundingClientRect(),
      sisa = tombol ? bagian.getBoundingClientRect().top - tombol.top - tombol.height / 2 : 0;
    return -jepit(0.5 + sisa / T, 0.5, 1);
  };
  // beku: proyeknya sudah pernah jadi dan belum keluar ke bawah layar. ringkas: ruang gulir adegannya sudah dibuang.
  let beku = false,
    ringkas = false;
  const aturTinggi = () =>
    (gerbang.style.height = tenang ? '' : `${T * (ringkas ? AKHIR - SIAP + 1 : AKHIR + 1)}px`);
  const ukur = () => {
    W = panggung.clientWidth;
    T = panggung.clientHeight;
    const samping = T < 560 && W > T * 1.4,
      hp = !samping && (W < 900 || W < T * 1.1);
    U = { samping, hp, mulai: mulaiJatuh() };
    bagian.classList.toggle('pr-ponsel', hp);
    bagian.classList.toggle('pr-samping', samping);
    const atur = (k, v) => panggung.style.setProperty(k, `${v}px`),
      dasar = hp
        ? { w: 326, h: 262, mw: 300, bz: 5, bar: 12, ph: 222 }
        : { w: 816, h: 368, mw: 664, bz: 7, bar: 20, ph: 346 };
    const atas = samping ? 76 : hp ? 90 : 98;
    panggung.style.setProperty('--f', hp || samping ? 1 : jepit(Math.min(W / 1366, T / 740), 0.86, 1.35));
    // ukuran layarnya mengikuti sisa tempat di bawah kepala dan di atas tulisan
    const tepi = W < 350 ? 16 : W < 385 ? 20 : 26;
    let s = samping ? 0.5 : hp ? (W - 2 * tepi) / 326 : W / 1366,
      B;
    for (let i = 0; i < 3; i++) {
      const wk = hp
        ? Math.max(326 * s, Math.min(W - 2 * tepi, 326 * s * 2))
        : 816 * (s < 1 ? s + (Math.min(1, W / 1366) - s) * 0.5 : s);
      B = { w: samping ? 816 * s : Math.min(wk, W * 0.86) };
      B.x = samping ? 24 : (W - B.w) / 2; // proyeknya tepat di tengah
      const lebarKepala = samping ? W - 48 : hp ? B.w : B.w * 1.363,
        lebarTeks = samping ? W - 48 - B.w - 26 : B.w;
      atur('--bx', samping || hp ? B.x : (W - lebarKepala) / 2);
      atur('--kepala-y', atas);
      atur('--kepala-w', lebarKepala);
      atur('--teks-w', lebarTeks);
      const yB = atas + kepala.offsetHeight + (samping ? 6 : hp ? 6 : 14),
        tinggi = Math.max(...ISI.map((l) => l.teks.offsetHeight)),
        sisa = T - yB - (samping ? 16 : tinggi + (hp ? 32 : 44)),
        ke = samping
          ? Math.min(sisa / 368, (W * 0.5) / 816)
          : hp
            ? Math.min((W - 2 * tepi) / 326, sisa / 262, 1.8)
            : Math.min(W / 1366, sisa / 368, 1.7);
      s = Math.max(0.4, ke);
      B.h = dasar.h * s;
      B.y = yB + Math.max(0, sisa - B.h) * (samping ? 0.4 : 0.35);
      U.teks = samping
        ? { x: B.x + B.w + 26, y: Math.max(atas + kepala.offsetHeight + 4, B.y + (B.h - tinggi) / 2) }
        : { x: B.x, y: B.y + B.h + (hp ? 16 : 22) };
    }
    U.s = s;
    U.B = B;
    U.langkah = samping ? W : B.w + (hp ? 14 : 34 * s);
    U.langkahTeks = samping ? W : Math.max(U.langkah, W - B.x + 12); // tulisan tetangganya menunggu di luar layar
    const bz = dasar.bz * s,
      bar = dasar.bar * s,
      mw = dasar.mw * s,
      lw = mw - 2 * bz,
      lh = (lw * 870) / 1920;
    U.pc = { w: mw, h: lh + bar + 2 * bz, bz, bar, lw, lh };
    U.layarHp = { w: dasar.ph * 0.476 * s, h: dasar.ph * s, bz: (hp ? 4 : 6) * s };
    U.merahY = (hp ? 74 : 62) * s;
    Object.entries({
      '--by': B.y,
      '--bw': B.w,
      '--bh': B.h,
      '--merah': U.merahY,
      '--mw': mw,
      '--mh': U.pc.h,
      '--bz': bz,
      '--bar': bar,
      '--pw': U.layarHp.w,
      '--ph': U.layarHp.h,
      '--pz': U.layarHp.bz,
      '--teks-x': U.teks.x,
      '--teks-y': U.teks.y,
      '--sudut': (hp ? 10 : 16) * s,
      '--sudut-hp': (hp ? 20 : 30) * s,
    }).forEach(([k, v]) => atur(k, v));
    panggung.style.setProperty('--s', s);
    // tempat kedua layarnya; hp maju = 1 kalau HP-nya yang di depan
    U.pose = hp
      ? {
          pc: [
            { cx: 0.47, cy: 0.5, s: 0.97, ry: 13, rx: 3, rz: -0.7 },
            { cx: 0.4, cy: 0.5, s: 0.84, ry: 20, rx: 3, rz: -1.5 },
          ],
          hp: [
            { cx: 0.83, cy: 0.53, s: 1, ry: -17, rx: 4, rz: 2.6 },
            { cx: 0.68, cy: 0.5, s: 1.2, ry: -3, rx: 0, rz: 0 },
          ],
        }
      : {
          pc: [
            { cx: 0.435, cy: 0.485, s: 0.97, ry: 13, rx: 3, rz: -0.7 },
            { cx: 0.39, cy: 0.47, s: 0.84, ry: 20, rx: 3, rz: -1.5 },
          ],
          hp: [
            { cx: 0.865, cy: 0.525, s: 1, ry: -17, rx: 4, rz: 2.6 },
            { cx: 0.72, cy: 0.5, s: 1.12, ry: -3, rx: 0, rz: 0 },
          ],
        };
    susunLembar();
    siapkanCat();
    kotakTulisan.clear();
    kerja.clear();
    susunJejak();
    aturTinggi();
  };

  // ---------- layar PC dan HP ----------
  // letak pusat dan kemiringan satu layar; ki: 1 atau -1 (susunannya berselang-seling), q: 0 datar sampai 1 miring
  const pose = (jenis, ki, sendiri, maju, q, mx, my) => {
    const [a, b] = U.pose[jenis],
      c = (k) => campur(a[k], b[k], maju),
      lebarKelompok = (U.hp ? 326 : 816) * U.s,
      jauh = jenis === 'pc' ? 1 : 2.4, // HP lebih dekat ke mata, jadi bergesernya lebih jauh
      cx = sendiri ? 0.5 : c('cx');
    return {
      x: U.B.w / 2 + ki * (cx - 0.5) * lebarKelompok + mx * jauh * 5 * U.s * q,
      y: c('cy') * U.B.h + my * jauh * 3 * U.s * q,
      s: campur(1, c('s'), q),
      ry: (ki * c('ry') + mx * 12) * q,
      rx: (c('rx') - my * 8) * q,
      rz: ki * c('rz') * q,
    };
  };
  const pasangLayar = (e, r, p, dy = 0, dx = 0) => {
    gaya(
      e,
      'transform',
      `translate3d(${(p.x - r.w / 2 + dx).toFixed(2)}px,${(p.y - r.h / 2 + dy).toFixed(2)}px,0) perspective(${U.hp ? 900 : Math.round(1500 * U.s)}px) rotateY(${p.ry.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg) scale(${p.s.toFixed(4)})`,
    );
    // tebal badannya kelihatan di sisi yang menjauh
    gaya(e, '--tebal', (Math.round(jepit(p.ry / 11, -1, 1) * 5) / 5).toFixed(1));
  };

  // ---------- mengecat layar ----------
  const NS = 'http://www.w3.org/2000/svg';
  const buatCat = (id, kuas) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'pr-cat');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<defs>${KANVAS.replace('pr-kisi', `pr-kisi-${id}`)}<mask id="pr-cat-${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="4000" height="4000"><rect x="-20" y="-20" width="4000" height="4000" fill="#fff"/>${'<path fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round"/>'.repeat(kuas)}</mask></defs><g mask="url(#pr-cat-${id})"><rect width="100%" height="100%" fill="#fff"/><rect width="100%" height="100%" fill="url(#pr-kisi-${id})"/></g>`;
    return { s, garis: [...s.querySelectorAll('mask path')] };
  };
  const catPc = buatCat('pc', 1),
    catHp = buatCat('hp', 1);
  // satu kuas, bolak-balik dari atas ke bawah
  const siapkanCat = () => {
    const { lw, lh } = U.pc,
      hw = U.layarHp.w - 2 * U.layarHp.bz,
      hh = U.layarHp.h - 2 * U.layarHp.bz,
      sapuan = (n, w, h, lebih) =>
        Array.from(
          { length: n + 1 },
          (_, b) => `${b ? 'L' : 'M'}${b % 2 ? w * (1 + lebih) : -w * lebih} ${(h / n) * b}`,
        ).join('');
    catPc.garis[0].setAttribute('d', sapuan(4, lw, lh, 0.05));
    catPc.garis[0].setAttribute('stroke-width', lh * 0.58);
    catHp.garis[0].setAttribute('d', sapuan(5, hw, hh, 0.1));
    catHp.garis[0].setAttribute('stroke-width', hh * 0.34);
    [catPc, catHp].forEach((c) => {
      c.L = c.garis[0].getTotalLength();
      c.garis.forEach((g) => (g.style.strokeDasharray = `${c.L} ${c.L * 2}`));
    });
  };
  // mengembalikan letak tiap kuasnya di dalam layar
  const cat = (c, tempat, q) => {
    const perlu = q < 1 && tempat;
    if (!perlu) {
      if (c.s.parentNode) c.s.remove();
    } else if (c.s.parentNode !== tempat) tempat.append(c.s);
    const m = q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
    return c.garis.map((g) => {
      if (perlu) {
        gaya(g, 'strokeDashoffset', `${c.L * (1 - m)}`);
        gaya(g, 'visibility', q > 0 ? '' : 'hidden');
      }
      const P = g.getPointAtLength(c.L * m);
      return [P.x, P.y];
    });
  };

  // ---------- kotak seleksi ----------
  let terpakai = 0;
  const seleksi = (r, { label = '', terang = false } = {}) => {
    const k = kotak[terpakai++];
    if (!k) return;
    lihat(k.e, true);
    gaya(k.e, 'transform', `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px)${miringnya(r)}`);
    gaya(k.e, 'width', `${r.w.toFixed(1)}px`);
    gaya(k.e, 'height', `${r.h.toFixed(1)}px`);
    if (k.terang !== terang) k.e.classList.toggle('terang', (k.terang = terang));
    if (k.label !== label) k.em.textContent = k.label = label;
  };

  // ---------- tulisan: kotaknya dibuka dulu, baru diketik ----------
  const rentang = document.createRange(),
    kotakTulisan = new Map();
  let geseran = 0; // tulisan yang sedang dikerjakan ikut bergeser bersama proyeknya
  const tempatTulisan = (e) => {
    if (!kotakTulisan.has(e)) kotakTulisan.set(e, letak(e));
    const r = kotakTulisan.get(e);
    return geseran ? { ...r, x: r.x + geseran } : r;
  };
  // tepi huruf ke-k di seluruh isi elemennya, relatif terhadap elemennya
  const simpul = new Map();
  const teksDi = (e) => {
    if (!simpul.has(e)) {
      const n = [],
        jalan = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      while (jalan.nextNode()) n.push(jalan.currentNode);
      simpul.set(e, n);
    }
    return simpul.get(e);
  };
  const tepiHuruf = (e, q) => {
    const n = teksDi(e),
      jumlah = n.reduce((a, t) => a + t.length, 0);
    let k = Math.max(1, Math.round(q * jumlah)),
      i = 0;
    while (k > n[i].length) k -= n[i++].length;
    rentang.setStart(n[i], k - 1);
    rentang.setEnd(n[i], k);
    const r = [...rentang.getClientRects()].at(-1) || e.getBoundingClientRect(),
      b = e.getBoundingClientRect();
    return { x: r.right - b.left, atas: r.top - b.top - 3, bawah: r.bottom - b.top + 3 };
  };
  // mengembalikan letak kursornya di panggung
  const berhuruf = new Map(); // tombol dan pil yang tulisannya sedang diketik
  const lepasHuruf = (e) => {
    berhuruf.get(e)?.lepas();
    berhuruf.delete(e);
  };
  // pil, tombol, dan garis: kotaknya ditarik dari pojok ke pojok, lalu tulisannya diketik di dalamnya
  const sudut = new Map();
  const rakit = (e, q, porsi) => {
    if (!sudut.has(e)) sudut.set(e, getComputedStyle(e).borderTopLeftRadius);
    const r = tempatTulisan(e),
      buka = halus(antara(q, 0.02, porsi)),
      isi = antara(q, porsi + 0.04, 1);
    lihat(e, q > 0.02);
    if (q <= 0 || q >= 1) {
      lepasHuruf(e);
      gaya(e, 'clipPath', '');
      return q <= 0 ? [r.x, r.y] : [r.x + r.w + 4, r.y + r.h + 3];
    }
    if (!berhuruf.has(e)) berhuruf.set(e, tahanHuruf(e));
    berhuruf.get(e).ketik(isi);
    seleksi({ x: r.x, y: r.y, w: r.w * buka, h: r.h * buka });
    gaya(
      e,
      'clipPath',
      buka < 1
        ? `inset(0 ${(r.w * (1 - buka)).toFixed(1)}px ${(r.h * (1 - buka)).toFixed(1)}px 0 round ${sudut.get(e)})`
        : '',
    );
    return [r.x + r.w * buka + 4 * isi, r.y + r.h * buka + 3 * isi];
  };
  const TEKS = '.pr-kepala small, .pr-hitung, .pj-kategori, .pj-nama, .pj-uraian';
  // letak kursornya; q = 0 belum mulai, 1 sudah jadi; porsi = bagian waktunya untuk membuka kotak, sisanya mengetik
  const kerjakan = (e, q, porsi = 0.5) => (e.matches(TEKS) ? tulis : rakit)(e, q, porsi);
  const tulis = (e, q, porsi) => {
    const r = tempatTulisan(e);
    lihat(e, q > porsi);
    if (q <= 0) return [r.x - 8, r.y - 4];
    if (q >= 1) {
      gaya(e, 'clipPath', '');
      return [r.x + r.w * 0.85, r.y + r.h];
    }
    const buka = halus(antara(q, 0, porsi)),
      isi = antara(q, porsi + 0.02, 1),
      k = { x: r.x - 8, y: r.y - 4, w: (r.w + 16) * buka, h: (r.h + 8) * buka };
    seleksi(k);
    if (!isi) {
      gaya(e, 'clipPath', 'inset(0 100% 0 0)');
      return [k.x + k.w, k.y + k.h];
    }
    const h = tepiHuruf(e, isi);
    gaya(
      e,
      'clipPath',
      `polygon(-4px -9px,${r.w + 9}px -9px,${r.w + 9}px ${h.atas}px,${h.x}px ${h.atas}px,${h.x}px ${h.bawah}px,-4px ${h.bawah}px)`,
    );
    return [r.x + h.x + 3, r.y + h.bawah - 8];
  };

  // ---------- lima kotak dan hurufnya ----------
  const campurKotak = (a, b, q) =>
    Object.fromEntries(['x', 'y', 'w', 'h'].map((k) => [k, campur(a[k], b[k], q)]));
  const slot = (d) => ({
    x: U.B.x + U.langkah * d,
    y: U.B.y + U.merahY,
    w: U.B.w,
    h: U.B.h - U.merahY,
  });
  // kotaknya naik dari dasarnya. Selama panggungnya sendiri masih naik, dasarnya tepi bawah layar.
  let nyata = 0; // letak gulir yang sebenarnya, tanpa penghalusan: "My" diam di layar selagi halamannya naik
  const bawahLayar = (t) => T * (1 + Math.min(0, t));
  // "My" mulai jatuh selagi ujung Work Experience masih di layar (U.mulai), jadi tidak ada gulir kosong sebelum kotak pertama.
  // Mulainya pelan lalu makin cepat, jadi guliran sedikit belum menutupi tulisannya. Berhenti di tengahnya diteruskan bantuan
  // gulir ke judul yang lengkap (atau balik ke tombolnya), jadi kotaknya tidak pernah diam di atas tulisan.
  // Empat kotak lainnya naik menyusul, dan yang terakhir selesai tepat sebelum judulnya lengkap.
  const JATUH = () => [U.mulai, U.mulai + 0.38],
    AYUN = () => U.mulai + 0.56, // sampai sini masih mengayun
    NAIK = (i) => {
      if (!i) return JATUH();
      const a = campur(Math.min(0.1, U.mulai + 0.5), 0.39, (i - 1) / 3);
      return [a, a + 0.265];
    };
  // "My" jatuh dari atas layar seperti kartu di pembuka Work Experience, lalu mengayun dari tepi atasnya sampai diam
  const jatuhPada = (t) => {
    const r = U.renggang[0],
      turun = halus(antara(t, ...JATUH())),
      ayun = antara(t, JATUH()[0], AYUN());
    return {
      ...r,
      y: T * Math.min(0, nyata) + campur(-r.h - 24, r.y, turun),
      putar: ayun < 1 ? (U.hp ? 7 : 9) * Math.cos(ayun * Math.PI * 5) * (1 - ayun) ** 1.6 : 0,
    };
  };
  const naikPada = (i, t) => {
    if (!i) return jatuhPada(t);
    const r = U.renggang[i],
      bawah = Math.min(r.y + r.h, bawahLayar(t) - (U.hp ? 18 : 30)),
      h = Math.max(0, bawah - r.y) * halus(antara(t, ...NAIK(i)));
    return { x: r.x, y: bawah - h, w: r.w, h };
  };
  const potonganPada = (i, t) =>
    t < JALAN(i)[0] ? naikPada(i, t) : campurKotak(U.renggang[i], slot(i - 2), halus(antara(t, ...JALAN(i))));
  // pojok kanan bawahnya; kotak yang mengayun berputar di tengah tepi atasnya
  const pojok = (r) => {
    const a = ((r.putar || 0) * Math.PI) / 180,
      x = r.w / 2 - 4,
      y = r.h - 4;
    return [r.x + r.w / 2 + x * Math.cos(a) - y * Math.sin(a), r.y + x * Math.sin(a) + y * Math.cos(a)];
  };
  const miringnya = (r) => (r.putar ? ` rotate(${r.putar.toFixed(2)}deg)` : '');
  // letak dan besar potongan huruf ke-i: menempel di bagian atas kotaknya, lalu naik dan mengecil ke judul bagiannya
  const hurufPada = (i, t) => {
    const p = U.potong[i],
      [a, b] = TERBANG(i),
      r = t < a ? naikPada(i, t) : U.renggang[i],
      dari = { x: r.x + p.hx, y: r.y - U.f * (U.hp ? 0.02 : 0.06) }; // di bagian atas kotaknya
    if (t < a) return { ...dari, s: 1 };
    const ke = U.judul[i],
      // di HP hurufnya berbaris ke bawah: digeser ke tempatnya dulu, supaya tidak saling menimpa waktu naik
      naik = halus(antara(t, a, campur(a, b, U.hp ? 1 : 0.86))),
      rapat = halus(antara(t, campur(a, b, U.hp ? 0 : 0.2), campur(a, b, U.hp ? 0.72 : 1)));
    return { x: campur(dari.x, ke.x, rapat), y: campur(dari.y, ke.y, naik), s: campur(1, ke.s, naik) };
  };

  const gambarJudul = (t) => {
    const ada = t < PANEL;
    lihat(lapisJudul, ada);
    lihat(namaJudul, t >= TIBA_JUDUL);
    if (!ada) return null;
    const huruf = JUDUL.map((_, i) => hurufPada(i, t)),
      taruh = (e, h, x = 0, y = 0) =>
        gaya(
          e,
          'transform',
          `translate(${(h.x - x).toFixed(2)}px,${(h.y - y).toFixed(2)}px) scale(${h.s.toFixed(4)})`,
        );
    huruf.forEach((h, i) => {
      const terbang = t > TERBANG(i)[0] && t < TIBA_JUDUL;
      lihat(berwarna[i], terbang);
      if (terbang) taruh(berwarna[i], h);
    });
    potongan.forEach(({ e, putih }, j) => {
      const r = potonganPada(j, t),
        tampil = r.h > 1 && t > NAIK(j)[0] && r.x < W + 30 && r.x + r.w > -30;
      lihat(e, tampil);
      if (!tampil) return;
      gaya(e, 'transform', `translate(${r.x.toFixed(2)}px,${r.y.toFixed(2)}px)${miringnya(r)}`);
      gaya(e, 'width', `${r.w.toFixed(1)}px`);
      gaya(e, 'height', `${r.h.toFixed(1)}px`);
      // huruf dari kotak lain ikut terlihat putih selama melintas di depan kotak ini
      putih.forEach((k, i) => {
        const h = huruf[i],
          kena =
            t < TIBA_JUDUL &&
            (i === j || t > TERBANG(i)[0] + 0.02) &&
            h.x < r.x + r.w &&
            h.x + U.lebarHuruf[i] * h.s > r.x &&
            h.y < r.y + r.h &&
            h.y + U.f * 1.3 * h.s > r.y;
        lihat(k, kena);
        if (kena) taruh(k, h, r.x, r.y);
      });
      const [a, b] = NAIK(j);
      if (t > a && t < (j ? b + 0.1 : AYUN()))
        seleksi(r, { label: r.h > 40 ? `${Math.round(r.w)} × ${Math.round(r.h)}` : '' });
    });
    // judul yang sedang terbentuk dibingkai kotak seleksi
    const x = Math.min(...huruf.map((h) => h.x)),
      y = Math.min(...huruf.map((h) => h.y)),
      bingkai = {
        x: x - 8,
        y: y - 2,
        w: Math.max(...huruf.map((h, i) => h.x + U.lebarHuruf[i] * h.s)) - x + 16,
        h: Math.max(...huruf.map((h) => h.y + U.f * 1.2 * h.s)) - y + 4,
      };
    if (t > KELUAR && t < TIBA_JUDUL) seleksi(bingkai);
    return { bingkai };
  };

  // ---------- kursor ----------
  // jejak: [t, letak] berurutan; di antaranya kursornya berjalan halus, letak yang sama dua kali berarti ikut bendanya
  const ikuti = (jejak, t) => {
    let i = jejak.findLastIndex(([k]) => k <= t);
    if (i < 0) i = 0;
    const [ta, a] = jejak[i],
      [tb, b] = jejak[i + 1] || jejak[i];
    if (a === b || tb <= ta) return a();
    return titik(a(), b(), halus(antara(t, ta, tb)));
  };
  const kiri = () => [-150, T * 0.5],
    kanan = () => [W + 60, T * 0.45],
    bawah = (k) => () => [W * k, T + 70];
  let S = {}; // letak semua benda pada saat ini, diisi gambar()
  const potonganKe = (i) => () => pojok(S.potong(i));
  const tepiPc = () => [S.pc.x + S.pc.w - 3, S.pc.y + S.pc.h - 3],
    tepiHp = () => [S.hp.x + S.hp.w - 3, S.hp.y + S.hp.h - 3],
    naikKe = (i) => () => {
      const r = S.potong(i);
      return [r.x + r.w - 4, r.y + 1];
    },
    dasarKe = (i) => () => [U.renggang[i].x + U.renggang[i].w - 4, S.dasar + 70],
    judulKe = () =>
      S.judul
        ? [S.judul.bingkai.x + S.judul.bingkai.w - 2, S.judul.bingkai.y + S.judul.bingkai.h - 2]
        : diKe(TULISAN_KEPALA[0])(),
    singgah = () => S.singgah,
    catPcKe = () => S.catPc,
    catHpKe = () => S.catHp;
  // tempat kursor yang mengerjakan elemen ini
  const di = new Map(),
    diKe = (e) => {
      if (!di.has(e)) di.set(e, () => kerja.get(e) || [r0(e).x, r0(e).y]);
      return di.get(e);
    },
    r0 = (e) => tempatTulisan(e);
  const kerja = new Map(); // elemen -> letak kursornya sekarang
  // kursor ke-i menarik kotaknya dari bawah, turun ke pojoknya, lalu mengantarnya jadi panel
  const bangunKotak = (i, sampai) => [
    [NAIK(i)[0] - 0.16, dasarKe(i)],
    [NAIK(i)[0], naikKe(i)],
    [NAIK(i)[1], naikKe(i)],
    [NAIK(i)[1] + 0.1, potonganKe(i)],
    [sampai, potonganKe(i)],
  ];
  // Membagi tugas: tiap kursor mengambil satu elemen, dan yang selesai mengambil elemen berikutnya. Mulainya tidak serempak
  // dan urutannya tidak mengikuti letaknya. Lamanya dari jarak yang ditempuh dan banyak hurufnya, tempo yang sama dengan
  // kursor di bagian lain. Mengembalikan lama seluruhnya (detik), { elemen: [mulai, selesai, porsi] } dan jejak tiap kursor,
  // dalam 0 sampai 1.
  const URUTAN = [2, 5, 0, 6, 3, 1, 7, 4];
  const bagiTugas = (elemen, regu) => {
    const waktu = new Map(),
      bebas = regu.map((_, i) => i * 80),
      milik = regu.map(() => []),
      dari = regu.map((k) => bawah(TEMPAT[k])()),
      antre = elemen
        // tombolnya dulu, supaya segera bisa dipakai
        .map((e, i) => [e.closest('.pj-aksi') ? -1 : URUTAN[i % 8] + (i > 7 ? 8 : 0), e])
        .sort((a, b) => a[0] - b[0])
        .map(([, e]) => e);
    antre.forEach((e) => {
      const i = bebas.indexOf(Math.min(...bebas)),
        r = tempatTulisan(e),
        buka = lamaGerak(Math.hypot(r.w, r.h)),
        lama = buka + lamaKetik(e.textContent.trim().length),
        a = bebas[i] + lamaGerak(Math.hypot(r.x - dari[i][0], r.y - dari[i][1])),
        b = a + lama;
      milik[i].push([e, a, b]);
      waktu.set(e, [a, b, buka / lama]);
      bebas[i] = b;
      dari[i] = [r.x + r.w, r.y + r.h];
    });
    const pulang = dari.map(([, y]) => lamaGerak(T + 70 - y)),
      akhir = Math.max(...bebas.map((b, i) => (milik[i].length ? b + pulang[i] : 0)));
    waktu.forEach((w) => {
      w[0] /= akhir;
      w[1] /= akhir;
    });
    const jejak = regu
      .filter((_, i) => milik[i].length)
      .map((k) => {
        const i = regu.indexOf(k);
        return [
          k,
          [
            [0, bawah(TEMPAT[k])],
            [(i * 80) / akhir, bawah(TEMPAT[k])],
            ...milik[i].flatMap(([e, a, b]) => [
              [a / akhir, diKe(e)],
              [b / akhir, diKe(e)],
            ]),
            [(bebas[i] + pulang[i]) / akhir, bawah(TEMPAT[k])],
          ],
        ];
      });
    return { lama: akhir / 1000, waktu, jejak: Object.fromEntries(jejak) };
  };
  const TEMPAT = {
    PERPLEXITY: 0.12,
    MISTRAL: 0.86,
    LLAMA: 0.4,
    QWEN: 0.68,
    KIMI: 0.26,
    DEVIN: 0.54,
    CLAUDE: 0.2,
    GEMINI: 0.76,
    CHATGPT: 0.48,
    CODEX: 0.9,
  }; // masuk dan pulangnya
  let JEJAK, TUGAS, BONGKARAN, WAKTU_PAGER;
  const susunJejak = () => {
    TUGAS = ISI.map((l) => bagiTugas(l.tulisan, Object.keys(penulis).slice(0, U.hp ? 3 : 5)));
    BONGKARAN = ISI.map((l) => bagiTugas(l.tulisan, Object.keys(pembongkar).slice(0, U.hp ? 2 : 4)));
    const [, hitungan, garis, mundur, lanjut] = TULISAN_KEPALA,
      geserJam = (a, b) => [campur(...TOMBOL, a), campur(...TOMBOL, b)];
    WAKTU_PAGER = new Map([
      [TULISAN_KEPALA[0], KEPALA],
      [hitungan, geserJam(0.12, 0.8)],
      [garis, geserJam(0.3, 1)],
      [mundur, geserJam(0.22, 0.95)],
      [lanjut, geserJam(0, 0.75)],
    ]);
    const pager = (e) => WAKTU_PAGER.get(e).map((t) => [t, diKe(e)]);
    JEJAK = {
      IRVAN: [
        // menarik "My" turun dari atas layar
        [JATUH()[0] - 0.02, () => [pojok(jatuhPada(JATUH()[0]))[0], -T]],
        [JATUH()[0], potonganKe(0)],
        [0.84, potonganKe(0)],
        // di HP dia menepi, supaya labelnya tidak melewati huruf yang sedang naik
        [0.98, () => (U.hp ? kanan() : potonganKe(0)())],
        [1.16, () => (U.hp ? kanan() : potonganKe(0)())],
        [1.62, singgah],
      ],
      CLAUDE: [
        ...bangunKotak(1, 1.2),
        [1.4, kiri],
        [1.56, kiri],
        [CAT_PC[0], catPcKe],
        [CAT_PC[1] - 0.02, catPcKe],
        [CAT_PC[1] + 0.06, bawah(0.2)],
      ],
      CODEX: [
        ...bangunKotak(2, JALAN(2)[1]),
        [HP[0], bawah(0.85)],
        [HP[0] + 0.01, tepiHp],
        [HP[1], tepiHp],
        [CAT_HP[0], catHpKe],
        [CAT_HP[1] - 0.02, catHpKe],
        [CAT_HP[1] + 0.06, bawah(0.8)],
      ],
      GEMINI: [...bangunKotak(3, JALAN(3)[1] - 0.04), ...pager(lanjut), [1.88, kanan]],
      COPILOT: [
        ...bangunKotak(4, JALAN(4)[1] - 0.12),
        [1.3, kanan],
        [1.3, bawah(0.6)],
        [PC[0], bawah(0.6)],
        [PC[0] + 0.01, tepiPc],
        [PC[1], tepiPc],
        [1.86, bawah(0.3)],
      ],
      // memegang judulnya sampai di tempat, lalu mengetik tulisan kecil di atasnya
      CHATGPT: [
        [0.82, kanan],
        [KELUAR - 0.02, judulKe],
        [TIBA_JUDUL, judulKe],
        [KEPALA[0] + 0.02, diKe(TULISAN_KEPALA[0])],
        [KEPALA[1], diKe(TULISAN_KEPALA[0])],
        [1.68, kiri],
      ],
      GROK: [[1.27, kanan], ...pager(mundur), [1.88, kanan]],
      CURSOR: [[1.27, kanan], ...pager(hitungan), [1.88, kanan]],
      DEEPSEEK: [
        [1.27, kanan],
        // garis penandanya disembunyikan di HP
        ...(garis.offsetWidth ? pager(garis) : []),
        [1.88, kanan],
      ],
    };
  };
  const taruhKursor = (e, x, y, atas = 0) => {
    const ada = x > -140 && x < W + 40 && y < T + 50 && y > atas - 60;
    lihat(e, ada);
    if (!ada) return;
    gaya(e, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);
    const balik = x > W - 98 && x <= W + 2;
    if (e.balik !== balik) e.classList.toggle('kiri', (e.balik = balik));
  };

  // ---------- keadaan yang bisa dimainkan ----------
  const maju = baris.map(() => ({ q: 0, v: 0, ke: 0 })), // 1 = HP-nya di depan
    tikus = { x: 0, y: 0, ke: [0, 0], di: null },
    sudah = new Set(); // proyek yang tulisannya sedang utuh
  let aktif = -1,
    // { i, q, dari }: proyek ke-i sedang ditulis atau dibongkar, sudah sampai q. dari = keadaan tiap tulisannya waktu mulai,
    // supaya pekerjaan yang diputus di tengah jalan diteruskan dari situ
    ketik = null,
    bongkar = null,
    pTeks = 0; // tulisannya menyusul sedikit di belakang layarnya, jadi pembongkarannya sempat terlihat
  const kemajuan = new Map(); // tulisan -> sudah sampai mana, 0 sampai 1
  const catat = (i) => new Map(ISI[i].tulisan.map((e) => [e, kemajuan.get(e) ?? 0]));

  // ---------- menggambar satu saat ----------
  const gambar = (t, p) => {
    terpakai = 0;
    const dekat = Math.round(p),
      jalan = Math.abs(p - dekat) > 0.012,
      kini = mod(dekat, N),
      proyek = ISI[kini],
      ki = kini % 2 ? -1 : 1;
    if (kini !== aktif) {
      aktif = kini;
      baris.forEach((b, i) => (b.inert = i !== aktif));
      hitung.textContent = aktif + 1;
      garisHitung.style.translate = `${aktif * 100}%`;
      maju.forEach((m, i) => i !== aktif && (m.ke = 0));
      namai();
      saatTiba(aktif);
    }
    const tampil = t >= PANEL,
      dPc = 1 - keluar(antara(t, ...PC)),
      dHp = 1 - keluar(antara(t, ...HP)),
      miring = halus(antara(t, ...MIRING));

    // panel, layar, dan tulisan tiap proyek
    baris.forEach((b, i) => {
      const o = mod(i - p + N / 2, N) - N / 2,
        x = o * U.langkah,
        l = ISI[i],
        oTeks = mod(i - pTeks + N / 2, N) - N / 2,
        xTeks = U.teks.x + oTeks * U.langkahTeks,
        ada =
          tampil &&
          ((U.B.x + x < W + 60 && U.B.x + x + U.B.w > -60) ||
            (bongkar?.i === i && xTeks < W && xTeks + l.teks.offsetWidth > 0));
      lihat(b, ada);
      if (!ada) return;
      gaya(l.gadget, 'transform', `translate3d(${(U.B.x + x).toFixed(2)}px,${U.B.y.toFixed(2)}px,0)`);
      gaya(l.teks, 'transform', `translate3d(${(oTeks * U.langkahTeks).toFixed(2)}px,0,0)`);
      const ini = i === aktif,
        s = i % 2 ? -1 : 1,
        m = maju[i].q,
        [mx, my] = ini ? [tikus.x, tikus.y] : [0, 0],
        q = ini ? miring : 1,
        a = pose('pc', s, !l.hp, m, q, mx, my),
        naik = T - U.B.y;
      pasangLayar(l.pc, U.pc, a, dPc * naik);
      gaya(
        l.bayangPc,
        'transform',
        `translate(${(a.x - U.pc.w * 0.46).toFixed(1)}px,${(U.B.h * (U.hp ? 0.86 : 0.88)).toFixed(1)}px) scale(${((1 - dPc) * a.s).toFixed(3)},1)`,
      );
      if (!l.hp) return;
      const c = pose('hp', s, false, m, q, mx, my);
      pasangLayar(l.hp, U.layarHp, c, dHp * naik, dHp * 60 * s);
      gaya(
        l.bayangHp,
        'transform',
        `translate(${(c.x - U.layarHp.w * 0.62).toFixed(1)}px,${(U.B.h * 0.945).toFixed(1)}px) scale(${((1 - dHp) * c.s).toFixed(3)},1)`,
      );
    });

    // ---- letak benda untuk kursornya ----
    const rata = (jenis, r, d, dx = 0) => {
      const a = pose(jenis, ki, !proyek.hp, 0, 0, 0, 0);
      return { x: U.B.x + a.x - r.w / 2 + dx, y: U.B.y + a.y - r.h / 2 + d * (T - U.B.y), w: r.w, h: r.h };
    };
    S = { potong: (i) => potonganPada(i, t), dasar: bawahLayar(t) };
    S.judul = gambarJudul(t);
    S.pc = rata('pc', U.pc, dPc);
    S.hp = proyek.hp ? rata('hp', U.layarHp, dHp, dHp * 60 * ki) : S.pc;
    if (t > PC[0] && t < PC[1]) seleksi(S.pc, { label: '1920 × 870' });
    if (proyek.hp && t > HP[0] && t < CAT_HP[0]) seleksi(S.hp, { label: '390 × 844' });
    const kuas = cat(catPc, tampil && proyek.pc.querySelector('.pr-isi'), antara(t, ...CAT_PC)),
      kuasHp = cat(catHp, tampil && proyek.hp?.querySelector('.pr-isi'), antara(t, ...CAT_HP));
    S.catPc = kuas.map(([x, y]) => [
      S.pc.x + U.pc.bz + jepit(x, 6, U.pc.lw - 6),
      S.pc.y + U.pc.bz + U.pc.bar + jepit(y, 6, U.pc.lh - 6),
    ])[0];
    S.catHp = kuasHp.map(([x, y]) => [
      S.hp.x + U.layarHp.bz + jepit(x, 6, U.layarHp.w - 16),
      S.hp.y + U.layarHp.bz + jepit(y, 6, U.layarHp.h - 16),
    ])[0];
    // tulisan kepala dan tulisan proyeknya
    WAKTU_PAGER.forEach((waktu, e) => e.offsetWidth && kerja.set(e, kerjakan(e, antara(t, ...waktu))));
    ISI.forEach((l, i) => {
      const nulis = ketik?.i === i,
        copot = !nulis && bongkar?.i === i;
      if (!nulis && !copot) {
        const jadi = sudah.has(i);
        l.tulisan.forEach((e) => {
          kemajuan.set(e, jadi ? 1 : 0);
          lihat(e, jadi);
          gaya(e, 'clipPath', '');
          lepasHuruf(e);
        });
        return;
      }
      const { q, dari } = nulis ? ketik : bongkar,
        { waktu } = (nulis ? TUGAS : BONGKARAN)[i];
      geseran = (mod(i - pTeks + N / 2, N) - N / 2) * U.langkahTeks;
      l.tulisan.forEach((e) => {
        const [a, b, porsi] = waktu.get(e),
          k = antara(q, a, b),
          sampai = nulis ? Math.max(k, dari?.get(e) ?? 0) : Math.min(k, dari?.get(e) ?? 1);
        kemajuan.set(e, sampai);
        kerja.set(e, kerjakan(e, sampai, porsi));
      });
      geseran = 0;
    });
    // Irvan berdiri di bawah layar HP-nya; susunannya berselang-seling, jadi ia ikut pindah
    const berdiri = (n) =>
        U.B.x + U.B.w / 2 + (mod(n, N) % 2 ? 0.22 : U.hp ? 0.2 : 0.25) * (U.hp ? 326 : 816) * U.s,
      lantai = Math.floor(p);
    S.singgah = [
      campur(berdiri(lantai), berdiri(lantai + 1), halus(p - lantai)),
      U.B.y + U.B.h - (U.hp ? 30 : 42),
    ];
    Object.entries(kursor).forEach(([k, e]) => {
      if (tenang && k !== 'IRVAN') return lihat(e, false);
      taruhKursor(e, ...ikuti(JEJAK[k], t), k === 'IRVAN' ? T * Math.min(0, nyata) : 0);
      // selama mengerjakan tombol dan tulisan kecil, labelnya kecil supaya tidak menutupi tetangganya
      const kecil = t > 1.3 && 'GEMINI GROK CURSOR DEEPSEEK'.includes(k);
      if (e.kecil !== kecil) e.classList.toggle('pembawa', (e.kecil = kecil));
    });
    [
      [penulis, ketik, TUGAS],
      [pembongkar, bongkar, BONGKARAN],
    ].forEach(([regu, kerjaan, rencana]) =>
      Object.entries(regu).forEach(([k, e]) => {
        const j = kerjaan && rencana[kerjaan.i].jejak[k];
        if (j) taruhKursor(e, ...ikuti(j, kerjaan.q));
        else lihat(e, false);
      }),
    );
    // selama mengetik di atas judul, labelnya di atas panahnya supaya judulnya tetap terbaca
    const angkat = t > TIBA_JUDUL && t < KEPALA[1] + 0.02;
    if (kursor.CHATGPT.angkat !== angkat)
      kursor.CHATGPT.classList.toggle('naik', (kursor.CHATGPT.angkat = angkat));
    for (let i = terpakai; i < kotak.length; i++) lihat(kotak[i].e, false);
    bagian.classList.toggle('pr-terbuka', t > JATUH()[0] - 0.03 && t < 0.02);
    bagian.classList.toggle('pr-main', t > JADI); // layarnya sudah boleh diklik
    bagian.classList.toggle('pj-adegan', t < SIAP || jalan || !!ketik || !!bongkar || maju[aktif].q > 0.01);
  };

  // ---------- jalan ----------
  let raf = 0,
    lalu = 0,
    t = SIAP,
    diam = 0,
    naik = false,
    yLalu = null,
    mulai = false,
    ditekan = false;
  const bolehMain = () => tenang || t > JADI,
    // sesudah diringkas, awal panggungnya sudah berarti SIAP
    posisi = () => -bagian.getBoundingClientRect().top / T + (ringkas ? SIAP : 0);
  // Ruang gulir adegannya dibuang selagi panggungnya menutupi layar atau tidak terlihat, jadi yang tampak tidak bergeser.
  const ringkaskan = () => {
    const HTML = document.documentElement,
      bawah = bagian.getBoundingClientRect().bottom;
    lipatan.jalan = true;
    HTML.style.overflowAnchor = 'none';
    ringkas = true;
    aturTinggi();
    const r = bagian.getBoundingClientRect();
    // digulir naik terlalu cepat: panggungnya tetap pas di layar
    scrollBy({ top: Math.min(r.bottom - bawah, r.top), behavior: 'instant' });
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        lipatan.jalan = false;
        HTML.style.overflowAnchor = '';
      }),
    );
  };
  // seluruhnya sudah di bawah layar: kembali ke awal, jadi waktu didatangi lagi dibangun kursor dari kotak pertama
  const bongkarSemua = () => {
    beku = ringkas = false;
    ketik = bongkar = null;
    sudah.clear();
    kemajuan.clear();
    geser.lupa();
    aturTinggi();
  };
  // titik yang utuh menurut arah gulirnya: judul lengkap, lalu proyek yang sudah jadi
  const bantu = tenang
    ? null
    : buatBantuGulir({
        letak: posisi,
        layar: () => T,
        tuju: (t, arah, sudahMundur) => {
          if (t >= SIAP && t <= AKHIR) return (bantu.utuh(), null);
          // sudah jadi: digulir naik dibiarkan lepas, dan balik turun dirapikan ke proyeknya
          if (beku && t < SIAP) return arah > 0 && t > SIAP - 0.6 ? PAS : null;
          if (t <= JATUH()[0]) return (bantu.utuh(), null);
          // baru tersenggol: "My" kembali ke atas layar, tulisan dan tombol di Work Experience tetap bisa dibaca
          if (t < JATUH()[0] + 0.07) return arah > 0 && sudahMundur ? null : JATUH()[0] - 0.004;
          if (arah > 0) {
            if (t < JUDUL_LENGKAP - 0.02) return JUDUL_LENGKAP;
            if (t > JUDUL_LENGKAP + 0.08 && t < SIAP) return PAS;
            if (t > AKHIR && t < AKHIR + 0.26 && !sudahMundur) return AKHIR - 0.02;
          } else {
            if (t > AKHIR && t < AKHIR + 0.7) return PAS;
            if (t < JUDUL_LENGKAP - 0.1) return JATUH()[0] - 0.004;
            // naik sedikit saja dari proyeknya belum berarti mau kembali ke judul
            if (t > JUDUL_LENGKAP + 0.02 && t < SIAP - 0.25) return JUDUL_LENGKAP;
          }
          return null;
        },
      });
  const geser = buatGeser({
    bagian,
    panggung,
    tenang,
    lebar: () => U.langkah,
    boleh: bolehMain,
    // sambil digeser, posisi atas-bawahnya sekalian dipaskan
    saatPindah: () => {
      const y = posisi();
      if (!tenang && (y < SIAP || y > AKHIR)) bantu?.ke(PAS);
    },
    bangunkan: () => bangunkan(),
  });
  const langkah = (n) => {
    raf = 0;
    // jendela Lihat Detail di HP mengunci halamannya: letak gulirnya sementara tidak berarti
    if (document.body.classList.contains('karya-modal-open')) return;
    const dt = Math.min(0.05, (n - lalu) / 1000 || 0.016),
      y = -bagian.getBoundingClientRect().top,
      mundur = yLalu !== null && y < yLalu;
    lalu = n;
    diam = y === yLalu ? diam + dt : 0;
    yLalu = y;
    if (beku && y < -innerHeight) bongkarSemua();
    if (beku && !ringkas && !ditekan && !lipatan.jalan && !sedangMelompat() && (mundur || diam > 0.12)) {
      ringkaskan();
      yLalu = -bagian.getBoundingClientRect().top;
    }
    nyata = yLalu / T;
    let ke = tenang ? SIAP : jepit(posisi(), beku ? SIAP : -1.05, AKHIR);
    // sesudah pengunjung menggeser proyeknya, adegan tulisnya tidak diputar ulang
    if (ke < JADI - 0.05) geser.lupa();
    else if (geser.dipakai()) ke = Math.max(ke, AKHIR);
    if (Math.abs(ke - t) > 1.4) t = ke - Math.sign(ke - t) * 0.9; // lompat lewat menu
    if (ke !== t) naik = ke < t;
    t = Math.abs(ke - t) < 0.0008 ? ke : t + (ke - t) * (1 - Math.exp(-dt * 18));
    if (!tenang && t >= SIAP) beku = true;
    let bergerak = geser.langkah(dt);
    const p = geser.p(),
      kini = mod(geser.tuju(), N); // proyek yang sedang dituju, walau layarnya masih bergeser
    pTeks = tenang || Math.abs(p - pTeks) < 0.0008 ? p : pTeks + (p - pTeks) * (1 - Math.exp(-dt * 6));
    if (pTeks !== p) bergerak = true;
    // Tulisan proyek yang ditinggalkan dibongkar kursor sambil ikut bergeser, dan yang didatangi dibangun saat itu juga.
    // Hanya satu yang dibongkar dan satu yang dibangun: digeser lagi sebelum selesai, yang lama langsung dibereskan.
    // Digulir naik: dihapus kursor yang sama.
    // Temponya biasa selama panggungnya di layar, dan makin cepat begitu ia tertinggal ke atas (sama dengan gulir/bangun.js).
    if (!tenang) {
      const buru = 1 + 2.5 * jepit((posisi() - AKHIR - 0.1) / 0.5);
      const lama = ketik && ketik.i !== kini ? ketik.i : [...sudah].find((i) => i !== kini);
      if (lama !== undefined) {
        const dari = catat(lama);
        bongkar = { i: lama, q: 1, dari };
        if (ketik?.i === lama) ketik = null;
        sudah.clear();
      }
      if (t >= (naik ? HAPUS : TULIS)) {
        if (!sudah.has(kini) && !ketik) {
          ketik = { i: kini, q: 0, dari: bongkar?.i === kini ? catat(kini) : null };
          if (bongkar?.i === kini) bongkar = null;
        }
        if (ketik && (ketik.q += (dt * buru) / TUGAS[kini].lama) >= 1) {
          sudah.add(kini);
          ketik = null;
        }
      } else {
        if (sudah.delete(kini)) ketik = { i: kini, q: 1 };
        if (ketik) ketik.dari = null;
        if (ketik && ((ketik.q -= (dt * 1.6) / TUGAS[ketik.i].lama) <= 0 || t < PANEL)) ketik = null;
      }
      if (bongkar && ((bongkar.q -= dt / Math.min(1.1, BONGKARAN[bongkar.i].lama / 1.6)) <= 0 || t < PANEL))
        bongkar = null;
      if (ketik || bongkar) bergerak = true;
    }
    if (t < JADI) maju.forEach((m) => (m.ke = 0));
    // HP maju atau mundur, dan layarnya menoleh ke mouse
    maju.forEach((m) => {
      if (m.q === m.ke && !m.v) return;
      for (let i = 0; i < 4; i++) {
        m.v += (150 * (m.ke - m.q) - 19 * m.v) * (dt / 4);
        m.q += m.v * (dt / 4);
      }
      if (tenang || (Math.abs(m.ke - m.q) < 0.001 && Math.abs(m.v) < 0.01)) [m.q, m.v] = [m.ke, 0];
      bergerak = true;
    });
    const [mx, my] = t >= SIAP ? tikus.ke : [0, 0],
      k = 1 - Math.exp(-dt * 7);
    if (Math.abs(mx - tikus.x) + Math.abs(my - tikus.y) > 0.002) {
      tikus.x += (mx - tikus.x) * k;
      tikus.y += (my - tikus.y) * k;
      bergerak = true;
    }
    gambar(t, p);
    if (diam < 0.3 || t !== ke || bergerak) bangunkan();
    // layarnya baru berpindah di bawah mouse yang diam
    else if (tikus.pada) tunjuk(document.elementFromPoint(...tikus.pada));
  };
  const bangunkan = () => {
    if (!raf && mulai) raf = requestAnimationFrame(langkah);
  };

  // ---------- klik dan mouse ----------
  const putus = new AbortController(),
    dengar = (e, n, f, o) => e.addEventListener(n, f, { signal: putus.signal, ...o });
  // apa yang terjadi kalau layar itu diklik
  const arti = (jenis) => {
    const depan = maju[aktif].ke;
    if (!ISI[aktif].hp) return 'detail';
    return jenis === 'hp' ? (depan ? 'detail' : 'hp') : depan ? 'pc' : 'detail';
  };
  const nama = baris.map((b) => b.querySelector('.pj-nama').textContent);
  const namai = () => {
    const l = ISI[aktif],
      kata = (jenis) =>
        ({
          detail: `Lihat detail ${nama[aktif]}`,
          hp: `Tampilkan versi HP ${nama[aktif]}`,
          pc: `Tampilkan versi PC ${nama[aktif]}`,
        })[arti(jenis)];
    l.pc.setAttribute('aria-label', kata('pc'));
    l.hp?.setAttribute('aria-label', kata('hp'));
  };
  const LABEL = { detail: 'Lihat detail', hp: 'Lihat versi HP', pc: 'Lihat versi PC' };
  const labeli = () => {
    const v = tikus.di ? LABEL[arti(tikus.di)] : 'Kamu';
    if (labelKamu.textContent !== v) labelKamu.textContent = v;
  };
  const tunjuk = (e) => {
    const layar = t > JADI && e?.closest?.('.pr-pc, .pr-hp');
    tikus.di = layar ? (layar.classList.contains('pr-hp') ? 'hp' : 'pc') : null;
    kamu.classList.toggle('ada', !!layar);
    if (layar) labeli();
  };
  dengar(panggung, 'click', (e) => {
    if (!bolehMain()) return;
    const layar = e.target.closest('.pr-pc, .pr-hp');
    if (layar) {
      const a = arti(layar.classList.contains('pr-hp') ? 'hp' : 'pc');
      if (a === 'detail') return bukaDetail(aktif);
      maju[aktif].ke = a === 'hp' ? 1 : 0;
      namai();
      labeli();
      return bangunkan();
    }
    if (e.target.closest('button, a')) return;
    // tombol yang masih digambar kursor sudah bisa diklik
    const tombol = [...baris[aktif].querySelectorAll('.pj-aksi > *')].find((b) => {
      const k = b.getBoundingClientRect();
      return e.clientX > k.left && e.clientX < k.right && e.clientY > k.top && e.clientY < k.bottom;
    });
    if (tombol) return tombol.click();
    if (e.target.closest('.pj-teks, .pr-kepala')) return;
    // proyek tetangganya yang mengintip di tepi: ke sana
    const r = panggung.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    if (y < U.B.y || y > U.B.y + U.B.h) return;
    if (x > U.B.x + U.langkah - 6) geser.pergi(1);
    else if (x < U.B.x - 20) geser.pergi(-1);
  });
  if (bermouse && !tenang) {
    dengar(panggung, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = panggung.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top;
      tikus.pada = [e.clientX, e.clientY];
      tikus.ke = [jepit((x / W) * 2 - 1, -1, 1), jepit((y / T) * 2 - 1, -1, 1)];
      // di atas layarnya, panah mouse diganti kursor berlabel yang bilang apa yang terjadi kalau diklik
      tunjuk(e.target);
      kamu.classList.toggle('kiri', x > W - 140);
      kamu.style.transform = `translate(${x}px,${y}px)`;
      bangunkan();
    });
    dengar(panggung, 'pointerleave', () => {
      tikus.ke = [0, 0];
      tikus.di = tikus.pada = null;
      kamu.classList.remove('ada');
      bangunkan();
    });
  }

  const pengamat = new ResizeObserver(() => {
    ukur();
    gambar(t, geser.p());
    diam = 0;
    bangunkan();
  });
  // menu "Projects" mendarat saat judulnya lengkap
  bagian.awal = () =>
    bagian.getBoundingClientRect().top +
    scrollY +
    (tenang ? 0 : T * (beku ? PAS - (ringkas ? SIAP : 0) : JUDUL_LENGKAP));
  // sebelum halamannya disentuh (juga untuk Google): proyek pertama sudah jadi
  sudah.add(0);
  if (tenang) baris.forEach((_, i) => sudah.add(i));
  ukur();
  gambar(t, 0);
  pengamat.observe(panggung);
  setelahDisentuh(() => {
    if (putus.signal.aborted) return;
    mulai = true;
    bangunkan();
  });
  dengar(window, 'scroll', bangunkan, { passive: true });
  // selama jarinya masih di layar, gulirannya tidak boleh digeser
  dengar(window, 'touchstart', () => (ditekan = true), { passive: true });
  ['touchend', 'touchcancel'].forEach((n) =>
    dengar(
      window,
      n,
      (e) => {
        ditekan = e.touches.length > 0;
        diam = 0;
        bangunkan();
      },
      { passive: true },
    ),
  );
  document.fonts?.ready.then(() => {
    if (putus.signal.aborted) return;
    ukur();
    gambar(t, geser.p());
    bangunkan();
  });

  return () => {
    putus.abort();
    pengamat.disconnect();
    cancelAnimationFrame(raf);
    geser.buang();
    bantu?.buang();
    mulai = false;
    [...berhuruf.keys()].forEach(lepasHuruf);
    delete bagian.awal;
    catPc.s.remove();
    catHp.s.remove();
    [lapisJudul, lapisKursor].forEach((e) => e.replaceChildren());
  };
}
