// Isi keusilan tiap bagian. Aturan dan mesinnya ada di usil.js.
import {
  acak,
  BOOTSTRAP,
  CSS3,
  EXCEL,
  GITHUB,
  HTML5,
  IRVAN,
  JAVASCRIPT,
  LARAVEL,
  MYSQL,
  PHP,
  POWER_BI,
  PYTHON,
  REACT,
  TAILWIND,
} from '../hero/alat';
import { KEPIK } from '../hero/kejadian';
import './usil.css';

const px = (x, y = 0) => `${x}px ${y}px`;
const pantul = (q) => 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2;
const semua = (s, q) => [...s.querySelectorAll(q)];
const pilih = (d) => d[Math.floor(Math.random() * d.length)];

// ---------- dipakai di beberapa bagian ----------
// kepik berjalan di atas isi bagian, kabur sekali, lalu tertangkap. Pengunjung juga bisa mengkliknya.
const kepik = (cari, siapa) => ({
  sasaran: cari,
  async main(u, e) {
    const r = u.k(e),
      b = document.createElement('button');
    b.className = 'bug gerak';
    b.tabIndex = -1;
    b.innerHTML = KEPIK;
    u.tambah(b);
    const g = { x: r.x + r.w * 0.2, y: r.y + r.h + 20, kena: false };
    const taruh = (a) => (b.style.transform = `translate(${g.x}px,${g.y}px) rotate(${a}deg)`);
    const jalan = async (x, y, ms) => {
      const x0 = g.x,
        y0 = g.y,
        a = (Math.atan2(y - y0, x - x0) * 180) / Math.PI + 90;
      await u.A.anim(ms, (q) => {
        if (g.kena) return;
        g.x = x0 + (x - x0) * q;
        g.y = y0 + (y - y0) * q;
        taruh(a + Math.sin(q * ms * 0.02) * 8);
      });
    };
    b.onclick = (ev) => {
      ev.stopPropagation();
      g.kena = 'kamu';
      b.classList.add('pop');
    };
    const o = u.kursor(siapa, 'kanan', r.cy);
    await u.bareng(
      () => jalan(r.x + r.w * 0.45, r.y + r.h * 0.6, 1900),
      async () => {
        await o.diam(700);
        o.kata('eh, ada bug');
        await o.datang(r.x + r.w * 0.62, r.y + r.h * 0.5, 900);
      },
    );
    if (!g.kena) {
      await u.bareng(
        () => jalan(r.x + r.w * 0.74, r.y + r.h * 0.28, 620),
        () => o.datang(g.x, g.y, 420),
      );
      o.kata('jangan kabur!');
      await o.datang(g.x - 2, g.y - 2, 480);
    }
    if (g.kena) o.kata('wah, makasih!');
    else {
      g.kena = 'kursor';
      await o.klik();
      b.classList.add('pop');
      o.kata('beres');
    }
    await o.diam(900);
    await o.pergi();
  },
});
// kata merah di judul bagian tersenggol sampai menggantung, lalu dipaku lagi
const judulMiring = (cari, [siapa, tukang]) => ({
  sasaran: cari,
  async main(u, e) {
    const r = u.k(e),
      o = u.kursor(siapa, 'kanan', r.cy + 40);
    await o.datang(r.x + r.w * 0.96, r.y + r.h * 0.2, 760);
    u.ubah(e, { display: 'inline-block', 'transform-origin': '3% 85%' });
    await u.bareng(
      () => o.ayun(r.x + r.w + 26, r.y + r.h * 0.6, 260),
      () => u.gerak(e, 1300, (q) => ({ rotate: `${13 * (1 - Math.cos(q * 15) * Math.exp(-q * 4))}deg` })),
    );
    o.kata('ups, copot');
    await o.diam(500);
    const t = u.kursor(tukang, 'kiri', r.cy + 60);
    t.kata('sini, aku paku');
    await u.bareng(
      () => t.datang(r.x + r.w * 0.86, r.y + r.h * 0.95, 760),
      () => o.pergi(),
    );
    await u.bareng(
      () => t.ayun(r.x + r.w * 0.94, r.y + r.h * 0.45, 420),
      () => u.gerak(e, 420, (q) => ({ rotate: `${13 * (1 - q)}deg` })),
    );
    await t.klik();
    await t.klik();
    t.kata('kencang');
    await t.diam(600);
    await t.pergi();
  },
});

// ---------- About ----------
const KACAMATA = [
  [
    'M286 246C286 270 266 284 242 284C216 284 198 268 198 244C198 220 218 206 242 206C268 206 286 222 286 246Z',
    '#dc2626',
    11,
  ],
  [
    'M390 250C390 272 370 286 348 286C324 286 308 270 308 250C308 228 326 214 348 214C372 214 390 228 390 250Z',
    '#dc2626',
    11,
  ],
  ['M286 240Q297 230 308 242', '#dc2626', 11],
  ['M198 238L122 226', '#dc2626', 11],
];
const KUMIS = [
  [
    'M288 328C270 304 238 306 216 330C204 342 194 338 192 326C194 356 222 366 250 356C268 350 280 342 288 328Z',
    '#141414',
    6,
    '#141414',
  ],
  [
    'M288 328C306 304 334 308 350 332C360 344 370 340 372 328C372 356 346 366 320 356C304 350 294 342 288 328Z',
    '#141414',
    6,
    '#141414',
  ],
];
export const usilAbout = (section, lanyard) => {
  const foto = () => section.querySelector('.about-avatar-wrap');
  return [
    {
      sasaran: foto,
      async main(u, e) {
        const r = u.k(e),
          opsi = { induk: e, kotak: '0 0 480 480' },
          a = u.coret(KACAMATA, opsi),
          b = u.coret(KUMIS, opsi),
          o = u.kursor(JAVASCRIPT, 'kiri', r.cy + 60),
          p = u.kursor(PHP, 'kanan', r.cy + 90);
        await u.bareng(
          () => u.gambari(o, a, 1500),
          async () => {
            await p.diam(500);
            await u.gambari(p, b, 1300);
            p.kata('makin ganteng');
          },
        );
        await u.bareng(
          () => o.ayun(r.x - 30, r.cy, 420),
          () => p.ayun(r.x + r.w + 20, r.cy + 20, 420),
        );
        await o.diam(900);
        const i = u.kursor(IRVAN, 'kiri', r.y + r.h + 90);
        i.kata('heh, foto saya!');
        await u.bareng(
          () => i.datang(r.x + r.w * 0.5, r.y + r.h * 0.75, 700),
          () => p.pergi(),
          () => o.pergi(),
        );
        await u.hapusi(i, [...a, ...b], 1300);
        i.kata('nah, rapi');
        await i.diam(600);
        await i.pergi();
      },
    },
    {
      // tiga skill andalan adu tinggi, lalu dilerai
      sasaran: () => section.querySelector('.about-andalan'),
      async main(u, e) {
        const kartu = [...e.children],
          ks = [REACT, LARAVEL, POWER_BI].map((s, i) => u.kursor(s, i ? 'kanan' : 'kiri')),
          r = kartu.map(u.k);
        await Promise.all(ks.map((k, i) => k.datang(r[i].cx + 10, r[i].y + r[i].h * 0.5, 700 + i * 120)));
        const naik = async (i, h, t) => {
          ks[i].kata(t);
          await Promise.all([
            ks[i].ayun(r[i].cx + 10, r[i].y + r[i].h * 0.5 - h, 420),
            u.gerak(kartu[i], 420, (q) => ({ translate: px(0, -h * pantul(q)) })),
          ]);
        };
        const kata = u.sempit ? ['aku', 'aku!', 'AKU'] : ['aku paling jago', 'aku dong!', 'jelas AKU'];
        for (const [n, h] of [8, 15, 22].entries()) for (let i = 0; i < 3; i++) await naik(i, h, kata[n]);
        const p = u.kursor(IRVAN, 'kiri', r[0].y + 140);
        p.kata('udah, sama-sama jago');
        await p.datang(r[1].cx, r[1].y + r[1].h * 0.8, 700);
        await Promise.all(
          kartu.map((k, i) =>
            u.gerak(k, 420, (q) => ({ translate: px(0, -22 * (1 - q)) })).then(() => ks[i].kata('iya deh')),
          ),
        );
        await p.diam(700);
        await Promise.all([p, ...ks].map((k) => k.pergi()));
      },
    },
    {
      // satu skill dibawa kabur, dikejar, lalu dipulangkan
      sasaran: () => pilih(semua(section, '.about-skill-chip')),
      async main(u, e) {
        const r = u.k(e),
          jauh = r.x + r.w + 150 > u.lapis.clientWidth ? -1 : 1,
          a = u.kursor(TAILWIND, 'kanan'),
          b = u.kursor(IRVAN, 'kiri'),
          bawa = (k, x, y, ms, x0, y0) =>
            k.ayun(r.cx + x, r.cy + y, ms, 0.06, (q) =>
              u.ubah(e, {
                translate: px(x0 + (x - x0) * q, y0 + (y - y0) * q),
                rotate: `${Math.sin(q * 6) * 7}deg`,
              }),
            );
        await a.datang(r.cx, r.cy, 700);
        u.ubah(e, { 'z-index': 5, position: 'relative' });
        await a.klik();
        a.kata('pinjam ya');
        await bawa(a, 90 * jauh, -46, 620, 0, 0);
        b.kata('eh, balikin!');
        await u.bareng(
          () => b.datang(r.cx + 60 * jauh, r.cy - 10, 640),
          () => bawa(a, 130 * jauh, 44, 760, 90 * jauh, -46),
        );
        await b.datang(r.cx + 130 * jauh, r.cy + 44, 380);
        a.kata('iya, iya');
        await u.bareng(
          () => bawa(b, 0, 0, 700, 130 * jauh, 44),
          () => a.pergi(),
        );
        b.kata('di sini tempatnya');
        await b.diam(600);
        await b.pergi();
      },
    },
    {
      // dua kursor bergantian menarik lanyard
      sasaran: () => section.querySelector('.about-lanyard'),
      async main(u, e) {
        const r = u.k(e.querySelector('.about-profile-card')),
          kirim = (k, f) => {
            const l = u.lapis.getBoundingClientRect();
            f(k.x + l.left, k.y + l.top);
          },
          a = u.kursor(PYTHON, 'kiri', r.cy + 60),
          b = u.kursor(CSS3, 'kanan', r.cy + 60),
          D = Math.min(100, r.w * 0.26);
        u.nanti(lanyard.lepas);
        await u.bareng(
          () => a.datang(r.x + r.w * 0.2, r.y + r.h * 0.62, 700),
          () => b.datang(r.x + r.w * 0.8, r.y + r.h * 0.62, 800),
        );
        for (const [k, arah, t] of [
          [a, -1, 'sini'],
          [b, 1, 'sini aja'],
        ]) {
          k.kata(t);
          kirim(k, lanyard.pegang);
          await k.ayun(k.ax + arah * D, k.ay + 26, 620, 0.06, () => kirim(k, lanyard.seret));
          await k.diam(120);
          lanyard.lepas();
          await u.bareng(
            () => k.ayun(k.ax + arah * 26, k.ay + 30, 420),
            () => (k === a ? b : a).diam(420),
          );
        }
        a.kata('wiii');
        b.kata('ayunan!');
        await u.bareng(
          () => a.diam(1100),
          () => b.diam(1100),
        );
        await u.bareng(a.pergi, b.pergi);
      },
    },
    judulMiring(() => section.querySelector('.section-title > span'), [BOOTSTRAP, HTML5]),
  ];
};

// ---------- Experience ----------
export const usilExperience = (section) => [
  kepik(() => section.querySelector('.exp-achievements'), GITHUB),
  {
    // batang terakhir di coretan grafik ditarik kelewat tinggi. Coretan ini hiasan, bukan data.
    sasaran: () => section.querySelector('.exp-coret'),
    async main(u, e) {
      const g = [...e.querySelectorAll('.btg')].at(-1),
        r = u.k(g),
        a = u.kursor(POWER_BI, 'kanan', r.cy + 60),
        tarik = (dari, ke) => (q) => u.ubah(g, { scale: `1 ${dari + (ke - dari) * q}` });
      u.ubah(g, { 'transform-box': 'fill-box', 'transform-origin': '50% 100%' });
      await a.datang(r.cx, r.y, 760);
      await a.klik();
      a.kata('naik terus!');
      await a.ayun(r.cx, r.y - r.h * 1.7, 900, 0, tarik(1, 2.7));
      await a.diam(500);
      const b = u.kursor(EXCEL, 'kiri', r.cy + 80);
      b.kata('jangan lebay');
      await b.datang(r.cx - 6, r.y - r.h * 1.7, 700);
      await u.bareng(
        () => b.ayun(r.cx - 6, r.y, 560, 0, tarik(2.7, 1)),
        () => a.ayun(r.cx + 30, r.y - 20, 560),
      );
      a.kata('hehe');
      await b.diam(500);
      await u.bareng(a.pergi, b.pergi);
    },
  },
  {
    // label skill copot satu-satu lalu dirapikan
    sasaran: () => section.querySelector('.exp-tags-container'),
    async main(u, e) {
      const tag = semua(e, '.exp-tag'),
        r = tag.map(u.k),
        a = u.kursor(JAVASCRIPT, 'kiri', r[0].cy + 50);
      for (const [i, t] of tag.entries()) {
        await a.datang(r[i].x + r[i].w - 6, r[i].cy, i ? 300 : 700);
        await a.klik();
        a.kata(['tuk', 'tuk tuk', 'eh, copot'][i] || 'tuk');
        u.ubah(t, { 'transform-origin': '6% 50%' });
        u.gerak(t, 700, (q) => ({
          rotate: `${(i % 2 ? 16 : 24) * (1 - Math.cos(q * 13) * Math.exp(-q * 4))}deg`,
        })).catch(() => {});
      }
      await a.diam(800);
      const b = u.kursor(IRVAN, 'kanan', r[0].cy + 60);
      b.kata('rapikan lagi');
      for (const i of [...tag.keys()].reverse()) {
        await b.datang(r[i].cx, r[i].cy, 320);
        const n = i % 2 ? 16 : 24;
        await u.gerak(tag[i], 240, (q) => ({ rotate: `${n * (1 - q)}deg` }));
      }
      await u.bareng(a.pergi, b.pergi);
    },
  },
  judulMiring(() => section.querySelector('.section-title > span'), [PHP, MYSQL]),
];

// ---------- Projects ----------
export const usilProyek = (section) => {
  const aktif = () => section.querySelector('.karya-slide-container.active');
  return [
    {
      sasaran: () => (innerWidth > 1024 ? aktif() : null),
      async main(u, e) {
        const r = u.k(e),
          a = u.kursor(REACT, 'kanan', r.cy);
        await a.datang(r.x + r.w - 14, r.y + 16, 760);
        a.kata('miring dikit');
        const miring = (dari, ke) => (q) => u.ubah(e, { rotate: `${dari + (ke - dari) * q}deg` });
        await a.ayun(r.x + r.w + 4, r.y + 46, 520, 0, miring(0, 3.2));
        await a.diam(500);
        const b = u.kursor(LARAVEL, 'kiri', r.cy);
        b.kata('ke sini harusnya');
        await b.datang(r.x + 12, r.y + 4, 640);
        await u.bareng(
          () => b.ayun(r.x - 4, r.y + 42, 620, 0, miring(3.2, -3)),
          () => a.ayun(r.x + r.w + 30, r.y + 20, 500),
        );
        await b.diam(400);
        const c = u.kursor(IRVAN, 'kanan', r.y + r.h);
        c.kata('lurus, pas');
        await c.datang(r.x + r.w - 20, r.y + r.h - 10, 640);
        await c.ayun(r.x + r.w - 6, r.y + r.h - 4, 460, 0, miring(-3, 0));
        await c.klik();
        await u.bareng(a.pergi, b.pergi, c.pergi);
      },
    },
    {
      // tombol Lihat Detail dilingkari, supaya pengunjung tahu proyeknya bisa dibuka
      sasaran: () => (innerWidth > 1024 ? aktif()?.querySelector('.karya-card-detail-btn') : null),
      async main(u, e) {
        const r = u.k(e),
          X = r.w / 2 + 16,
          Y = r.h / 2 + 11,
          g = u.coret(
            [
              `M${r.cx + X * 0.7} ${r.cy - Y * 0.9}C${r.cx - X * 0.4} ${r.cy - Y * 1.5} ${r.cx - X * 1.2} ${r.cy - Y * 0.7} ${r.cx - X} ${r.cy + Y * 0.2}C${r.cx - X * 0.8} ${r.cy + Y * 1.4} ${r.cx + X * 0.9} ${r.cy + Y * 1.3} ${r.cx + X} ${r.cy}C${r.cx + X * 1.05} ${r.cy - Y * 0.8} ${r.cx + X * 0.3} ${r.cy - Y * 1.25} ${r.cx - X * 0.2} ${r.cy - Y * 1.1}`,
            ],
            { warna: '#fff', tebal: 4 },
          ),
          a = u.kursor(TAILWIND, 'kiri', r.cy);
        await u.gambari(a, g, 1100);
        a.kata('ini bisa dibuka');
        await a.ayun(r.cx + X + 14, r.cy + 6, 380);
        await a.diam(1900);
        await u.hapusi(a, g, 700);
        await a.pergi();
      },
    },
    judulMiring(() => section.querySelector('.section-title > span'), [MYSQL, REACT]),
    kepik(() => section.querySelector('.karya-section-header'), PYTHON),
  ];
};

// ---------- Certificates ----------
const bintang = (x, y, R) =>
  `M${[...Array(10).keys()]
    .map((i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? R * 0.45 : R;
      return `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
    })
    .join('L')}Z`;
export const usilSertifikat = (section) => [
  {
    sasaran: () => section.querySelector('.we-title'),
    async main(u, e) {
      const r = u.k(e),
        R = u.sempit ? 13 : 24,
        s = (x, y, k = 1) => [bintang(x, y, R * k), '#dc2626', 3, '#fbd5d5'],
        w = u.sempit ? r.w * 0.36 : Math.min(r.w / 2, 330) + 50,
        kiri = u.coret([s(r.cx - w, r.y - R), ...(u.sempit ? [] : [s(r.cx - w - R * 1.9, r.cy + 6, 0.6)])]),
        kanan = u.coret([s(r.cx + w, r.y - R), ...(u.sempit ? [] : [s(r.cx + w + R * 1.9, r.cy + 6, 0.6)])]),
        a = u.kursor(HTML5, 'kiri'),
        b = u.kursor(CSS3, 'kanan');
      await u.bareng(
        () => u.gambari(a, kiri, 1500),
        () => u.gambari(b, kanan, 1500),
      );
      a.kata('keren kan');
      b.kata('kasih bintang');
      await u.bareng(
        () => a.diam(1200),
        () => b.diam(1200),
      );
      await u.bareng(
        () => u.hapusi(a, kiri, 900),
        () => u.hapusi(b, kanan, 900),
      );
      await u.bareng(a.pergi, b.pergi);
    },
  },
  {
    // kartu sertifikat digoyang seperti pigura miring, lalu diluruskan
    sasaran: () => section.querySelector('.swiper-slide-active .cert-card'),
    async main(u, e) {
      const r = u.k(e),
        a = u.kursor(BOOTSTRAP, 'kanan', r.cy);
      await a.datang(r.x + r.w - 12, r.y + r.h * 0.3, 760);
      u.ubah(e, { 'transform-origin': '50% 0' });
      await a.klik();
      a.kata('goyang');
      await u.gerak(e, 1500, (q) => ({ rotate: `${4 * (1 - Math.cos(q * 18) * Math.exp(-q * 3))}deg` }));
      const b = u.kursor(GITHUB, 'kiri', r.cy);
      b.kata('luruskan');
      await b.datang(r.x + 14, r.y + r.h * 0.35, 640);
      await u.gerak(e, 420, (q) => ({ rotate: `${4 * (1 - q)}deg` }));
      await b.klik();
      b.kata('sip');
      await b.diam(500);
      await u.bareng(a.pergi, b.pergi);
    },
  },
  judulMiring(() => section.querySelector('.we-title > span'), [EXCEL, TAILWIND]),
];

// ---------- Contact ----------
export const usilKontak = (section) => {
  const kartu = () => semua(section, '.contact-card');
  let giliran = 0;
  return [
    {
      // tarik tambang satu kartu kontak
      sasaran: () => {
        const d = kartu();
        return d[giliran++ % d.length];
      },
      async main(u, e) {
        const r = u.k(e),
          a = u.kursor(REACT, 'kiri', r.cy + 50),
          b = u.kursor(LARAVEL, 'kanan', r.cy + 50),
          G = u.sempit ? 12 : 30;
        await u.bareng(
          () => a.datang(r.x + 8, r.cy, 700),
          () => b.datang(r.x + r.w - 10, r.cy, 760),
        );
        a.kata('hubungi sini');
        b.kata('sini aja');
        let x = 0;
        for (const t of [-0.6, 0.5, -0.9, 0.8, -0.4, 1]) {
          const x0 = x;
          x = t * G;
          await u.bareng(
            () =>
              a.ayun(r.x + 8 + x, r.cy, 330, 0, (q) =>
                u.ubah(e, {
                  translate: px(x0 + (x - x0) * q),
                  rotate: `${((x0 + (x - x0) * q) / G) * 1.4}deg`,
                }),
              ),
            () => b.ayun(r.x + r.w - 10 + x, r.cy, 330),
          );
        }
        a.kata('seri deh');
        b.kata('seri');
        const x0 = x;
        await u.gerak(e, 460, (q) => ({
          translate: px(x0 * (1 - pantul(q))),
          rotate: `${(x0 / G) * 1.4 * (1 - q)}deg`,
        }));
        await a.diam(500);
        await u.bareng(a.pergi, b.pergi);
      },
    },
    {
      // ikon-ikonnya diputar bergantian
      sasaran: () => section.querySelector('.contact-cards'),
      async main(u, e) {
        const ikon = semua(e, '.contact-card-icon').filter((x) => {
            const r = x.getBoundingClientRect();
            return r.top > 80 && r.bottom < innerHeight;
          }),
          a = u.kursor(PHP, 'kiri');
        for (const x of ikon) {
          const r = u.k(x);
          await a.datang(r.cx, r.cy, x === ikon[0] ? 700 : 380);
          await a.klik();
          a.kata(pilih(['wusss', 'muter', 'lagi']));
          u.gerak(x, 900, (q) => ({
            rotate: `${360 * (1 - (1 - q) ** 3)}deg`,
            scale: `${1 + Math.sin(q * Math.PI) * 0.18}`,
          })).catch(() => {});
        }
        a.kata('pilih salah satu ya');
        await a.diam(1300);
        await a.pergi();
      },
    },
    {
      // hati di ujung judul
      sasaran: () => section.querySelector('.section-title'),
      async main(u, e) {
        const r = u.k(e),
          teks = u.k(e.querySelector('span')),
          s = u.sempit ? 13 : 24,
          x = teks.x + teks.w + s * 2,
          y = r.cy - s * 0.5,
          g = u.coret([
            [
              `M${x} ${y + s}C${x - s * 1.9} ${y - s * 0.1} ${x - s * 1.1} ${y - s * 1.5} ${x} ${y - s * 0.5}C${x + s * 1.1} ${y - s * 1.5} ${x + s * 1.9} ${y - s * 0.1} ${x} ${y + s}Z`,
              '#dc2626',
              4,
              '#fbd5d5',
            ],
          ]),
          a = u.kursor(MYSQL, 'kanan', r.cy + acak(20, 60));
        await u.gambari(a, g, 1000);
        a.kata('yuk ngobrol');
        await a.ayun(x + s, y + s, 300);
        await a.diam(1500);
        await u.hapusi(a, g, 700);
        await a.pergi();
      },
    },
    kepik(() => section.querySelector('.section-subtitle'), BOOTSTRAP),
  ];
};

// ---------- Footer ----------
export const usilFooter = (section) => [
  {
    sasaran: () => section.querySelector('.footer-top-btn'),
    async main(u, e) {
      const r = u.k(e),
        a = u.kursor(GITHUB, 'kiri', r.cy);
      await a.datang(r.cx, r.cy + 6, 760);
      for (const [h, t] of [
        [10, 'hop'],
        [18, 'hop hop'],
        [26, 'mau ke atas lagi?'],
      ]) {
        a.kata(t);
        await u.gerak(e, 480, (q) => ({ translate: px(0, -h * Math.sin(q * Math.PI)) }));
      }
      await a.diam(900);
      await a.pergi();
    },
  },
];
