// Alat dasar animasi hero: penunggu, animasi per frame, dan kursor yang bergerak seperti dipegang tangan.
// Semua janji (promise) ditolak dengan 'stop' begitu aktif() bernilai false, jadi satu token cukup untuk membatalkan semuanya.
export const NAMA_HTML = '<span>Irvan</span> <span>Afriandi</span>';
// layar sempit atau tablet berdiri memakai susunan HP: nama di atas, foto di bawah. Samakan dengan LandingPage.css dan .jsx.
export const LAYAR_HP = '(max-width: 767px), (max-width: 1100px) and (max-aspect-ratio: 1/1)';
export const modeHp = () => matchMedia(LAYAR_HP).matches;
// layar sedang ditutup merah oleh transisi hero (transisi.js); kursor di About menunggu sampai terbuka
export const tirai = { tutup: false, singkap: false, kartuHero: true };
// perpindahan About ke Experience (about/terbangKeExperience.js): p 0 sampai 1, jalan = sedang di tengah-tengah
export const antar = { p: 1, jalan: false };
// setelan "kurangi gerakan" di perangkat pengunjung mematikan keusilan di semua bagian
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
  EXCEL = ['Excel', '#b91c1c', '#fff'],
  CLAUDE = ['Claude', '#fbd5d5', '#1d252c'],
  CHATGPT = ['ChatGPT', '#1d252c', '#fff'],
  GEMINI = ['Gemini', '#fff', '#1d252c'],
  CODEX = ['Codex', '#dc2626', '#fff'],
  COPILOT = ['Copilot', '#1d252c', '#fff'],
  CURSOR = ['Cursor', '#fff', '#1d252c'],
  GROK = ['Grok', '#b91c1c', '#fff'],
  DEEPSEEK = ['DeepSeek', '#fbd5d5', '#1d252c'],
  PERPLEXITY = ['Perplexity', '#dc2626', '#fff'],
  MISTRAL = ['Mistral', '#fff', '#b91c1c'],
  LLAMA = ['Llama', '#1d252c', '#fff'],
  QWEN = ['Qwen', '#b91c1c', '#fff'],
  KIMI = ['Kimi', '#fff', '#1d252c'],
  DEVIN = ['Devin', '#fbd5d5', '#1d252c'],
  WINDSURF = ['Windsurf', '#1d252c', '#fff'],
  MIDJOURNEY = ['Midjourney', '#fff', '#b91c1c'],
  REPLIT = ['Replit', '#dc2626', '#fff'],
  LOVABLE = ['Lovable', '#fbd5d5', '#1d252c'];
export const KURSOR_AI = [
  CLAUDE,
  CHATGPT,
  GEMINI,
  CODEX,
  COPILOT,
  CURSOR,
  GROK,
  DEEPSEEK,
  PERPLEXITY,
  MISTRAL,
  LLAMA,
  QWEN,
  KIMI,
  DEVIN,
  WINDSURF,
  MIDJOURNEY,
  REPLIT,
  LOVABLE,
];
// nama skill di bagian About bergantian dengan nama AI
export const SEMUA_KURSOR = [
  IRVAN,
  CLAUDE,
  REACT,
  CHATGPT,
  LARAVEL,
  GEMINI,
  POWER_BI,
  CODEX,
  JAVASCRIPT,
  COPILOT,
  PHP,
  CURSOR,
  TAILWIND,
  GROK,
  MYSQL,
];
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
  ...KURSOR_AI,
];
// Satu tempo untuk semua kursor, disamakan dengan kursor pembawa skill di Tech Stack: kecepatannya tetap, jadi yang jauh
// tidak jadi ngebut dan yang dekat tidak jadi lambat. 150 ms untuk mulai dan mengerem; di layar HP yang sempit sedikit lebih pelan.
export const lamaGerak = (jarak) => 150 + jarak * (innerWidth < 768 ? 1.4 : 0.93);
export const lamaKetik = (huruf) => 60 + huruf * 10;
// tempo mengalikan jeda dan animasi selain gerak kursor: di bawah 1 berarti lebih cepat.
// buru() dibaca tiap bingkai: 1 = tempo biasa, 3 = semuanya tiga kali lebih cepat, juga yang sedang berjalan (gulir/bangun.js)
export const buatAlat = (H, aktif, tempo = 1, buru = null) => {
  const anim = (lama, f, pas = false) =>
      // pas = dihitung dari lamaGerak atau lamaKetik, jadi tidak dikalikan tempo
      new Promise((ok, no) => {
        const ms = pas ? lama : lama * tempo;
        let q = 0,
          lalu = performance.now();
        const k = (n) => {
          if (!aktif()) return no('stop');
          q = ms > 0 ? Math.min(1, q + (Math.max(0, n - lalu) * (buru ? buru() : 1)) / ms) : 1;
          lalu = Math.max(lalu, n);
          f(q);
          q < 1 ? requestAnimationFrame(k) : ok();
        };
        requestAnimationFrame(k);
      }),
    W = (ms) =>
      buru
        ? anim(ms, () => {}, true)
        : new Promise((ok, no) => setTimeout(() => (aktif() ? ok() : no('stop')), ms));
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
    // satu ayunan tangan: cepat di awal, mengerem panjang di akhir, dan lintasannya melengkung.
    // Lamanya dari jaraknya; berat = barang yang dibawanya besar, jadi lebih pelan sekian kali.
    o.ayun = (bx, by, lk, cb, berat = 1) =>
      o.ayunBebas(bx, by, lamaGerak(Math.hypot(bx - o.ax, by - o.ay)) * berat, lk, cb, true);
    // lamanya ditentukan sendiri: kursor intro yang meniru tangan manusia dan pembawa skill
    o.ayunBebas = async (bx, by, ms, lk = 0, cb, pas = false) => {
      const x0 = o.ax,
        y0 = o.ay,
        dx = bx - x0,
        dy = by - y0;
      await anim(
        ms,
        (q) => {
          const p = Math.pow(q, 0.82),
            e = p * p * p * (10 - 15 * p + 6 * p * p),
            v = (30 * p * p * (1 - p) * (1 - p)) / 1.9,
            l = Math.sin(Math.PI * e) * lk;
          o.taruh(x0 + dx * e - dy * l, y0 + dy * e + dx * l, v);
          cb && cb(e);
        },
        pas,
      );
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
// Bagian lapisan H yang sedang terlihat di layar, dalam koordinat H.
export const layarDi = (H) => {
  const r = H.getBoundingClientRect();
  return { atas: -r.top, bawah: innerHeight - r.top, w: r.width };
};
// Titik terdekat di luar layar. Kursor selalu masuk dan pergi lewat tepi layar, tidak pernah muncul atau hilang di tengahnya.
export const luarLayar = (H, x, y, label = 0) => {
  const { atas, bawah, w } = layarDi(H),
    kiri = -label - 34,
    kanan = w + label * 0.2 + 30;
  if (y <= atas - 60 || y >= bawah + 30) return [x, y];
  if (x < 0) return [Math.min(x, kiri), y];
  if (x > w) return [Math.max(x, kanan), y];
  const jarak = [x - kiri, kanan - x, y - atas + 60, bawah + 30 - y],
    i = jarak.indexOf(Math.min(...jarak));
  return [
    [kiri, y],
    [kanan, y],
    [x, atas - 60],
    [x, bawah + 30],
  ][i];
};
// Kursor yang tugasnya terhenti pergi keluar layar, lalu dibuang. Mengembalikan lamanya.
export const kabur = (el, H) => {
  const m = new DOMMatrix(getComputedStyle(el).transform),
    [x, y] = luarLayar(H, m.m41, m.m42, el.querySelector('b')?.offsetWidth),
    ms = lamaGerak(Math.hypot(x - m.m41, y - m.m42));
  el.animate(
    { transform: [`translate(${m.m41}px,${m.m42}px)`, `translate(${x}px,${y}px)`] },
    { duration: ms, easing: 'cubic-bezier(0.5, 0, 0.8, 0.6)', fill: 'forwards' },
  );
  setTimeout(() => el.remove(), ms);
  return ms;
};
// Kursor berlabel yang bisa datang, mengklik, berganti kata, lalu pulang. H = panggung tempat kursor bergerak.
export const buatTamu = (A, H, n, bg, f, x, y) => {
  const el = A.buat('cur hd', panah(n, bg, f)),
    b = el.querySelector('b');
  let lebar = b.offsetWidth;
  [x, y] = luarLayar(H, x, y, lebar);
  const W = H.clientWidth,
    T = H.clientHeight,
    bawah = W < 768 ? 125 : 56,
    o = A.tangan(el, x, y, (q) => {
      if (q.letakLabel) return ['kiri', 'naik'].forEach((c, i) => el.classList.toggle(c, q.letakLabel[i])); // sudah dipilihkan (gulir/label.js)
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
  o.datang = (x, y) => o.ayun(x, y, acak(0.06, 0.14) * (Math.random() < 0.5 ? -1 : 1));
  o.pulang = async (x, y) => {
    o.letakLabel = null;
    [x, y] = luarLayar(H, x, y, lebar);
    await o.ayun(x, y, 0.1);
    // halamannya sempat digulir selama ia berjalan: teruskan sampai benar-benar di luar layar
    for (let i = 0; i < 4; i++) {
      const [a, b] = luarLayar(H, o.ax, o.ay, lebar);
      if (a === o.ax && b === o.ay) break;
      await o.ayun(a, b, 0.02);
    }
    el.remove();
  };
  return o;
};
