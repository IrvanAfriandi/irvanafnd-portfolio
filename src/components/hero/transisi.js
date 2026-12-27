// Transisi dari hero ke About. Semuanya mengikuti posisi gulir, jadi bisa maju mundur:
// 1. dua kursor menarik lengkungan merah sampai memenuhi layar
// 2. kartu lanyard About Me tertutup merah yang melebar; map My Projects dibawa kedua kursor naik keluar layar.
//    Di HP tidak ada tempat di balik merahnya, jadi kartunya ikut dibawa naik
// 3. foto terurai jadi debu yang menyusun judul About Me (debu.js)
// 4. layar merahnya ternyata kain yang terbentang rata (kain.js): dua kursor mencubit dan menariknya sampai berkerut jadi tirai, lalu mengangkatnya. Kartu lanyardnya sudah menggantung di baliknya dan tersingkap dari bawah. About sudah menunggu diam di baliknya, tepat di posisi awalnya
//    Sementara itu nama besarnya mengecil dan pindah ke kiri atas
// 5. setelah About terbuka, navbarnya tumbuh dari nama itu (navbarTurun.js)
// Tidak ada kamera yang melaju dan tidak ada bentuk yang membesar ke arah pengunjung.
import gsap from 'gsap';
import { IRVAN, REACT, modeHp, panah, tirai } from './alat';
import { buatDebu } from './debu';
import { URUTAN_SKILL } from './ikonSkill';
import { letakAkhir } from '../about/tepiTirai';
import { buatKain } from './kain';
import { buatBantuGulir } from '../../utils/bantuGulir';
import { pasangMendarat } from './mendarat';
import { buatNavbarTurun } from './navbarTurun';

// letak lengkungan di dalam gambar hero (piksel gambar)
const LENGKUNG = {
  laptop: { iw: 1400, ih: 788, x0: 412.5, x1: 850.5, y0: 170, y1: 708 },
  hp: { iw: 800, ih: 1422, x0: 51, x1: 768, y0: 572.5, y1: 1422 },
};
const PANJANG = 1.5, // jarak gulir, dalam tinggi layar; sama dengan --jarak di LandingPage.css
  TERBUKA = 0.985, // saat tirainya sudah lewat
  TERCEPAT_HP = 1.1,
  TERCEPAT = 1.8; // detik; sekencang apa pun gulirnya, adegan penuh tidak diputar lebih cepat dari ini
// waktu tiap adegan, dalam bagian dari seluruh jarak gulir
const MERAH_PENUH = 0.3,
  JEMPUT = [0.29, 0.36],
  BAWA = [0.37, 0.5],
  TULISAN = [0.31, 0.58],
  DEBU = [0.43, 0.76],
  GANDENG = [0.49, 0.565], // kursor datang mencubit kainnya, setelah tulisan skill hilang
  TARIK = [0.57, 0.8], // kain rata berkerut mengikuti tarikannya
  TIRAI = [0.76, 0.985],
  LOGO = [0.47, 0.65]; // nama besar mengecil jadi logo di kiri atas, tempat navbarnya nanti tumbuh
const HTML = document.documentElement;
const campur = (a, b, q) => a + (b - a) * q;
const jepit = (v) => Math.min(1, Math.max(0, v));
const halus = (q) => q * q * (3 - 2 * q);
// kemajuan 0 sampai 1 di antara dua titik gulir
const antara = (p, a, b) => jepit((p - a) / (b - a));
const BINTANG = 'M0-1Q.15-.15 1 0Q.15 .15 0 1Q-.15 .15-1 0Q-.15-.15 0-1Z';

export function buatTransisi(bagian, studio) {
  const cari = (q) => studio.querySelector(q),
    H = cari('.hs'),
    BK = cari('.bk'),
    MERAH = cari('.bk-merah'),
    ORANG = cari('.bk-orang'),
    FOTO = ORANG.querySelector('img'),
    debu = buatDebu(cari('.bk-debu')),
    JUDUL = cari('.bk-judul'),
    TULISAN_JUDUL = JUDUL.querySelector('h2'),
    NAMA = MERAH.querySelector('.nm'),
    KATA_NAMA = [...NAMA.children],
    about = document.getElementById('biodata'),
    BARIS = cari('.bk-baris'),
    kain = buatKain(cari('.bk-kain')),
    GANTUNG = cari('.asli .kartu-id'), // kartu lanyard hero yang bisa ditarik
    LANYARD = about.querySelector('.lanyard-kartu'),
    KOTAK = cari('.kb-kotak'),
    UKURAN = KOTAK.querySelector('em'),
    ANGKA = UKURAN.appendChild(document.createTextNode('')), // diganti isinya saja, supaya halaman tidak ditata ulang
    KURSOR = [...BK.querySelectorAll('.cur')];
  [IRVAN, REACT].forEach((n, i) => {
    KURSOR[i].innerHTML = panah(...n);
  });
  const KAKI = cari('.bk-kaki'),
    LABEL = KURSOR.map((k) => k.querySelector('b')),
    KATA = [
      ['Irvan', 'naik ya', 'tarik kainnya', 'buka tirainya'],
      ['React', 'ikut ke atas', 'tarik!', 'angkat!'],
    ];
  // tulisan skill dari daftar yang sama dengan About, dibagi rata ke tiap baris
  const isiBaris = (jumlah) => {
    // di HP hanya sepotong yang sempat lewat, jadi barisnya pendek supaya ringan
    // dan cukup satu salinan
    const n = Math.ceil(URUTAN_SKILL.length / jumlah),
      ambil = g.hp ? 3 : n;
    BARIS.innerHTML = Array.from({ length: jumlah }, (_, i) => {
      const isi = URUTAN_SKILL.slice(i * n, i * n + ambil)
        .map((s) => `<span>${s}</span><svg viewBox="-1 -1 2 2"><path d="${BINTANG}"/></svg>`)
        .join('');
      return `<div>${isi}${g.hp ? '' : isi}</div>`;
    }).join('');
  };
  let g,
    tertutup = false,
    pintu = false,
    lewat = false,
    tampakLalu,
    navbar;

  const ukurAdegan = () => {
    const { w, h, hp } = g,
      R = studio.getBoundingClientRect(),
      nm = NAMA,
      fs = parseFloat(getComputedStyle(nm).fontSize);
    // kartu dan map: di HP salinannya ada di depan foto
    g.barang = [...BK.querySelectorAll(hp ? '.depan .ct > div' : '.bk-merah .ct > div')].map((el) => {
      el.style.transform = '';
      const r = el.getBoundingClientRect();
      return {
        el,
        x: r.left - R.left,
        y: r.top - R.top,
        w: r.width,
        h: r.height,
        f: r.width / el.offsetWidth,
      };
    });
    kain.ukur(w, h);
    // HP: ruang di bawah hero yang terbuka saat bilah alamat peramban hilang
    KAKI.style.height = '100lvh';
    g.kaki = Math.max(0, KAKI.offsetHeight - h);
    KAKI.style.height = '';
    // judul About yang asli sudah diam di tempatnya di balik hero; debunya menyusun tulisan yang sama persis di atasnya
    const judulAsli = about.querySelector('.section-title'),
      asli = judulAsli.getBoundingClientRect();
    g.judul = { x: asli.left - R.left, y: asli.top - R.top, w: asli.width };
    TULISAN_JUDUL.style.cssText = `left:${g.judul.x}px;top:${g.judul.y}px;width:${g.judul.w}px;text-align:${getComputedStyle(judulAsli).textAlign}`;
    // foto yang akan terurai, dilihat di letaknya saat layar sudah merah penuh
    ORANG.style.transform = '';
    const f = FOTO.getBoundingClientRect();
    debu.ukur(
      FOTO,
      { x: f.left - R.left, y: f.top - R.top + Math.max(0, g.bawah), w: f.width, h: f.height },
      w,
      h,
      hp,
      TULISAN_JUDUL,
    );
    // nama besar -> logo navbar, per kata, dari pojok kiri atas huruf dan garis tengah barisnya
    KATA_NAMA.forEach((e) => (e.style.transform = ''));
    const logo = navbar?.letakNama();
    g.logo = logo && {
      k: logo[1].w / KATA_NAMA[1].getBoundingClientRect().width,
      kata: KATA_NAMA.map((e, i) => {
        const r = e.getBoundingClientRect();
        return { x: r.left - R.left, y: r.top - R.top, h: r.height, ke: logo[i] };
      }),
    };
    // baris skill: satu di atas nama dan dua di bawahnya, atau dua di bawah nama untuk HP
    const spans = [...nm.querySelectorAll('span')].map((s) => s.getBoundingClientRect()),
      atas = Math.min(...spans.map((r) => r.top)) - R.top + fs * 0.2,
      bawah = Math.max(...spans.map((r) => r.bottom)) - R.top - fs * 0.05,
      sisa = h - bawah,
      jalur = hp
        ? [
            [bawah + sisa * 0.08, sisa * 0.24],
            [bawah + sisa * 0.4, sisa * 0.24],
          ]
        : [
            [atas * 0.36, atas * 0.5],
            [bawah + sisa * 0.03, sisa * 0.42],
            [bawah + sisa * 0.52, sisa * 0.42],
          ];
    isiBaris(jalur.length);
    g.baris = [...BARIS.children].map((el, i) => {
      el.style.top = `${jalur[i][0]}px`;
      el.style.fontSize = `${jalur[i][1]}px`;
      return { el, y: jalur[i][0], lebar: el.offsetWidth, arah: i % 2 ? 1 : -1 };
    });
    gambarBaris(0); // sudah tergambar sebelum dibutuhkan
  };
  const ukur = () => {
    const w = H.clientWidth,
      atas = H.offsetTop,
      penuh = studio.clientHeight,
      hp = modeHp(),
      L = hp ? LENGKUNG.hp : LENGKUNG.laptop,
      gaya = studio.style, // skala dan letak foto dihitung di ornamen.js
      ox = parseFloat(gaya.getPropertyValue('--ft-x')) || 0,
      k = (parseFloat(gaya.getPropertyValue('--ft-w')) || w) / L.iw;
    g = {
      hp,
      w,
      h: penuh,
      x: ox + L.x0 * k,
      y: atas + L.y0 * k,
      kanan: w - (ox + L.x1 * k),
      bawah: penuh - atas - L.y1 * k,
    };
    ukurAdegan();
  };

  // mengukur ulang itu berat dan terjadi tepat saat pengunjung mulai menggulir, jadi hanya kalau letaknya memang berubah
  let kunci = '';
  const ukurKalauBerubah = () => {
    const r = about.querySelector('.section-title').getBoundingClientRect(),
      s = studio.getBoundingClientRect(),
      baru = [
        s.width,
        s.height,
        r.left,
        r.top - s.top,
        r.width,
        ...['--ft-x', '--ft-w', '--nm-f', '--ct-x'].map((v) => studio.style.getPropertyValue(v)),
      ].join();
    if (baru === kunci) return;
    kunci = baru;
    ukur();
  };

  // tepi bawah tirai: q 0 = masih menutup penuh, 1 = tinggal tepinya di atas About (about/tepiTirai.js)
  const letakTirai = (p) => {
    const q = halus(antara(p, ...TIRAI)),
      akhir = letakAkhir(g.w),
      lendut = g.h * (0.02 + 0.09 * halus(antara(q, 0, 0.35))),
      ayun = campur(lendut, akhir.ayun, halus(antara(q, 0.45, 1)));
    // kainnya dicubit agak ke tepi, lalu ditarik ke arah tengah
    const tarik = halus(antara(p, ...TARIK)),
      geser = [-1, 1].map((arah) => arah * g.w * (g.hp ? 0.09 : 0.15) * (1 - tarik)),
      dasar = campur(g.h + g.kaki + 14, akhir.dasar, q);
    return {
      q,
      ayun,
      dasar,
      pegang: akhir.pegang.map((x, i) => x + geser[i]),
      geser,
      wujud: antara(p, ...TARIK),
      // tingginya tetap selama ditarik, lalu ikut naik bersama tepi kainnya
      genggam: campur(g.h * (0.7 + 0.05 * tarik), dasar - 46, halus(antara(q, 0, 0.35))),
      cubit: halus(antara(p, TARIK[0], TARIK[0] + 0.07)) * (1 - halus(antara(q, 0, 0.5))),
    };
  };
  // Laptop: kartu hero diam di tempatnya sampai tertutup merah yang melebar. HP: salinannya meniru ayunan kartu asli, lalu dibawa naik.
  const gambarLanyard = (p) => {
    if (!g.hp || p > BAWA[1]) return;
    const salin = g.barang[0].el;
    salin.querySelector('.gantung').style.transform = GANTUNG.querySelector('.gantung').style.transform;
    const asli = GANTUNG.querySelectorAll('.tali-id path');
    salin.querySelectorAll('.tali-id path').forEach((e, i) => e.setAttribute('d', asli[i].getAttribute('d')));
  };
  // Kursor ke-i: pojok merah, menjemput barangnya, membawanya naik keluar layar, lalu mengangkat tirai.
  // Di laptop keduanya membawa map; di HP kursor 0 membawa kartu lanyard.
  const gambarKursor = (p, l, t, lebar) => {
    const datang = halus(antara(p, 0, 0.045)),
      jemput = halus(antara(p, ...JEMPUT)),
      gandeng = halus(antara(p, ...GANDENG)),
      bawa = halus(antara(p, ...BAWA)),
      kain = letakTirai(p);
    [l, l + lebar].forEach((x, i) => {
      const arah = i ? 1 : -1,
        n = g.hp ? i : 1,
        b = g.barang[n],
        // titik pegangan: atas kartu, dan kedua sisi map
        px = b.x + b.w * (n ? (i ? 0.72 : 0.08) : 0.5),
        py = b.y + b.h * (n ? (i ? 0.4 : 0.62) : 0.52),
        // menepi sedikit sambil naik, supaya tidak lewat di depan wajah
        tepi = g.hp ? (n ? g.w * 0.72 - b.x : g.w * -0.13) : g.w * 0.03,
        dx = tepi * Math.sin(Math.PI * bawa * 0.8),
        dy = -(b.y + b.h + 90) * bawa,
        miring = (n ? 10 : -10) * Math.sin(Math.PI * bawa);
      if (i === n || !g.hp)
        b.el.style.transform = bawa ? `translate(${dx / b.f}px,${dy / b.f}px) rotate(${miring}deg)` : '';
      let kx = campur(campur(i ? g.w + 40 : -170, x, datang), px, jemput),
        ky = campur(campur(t + 130, t, datang), py, jemput) - Math.sin(Math.PI * jemput) * 40;
      if (bawa) [kx, ky] = [px + dx, py + dy];
      // sesudah barangnya keluar: datang lagi dari bawah untuk memegang tepi tirai, lalu naik bersamanya
      if (p > BAWA[1])
        [kx, ky] = [
          kain.pegang[i],
          campur(g.h + 40, kain.genggam, gandeng) - 110 * halus(antara(p, 0.92, TERBUKA)),
        ];
      KURSOR[i].style.transform = `translate(${kx}px,${ky}px)`;
      KURSOR[i].classList.toggle(
        'klik',
        (p > JEMPUT[1] && p < BAWA[0] + 0.008) || (p > GANDENG[1] && p < TERBUKA - 0.06),
      );
      const kata = KATA[i][p > TIRAI[0] + 0.02 ? 3 : p > BAWA[1] ? 2 : p > JEMPUT[1] ? 1 : 0];
      if (LABEL[i].textContent !== kata) LABEL[i].textContent = kata;
    });
  };
  const gambarNama = (p) => {
    if (!g.logo) return;
    g.logo.kata.forEach(({ x, y, h, ke }, i) => {
      // kata kedua menyusul sedikit
      const q = halus(antara(p, LOGO[0] + i * 0.02, LOGO[1] - (1 - i) * 0.02)),
        k = campur(1, g.logo.k, q),
        dx = (ke.x - x) * q,
        dy = (ke.y + ke.h / 2 - (y + (h * g.logo.k) / 2)) * q;
      KATA_NAMA[i].style.transform = q ? `translate(${dx}px,${dy}px) scale(${k})` : '';
    });
    saklar('pindah-nama', p > LOGO[0] && p < LOGO[1]);
  };
  const gambarBaris = (p) => {
    const masuk = 1 - (1 - antara(p, TULISAN[0], TULISAN[0] + 0.12)) ** 3,
      jalan = antara(p, ...TULISAN),
      pudar = 1 - halus(antara(p, 0.42, 0.52)),
      // sebelum gilirannya hampir tak terlihat, tapi sudah digambar peramban jadi tidak tersendat saat muncul
      tampak = p > 0.52 ? 0 : Math.max(0.01, pudar * antara(p, MERAH_PENUH, MERAH_PENUH + 0.04));
    if (p > 0.52 && tampakLalu === 0) return;
    tampakLalu = tampak;
    g.baris.forEach((b) => {
      const awal = b.arah < 0 ? 0 : g.hp ? g.w - b.lebar : -(b.lebar / 2),
        x = awal + b.arah * jalan * Math.min(g.w * 0.3, b.lebar * 0.3) - b.arah * (1 - masuk) * (g.w + 60);
      b.el.style.transform = `translateX(${x}px)`;
      b.el.style.opacity = tampak;
    });
  };
  const gambarTirai = (p) => {
    const { q, ...letak } = letakTirai(p),
      { ayun, dasar, pegang } = letak,
      jadi = letak.wujud > 0 && kain.gambar({ naik: q, ...letak });
    saklar('kain', jadi && pintu);
    // potongan untuk judul putih, dan untuk layar merah polos kalau WebGL tidak ada
    let tepi = 'none';
    if (q) {
      const bukit = (x) => Math.exp(-((x / (g.w * 0.13)) ** 2));
      tepi = 'path("M0 -80';
      for (let i = 0; i <= 24; i++) {
        const x = (g.w * i) / 24,
          lekat = Math.max(bukit(x - pegang[0]), bukit(x - pegang[1]));
        tepi += `L${x.toFixed(1)} ${(dasar + ayun * (1 - lekat) - 6).toFixed(1)}`;
      }
      tepi += `L${g.w} -80Z")`;
    }
    JUDUL.style.clipPath = tepi;
    if (pintu) MERAH.style.clipPath = jadi ? 'none' : tepi;
  };

  // Bilah alamat HP yang hilang membuka sedikit ruang di bawah hero. Merahnya diteruskan ke sana (bayangan tanpa blur,
  // karena isinya sendiri terpotong), supaya About tidak mengintip sebelum tirainya naik.
  const gambarKaki = (l, lebar, p) => {
    if (!g.kaki) return;
    const sisa = Math.min(g.kaki, Math.max(0, letakTirai(p).dasar - g.h)),
      ciut = (g.w - lebar) / 2;
    studio.style.boxShadow = sisa
      ? `${l - ciut}px ${sisa + ciut}px 0 ${-ciut}px #dc2626${pintu ? '' : `, 0 ${sisa}px 0 #fff`}`
      : 'none';
  };
  const saklar = (nama, nyala, el = studio) => el.classList.toggle(nama, nyala);
  const gambar = (p) => {
    if (!g) return;
    const tutup = p > 0.002;
    if (tutup !== tertutup) {
      tertutup = tutup;
      if (tutup) ukurKalauBerubah();
      BK.style.visibility = tutup ? 'visible' : '';
      saklar('tertutup', tutup);
      if (!tutup) {
        studio.style.boxShadow = '';
        KOTAK.style.visibility = 'hidden'; // punya visibility sendiri, jadi tidak ikut tersembunyi bersama BK
      }
      H.dispatchEvent(new CustomEvent('tertutup', { detail: tutup }));
    }
    tirai.tutup = p < 0.84;
    // begitu tirainya mulai naik, kartu di baliknya mengayun seperti tersenggol kain
    const singkap = p > TIRAI[0] && p < TERBUKA;
    if (singkap && !tirai.singkap && p < 0.84)
      LANYARD.dispatchEvent(new CustomEvent('dorong', { detail: 2.2 }));
    tirai.singkap = singkap;
    // kartu di hero dan isi About yang sedang tidak terlihat berhenti dulu
    tirai.kartuHero = p < (g.hp ? BAWA[1] : MERAH_PENUH);
    saklar('di-balik', p < TIRAI[0], about);
    if (pintu !== p >= MERAH_PENUH) saklar('pintu', (pintu = !pintu));
    if (lewat !== p >= TERBUKA) {
      lewat = !lewat;
      saklar('lewat', lewat);
      // sudah jauh melewati About, atau malah kembali ke atas: tidak perlu diperagakan
      const jauh = scrollY > jarak() + g.h * 0.5;
      if (lewat) navbar.buka(jauh);
      else navbar.tutup(p < LOGO[1]);
    }
    // namanya sudah berangkat lagi ke hero: navbarnya tidak perlu diperagakan menutup
    if (!lewat && p < LOGO[1] && !HTML.classList.contains('nav-di-hero')) navbar.tutup(true);
    if (!tutup || lewat) return;
    const q = halus(antara(p, 0.035, MERAH_PENUH)),
      l = campur(g.x, 0, q),
      t = campur(g.y, 0, q),
      r = campur(g.kanan, 0, q),
      b = campur(g.bawah, Math.min(0, g.bawah), q),
      lebar = g.w - l - r,
      jari = (lebar / 2) * (1 - halus(jepit((q - 0.45) / 0.55)));
    if (!pintu) MERAH.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px round ${jari}px ${jari}px 0 0)`;
    if (pintu) KOTAK.style.visibility = 'hidden';
    else {
      const tinggi = Math.min(g.h, g.h - b) - t;
      KOTAK.style.cssText = `left:${l}px;top:${t}px;width:${lebar}px;height:${tinggi}px;visibility:visible`;
      UKURAN.style.top = `${Math.max(-32, 10 - t)}px`; // di atas kotak, jadi tidak menutupi wajah
      ANGKA.data = `${Math.round(lebar)} × ${Math.round(tinggi)}`;
    }
    // bawah foto ikut turun supaya potongan jasnya tidak menggantung
    ORANG.style.transform = `translateY(${Math.max(0, g.bawah) * q}px)`;
    MERAH.querySelector('.ro').style.opacity = 1 - antara(p, MERAH_PENUH, MERAH_PENUH + 0.05);
    gambarNama(p);
    gambarLanyard(p);
    gambarKursor(p, l, t, lebar);
    gambarTirai(p);
    gambarKaki(l, lebar, p);
    if (!pintu) {
      ORANG.style.opacity = 1;
      gambarBaris(0);
      JUDUL.style.opacity = 0;
      debu.gambar(0);
      return;
    }
    const urai = antara(p, ...DEBU),
      bisa = debu.gambar(urai);
    ORANG.style.opacity = bisa ? (urai ? 0 : 1) : 1 - halus(antara(p, DEBU[0], DEBU[0] + 0.12));
    // tulisan aslinya mengambil alih begitu butir-butirnya sudah duduk
    JUDUL.style.opacity = bisa
      ? antara(p, DEBU[1] - 0.05, DEBU[1] - 0.005)
      : antara(p, DEBU[0] + 0.08, DEBU[0] + 0.2);
    gambarBaris(p);
  };

  const jarak = () => Math.round(studio.clientHeight * PANJANG);
  HTML.classList.add('punya-about');
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    let p = 0,
      tujuan = 0,
      lalu = 0;
    // Hero dan About ditahan di tempat dengan position: sticky (LandingPage.css, AboutSection.css), bukan digeser JavaScript,
    // jadi di HP tidak bergetar mengikuti jari. Ujung adegan dan awal About adalah titik gulir yang sama.
    const awalAbout = () => bagian.offsetTop + jarak();
    studio.classList.add('berjalan');
    bagian.classList.add('ruang-transisi');
    about.awal = awalAbout;
    about.jarak = jarak;
    navbar = buatNavbarTurun();
    navbar.tutup(true);
    ukur();
    gambar(0);
    const baca = () => {
      tujuan = antara(scrollY, bagian.offsetTop, awalAbout());
      // navbar tetap tampil sebentar setelah About terbuka, baru disingkirkan kursor saat digulir (navbarDibawa.js)
      const lepasNav = scrollY > awalAbout() + studio.clientHeight * 0.5;
      HTML.classList.toggle('nav-dirakit', tujuan > 0.8 && !lepasNav);
      if (lepasNav) navbar.selesaikan();
    };
    const ukurUlang = () => {
      kunci = '';
      ukurKalauBerubah();
      baca();
      gambar(p);
    };
    const pengamat = new ResizeObserver(ukurUlang);
    pengamat.observe(studio);
    pengamat.observe(about.querySelector('.section-title'));
    addEventListener('scroll', baca, { passive: true });
    addEventListener('load', ukurUlang);
    FOTO.addEventListener('load', ukurUlang); // debunya disusun dari foto ini, yang di HP sering baru selesai belakangan
    document.fonts?.ready.then(() => studio.classList.contains('berjalan') && ukurUlang());
    // adegannya mengejar posisi gulir dengan mulus, dan tidak pernah lebih cepat dari TERCEPAT
    const kejar = (waktu) => {
      const dt = Math.min(0.05, waktu - lalu);
      lalu = waktu;
      const beda = tujuan - p;
      if (!beda) {
        // berhenti di tengah adegan: kain dan kartunya tetap bergoyang pelan
        if (tertutup && !lewat) {
          if (pintu && !g.hp) gambarTirai(p); // di HP kainnya diam selama tidak digulir
          gambarLanyard(p);
        }
        return;
      }
      // pengunjung sudah menggulir melewati ujungnya: sisanya diselesaikan cepat, supaya tidak terpotong di tengah
      const telat = scrollY > awalAbout() + studio.clientHeight * 0.12,
        lama = (g.hp ? TERCEPAT_HP : TERCEPAT) * (telat ? 0.35 : beda > 0 ? 1 : 0.6),
        batas = dt / lama,
        langkah = beda * (1 - Math.exp(-dt * 9));
      p = Math.abs(beda) < 0.0006 ? tujuan : p + Math.min(batas, Math.max(-batas, langkah));
      // sudah jauh dari sini: tidak perlu diperagakan
      if (scrollY > jarak() + studio.clientHeight) p = 1;
      gambar(p);
    };
    gsap.ticker.add(kejar);
    const lepasMendarat = pasangMendarat({ letak: awalAbout, siap: () => p > 0.97 });
    // berhenti di tengah adegan: diteruskan searah gulirannya sampai hero atau About-nya utuh
    const bantu = buatBantuGulir({
      letak: () => (scrollY - bagian.offsetTop) / studio.clientHeight,
      layar: () => studio.clientHeight,
      saatMulai: () => HTML.classList.remove('berhenti-di-about'),
      tuju: (t, arah, sudahMundur) => {
        const ujung = jarak() / studio.clientHeight;
        if (t < 0.004 || t > ujung - 0.004) return (bantu.utuh(), null);
        // tersenggol sedikit dari hero atau dari awal About: dikembalikan
        const tersenggol = arah > 0 ? t < 0.05 : t > ujung - 0.05;
        if (tersenggol && sudahMundur) return null;
        return arah > 0 !== tersenggol ? ujung : 0;
      },
    });
    return () => {
      bantu.buang();
      lepasMendarat();
      gsap.ticker.remove(kejar);
      pengamat.disconnect();
      removeEventListener('scroll', baca);
      removeEventListener('load', ukurUlang);
      FOTO.removeEventListener('load', ukurUlang);
      gambar(0);
      studio.classList.remove('berjalan');
      bagian.classList.remove('ruang-transisi');
      about.classList.remove('di-balik');
      HTML.classList.remove('nav-dirakit');
      navbar.lepas();
      delete about.awal;
      delete about.jarak;
    };
  });
  // animasi dimatikan: tanpa adegan, navbar cukup muncul begitu hero lewat
  mm.add('(prefers-reduced-motion: reduce)', () => {
    const cek = () => HTML.classList.toggle('nav-di-hero', scrollY < studio.clientHeight * 0.5);
    cek();
    addEventListener('scroll', cek, { passive: true });
    return () => {
      removeEventListener('scroll', cek);
      HTML.classList.remove('nav-di-hero');
    };
  });
  return () => {
    mm.revert();
    HTML.classList.remove('punya-about');
  };
}
