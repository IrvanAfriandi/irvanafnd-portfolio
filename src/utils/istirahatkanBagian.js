// Khusus HP: bagian yang jauh dari layar tidak ikut digambar, supaya hero dan transisinya tidak rebutan tenaga dengan
// kartu dan hiasan di bawah. Tingginya dikunci sesuai aslinya, jadi posisi gulir tidak bergeser,
// dan isinya tetap terbaca pembaca layar (content-visibility: auto).
import { LAYAR_HP } from '../components/hero/alat';

export function istirahatkanBagian() {
  if (!CSS.supports('content-visibility', 'auto')) return () => {};
  const media = matchMedia(LAYAR_HP),
    bagian = [...document.querySelectorAll('main > section:not(#beranda, #biodata), footer')];
  let mata,
    tunggu,
    lebar = innerWidth;
  const bangunkan = (e) => {
    e.style.contentVisibility = e.style.containIntrinsicSize = '';
  };
  const tidurkan = (e) => {
    if (e.style.contentVisibility) return;
    const g = getComputedStyle(e),
      tepi = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce(
        (n, k) => n + parseFloat(g[k]),
        0,
      );
    e.style.containIntrinsicSize = `none ${e.getBoundingClientRect().height - tepi}px`;
    e.style.contentVisibility = 'auto';
  };
  const mulai = () => {
    mata?.disconnect();
    bagian.forEach(bangunkan);
    if (!media.matches) return;
    // dibangunkan satu setengah layar sebelum terlihat
    mata = new IntersectionObserver(
      (daftar) => daftar.forEach((e) => (e.isIntersecting ? bangunkan : tidurkan)(e.target)),
      { rootMargin: '150% 0px' },
    );
    bagian.forEach((e) => mata.observe(e));
  };
  const jadwalkan = (ms) => {
    clearTimeout(tunggu);
    tunggu = setTimeout(mulai, ms);
  };
  const ubah = () => {
    if (innerWidth === lebar) return; // hanya bilah alamat yang bergeser
    lebar = innerWidth;
    mata?.disconnect();
    bagian.forEach(bangunkan);
    jadwalkan(600);
  };
  const siap = () => document.fonts.ready.then(() => jadwalkan(400));
  if (document.readyState === 'complete') siap();
  else addEventListener('load', siap, { once: true });
  addEventListener('resize', ubah, { passive: true });
  return () => {
    clearTimeout(tunggu);
    mata?.disconnect();
    bagian.forEach(bangunkan);
    removeEventListener('load', siap);
    removeEventListener('resize', ubah);
  };
}
