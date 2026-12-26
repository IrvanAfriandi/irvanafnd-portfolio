// Selama halaman belum disentuh, isi yang menunggu dibuat kursor tetap terlihat (lihat gulir/gulir.css).
// Google membaca halaman tanpa menggulir atau mengeklik, jadi tanpa ini yang ia lihat hanya hero.
// Pengunjung tidak melihat bedanya: isi itu ada di bawah layar, dan disembunyikan begitu mereka mulai bergerak.
const PEMICU = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'pointermove', 'keydown'];
const KELAS = 'belum-disentuh';
const akar = document.documentElement;
const antre = new Set();

const mulai = () => {
  PEMICU.forEach((n) => removeEventListener(n, mulai, true));
  akar.classList.remove(KELAS);
  antre.forEach((f) => f());
  antre.clear();
};

// tautan langsung ke satu bagian sudah berarti ada pengunjung di sana
if (!location.hash) {
  akar.classList.add(KELAS);
  PEMICU.forEach((n) => addEventListener(n, mulai, { capture: true, passive: true }));
}

/** Menjalankan f begitu halaman disentuh, atau sekarang juga kalau sudah. */
export const setelahDisentuh = (f) => {
  if (akar.classList.contains(KELAS)) antre.add(f);
  else f();
};
