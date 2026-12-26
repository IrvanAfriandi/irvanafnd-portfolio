// Alat dasar animasi hero: penunggu, animasi per frame, dan kursor yang bergerak seperti dipegang tangan.
// Semua janji (promise) ditolak dengan 'stop' begitu aktif() bernilai false, jadi satu token cukup untuk membatalkan semuanya.
export const NAMA_HTML = '<span>Irvan</span> <span>Afriandi</span>';
// layar sempit atau tablet berdiri memakai susunan HP: nama di atas, foto di bawah. Samakan dengan LandingPage.css dan .jsx.
export const LAYAR_HP = '(max-width: 767px), (max-width: 1100px) and (max-aspect-ratio: 1/1)';
export const modeHp = () => matchMedia(LAYAR_HP).matches;
// layar sedang ditutup merah oleh transisi hero (transisi.js); kursor di About menunggu sampai terbuka
export const tirai = { tutup: false, singkap: false };
// perpindahan About ke Experience (about/terbangKeExperience.js): p 0 sampai 1, jalan = sedang di tengah-tengah
export const antar = { p: 1, jalan: false };
// tombol jeda di hero juga menghentikan keusilan di bagian lain
export const usil = { mati: false };
export const acak = (a, b) => a + Math.random() * (b - a);
export const REACT = ['React', '#1d252c', '#fff'],
  LARAVEL = ['Laravel', '#dc2626', '#fff'],
  POWER_BI = ['Power BI', '#fbd5d5', '#1d252c'],
  IRVAN = ['Irvan', '#fff', '#b91c1c'],
  PHP = ['PHP', '#b91c1c', '#fff'],
  MYSQL = ['MySQL', '#fff', '#1d252c'],
  JAVASCRIPT = ['JavaScript', '#fbd5d5', '#1d252c'],
  TAILWIND = ['Tailwind', '#1d252c', '#fff'],
  HTML5 = ['HTML', '#dc2626', '#fff'],
  CSS3 = ['CSS', '#fff', '#1d252c'],
  BOOTSTRAP = ['Bootstrap', '#fbd5d5', '#1d252c'],
  PYTHON = ['Python', '#1d252c', '#fff'],
  GITHUB = ['GitHub', '#fff', '#1d252c'],
  EXCEL = ['Excel', '#b91c1c', '#fff'];
// nama-namanya diambil dari daftar skill di bagian About
export const SEMUA_KURSOR = [IRVAN, REACT, LARAVEL, POWER_BI, JAVASCRIPT, PHP, TAILWIND, MYSQL];
// pengisi kejadian di hero: kalau satu kursor sedang sibuk, penggantinya diambil dari sini
export const KURSOR_USIL = [
  JAVASCRIPT,
  PYTHON,
  PHP,
  CSS3,
  TAILWIND,
  HTML5,
  BOOTSTRAP,
  GITHUB,
  MYSQL,
  EXCEL,
  REACT,
  LARAVEL,
  POWER_BI,
];
// tempo mengalikan semua durasi gerak: di bawah 1 berarti lebih cepat
export const buatAlat = (H, aktif, tempo = 1) => {
  const W = (ms) => new Promise((ok, no) => setTimeout(() => (aktif() ? ok() : no('stop')), ms)),
    anim = (lama, f) =>
      new Promise((ok, no) => {
        const ms = lama * tempo,
          t0 = performance.now(),
          k = (n) => {
            if (!aktif()) return no('stop');
            const q = Math.min(1, Math.max(0, (n - t0) / ms));
            f(q);
            q < 1 ? requestAnimationFrame(k) : ok();
          };
        requestAnimationFrame(k);
      });
  const buat = (c, i) => {
    const e = document.createElement('div');
    e.className = c;
    e.innerHTML = i;
    H.append(e);
    return e;
  };
  // geter: getaran tangan manusia. Hanya dipakai kursor pertama di intro; kursor lain bergerak mulus dan diam total.
  const tangan = (el, px, py, tiap, geter = false) => {
    const o = { el, x: px, y: py, ax: px, ay: py },
      mulai = performance.now(),
      f1 = acak(0, 6),
      f2 = acak(0, 6);
    o.taruh = (px, py, laju = 0) => {
      o.x = px;
      o.y = py;
      if (geter) {
        // getaran halus sekitar 9 kali per detik, ditambah geser pelan, dan lebih terasa saat bergerak
        const s = (performance.now() - mulai) / 1000,
          g = 0.55 + laju * 1.5;
        o.x +=
          Math.sin(s * 57 + f1) * g * 0.8 + Math.sin(s * 83 + f2) * g * 0.45 + Math.sin(s * 5.1 + f2) * 1.6;
        o.y +=
          Math.sin(s * 61 + f2) * g * 0.8 + Math.cos(s * 77 + f1) * g * 0.45 + Math.cos(s * 4.3 + f1) * 1.4;
      }
      el.style.transform = `translate(${o.x}px,${o.y}px)`;
      tiap && tiap(o);
    };
    // satu ayunan tangan: cepat di awal, mengerem panjang di akhir, dan lintasannya melengkung
    o.ayun = async (bx, by, ms, lk = 0, cb) => {
      const x0 = o.ax,
        y0 = o.ay,
        dx = bx - x0,
        dy = by - y0;
      await anim(ms, (q) => {
        const p = Math.pow(q, 0.82),
          e = p * p * p * (10 - 15 * p + 6 * p * p),
          v = (30 * p * p * (1 - p) * (1 - p)) / 1.9,
          l = Math.sin(Math.PI * e) * lk;
        o.taruh(x0 + dx * e - dy * l, y0 + dy * e + dx * l, v);
        cb && cb(e);
      });
      o.ax = bx;
      o.ay = by;
    };
    o.diam = (ms, cb) =>
      anim(ms, () => {
        o.taruh(o.ax, o.ay);
        cb && cb(1);
      });
    o.taruh(px, py);
    return o;
  };
  return { W, anim, buat, tangan };
};
export const panah = (n, bg, f) =>
  `<svg viewBox="0 0 20 22"><path d="M2 1l15 11-7 1.200-3.500 7z" fill="${bg}" stroke="${bg === '#fff' ? '#b91c1c' : bg === '#fbd5d5' ? '#1d252c' : '#fff'}" stroke-width="1.500"/></svg><b style="background:${bg};color:${f}">${n}</b>`;
// Kursor berlabel yang bisa datang, mengklik, berganti kata, lalu pulang. H = panggung tempat kursor bergerak.
export const buatTamu = (A, H, n, bg, f, x, y) => {
  let lebar;
  const el = A.buat('cur hd', panah(n, bg, f)),
    b = el.querySelector('b'),
    W = H.clientWidth,
    T = H.clientHeight,
    bawah = W < 768 ? 125 : 56,
    o = A.tangan(el, x, y, (q) => {
      lebar ??= b.offsetWidth;
      // jarak lebih saat balik, supaya labelnya tidak bolak-balik pindah sisi di perbatasan
      const sisa = (c) => (el.classList.contains(c) ? 110 : 0);
      el.classList.toggle('kiri', q.x > W - lebar - 20 - sisa('kiri') && q.x <= W);
      el.classList.toggle('naik', q.y > T - bawah - sisa('naik') && q.y <= T);
    });
  o.kata = (t) => {
    b.textContent = t;
    lebar = b.offsetWidth;
  };
  o.klik = async () => {
    el.classList.add('klik');
    await o.diam(90);
    el.classList.remove('klik');
  };
  // datang dalam satu lengkungan halus
  o.datang = (x, y, ms = 760) => o.ayun(x, y, ms * 1.25, acak(0.06, 0.14) * (Math.random() < 0.5 ? -1 : 1));
  o.pulang = async (x, y) => {
    el.classList.add('pergi');
    el.style.transitionDelay = '.35s';
    await o.ayun(x, y, 650, 0.14);
    el.remove();
  };
  return o;
};
