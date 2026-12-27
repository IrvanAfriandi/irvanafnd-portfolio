// Tali lanyard yang melanjutkan perjalanan di Work Experience: turun dari atas bagian, lalu berkelok dari satu gantungan
// (lencana atau foto) ke gantungan berikutnya. Bentuknya dihitung dari letak gantungannya, dan kursor yang menariknya.
import { lamaGerak, modeHp } from '../hero/alat';

const TULISAN = 'IRVAN AFRIANDI';
const TEPI = 24; // ruang di sekeliling garisnya supaya tebal talinya tidak terpotong

/** Mengisi tiap svg.exp-tali di dalam daftar. Mengembalikan fungsi pelepas. */
export function pasangTali(daftar) {
  const butir = [...daftar.children].map((li, i) => {
    const svg = li.querySelector('.exp-tali');
    svg.innerHTML = `<path class="gelap"/><path class="terang" id="exp-tali-${i}"/><text dy=".35em"><textPath href="#exp-tali-${i}" startOffset="18"></textPath></text>`;
    return { li, svg, gantung: li.querySelector('.exp-gantung') };
  });
  const ukur = () => {
    const hp = modeHp(),
      D = daftar.getBoundingClientRect(),
      // letak tanpa pengaruh ayunan atau kursor yang sedang membawanya
      letak = ({ li, gantung: g }) => {
        const r = li.getBoundingClientRect();
        return {
          x: r.left - D.left + g.offsetLeft,
          y: r.top - D.top + g.offsetTop,
          w: g.offsetWidth,
          h: g.offsetHeight,
          atas: r.top - D.top,
        };
      };
    if (!D.width) return;
    const L = butir.map(letak);
    butir.forEach(({ svg }, i) => {
      const b = L[i],
        a = L[i - 1],
        bx = b.x + b.w / 2,
        by = b.y - 4;
      let x0, y0, belok;
      if (!a) {
        // ruas pertama turun dari atas layar, melewati ruang kosong sebelum bagian ini; di HP lewat tepi kiri supaya tidak menimpa judul
        x0 = hp ? 9 : bx;
        y0 = daftar.closest('section').getBoundingClientRect().top - D.top - innerHeight * 0.65;
        belok = by - (hp ? 64 : 120);
      } else {
        x0 = hp ? 9 : a.x + a.w / 2;
        y0 = a.y + a.h - 24;
        belok = hp ? by - 78 : Math.max(y0, b.atas - 150);
      }
      const lengkung = (by - belok) * (hp ? 0.75 : 0.62),
        d = `M${x0} ${y0}V${belok}C${x0} ${belok + lengkung} ${bx} ${by - lengkung} ${bx} ${by}`,
        kiri = Math.min(x0, bx) - TEPI,
        lebar = Math.abs(bx - x0) + TEPI * 2,
        tinggi = by - y0 + TEPI * 2;
      svg.setAttribute('viewBox', `${kiri} ${y0 - TEPI} ${lebar} ${tinggi}`);
      Object.assign(svg.style, {
        left: `${kiri - (butir[i].li.getBoundingClientRect().left - D.left)}px`,
        top: `${y0 - TEPI - b.atas}px`,
        width: `${lebar}px`,
        height: `${tinggi}px`,
      });
      svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
      tulis(svg, 1);
    });
  };
  const pengamat = new ResizeObserver(ukur);
  pengamat.observe(daftar);
  butir.forEach(({ gantung }) => pengamat.observe(gantung));
  document.fonts?.ready.then(ukur);
  ukur();
  return () => pengamat.disconnect();
}

// tulisan di tali hanya sampai bagian yang sudah tertarik
function tulis(svg, q) {
  const isi = svg.querySelector('textPath'),
    panjang = svg.querySelector('.terang').getTotalLength(),
    banyak = Math.max(0, Math.floor((panjang * q - 34) / 104)),
    teks = Array(banyak).fill(TULISAN).join('\u2003\u2003');
  if (isi.textContent !== teks) isi.textContent = teks;
}

/** Langkah untuk gulir/bangun.js: kursor menarik ujung talinya sampai ke tempat gantungannya. */
export const tarikTali = (svg, opsi = {}) => {
  const atur = (q) => {
    const garis = svg.querySelectorAll('path'),
      L = garis[0].getTotalLength();
    garis.forEach((g) => {
      g.style.strokeDasharray = `${L} ${L + 40}`;
      g.style.strokeDashoffset = L * (1 - q);
    });
    tulis(svg, q);
  };
  const jalan = async (k, alat, dari, ke) => {
    const r = alat.ukur(svg),
      v = svg.viewBox.baseVal,
      garis = svg.querySelector('.terang'),
      L = garis.getTotalLength(),
      titik = (q) => {
        const t = garis.getPointAtLength(L * q);
        return [r.x + t.x - v.x, r.y + t.y - v.y];
      };
    // bagian atas talinya sudah lewat dari layar: kursornya mulai dari tepi atas layar saja
    let awal = dari;
    const atas = -alat.lapis.getBoundingClientRect().top + 40;
    while (dari < ke && awal < 0.8 && titik(awal)[1] < atas) awal += 0.02;
    if (dari < ke) atur(awal);
    await k.ayun(...titik(awal), 0.1);
    if (dari < ke) {
      svg.classList.add('kb-gerak');
      svg.classList.remove('kb-tunggu');
    }
    await k.klik();
    const tarik = (m) => {
      const q = awal + (ke - awal) * (m < 0.5 ? 2 * m * m : 1 - (2 - 2 * m) ** 2 / 2);
      atur(q);
      [k.ax, k.ay] = titik(Math.max(0, Math.min(1, q)));
      k.taruh(k.ax, k.ay, 0.5);
    };
    await alat.A.anim(lamaGerak(L * Math.abs(ke - awal)), tarik, true);
  };
  return {
    target: svg ? [svg] : [],
    tim: 1,
    ...opsi,
    akhir() {
      svg.querySelectorAll('path').forEach((p) => p.removeAttribute('style'));
      tulis(svg, 1);
    },
    main: ([k], alat) => jalan(k, alat, 0, 1),
    hapus: ([k], alat) => jalan(k, alat, 1, 0),
  };
};
