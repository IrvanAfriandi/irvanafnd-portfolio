// Kartu yang bergantung pada tali lanyard, dipakai kartu profil About dan kartu About Me di hero (hero/lanyardHero.js): bisa ditarik mouse, jari, atau kursor tim, lalu mengayun balik.
// Talinya rangkaian titik; kartunya batang kaku dari penjepit (P) ke badan kartu (Q). Hitungannya berhenti saat kartu di luar layar.
import { antar, modeHp, tirai, usil } from '../hero/alat';

const RUAS = 8;
const LANGKAH = 1 / 120,
  GRAVITASI = 2600,
  GESER_MULAI = 6; // px sebelum dianggap menarik, supaya klik di tautan tetap klik
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));

const angka = (v) => v.toFixed(1);
// Satu helai tali melewati titik-titiknya. geser: lebar bukaan kedua helai di pangkal, yang bertemu di penjepit.
const helai = (titik, geser) => {
  const p = titik.map((t, i) => ({ x: t.x + geser * (1 - i / RUAS), y: t.y }));
  let d = `M${angka(p[0].x)} ${angka(p[0].y)}`;
  for (let i = 1; i < RUAS; i++)
    d += `Q${angka(p[i].x)} ${angka(p[i].y)} ${angka((p[i].x + p[i + 1].x) / 2)} ${angka((p[i].y + p[i + 1].y) / 2)}`;
  return `${d}L${angka(p[RUAS].x)} ${angka(p[RUAS].y)}`;
};

/** opsi: { kartu, tali: selektor, pangkal: letak y ujung atas tali, atau fungsi yang memberi y atau {x, y}, pita: lebar tali, bukaan: jarak kedua helai di pangkal, balik: path helai belakang di lapisan lain, hembusan, boleh, diHero, taliPendek: jarak terkecil pangkal ke kartu } */
export function buatLanyard(akar, opsi = {}) {
  const {
    pangkal = 0,
    pita: LEBAR_PITA = 13,
    bukaan = LEBAR_PITA * 0.8,
    hembusan = 1,
    boleh = () => !akar.matches('.kb-tunggu') && !akar.querySelector('.kb-tunggu'),
    diHero = false,
    taliPendek = 60,
  } = opsi;
  const kosong = {
    pernah: () => true,
    pegang() {},
    seret() {},
    lepas() {},
    sentil() {},
    pindahPangkal() {},
    bentukDiam: () => [],
    copot() {},
  };
  const KARTU = akar?.querySelector(opsi.kartu ?? '.lanyard-kartu'),
    MIRING = KARTU?.querySelector('.kartu-miring'),
    KILAU = [...(KARTU?.querySelectorAll('.kilau') ?? [])],
    SVG = akar?.querySelector(opsi.tali ?? '.lanyard-tali');
  if (!KARTU || !SVG) return kosong;
  const [BELAKANG, DEPAN, JALUR] = SVG.querySelectorAll('path');
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches,
    REDAM = tenang ? 0.95 : 0.9885;

  let berangin = false;
  let titik,
    Q,
    P,
    jangkar,
    pusat,
    batang,
    panjang,
    regang,
    lajuRegang,
    pegangan,
    raf,
    tampak,
    lalu,
    sisa,
    diam;

  const ikat = (a, b, jarak, beratA) => {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.hypot(dx, dy) || 0.001,
      s = (d - jarak) / d;
    a.x += dx * s * beratA;
    a.y += dy * s * beratA;
    b.x -= dx * s * (1 - beratA);
    b.y -= dy * s * (1 - beratA);
  };
  // angin pelan: kartu yang didiamkan tetap berayun sedikit, tidak pernah berulang persis
  let waktu = 0,
    hembus = 0;
  const angin = () => {
    waktu += LANGKAH;
    hembus += ((berangin ? 1 : 0) - hembus) * 0.004;
    return (
      hembus * hembusan * GRAVITASI * (Math.sin(waktu * 1.15) * 0.034 + Math.sin(waktu * 0.47 + 1) * 0.022)
    );
  };
  const maju = () => {
    if (!pegangan) Q.x += angin() * LANGKAH * LANGKAH;
    const semua = [...titik.slice(1), Q];
    for (const t of semua) {
      const vx = jepit((t.x - t.lx) * REDAM, -26, 26),
        vy = jepit((t.y - t.ly) * REDAM, -26, 26);
      t.lx = t.x;
      t.ly = t.y;
      t.x += vx;
      t.y += vy + GRAVITASI * LANGKAH * LANGKAH;
    }
    if (pegangan) {
      // tali ikut melar selama ditarik lebih jauh dari panjangnya
      regang = Math.max(1, Math.hypot(P.x - jangkar.x, P.y - jangkar.y) / panjang);
      lajuRegang = 0;
    } else {
      // setelah dilepas, tali memendek lagi seperti karet
      lajuRegang += (-(regang - 1) * 260 - lajuRegang * 28) * LANGKAH;
      regang += lajuRegang * LANGKAH;
    }
    const ruas = (panjang * regang) / RUAS;
    for (let n = 0; n < 24; n++) {
      if (pegangan) tarik();
      for (let i = 0; i < RUAS; i++) ikat(titik[i], titik[i + 1], ruas, i ? 0.5 : 0);
      ikat(P, Q, batang, 0.5);
    }
    if (pegangan) {
      tarik();
      ikat(P, Q, batang, 0.5);
    }
  };
  // titik kartu yang dipegang dibawa ke letak penunjuk
  const tarik = () => {
    const ux = (Q.x - P.x) / batang,
      uy = (Q.y - P.y) / batang,
      dx = pegangan.x - (P.x + ux * pegangan.v - uy * pegangan.u),
      dy = pegangan.y - (P.y + uy * pegangan.v + ux * pegangan.u),
      t = jepit(pegangan.v / batang, 0, 1),
      b = (1 - t) ** 2 + t * t;
    P.x += (dx * (1 - t)) / b;
    P.y += (dy * (1 - t)) / b;
    Q.x += (dx * t) / b;
    Q.y += (dy * t) / b;
  };

  // Kartunya sedikit miring supaya tebalnya terlihat, dan makin miring saat berayun atau ditarik
  const MIRING_DIAM = [4, -15]; // derajat, sama dengan .kartu-miring di lanyard.css
  let miring = [...MIRING_DIAM],
    miringLalu = 0;
  const miringkan = (sudut) => {
    if (!MIRING || tenang) return;
    const kini = performance.now(),
      ikut = 1 - Math.exp(-Math.min(100, kini - miringLalu) / 110),
      tuju = [
        MIRING_DIAM[0] - jepit((Q.y - Q.ly) * 3, -9, 9),
        jepit(MIRING_DIAM[1] + sudut * 40 - (Q.x - Q.lx) * 5, -46, 34),
      ];
    miringLalu = kini;
    miring = miring.map((v, i) => v + (tuju[i] - v) * ikut);
    MIRING.sudut = miring; // dibaca terbangKeExperience.js
    MIRING.style.transform = `rotateX(${miring[0].toFixed(2)}deg) rotateY(${miring[1].toFixed(2)}deg)`;
    // pantulan cahayanya menyapu ke arah sebaliknya
    const sapu = `translateX(${(-34 - (miring[1] - MIRING_DIAM[1]) * 4.2).toFixed(1)}%)`;
    KILAU.forEach((e) => (e.style.transform = sapu));
  };
  // letak di antara dua hitungan terakhir, supaya geraknya rata di layar 90, 120, atau 144 Hz
  const gambar = () => {
    const a = jepit(sisa / LANGKAH, 0, 1),
      letak = (t) => ({ x: t.lx + (t.x - t.lx) * a, y: t.ly + (t.y - t.ly) * a }),
      T = titik.map(letak),
      lengkung = (geser) => helai(T, geser),
      P = T[RUAS],
      q = letak(Q);
    const sudut = Math.atan2(P.x - q.x, q.y - P.y);
    KARTU.style.transform = `translate(${(P.x - pusat.x).toFixed(2)}px,${(P.y - pusat.y).toFixed(2)}px) rotate(${sudut.toFixed(4)}rad)`;
    miringkan(sudut);
    BELAKANG.setAttribute('d', lengkung(bukaan));
    opsi.balik?.setAttribute('d', lengkung(bukaan));
    DEPAN.setAttribute('d', lengkung(-bukaan));
    JALUR?.setAttribute('d', lengkung(-bukaan));
  };

  // di HP goyangan pelan cukup digambar selang satu frame; saat ditarik atau berayun kencang tetap penuh
  const hemat = modeHp();
  let lewati = false,
    gerakLalu = 0;
  const putar = (t) => {
    raf = 0;
    // sedang digantikan kartu yang terbang ke Experience, atau tidak terlihat di balik transisi hero: tidak perlu dihitung
    if (
      diHero
        ? !tirai.kartuHero && !pegangan
        : (antar.jalan && antar.p > 0.12) || (tirai.tutup && !tirai.singkap)
    ) {
      lalu = t;
      if (tampak) raf = requestAnimationFrame(putar);
      return;
    }
    if (hemat && !pegangan && gerakLalu < 0.12 && (lewati = !lewati)) {
      raf = requestAnimationFrame(putar);
      return;
    }
    sisa += Math.min(0.05, (t - (lalu || t)) / 1000);
    lalu = t;
    let gerak = 0;
    berangin = !tenang && !usil.mati && boleh();
    while (sisa >= LANGKAH) {
      maju();
      sisa -= LANGKAH;
    }
    for (const x of [P, Q]) gerak = Math.max(gerak, Math.abs(x.x - x.lx), Math.abs(x.y - x.ly));
    gerakLalu = gerak;
    diam = !pegangan && gerak < 0.006 && Math.abs(regang - 1) < 0.002 ? diam + 1 : 0;
    gambar();
    if (tampak && (diam < 60 || !tenang)) raf = requestAnimationFrame(putar);
  };
  const bangunkan = () => {
    diam = 0;
    if (raf || !tampak) return;
    lalu = 0;
    raf = requestAnimationFrame(putar);
  };

  const lepas = () => {
    if (!pegangan) return;
    pegangan = null;
    akar.classList.remove('dipegang');
    bangunkan();
  };
  // pangkalnya selalu di atas kartu. Tanpa batas ini talinya bisa terbalik saat halaman dimuat atau diubah ukurannya
  // ketika bagian ini jauh di atas layar, lalu kartunya tersangkut di tempat yang salah
  const letakPangkal = () => {
    const p = typeof pangkal === 'function' ? pangkal() : pangkal,
      { x, y } = typeof p === 'object' ? p : { x: akar.clientWidth / 2, y: p };
    return { x, y: Math.min(y, KARTU.offsetTop - taliPendek) };
  };
  // tempat gantungannya bergeser: tali disesuaikan supaya kartunya tetap setinggi semula, lalu berayun mengikutinya
  const pindahPangkal = () => {
    if (!jangkar) return;
    const baru = letakPangkal();
    if (Math.hypot(baru.x - jangkar.x, baru.y - jangkar.y) < 0.5) return;
    // seluruh titik talinya ikut bergeser merata. Kalau hanya pangkalnya, talinya mendadak terlalu padat dan melontarkan kartu
    const dx = baru.x - jangkar.x,
      dy = baru.y - jangkar.y;
    panjang -= dy;
    jangkar = baru;
    titik.slice(0, RUAS).forEach((q, i) => {
      const k = 1 - i / RUAS;
      q.x += dx * k;
      q.lx += dx * k;
      q.y += dy * k;
      q.ly += dy * k;
    });
    if (tampak) bangunkan();
    else gambar();
  };
  let diamnya = [];
  const ukur = () => {
    lepas();
    const w = akar.clientWidth,
      tinggi = KARTU.offsetTop;
    if (!w || !KARTU.offsetHeight) return;
    jangkar = letakPangkal();
    pusat = { x: jangkar.x, y: tinggi };
    panjang = tinggi - jangkar.y;
    batang = KARTU.offsetHeight * 0.62;
    regang = 1;
    lajuRegang = 0;
    sisa = 0;
    titik = Array.from({ length: RUAS + 1 }, (_, i) => {
      const y = jangkar.y + (panjang * i) / RUAS;
      return { x: jangkar.x, y, lx: jangkar.x, ly: y };
    });
    P = titik[RUAS];
    Q = { x: P.x, y: P.y + batang, lx: P.x, ly: P.y + batang };
    // berat kartu sedikit meregangkan tali; letak setelah tenang itulah letak aslinya
    for (let i = 0; i < 240; i++) maju();
    pusat = { x: P.x, y: P.y };
    gambar();
    diamnya = [BELAKANG, DEPAN].map((e) => e.getAttribute('d'));
  };

  // letak penunjuk dalam satuan kartu; kartu di hero diperkecil atau dibesarkan CSS
  const keLokal = (cx, cy) => {
    const r = akar.getBoundingClientRect(),
      f = r.width / akar.clientWidth || 1;
    return [(cx - r.left) / f, (cy - r.top) / f];
  };
  // pointer lebih jauh dari jangkauan: kartunya makin berat, tidak ikut terbang
  const seret = (cx, cy) => {
    if (!pegangan) return;
    const [x, y] = keLokal(cx, cy),
      dx = x - pegangan.ax,
      dy = y - pegangan.ay,
      d = Math.hypot(dx, dy) || 1,
      batas = Math.min(420, innerWidth * 0.6),
      s = (batas * (1 - Math.exp(-d / batas))) / d;
    pegangan.x = pegangan.ax + dx * s;
    pegangan.y = pegangan.ay + dy * s;
    bangunkan();
  };
  const pegang = (cx, cy) => {
    if (!P) return;
    const [x, y] = keLokal(cx, cy),
      ux = (Q.x - P.x) / batang,
      uy = (Q.y - P.y) / batang,
      dx = x - P.x,
      dy = y - P.y;
    pegangan = { x, y, ax: x, ay: y, v: dx * ux + dy * uy, u: -dx * uy + dy * ux };
    akar.classList.add('dipegang');
    bangunkan();
  };
  // dorongan kecil ke samping, px per langkah
  const sentil = (v) => {
    if (!P || pegangan || tenang) return;
    Q.lx -= v;
    bangunkan();
  };

  const putus = new AbortController(),
    dengar = { signal: putus.signal };
  let awal, barusanDitarik, pernahDitarik;
  KARTU.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button || awal) return;
      barusanDitarik = false;
      awal = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    dengar,
  );
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId !== awal?.id) return;
      if (!awal.jalan) {
        if (Math.hypot(e.clientX - awal.x, e.clientY - awal.y) < GESER_MULAI) return;
        awal.jalan = barusanDitarik = pernahDitarik = true;
        KARTU.setPointerCapture?.(e.pointerId);
        pegang(awal.x, awal.y);
      }
      seret(e.clientX, e.clientY);
    },
    dengar,
  );
  const usai = (e) => {
    if (e.pointerId !== awal?.id) return;
    if (awal.jalan) lepas();
    awal = null;
  };
  addEventListener('pointerup', usai, dengar);
  addEventListener('pointercancel', usai, dengar);
  // melepas kartu di atas ikon sosial tidak boleh membuka tautannya
  KARTU.addEventListener(
    'click',
    (e) => {
      if (!barusanDitarik) return;
      barusanDitarik = false;
      e.preventDefault();
      e.stopPropagation();
    },
    { signal: putus.signal, capture: true },
  );
  // tersenggol tirai hero yang terangkat (hero/transisi.js)
  KARTU.addEventListener('dorong', (e) => sentil(e.detail), dengar);
  KARTU.addEventListener('dragstart', (e) => e.preventDefault(), dengar);

  // halaman digulir: kartunya ikut goyang sedikit
  let y0 = scrollY,
    arah = 1;
  addEventListener(
    'scroll',
    () => {
      const dy = scrollY - y0;
      y0 = scrollY;
      if (tampak && Math.abs(dy) > 14 && !pegangan) sentil((arah = -arah) * Math.min(1.1, Math.abs(dy) / 50));
    },
    { passive: true, signal: putus.signal },
  );
  const pengamat = new ResizeObserver(ukur),
    mata = new IntersectionObserver(([e]) => {
      tampak = e.isIntersecting;
      if (tampak) bangunkan();
      else lepas();
    });
  diam = 0;
  ukur();
  pengamat.observe(akar);
  mata.observe(akar);

  return {
    pernah: () => !!pernahDitarik, // pengunjung sudah pernah menariknya sendiri
    pegang,
    seret,
    lepas,
    sentil,
    pindahPangkal,
    bentukDiam: () => diamnya,
    copot() {
      putus.abort();
      pengamat.disconnect();
      mata.disconnect();
      cancelAnimationFrame(raf);
      raf = 0;
      tampak = false;
      KARTU.style.removeProperty('transform');
    },
  };
}
