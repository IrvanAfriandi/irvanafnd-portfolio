// Bilah tipis di atas hero dibangun kursor di akhir intro, dan dibongkar saat intro diputar ulang.
import { JAVASCRIPT, PHP, TAILWIND, buatAlat, buatTamu } from './alat';
const HTML = document.documentElement;
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));

const bagian = () => {
  const shell = document.querySelector('.hero-studio .bilah');
  if (!shell) return null;
  const q = (s) => shell.querySelector(s);
  return {
    shell,
    bingkai: shell,
    nama: q('.bilah-nama'),
    menu: q('.bilah-tim'),
    tombol: q('.bilah-kamu'),
    status: q('.bilah-status'),
    alat: q('.bilah-alat'),
  };
};
// lapisan sendiri di atas bilah, karena kursor hero terpotong di tepi panggungnya
const siapkan = (aktif) => {
  const lapis = document.createElement('div');
  lapis.className = 'kb-lapis nav-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  document.body.append(lapis);
  const A = buatAlat(lapis, aktif),
    ukur = (e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height, cy: r.top + r.height / 2 };
    };
  return { lapis, ukur, tamu: (...a) => buatTamu(A, lapis, ...a) };
};
// Bilah kembali ke tampilan biasanya saat itu juga, tanpa animasi masuk.
export function rapikanBilah(sembunyi = false) {
  document.querySelectorAll('.nav-lapis').forEach((e) => e.remove());
  if (!HTML.classList.contains('nav-dibangun')) return;
  const n = bagian();
  HTML.classList.remove('nav-dibangun');
  if (!n) return;
  n.shell.style.transition = 'none';
  if (!sembunyi) HTML.classList.remove('hero-intro');
  [n.bingkai, n.nama, n.menu, n.tombol, n.status, n.alat].forEach((e) =>
    ['clip-path', 'translate', 'visibility'].forEach((s) => e.style.removeProperty(s)),
  );
  void n.shell.offsetWidth;
  n.shell.style.transition = '';
}
// dipanggil tepat sebelum intro ulang dimulai, supaya bilahnya tidak langsung menghilang
export const tahanBilah = () => HTML.classList.add('nav-dibangun');

const bukaBingkai = (n, r, kiri, kanan) => {
  const a = jepit(kiri - r.x, 0, r.w),
    c = jepit(r.x + r.w - kanan, 0, r.w);
  n.bingkai.style.clipPath = `inset(0 ${c}px 0 ${a}px)`;
};
const bukaKe = (e, r, x) => {
  e.style.clipPath = `inset(-4px ${jepit(r.x + r.w - x, -4, r.w + 4)}px -4px -4px)`;
};

export async function bangunBilah(aktif) {
  const n = bagian();
  if (!n) return;
  [n.nama, n.menu, n.tombol, n.status, n.alat].forEach((e) => (e.style.visibility = 'hidden'));
  n.bingkai.style.clipPath = 'inset(0 50%)';
  HTML.classList.add('nav-dibangun');
  const { ukur, tamu } = siapkan(aktif),
    r = ukur(n.bingkai),
    cx = r.x + r.w / 2,
    js = tamu(...JAVASCRIPT, cx - 160, -50),
    tw = tamu(...TAILWIND, cx + 160, -50),
    tarik = () => bukaBingkai(n, r, js.x, tw.x);
  // dua kursor menarik bingkainya dari tengah
  await Promise.all([js.ayun(cx - 12, r.cy, 420, 0.12), tw.ayun(cx + 12, r.cy, 420, -0.12)]);
  await Promise.all([js.klik(), tw.klik()]);
  tarik();
  await Promise.all([js.ayun(r.x, r.cy, 560, 0.02, tarik), tw.ayun(r.x + r.w, r.cy, 560, 0.02)]);
  n.bingkai.style.removeProperty('clip-path');
  await Promise.all([
    // JavaScript mengetik nama
    (async () => {
      const q = ukur(n.nama),
        y = q.y + q.h * 0.7;
      await js.ayun(q.x, y, 260, 0.1);
      bukaKe(n.nama, q, q.x);
      n.nama.style.visibility = '';
      await js.ayun(q.x + q.w + 4, y, 460, 0, () => bukaKe(n.nama, q, js.x));
      n.status.style.visibility = '';
      n.status.animate({ opacity: [0, 1] }, 260);
      n.alat.style.visibility = '';
      n.alat.animate({ opacity: [0, 1], scale: [0.7, 1] }, { duration: 320, easing: 'ease-out' });
      await js.pulang(q.x + q.w + 60, -60);
    })(),
    // Tailwind membawa masuk tanda "Kamu"
    (async () => {
      const q = ukur(n.tombol),
        x = q.x + q.w / 2,
        y = q.cy,
        ikut = () => (n.tombol.style.translate = `${tw.x - x}px ${tw.y - y}px`);
      await tw.ayun(x + 30, y + 120, 300, 0.12);
      ikut();
      n.tombol.style.visibility = '';
      n.tombol.animate({ opacity: [0, 1] }, 140);
      await tw.ayun(x, y, 480, -0.12, ikut);
      n.tombol.style.removeProperty('translate');
      await tw.klik();
      await tw.pulang(x + 40, -60);
    })(),
    // PHP memasang lingkaran kursor satu per satu
    (async () => {
      const q = ukur(n.menu),
        tautan = [...n.menu.children].map((e) => ({ e, x: ukur(e).x + ukur(e).w / 2 })),
        php = tamu(...PHP, q.x - 60, q.y + 170);
      await php.ayun(q.x, q.cy + 8, 300, 0.12);
      bukaKe(n.menu, q, q.x);
      n.menu.style.visibility = '';
      await php.ayun(q.x + q.w, q.cy + 8, 760, 0.01, () => {
        bukaKe(n.menu, q, php.x);
        tautan.forEach((t) => {
          if (t.kena || php.x < t.x) return;
          t.kena = true;
          t.e.animate({ scale: [0.8, 1.1, 1] }, { duration: 260, easing: 'ease-out' });
        });
      });
      await php.pulang(q.x + q.w + 50, -60);
    })(),
  ]);
}

export async function bongkarBilah(aktif) {
  const n = bagian();
  if (!n) return;
  const { ukur, tamu } = siapkan(aktif),
    r = ukur(n.bingkai),
    cx = r.x + r.w / 2,
    js = tamu(...JAVASCRIPT, r.x + 160, -50),
    tw = tamu(...TAILWIND, r.x + r.w - 160, -50);
  await Promise.all([
    (async () => {
      const q = ukur(n.nama),
        y = q.y + q.h * 0.7;
      await js.ayun(q.x + q.w + 4, y, 420, 0.12);
      await js.ayun(q.x, y, 420, 0, () => bukaKe(n.nama, q, js.x));
      n.nama.style.visibility = 'hidden';
      n.status.style.visibility = 'hidden';
      n.alat.style.visibility = 'hidden';
      await js.ayun(r.x, r.cy, 200, 0.1);
    })(),
    (async () => {
      const q = ukur(n.tombol),
        x = q.x + q.w / 2,
        y = q.cy;
      await tw.ayun(x, y, 440, -0.12);
      await tw.klik();
      await tw.ayun(x + 20, -60, 360, 0.1, () => {
        n.tombol.style.translate = `${tw.x - x}px ${tw.y - y}px`;
      });
      n.tombol.style.visibility = 'hidden';
      await tw.ayun(r.x + r.w, r.cy, 280, 0.1);
    })(),
    (async () => {
      const q = ukur(n.menu),
        php = tamu(...PHP, q.x + q.w + 60, q.y + 150);
      await php.ayun(q.x + q.w, q.cy + 8, 420, 0.12);
      await php.ayun(q.x, q.cy + 8, 620, 0.01, () => bukaKe(n.menu, q, php.x));
      n.menu.style.visibility = 'hidden';
      php.pulang(q.x - 50, q.y + 170).catch(() => {});
    })(),
  ]);
  const tutup = () => bukaBingkai(n, r, js.x, tw.x);
  await Promise.all([js.ayun(cx, r.cy, 480, 0.02, tutup), tw.ayun(cx, r.cy, 480, 0.02)]);
  n.bingkai.style.visibility = 'hidden';
  await Promise.all([js.pulang(cx - 140, -60), tw.pulang(cx + 140, -60)]);
  rapikanBilah(true);
}
