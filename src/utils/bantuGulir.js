// Bantuan gulir: begitu gulirannya berhenti di tengah adegan, sisanya diteruskan pelan ke titik yang utuh.
// Dipakai di perpindahan hero ke About (hero/transisi.js) dan di My Projects (karya/lembar.js).
// Tidak pernah menahan: rodanya diputar atau layarnya disentuh, bantuannya langsung lepas. Arahnya selalu searah guliran
// terakhir; satu-satunya yang mundur hanya koreksi kecil di ujungnya, dan itu paling banyak sekali.
import { lipatan } from './lipatan';
import { sedangMelompat } from './scrollToSection';

const DIAM = 170, // ms tanpa guliran sebelum dibantu
  BALIK = 48, // px; jari sering sedikit berbalik di ujung usapannya, dan itu belum berarti ganti arah
  SELAYAR = 1500; // ms untuk satu tinggi layar, supaya kursor di adegannya setempo dengan kursor lain
let dibantu = 0;
/** Halaman sedang digerakkan bantuannya, bukan oleh pengunjung. */
export const sedangDibantu = () => performance.now() - dibantu < 120;
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * letak: () => posisi gulir sekarang, dalam tinggi layar sejak panggungnya menempel
 * layar: () => tinggi layarnya (piksel)
 * saatMulai: dipanggil tepat sebelum halamannya digerakkan
 * tuju : (t, arah, sudahMundur) => titik yang utuh, atau null kalau dibiarkan saja
 */
export function buatBantuGulir({ letak, layar, tuju, saatMulai }) {
  const putus = new AbortController(),
    opsi = { signal: putus.signal, passive: true, capture: true };
  let raf = 0,
    tunggu = 0,
    yLalu = scrollY,
    arah = 0,
    puncak = scrollY, // titik terjauh ke arah itu
    baru = true, // gerakan berikutnya menentukan arahnya sendiri
    ditekan = false,
    mundur = false;
  const lepas = () => {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    baru = true;
  };
  const jalan = (ke) => {
    const dari = scrollY,
      jarak = (ke - letak()) * layar(),
      lama = jepit(420 + (Math.abs(jarak) / layar()) * SELAYAR, 420, 3600),
      t0 = performance.now();
    if (Math.abs(jarak) < 2) return;
    lepas();
    saatMulai?.();
    const maju = (n) => {
      dibantu = performance.now();
      const q = jepit((n - t0) / lama, 0, 1);
      scrollTo({ top: dari + jarak * (0.5 - Math.cos(Math.PI * q) / 2), behavior: 'instant' });
      raf = q < 1 ? requestAnimationFrame(maju) : 0;
      if (!raf) tunda(); // sudah sampai: periksa() mencatat bahwa posisinya utuh
    };
    raf = requestAnimationFrame(maju);
  };
  const terkunci = () =>
    lipatan.jalan ||
    sedangMelompat() ||
    document.body.classList.contains('karya-modal-open') ||
    document.documentElement.style.overflow === 'hidden';
  const periksa = () => {
    if (raf || ditekan || !arah || terkunci()) return;
    baru = true;
    const t = letak(),
      ke = tuju(t, arah, mundur);
    if (ke === null) return;
    if ((ke - t) * arah < 0) mundur = true;
    jalan(ke);
  };
  const tunda = () => {
    clearTimeout(tunggu);
    tunggu = setTimeout(periksa, DIAM);
  };
  addEventListener(
    'scroll',
    () => {
      const y = scrollY,
        dy = y - yLalu;
      yLalu = y;
      if (raf || lipatan.jalan) return; // halamannya digerakkan dari tempat lain, bukan oleh pengunjung
      if (Math.abs(dy) > 0.5) {
        if (baru || (puncak - y) * arah > BALIK) arah = Math.sign(dy);
        if (baru || (y - puncak) * arah > 0) puncak = y;
        baru = false;
      }
      tunda();
    },
    opsi,
  );
  // pengunjung memegang kendali lagi
  const tekan = () => {
    ditekan = true;
    lepas();
    baru = true;
  };
  const angkat = (e) => {
    if (e.touches?.length) return;
    ditekan = false;
    tunda();
  };
  addEventListener('wheel', lepas, opsi);
  addEventListener('keydown', lepas, opsi);
  addEventListener('touchstart', tekan, opsi);
  addEventListener('touchend', angkat, opsi);
  addEventListener('touchcancel', angkat, opsi);
  // geseran batang gulir dengan mouse
  addEventListener('mousedown', tekan, opsi);
  addEventListener('mouseup', angkat, opsi);
  return {
    // proyeknya digeser saat posisinya belum pas: dirapikan sekalian
    ke: (t) => !terkunci() && jalan(t),
    // sudah masuk lagi ke tempat yang utuh: koreksi mundurnya boleh dipakai lagi
    utuh: () => (mundur = false),
    buang: () => {
      putus.abort();
      clearTimeout(tunggu);
      lepas();
    },
  };
}
