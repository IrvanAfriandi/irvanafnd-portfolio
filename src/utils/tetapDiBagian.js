// Saat ukuran jendela berubah, tinggi tiap bagian ikut berubah. Halaman digulir ulang supaya pengunjung tetap di bagian
// yang sedang dilihatnya, bukan terlempar ke tengah tirai atau kembali ke hero.
import { sedangMelompat } from './scrollToSection';

const BAGIAN = ['biodata', 'work-experience', 'project', 'certificates', 'contact'];
const MEMULIHKAN = 700; // ms; geseran sesudah ukuran berubah datang dari peramban, bukan dari pengunjung

const awal = (e) => e.awal?.() ?? e.getBoundingClientRect().top + scrollY;

export function tetapDiBagian() {
  let jejak = null, // { e: bagian, q: sudah berapa jauh di dalamnya }
    lebar = innerWidth,
    sampai = 0,
    timer = [];

  // batas satu bagian: dari awalnya sampai awal bagian berikutnya
  const batas = (i) => {
    const e = document.getElementById(BAGIAN[i]),
      lanjut = document.getElementById(BAGIAN[i + 1]);
    if (!e) return null;
    const a = awal(e);
    return [a, lanjut ? awal(lanjut) : Math.max(a + 1, document.documentElement.scrollHeight - innerHeight)];
  };
  const catat = () => {
    if (performance.now() < sampai) return;
    jejak = null;
    for (let i = BAGIAN.length - 1; i >= 0; i--) {
      const b = batas(i);
      if (!b || scrollY < b[0] - 2) continue;
      jejak = { i, q: Math.min(1, (scrollY - b[0]) / (b[1] - b[0])) };
      return;
    }
  };
  const pulihkan = () => {
    const b = jejak && !sedangMelompat() && batas(jejak.i);
    if (!b) return;
    const y = b[0] + (b[1] - b[0]) * Math.max(0, jejak.q);
    if (Math.abs(y - scrollY) > 2) scrollTo({ top: y, behavior: 'instant' });
  };
  const berubah = () => {
    // di HP, bilah alamat yang muncul dan hilang bukan perubahan ukuran
    if (innerWidth === lebar && matchMedia('(pointer: coarse)').matches) return;
    lebar = innerWidth;
    sampai = performance.now() + MEMULIHKAN;
    timer.forEach(clearTimeout);
    timer = [60, 260, 600].map((ms) => setTimeout(pulihkan, ms));
  };
  // pengunjung menggulir sendiri: jangan ditarik kembali
  const batal = () => {
    timer.forEach(clearTimeout);
    sampai = 0;
  };
  let tunggu = 0;
  const saatGulir = () => {
    tunggu ||= setTimeout(() => {
      tunggu = 0;
      catat();
    }, 120);
  };

  addEventListener('scroll', saatGulir, { passive: true });
  addEventListener('resize', berubah);
  addEventListener('wheel', batal, { passive: true });
  addEventListener('touchstart', batal, { passive: true });
  return () => {
    batal();
    clearTimeout(tunggu);
    removeEventListener('scroll', saatGulir);
    removeEventListener('resize', berubah);
    removeEventListener('wheel', batal);
    removeEventListener('touchstart', batal);
  };
}
