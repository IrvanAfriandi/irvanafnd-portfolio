// Menahan gulir sebentar di awal bagian setelah sebuah transisi, supaya gulir yang terlalu kencang tidak kelewatan.
// Hanya saat turun, paling lama 2,6 detik, dan langsung lepas begitu pengunjung menggulir naik atau menggulir lagi dengan sengaja.
// Gulir jari tidak pernah dipotong dari sini, karena gambarnya jadi tersentak: di HP peramban sendiri yang menghentikan
// luncurannya di awal About (scroll-snap, .titik-mendarat di LandingPage.css).
import { sedangDibantu } from '../../utils/bantuGulir';
import { sedangMelompat } from '../../utils/scrollToSection';

const PALING_LAMA = 2600,
  CUKUP = 1200, // kalau rodanya memang terus diputar
  SEBENTAR = 260, // paling cepat dilepas
  TENANG = 200; // jeda antar putaran roda yang dianggap sudah berhenti
const HTML = document.documentElement;
const titik = new Set();
let tahan = null,
  y0 = 0,
  masukan = { jenis: '', t: 0 },
  sisa = { dy: 0, t: 0 }, // ekor luncuran trackpad yang masih datang setelah dilepas
  putus;

const lepas = () => {
  if (!tahan) return;
  cancelAnimationFrame(tahan.raf);
  sisa = { dy: tahan.kecil, t: performance.now() };
  tahan = null;
  y0 = scrollY;
};
const jaga = () => {
  const t = performance.now(),
    lama = t - tahan.t0,
    tenang = t - tahan.roda > TENANG;
  const luncuran = tahan.jenis === 'wheel' && tahan.kini < tahan.awal * 0.6;
  if (tahan.p.siap()) tahan.siap ??= t;
  // rodanya terus diputar: dilepas sebentar setelah adegannya selesai, bukan di tengah-tengahnya
  const cukup = tahan.siap && lama > CUKUP && t - tahan.siap > (luncuran ? 1200 : 600);
  if (lama > PALING_LAMA || cukup || (lama > SEBENTAR && tenang && tahan.siap)) return lepas();
  tahan.raf = requestAnimationFrame(jaga);
};
const mulai = (p, y, dy = 0) => {
  const t = performance.now();
  tahan = { p, y, t0: t, roda: t, awal: dy, kini: dy, kecil: Infinity, jenis: masukan.jenis };
  scrollTo({ top: y, behavior: 'instant' });
  tahan.raf = requestAnimationFrame(jaga);
};
const dilewati = (dari, ke) => {
  for (const p of titik) {
    const y = Math.round(p.letak());
    if (dari < y - 1 && ke >= y) return [p, y];
  }
  return null;
};

const saatRoda = (e) => {
  if (e.ctrlKey) return;
  masukan = { jenis: 'wheel', t: performance.now() };
  const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
  if (tahan) {
    const lama = masukan.t - tahan.t0,
      // roda diputar lagi dengan sengaja, bukan sisa luncuran yang makin pelan
      sengaja = lama > 450 && tahan.p.siap() && dy > tahan.kecil * 1.7 + 6;
    if (dy < 0 || sengaja) return lepas();
    tahan.roda = masukan.t;
    tahan.kini = dy;
    tahan.awal ||= dy;
    tahan.kecil = Math.min(tahan.kecil, dy);
    return e.preventDefault();
  }
  if (dy > 0 && dy <= Math.min(sisa.dy, 24) && masukan.t - sisa.t < 250) {
    sisa.t = masukan.t;
    return e.preventDefault();
  }
  if (dy <= 0 || sedangMelompat() || HTML.style.overflow === 'hidden') return;
  const kena = dilewati(scrollY, scrollY + dy);
  if (!kena) return;
  e.preventDefault();
  mulai(...kena, dy);
};
const saatGulir = () => {
  const y = scrollY,
    dari = y0;
  y0 = y;
  if (tahan) {
    if (y > tahan.y + 1) scrollTo({ top: tahan.y, behavior: 'instant' });
    else if (y < tahan.y - 3) lepas();
    return;
  }
  // geseran batang gulir dan lompatan menu tidak ditahan
  if (
    y <= dari ||
    sedangMelompat() ||
    sedangDibantu() ||
    !masukan.jenis ||
    performance.now() - masukan.t > 1800
  )
    return;
  const kena = dilewati(dari, y);
  if (kena) mulai(...kena);
};
// Selama ada pendengar roda yang boleh membatalkan guliran, peramban menunggu halamannya selesai menggambar dulu di tiap
// putaran roda. Jadi yang itu hanya dipasang saat turun mendekati titiknya; di tempat lain, termasuk saat naik, gulirnya bebas.
let turun = true,
  menahan = false;
const aturPenahan = () => {
  const y = scrollY,
    perlu =
      !!tahan || (turun && [...titik].some((p) => ((d) => d > -4 && d < innerHeight * 1.3)(p.letak() - y)));
  if (perlu === menahan) return;
  menahan = perlu;
  if (perlu) addEventListener('wheel', saatRoda, { signal: putus.signal, passive: false });
  else removeEventListener('wheel', saatRoda);
};
const catatArah = (e) => {
  if (!e.deltaY || e.ctrlKey) return;
  if (!menahan) masukan = { jenis: 'wheel', t: performance.now() };
  turun = e.deltaY > 0;
  // roda naik tidak perlu menunggu apa pun lagi, mulai dari putaran berikutnya
  aturPenahan();
};
const catat = (jenis) => () => (masukan = { jenis, t: performance.now() });

/** p: { letak: () => posisi gulir, siap: () => adegannya sudah selesai } */
export function pasangMendarat(p) {
  if (!titik.size) {
    putus = new AbortController();
    const opsi = { signal: putus.signal, passive: true };
    y0 = scrollY;
    menahan = false;
    turun = true;
    addEventListener('wheel', catatArah, opsi);
    addEventListener('scroll', saatGulir, opsi);
    addEventListener('scroll', aturPenahan, opsi);
    // Berhentinya hanya untuk satu usapan turun yang jelas, dihitung dari tempat jarinya mulai menyentuh. Usapan baru, gerak
    // naik, atau gulir yang berbalik langsung membebaskannya, jadi gulir naik tidak pernah ditarik balik ke About.
    let jari = 0,
      mulaiJari = 0,
      yGulir = scrollY;
    const bebas = () => HTML.classList.remove('berhenti-di-about');
    const awalAbout = () => document.getElementById('biodata')?.awal?.() ?? 0;
    addEventListener(
      'touchstart',
      (e) => {
        jari = mulaiJari = e.touches[0].clientY;
        bebas();
        catat('')();
      },
      opsi,
    );
    addEventListener(
      'touchmove',
      (e) => {
        const y = e.touches[0].clientY;
        if (y > jari + 1) bebas();
        else if (mulaiJari - y > 24 && scrollY > 0 && scrollY < awalAbout() - 4)
          HTML.classList.add('berhenti-di-about');
        jari = y;
      },
      opsi,
    );
    addEventListener(
      'scroll',
      () => {
        if (scrollY >= awalAbout() - 1 || scrollY < yGulir - 1) bebas();
        yGulir = scrollY;
      },
      opsi,
    );
    addEventListener('pointerdown', (e) => e.pointerType === 'mouse' && catat('')(), opsi);
    addEventListener(
      'keydown',
      (e) => {
        if (tahan && performance.now() - tahan.t0 > SEBENTAR && !e.repeat) lepas();
        if ([' ', 'PageDown', 'ArrowDown'].includes(e.key)) catat('key')();
      },
      opsi,
    );
  }
  titik.add(p);
  return () => {
    if (tahan?.p === p) lepas();
    titik.delete(p);
    if (!titik.size) {
      putus.abort();
      HTML.classList.remove('berhenti-di-about');
    }
  };
}
