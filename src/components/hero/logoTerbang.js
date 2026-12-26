// Logo skill yang beterbangan di belakang foto dan nama. Bentuknya sama dengan yang digambar kursor (ikonSkill.js),
// jadi skill yang selesai digambar bisa langsung "hidup" dan ikut terbang.
import { acak, modeHp } from './alat';
import { SKILL, URUTAN_SKILL } from './ikonSkill';

const WARNA = ['#dc2626', '#1d252c'];

export function buatLogoTerbang(hero) {
  const { H } = hero,
    lapis = document.createElement('div');
  lapis.className = 'logo-terbang';
  lapis.setAttribute('aria-hidden', 'true');
  H.querySelector('.asli').before(lapis);
  let logo = [],
    antre = Math.floor(Math.random() * URUTAN_SKILL.length),
    gerak = 0,
    mx = null,
    my = null,
    w = 0,
    h = 0,
    ro = null;
  const banyak = () => (modeHp() ? 2 : 6);
  const taruh = (q) => {
    q.el.style.transform = `translate3d(${(q.x - q.s / 2).toFixed(1)}px,${(q.y + q.naik - q.s / 2).toFixed(1)}px,0) rotate(${q.a.toFixed(1)}deg)`;
  };
  // laju jelajahnya pelan; dorongan mouse hanya menambah sementara
  const arahkan = (q, sudut = acak(-0.5, 0.5) + (Math.random() < 0.5 ? Math.PI : 0)) => {
    const v = acak(20, 36) * (modeHp() ? 0.75 : 1);
    q.jx = Math.cos(sudut) * v;
    q.jy = Math.sin(sudut) * v;
  };
  const tambah = (nama, x, y, s, warna) => {
    const el = document.createElement('div');
    el.innerHTML = `<svg viewBox="-4 -4 108 108">${SKILL[nama].map((d) => `<path d="${d}"/>`).join('')}</svg>`;
    el.style.cssText = `width:${s}px;height:${s}px;color:${warna}`;
    lapis.append(el);
    const q = { el, nama, x, y, s, vx: 0, vy: 0, a: acak(-10, 10), naik: 0, f: acak(0, 6) };
    arahkan(q);
    logo.push(q);
    taruh(q);
    return q;
  };
  const berikutnya = () => {
    // MySQL dan PostgreSQL gambarnya sama, jadi yang gambarnya sedang terbang dilewati
    for (let i = 0; i < URUTAN_SKILL.length; i++) {
      const nama = URUTAN_SKILL[antre++ % URUTAN_SKILL.length];
      if (!logo.some((q) => SKILL[q.nama] === SKILL[nama])) return nama;
    }
    return URUTAN_SKILL[0];
  };
  const besar = () => (modeHp() ? acak(34, 46) : acak(50, 78));
  const ukur = () => {
    w = H.clientWidth;
    h = H.clientHeight;
    ro = hero.kt(H.querySelector('.asli .ro'));
  };
  // masuk dari tepi kiri atau kanan
  const datang = () => {
    const s = besar(),
      kiri = Math.random() < 0.5,
      q = tambah(berikutnya(), kiri ? -s : w + s, acak(0.2, 0.86) * h, s, WARNA[antre % 2]);
    arahkan(q, (kiri ? 0 : Math.PI) + acak(-0.35, 0.35));
  };
  const isi = () => {
    ukur();
    const n = banyak();
    for (let i = logo.length; i < n; i++) {
      // tersebar merata: separuh di kiri foto, separuh di kanan
      const x = i % 2 ? acak(0.7, 0.96) : acak(0.04, 0.28);
      tambah(
        berikutnya(),
        x * w,
        ((Math.floor(i / 2) + acak(0.25, 0.75)) / Math.ceil(n / 2)) * h,
        besar(),
        WARNA[antre % 2],
      );
    }
  };
  const kosongkan = () => {
    logo = [];
    lapis.replaceChildren();
  };
  const hentikan = () => gerak++;
  const jalankan = () => {
    const me = ++gerak;
    isi();
    let t = performance.now();
    const f = (n) => {
      if (me !== gerak) return;
      const d = Math.min(0.033, Math.max(0, (n - t) / 1000));
      t = n;
      logo = logo.filter((q) => {
        q.vx *= 1 - 1.3 * d;
        q.vy *= 1 - 1.3 * d;
        q.x += (q.jx + q.vx) * d;
        q.y += (q.jy + q.vy) * d;
        // memantul pelan di tepi atas dan bawah, dan menyingkir dari tulisan profesi supaya tetap terbaca
        if (q.y < q.s * 0.75) q.jy = Math.abs(q.jy) + 8 * d;
        if (q.y > h - q.s * 0.75) q.jy = -Math.abs(q.jy) - 8 * d;
        if (q.x + q.s * 0.7 > ro.x && q.x - q.s * 0.7 < ro.x + ro.w && q.y - q.s * 0.8 < ro.y + ro.h)
          q.vy += 170 * d;
        q.naik = Math.sin(n / 900 + q.f) * 9;
        q.a += (Math.sin(n / 1300 + q.f) * 14 + q.vx * 0.08 - q.a) * Math.min(1, d * 2);
        const luar = q.x < -q.s * 1.2 || q.x > w + q.s * 1.2 || q.y < -q.s * 1.2 || q.y > h + q.s * 1.2;
        if (luar) q.el.remove();
        else taruh(q);
        return !luar;
      });
      if (logo.length < banyak()) datang();
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  // mouse atau jari yang lewat mendorong logo di dekatnya
  const dorong = (e) => {
    const r = H.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      cepat = mx == null ? 0 : Math.hypot(x - mx, y - my);
    mx = x;
    my = y;
    for (const q of logo) {
      const dx = q.x - x,
        dy = q.y + q.naik - y,
        z = Math.hypot(dx, dy) || 1,
        jauh = q.s / 2 + 34;
      if (z > jauh) continue;
      const g = e.type === 'pointerdown' ? 420 : Math.min(120, 24 + cepat * 5);
      q.vx = Math.max(-520, Math.min(520, q.vx + (dx / z) * g));
      q.vy = Math.max(-520, Math.min(520, q.vy + (dy / z) * g));
    }
  };
  // skill yang baru selesai digambar melompat jadi logo terbang; yang paling lama terbang pergi bergantian
  const lahirkan = (nama, x, y, s, kemiringan) => {
    const lama = logo.length >= banyak() + 1 ? logo[0] : null;
    if (lama) {
      const arah = lama.x < w / 2 ? -1 : 1;
      lama.jx = arah * 260;
    }
    const q = tambah(nama, x, y, s, WARNA[0]);
    q.a = kemiringan;
    q.vy = -150;
    q.vx = acak(-60, 60);
    taruh(q);
  };
  // hero mulai digulir: semuanya terpental menjauh dari tengah
  const sebar = () => {
    const me = ++gerak;
    let t = performance.now();
    const akhir = t + 900,
      f = (n) => {
        if (me !== gerak) return;
        const d = Math.min(0.033, (n - t) / 1000);
        t = n;
        logo.forEach((q) => {
          const dx = q.x - w / 2,
            dy = q.y - h / 2,
            z = Math.hypot(dx, dy) || 1;
          q.x += (dx / z) * 900 * d;
          q.y += (dy / z) * 900 * d;
          q.a += 260 * d;
          taruh(q);
        });
        if (n < akhir) requestAnimationFrame(f);
        else kosongkan();
      };
    requestAnimationFrame(f);
  };
  return {
    isi,
    jalankan,
    hentikan,
    kosongkan,
    dorong,
    lahirkan,
    sebar,
    ukur,
    lepas: () => (hentikan(), lapis.remove()),
  };
}
