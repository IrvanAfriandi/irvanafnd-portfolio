// Lingkaran di bilah atas hero: satu untuk tiap kursor, menyala selama kursor itu ada di hero.
// Kursor yang belum punya lingkaran menempati lingkaran yang sedang menganggur.
import { IRVAN, JAVASCRIPT, KURSOR_USIL, LARAVEL, POWER_BI, REACT, modeHp } from './alat';

const SEMUA = [IRVAN, ...KURSOR_USIL];
const singkat = (n) =>
  (n.includes(' ') ? n.split(' ').map((k) => k[0]) : [n[0], n[1].toLowerCase()]).join('');

export function buatBilah(studio, opsi) {
  const H = studio.querySelector('.hs'),
    TIM = studio.querySelector('.bilah-tim'),
    STATUS = studio.querySelector('.bilah-status'),
    awal = [IRVAN, REACT, LARAVEL, POWER_BI, JAVASCRIPT].slice(0, modeHp() ? 3 : 5);
  const isi = (el, [nama, bg, warna]) => {
    el.dataset.nama = nama;
    el.textContent = singkat(nama);
    el.style.cssText = `--bg:${bg};color:${warna}`;
  };
  TIM.replaceChildren(
    ...awal.map((s) => {
      const el = document.createElement('i');
      isi(el, s);
      return el;
    }),
  );
  const lingkaran = [...TIM.children],
    kamu = studio.querySelector('.bilah-kamu');
  const perbarui = () => {
    const sibuk = new Set([...H.querySelectorAll('.cur[data-siapa]')].map((e) => e.dataset.siapa));
    sibuk.forEach((nama) => {
      if (lingkaran.some((l) => l.dataset.nama === nama)) return;
      const kosong = lingkaran.findLast((l) => !sibuk.has(l.dataset.nama)),
        s = SEMUA.find((x) => x[0] === nama);
      if (!kosong || !s) return;
      isi(kosong, s);
      kosong.animate({ scale: [0.4, 1.15, 1] }, { duration: 320, easing: 'ease-out' });
    });
    lingkaran.forEach((l) => l.classList.toggle('nyala', sibuk.has(l.dataset.nama)));
  };
  const pengamat = new MutationObserver(perbarui);
  pengamat.observe(H, { childList: true });
  H.addEventListener('pointerenter', () => kamu.classList.add('nyala'), opsi);
  H.addEventListener('pointerleave', () => kamu.classList.remove('nyala'), opsi);
  opsi.signal.addEventListener('abort', () => pengamat.disconnect());
  return {
    status: (jalan) => {
      STATUS.textContent = jalan ? 'sedang diedit' : 'dijeda';
      STATUS.classList.toggle('diam', !jalan);
    },
  };
}
