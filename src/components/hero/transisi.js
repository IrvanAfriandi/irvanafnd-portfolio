// Transisi dari hero ke About. Semuanya mengikuti posisi gulir, jadi bisa maju mundur dan tidak menahan pengunjung:
// 1. dua kursor menarik lengkungan merah sampai memenuhi layar
// 2. kursor yang sama membawa kartu About Me dan map My Projects naik keluar layar, sementara tulisan skill raksasa
//    meluncur di belakang foto
// 3. foto terurai jadi debu yang tersedot ke huruf A di "Afriandi" (debu.js), lalu kamera masuk menembus huruf itu
// 4. di dalamnya gerbang lengkungan berlapis terbuka satu per satu, dan judul About mendarat di tempatnya
// 5. setelah About terbuka, kursor membawa turun navbarnya (navbarTurun.js)
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { IRVAN, REACT, modeHp, panah, tirai } from './alat';
import { buatDebu } from './debu';
import { EM, HURUF, NAIK, TEBAL_MASUK, TITIK_MASUK } from './huruf';
import { SKILL, URUTAN_SKILL } from './ikonSkill';
import { buatNavbarTurun } from './navbarTurun';

// letak lengkungan di dalam gambar hero (piksel gambar)
const LENGKUNG = {
  laptop: { iw: 1400, ih: 788, x0: 412.5, x1: 850.5, y0: 170, y1: 708 },
  hp: { iw: 800, ih: 1422, x0: 51, x1: 768, y0: 572.5, y1: 1422 },
};
const PANJANG = 2.5, // jarak gulir, dalam tinggi layar
  TERBUKA = 0.98, // saat gerbang terakhir sudah lewat dan judulnya mendarat
  NAIKKAN = 0.78; // About dinaikkan sejauh ini supaya sudah menunggu di balik gerbang
// waktu tiap adegan, dalam bagian dari seluruh jarak gulir
const MERAH_PENUH = 0.27,
  JEMPUT = [0.26, 0.33],
  BAWA = [0.345, 0.46],
  TULISAN = [0.28, 0.62],
  DEBU = [0.42, 0.67],
  MASUK = [0.54, 0.75],
  GERBANG = [0.66, 0.97];
// warna gerbang dari yang terluar; di dalam lapis terakhir terlihat About
const LAPIS = ['#dc2626', '#b91c1c', '#fff', '#dc2626', '#fbd5d5'];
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
    PINTU = cari('.bk-pintu'),
    GAPURA = cari('.bk-gerbang'),
    JUDUL = cari('.bk-judul'),
    BARIS = cari('.bk-baris'),
    SEBAR = cari('.bk-bintang'),
    KOTAK = cari('.kb-kotak'),
    UKURAN = KOTAK.querySelector('em'),
    KURSOR = [...BK.querySelectorAll('.cur')];
  [IRVAN, REACT].forEach((n, i) => {
    KURSOR[i].innerHTML = panah(...n);
  });
  const LABEL = KURSOR.map((k) => k.querySelector('b')),
    KATA = [
      ['Irvan', 'naik ya'],
      ['React', 'ikut ke atas'],
    ];
  // tulisan skill dari daftar yang sama dengan About, dibagi rata ke tiap baris
  const isiBaris = (jumlah) => {
    const n = Math.ceil(URUTAN_SKILL.length / jumlah);
    BARIS.innerHTML = Array.from({ length: jumlah }, (_, i) => {
      const isi = URUTAN_SKILL.slice(i * n, i * n + n)
        .map((s) => `<span>${s}</span><svg viewBox="-1 -1 2 2"><path d="${BINTANG}"/></svg>`)
        .join('');
      return `<div>${isi}${isi}</div>`;
    }).join('');
  };
  let g,
    tertutup = false,
    pintu = false,
    lewat = false,
    navbar;

  const ukurAdegan = () => {
    const { w, h, hp } = g,
      R = studio.getBoundingClientRect(),
      nm = MERAH.querySelector('.nm'),
      fs = parseFloat(getComputedStyle(nm).fontSize),
      kecil = fs / EM;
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
    // huruf nama digambar ulang sebagai garis, persis di atas tulisan aslinya
    let hurufA;
    const isi = [];
    nm.querySelectorAll('span').forEach((s) => {
      const t = s.firstChild,
        q = document.createRange();
      [...t.data].forEach((c, i) => {
        q.setStart(t, i);
        q.setEnd(t, i + 1);
        const r = q.getBoundingClientRect(),
          x = r.left - R.left,
          y = r.top - R.top + NAIK * kecil,
          tr = `translate(${x} ${y}) scale(${kecil} ${-kecil})`;
        if (c === 'A') hurufA = { x, y, tr };
        isi.push(
          `<path ${c === 'A' ? 'class="huruf kaca"' : 'class="huruf"'} transform="${tr}" d="${HURUF[c]}"/>`,
        );
      });
    });
    PINTU.innerHTML = `<g><path class="tembok" transform="${hurufA.tr}" fill-rule="evenodd" d="M-60000-60000H60000V60000H-60000Z${HURUF.A}"/>${isi.join('')}</g>`;
    g.kamera = PINTU.firstChild;
    g.kaca = PINTU.querySelector('.kaca');
    g.a = [hurufA.x + TITIK_MASUK[0] * kecil, hurufA.y - TITIK_MASUK[1] * kecil];
    g.zum = Math.log((Math.hypot(w, h) / 2 / (TEBAL_MASUK * kecil)) * 1.12);
    // foto yang akan terurai, dilihat di letaknya saat layar sudah merah penuh
    ORANG.style.transform = '';
    const f = FOTO.getBoundingClientRect();
    debu.ukur(
      FOTO,
      { x: f.left - R.left, y: f.top - R.top + Math.max(0, g.bawah), w: f.width, h: f.height },
      w,
      h,
      hp,
    );
    // gerbang: bentuknya sama dengan lengkungan di belakang foto
    g.lapis = hp ? LAPIS.slice(0, 4) : LAPIS;
    GAPURA.innerHTML = g.lapis
      .map((c) => `<path fill="${c}" fill-rule="evenodd"/><path class="lis"/>`)
      .join('');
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
    // bintang dan titik menyebar dari belakang orangnya
    const n = hp ? 8 : 16;
    g.pusat = [g.x + (w - g.kanan - g.x) / 2, h * 0.52];
    g.sebar = Array.from({ length: n }, (_, i) => ({
      sudut: (i / n) * Math.PI * 2 + (i % 3) * 0.21,
      jauh: Math.hypot(w, h) * (0.42 + ((i * 7) % 5) * 0.09),
      besar: (hp ? 9 : 13) * (0.7 + ((i * 5) % 4) * 0.42),
      tunda: ((i * 3) % 7) * 0.03,
    }));
    SEBAR.innerHTML = g.sebar
      .map((_, i) => {
        if (i % 3 === 2) return '<circle r="0.45"/>';
        if (i % 3 === 0) return `<path d="${BINTANG}"/>`;
        // logo skill yang tadinya terbang di hero
        const isi = SKILL[URUTAN_SKILL[(i * 5) % URUTAN_SKILL.length]]
          .map((d) => `<path d="${d}"/>`)
          .join('');
        return `<g><g class="logo" transform="scale(.034) translate(-50 -50)">${isi}</g></g>`;
      })
      .join('');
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

  // letak kursor ke-i: pojok merah, menjemput barangnya, lalu membawanya naik keluar layar
  const gambarKursor = (p, l, t, lebar) => {
    const datang = halus(antara(p, 0, 0.045)),
      jemput = halus(antara(p, ...JEMPUT));
    [l, l + lebar].forEach((x, i) => {
      const arah = i ? 1 : -1,
        b = g.barang[i],
        bawa = halus(antara(p, BAWA[0] + i * 0.012, BAWA[1])),
        // titik pegangan: atas kartu, dan lidah map
        px = b.x + b.w * (i ? 0.62 : 0.5),
        py = b.y + b.h * (i ? 0.4 : 0.36),
        // menepi sedikit sambil naik, supaya tidak lewat di depan wajah
        tepi = g.hp ? (i ? g.w * 0.72 - b.x : g.w * -0.13) : g.w * 0.03,
        dx = tepi * Math.sin(Math.PI * bawa * 0.8),
        dy = -(b.y + b.h + 90) * bawa,
        miring = arah * 10 * Math.sin(Math.PI * bawa);
      b.el.style.transform = bawa ? `translate(${dx / b.f}px,${dy / b.f}px) rotate(${miring}deg)` : '';
      let kx = campur(campur(x + arah * 190, x, datang), px, jemput),
        ky = campur(campur(t + 130, t, datang), py, jemput) - Math.sin(Math.PI * jemput) * 40;
      if (bawa) [kx, ky] = [px + dx, py + dy];
      KURSOR[i].style.transform = `translate(${kx}px,${ky}px)`;
      KURSOR[i].style.opacity = datang;
      KURSOR[i].classList.toggle('klik', p > JEMPUT[1] && p < BAWA[0] + 0.008);
      const kata = KATA[i][p > JEMPUT[1] ? 1 : 0];
      if (LABEL[i].textContent !== kata) LABEL[i].textContent = kata;
    });
  };
  const gambarBaris = (p, skala, pudar) => {
    const masuk = 1 - (1 - antara(p, TULISAN[0], TULISAN[0] + 0.12)) ** 3,
      jalan = antara(p, ...TULISAN);
    g.baris.forEach((b) => {
      const awal = b.arah < 0 ? 0 : -(b.lebar / 2),
        x = awal + b.arah * jalan * Math.min(g.w * 0.55, b.lebar * 0.4) - b.arah * (1 - masuk) * (g.w + 60);
      b.el.style.transformOrigin = `${g.a[0]}px ${g.a[1] - b.y}px`;
      b.el.style.transform = `scale(${skala}) translateX(${x}px)`;
      b.el.style.opacity = pudar;
    });
    g.sebar.forEach((b, i) => {
      const q = antara(p, TULISAN[0] - 0.01 + b.tunda * 0.8, 0.68),
        r = b.jauh * (1 - (1 - q) ** 2) * (1 + (skala - 1) * 0.35),
        u = b.besar * (0.4 + q * 1.3);
      SEBAR.children[i].setAttribute(
        'transform',
        `translate(${g.pusat[0] + Math.cos(b.sudut) * r} ${g.pusat[1] + Math.sin(b.sudut) * r}) rotate(${q * 260}) scale(${q ? u : 0})`,
      );
    });
    SEBAR.style.opacity = pudar;
  };
  const gambarKamera = (z, p) => {
    const s = Math.exp(g.zum * z ** 1.25),
      ke = halus(jepit(z * 1.5)),
      x = campur(g.a[0], g.w / 2, ke),
      y = campur(g.a[1], g.h / 2, ke);
    g.kamera.setAttribute(
      'transform',
      `translate(${x} ${y}) rotate(${-10 * halus(z)}) scale(${s}) translate(${-g.a[0]} ${-g.a[1]})`,
    );
    g.kaca.style.opacity = p < GERBANG[0] ? 1 : 0;
    g.sasaran = [x, y];
    return s;
  };
  // gerbang berlapis: tiap lengkungan tumbuh dari tengah sampai keluar layar, bergiliran dari yang terluar
  const lengkung = (s, dasar = s) => {
    const { w, h } = g,
      x = w / 2,
      y = h * 0.52 - dasar * 0.12,
      b = y + dasar * 1.55;
    return `M${x - s} ${b}V${y}A${s} ${s} 0 0 1 ${x + s} ${y}V${b}Z`;
  };
  const gambarGerbang = (p) => {
    const n = g.lapis.length,
      [a, b] = GERBANG,
      jeda = (b - a) * 0.11,
      lama = b - a - jeda * n,
      penuh = Math.hypot(g.w, g.h) * 0.62,
      s = Array.from(
        { length: n + 1 },
        (_, i) => penuh * antara(p, a + i * jeda, a + i * jeda + lama) ** 2.1,
      );
    g.lapis.forEach((_, i) => {
      const [el, lis] = [GAPURA.children[i * 2], GAPURA.children[i * 2 + 1]];
      // lapis terdalam berlubang, supaya About dan judulnya terlihat di belakangnya
      const isi = s[i] && s[i + 1] < penuh ? lengkung(s[i]) + (s[i + 1] ? lengkung(s[i + 1]) : '') : '';
      el.setAttribute('d', isi);
      // lis tipis di sisi dalam lengkungan
      lis.setAttribute('d', isi && s[i] > s[i + 1] * 1.12 ? lengkung(s[i] * 0.9, s[i]) : '');
      lis.setAttribute('stroke', g.lapis[i] === '#fff' || i === n - 1 ? '#dc2626' : '#ffffff8c');
      lis.setAttribute('stroke-width', Math.max(1, s[i] * 0.009));
    });
    GAPURA.style.background = s[0] < penuh ? '#fffaf3' : 'none';
    // judulnya raksasa selama gerbang terbuka, lalu mengecil ke letak judul About yang asli
    const asli = document.querySelector('#biodata .section-title');
    if (!asli || !s[n]) return (JUDUL.style.opacity = 0);
    const r = asli.getBoundingClientRect(),
      R = studio.getBoundingClientRect(),
      lebar = JUDUL.offsetWidth,
      tinggi = JUDUL.offsetHeight,
      q = halus(antara(p, 0.9, TERBUKA)),
      // ikut membesar bersama gerbangnya, jadi selalu terbaca utuh
      besar = Math.min(g.w * (g.hp ? 0.88 : 0.76), s[n] * 1.7) / lebar,
      z = campur(besar, 1, q);
    JUDUL.style.opacity = 1;
    JUDUL.style.transform = `translate(${campur(g.w / 2, r.left - R.left + r.width / 2, q) - (lebar * z) / 2}px,${campur(g.h * 0.5 - (tinggi * z) / 2, r.top - R.top, q)}px) scale(${z})`;
  };

  const saklar = (nama, nyala, el = studio) => el.classList.toggle(nama, nyala);
  const gambar = (p) => {
    if (!g) return;
    const tutup = p > 0.002;
    if (tutup !== tertutup) {
      tertutup = tutup;
      if (tutup) ukur();
      BK.style.visibility = tutup ? 'visible' : '';
      saklar('tertutup', tutup);
      H.dispatchEvent(new CustomEvent('tertutup', { detail: tutup }));
    }
    tirai.tutup = p < 0.9;
    if (pintu !== p >= MERAH_PENUH) saklar('pintu', (pintu = !pintu));
    if (lewat !== p >= TERBUKA) {
      lewat = !lewat;
      saklar('lewat', lewat);
      // sudah jauh melewati About, atau malah kembali ke atas: tidak perlu diperagakan
      const jauh = scrollY > bagian.offsetTop + g.h * (PANJANG + 0.5);
      if (lewat) navbar.buka(jauh);
      else navbar.tutup(p < 0.5);
    }
    saklar('judul-menunggu', !lewat, HTML);
    saklar('gerbang', p >= GERBANG[0]);
    if (!tutup || lewat) return;
    const q = halus(antara(p, 0.035, MERAH_PENUH)),
      l = campur(g.x, 0, q),
      t = campur(g.y, 0, q),
      r = campur(g.kanan, 0, q),
      b = campur(g.bawah, Math.min(0, g.bawah), q),
      lebar = g.w - l - r,
      jari = (lebar / 2) * (1 - halus(jepit((q - 0.45) / 0.55)));
    MERAH.style.clipPath = pintu
      ? 'none'
      : `inset(${t}px ${r}px ${b}px ${l}px round ${jari}px ${jari}px 0 0)`;
    const tinggi = Math.min(g.h, g.h - b) - t;
    KOTAK.style.cssText = `left:${l}px;top:${t}px;width:${lebar}px;height:${tinggi}px;opacity:${antara(p, 0, 0.03) * (1 - antara(p, MERAH_PENUH - 0.025, MERAH_PENUH + 0.01))}`;
    UKURAN.style.top = `${Math.max(-32, 10 - t)}px`; // di atas kotak, jadi tidak menutupi wajah
    UKURAN.textContent = `${Math.round(lebar)} × ${Math.round(tinggi)}`;
    // bawah foto ikut turun supaya potongan jasnya tidak menggantung
    ORANG.style.transform = `translateY(${Math.max(0, g.bawah) * q}px)`;
    MERAH.querySelector('.ro').style.opacity = 1 - antara(p, MERAH_PENUH, MERAH_PENUH + 0.05);
    gambarKursor(p, l, t, lebar);
    if (!pintu) {
      ORANG.style.opacity = 1;
      debu.gambar(0);
      return;
    }
    const z = antara(p, ...MASUK),
      s = gambarKamera(z, p);
    // setelah kamera dihitung, supaya debunya mengejar letak huruf A yang sekarang
    const urai = antara(p, ...DEBU),
      bisa = debu.gambar(urai, g.sasaran);
    ORANG.style.opacity = bisa ? (urai ? 0 : 1) : 1 - halus(antara(p, DEBU[0], DEBU[0] + 0.12));
    PINTU.style.visibility = z === 1 ? 'hidden' : '';
    gambarBaris(p, Math.min(s, 6), 1 - antara(z, 0.12, 0.4));
    if (p >= GERBANG[0]) gambarGerbang(p);
  };

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const s = { p: 0 },
      jarak = () => studio.clientHeight * PANJANG,
      naikkan = () => {
        bagian.style.marginBottom = `${-studio.clientHeight * NAIKKAN}px`;
      };
    studio.classList.add('berjalan');
    navbar = buatNavbarTurun();
    navbar.tutup(true);
    naikkan();
    ukur();
    gambar(0);
    ScrollTrigger.addEventListener('refreshInit', naikkan);
    // navbar tetap tampil sebentar setelah About terbuka, baru ikut aturan biasanya (sembunyi saat digulir turun)
    ScrollTrigger.create({
      trigger: bagian,
      start: () => 'top+=' + jarak() * 0.85 + ' top',
      end: () => '+=' + studio.clientHeight * (PANJANG * 0.15 + 0.5),
      onLeave: () => navbar.selesaikan(),
      toggleClass: { targets: HTML, className: 'nav-dirakit' },
      refreshPriority: 1,
    });
    gsap.to(s, {
      p: 1,
      ease: 'none',
      onUpdate: () => gambar(s.p),
      scrollTrigger: {
        trigger: bagian,
        pin: studio,
        start: 'top top',
        end: () => '+=' + jarak(),
        scrub: 0.35,
        anticipatePin: 1,
        refreshPriority: 2,
        onRefresh: () => {
          ukur();
          gambar(s.p);
        },
      },
    });
    return () => {
      ScrollTrigger.removeEventListener('refreshInit', naikkan);
      gambar(0);
      studio.classList.remove('berjalan');
      HTML.classList.remove('judul-menunggu', 'nav-dirakit');
      navbar.lepas();
      bagian.style.marginBottom = '';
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
  ScrollTrigger.sort();
  return () => mm.revert();
}
