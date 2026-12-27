// Bilah tipis di atas hero dibangun kursor di akhir intro, dan dibongkar saat intro diputar ulang.
// Tiap bagiannya (nama, status, tombol, lingkaran) dikerjakan satu kursor; lingkaran milik kursornya sendiri kalau ada.
import {
  COPILOT,
  CURSOR,
  DEEPSEEK,
  GEMINI,
  GROK,
  PERPLEXITY,
  POWER_BI,
  SEMUA_KURSOR,
  buatAlat,
  buatTamu,
} from './alat';
const HTML = document.documentElement;
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));

const bagian = () => {
  const shell = document.querySelector('.hero-studio .bilah');
  if (!shell) return null;
  const q = (s) => shell.querySelector(s);
  const ada = (e) => e?.offsetWidth;
  return {
    shell,
    // tulisan diketik di tempat, benda kecil dibawa dari luar layar
    tulisan: [
      [q('.bilah-nama'), COPILOT],
      [q('.bilah-status'), POWER_BI],
    ].filter(([e]) => ada(e)),
    benda: [
      ...[...shell.querySelectorAll('.bilah-tim i')].map((e) => [
        e,
        SEMUA_KURSOR.find((k) => k[0] === e.dataset.nama) || GROK,
      ]),
      ...[...shell.querySelectorAll('.bilah-alat button')].map((e, i) => [e, [CURSOR, DEEPSEEK][i] || GROK]),
      [q('.bilah-kamu'), PERPLEXITY],
    ].filter(([e]) => ada(e)),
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
  const tamu = (siapa, x, y, kecil) => {
    const o = buatTamu(A, lapis, ...siapa, x, y);
    o.el.classList.toggle('pembawa', !!kecil); // label kecil, karena bendanya berdekatan
    return o;
  };
  return { ukur, tamu };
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
  [n.shell, ...[...n.tulisan, ...n.benda].map(([e]) => e)].forEach((e) =>
    ['clip-path', 'translate', 'visibility'].forEach((s) => e.style.removeProperty(s)),
  );
  void n.shell.offsetWidth;
  n.shell.style.transition = '';
}
// dipanggil tepat sebelum intro ulang dimulai, supaya bilahnya tidak langsung menghilang
export const tahanBilah = () => HTML.classList.add('nav-dibangun');

const bukaBingkai = (n, r, x) => {
  n.shell.style.clipPath = `inset(-200px ${jepit(r.x + r.w - x, 0, r.w)}px 0 0)`;
};
const bukaKe = (e, r, x) => {
  e.style.clipPath = `inset(-4px ${jepit(r.x + r.w - x, -4, r.w + 4)}px -4px -4px)`;
};
const JEDA = [130, 30, 210, 80, 270, 160, 0, 240]; // mulainya tidak serempak

export async function bangunBilah(aktif) {
  const n = bagian();
  if (!n) return;
  [...n.tulisan, ...n.benda].forEach(([e]) => (e.style.visibility = 'hidden'));
  n.shell.style.clipPath = 'inset(-200px 100% 0 0)';
  HTML.classList.add('nav-dibangun');
  const { ukur, tamu } = siapkan(aktif),
    r = ukur(n.shell),
    b = tamu(GEMINI, r.x + 30, -50);
  // satu kursor menarik bingkainya dari kiri ke kanan; yang lain mulai begitu bingkainya sudah lewat di tempatnya
  const bingkai = async () => {
    await b.ayun(r.x + 4, r.y + r.h - 6, 0.12);
    await b.klik();
    await b.ayun(r.x + r.w - 6, r.y + r.h - 6, 0.02, () => bukaBingkai(n, r, b.x));
    n.shell.style.removeProperty('clip-path');
    await b.pulang(b.ax, b.ay);
  };
  const menunggu = async (k, q) => {
    while (n.shell.style.clipPath && b.x < q.x + q.w + 16) await k.diam(30);
  };
  await Promise.all([
    bingkai(),
    ...n.tulisan.map(async ([e, siapa], i) => {
      const q = ukur(e),
        y = q.y + q.h * 0.7,
        k = tamu(siapa, q.x + 40, -50);
      await menunggu(k, q);
      await k.diam(i * 100);
      await k.ayun(q.x, y, 0.1);
      bukaKe(e, q, q.x);
      e.style.visibility = '';
      await k.ayun(q.x + q.w + 4, y, 0, () => bukaKe(e, q, k.x));
      await k.pulang(k.ax, k.ay);
    }),
    ...n.benda.map(async ([e, siapa], i) => {
      const q = ukur(e),
        [x, y] = [q.x + q.w * 0.6, q.y + q.h * 0.7],
        k = tamu(siapa, x + (i % 2 ? 50 : -50), -50, true),
        ikut = () => (e.style.translate = `${k.x - x}px ${k.y - y}px`);
      await menunggu(k, q);
      await k.diam(JEDA[i % 8]);
      ikut();
      e.style.visibility = '';
      await k.ayun(x, y, i % 2 ? 0.1 : -0.1, ikut);
      e.style.removeProperty('translate');
      await k.klik();
      await k.pulang(k.ax, k.ay);
    }),
  ]);
}

export async function bongkarBilah(aktif) {
  const n = bagian();
  if (!n) return;
  const { ukur, tamu } = siapkan(aktif),
    r = ukur(n.shell);
  await Promise.all([
    ...n.tulisan.map(async ([e, siapa], i) => {
      const q = ukur(e),
        y = q.y + q.h * 0.7,
        k = tamu(siapa, q.x + q.w, -50);
      await k.diam(i * 160);
      await k.ayun(q.x + q.w + 4, y, 0.12);
      await k.ayun(q.x, y, 0, () => bukaKe(e, q, k.x));
      e.style.visibility = 'hidden';
      await k.pulang(k.ax, k.ay);
    }),
    ...n.benda.map(async ([e, siapa], i) => {
      const q = ukur(e),
        [x, y] = [q.x + q.w * 0.6, q.y + q.h * 0.7],
        k = tamu(siapa, x + (i % 2 ? 50 : -50), -50, true);
      await k.diam(JEDA[i % 8]);
      await k.ayun(x, y, 0.12);
      await k.klik();
      await k.ayun(x + 20, -60, 0.1, () => (e.style.translate = `${k.x - x}px ${k.y - y}px`));
      e.style.visibility = 'hidden';
      k.el.remove();
    }),
  ]);
  const b = tamu(GEMINI, r.x + r.w - 30, -50);
  await b.ayun(r.x + r.w - 6, r.y + r.h - 6, 0.1);
  await b.ayun(r.x, r.y + r.h - 6, 0.02, () => bukaBingkai(n, r, b.x));
  n.shell.style.visibility = 'hidden';
  await b.pulang(b.ax, b.ay);
  rapikanBilah(true);
}
