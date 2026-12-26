// Perpindahan About ke Experience, digerakkan gulir (naik = mundur):
// tali yang sudah menegang (about/taliTegang.js) lepas dari gantungannya, lalu kartu dan talinya jatuh dan kartunya ditangkap dua
// kursor. Bagian itu berjalan dengan waktunya sendiri (taliJatuh.js). Sesudah tertangkap, tali di balik kartu terbentang dan
// melebar jadi pita raksasa, lalu kartunya berbalik, membesar, dan mendarat menjadi kartu pertama mengikuti gulir.
import { IRVAN, POWER_BI, antar, modeHp, panah } from '../hero/alat';
import { pasangMendarat } from '../hero/mendarat';
import { buatTaliJatuh } from './taliJatuh';
import { titikLepas } from './taliTegang';

const jepit = (v) => Math.min(1, Math.max(0, v));
const antara = (p, a, b) => jepit((p - a) / (b - a));
const halus = (q) => q * q * (3 - 2 * q);
const campur = (a, b, q) => a + (b - a) * q;
const TERTANGKAP = 0.15, // sesudah talinya lepas kartunya selalu sampai ke tangan kursor, walau gulirannya berhenti
  JATUH = 0.36, // detik kartunya jatuh bebas sebelum tertangkap
  MENGAIT = 0.45; // detik talinya terkait lagi saat digulir naik
const ULANG = 'WORK EXPERIENCE  •  '.repeat(16);

export function mulaiKeExperience(ruang) {
  const about = document.getElementById('biodata'),
    exp = document.getElementById('work-experience'),
    tali = about?.querySelector('.about-lanyard'),
    kartu = tali?.querySelector('.lanyard-kartu'),
    asal = kartu?.querySelector('.about-profile-card'),
    tujuan = exp?.querySelector('.exp-card');
  if (!tujuan || !asal || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  ruang.classList.add('jalan');
  antar.p = 0;

  const lapis = document.createElement('div');
  lapis.className = 'ke-exp kb-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  // pitanya dua potong, supaya bagian akhirnya melintas di atas bagian awalnya
  const potong = (n) =>
    `<g><mask id="ke-exp-topeng${n}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="6000" height="6000"><path stroke="#fff"/></mask><path class="blk"/><path class="dpn"/><path class="alas" id="ke-exp-jalur${n}"/><g mask="url(#ke-exp-topeng${n})"><text><textPath href="#ke-exp-jalur${n}">${ULANG}</textPath></text></g></g>`;
  lapis.innerHTML = `<svg class="ke-exp-pita"><g class="jatuh"></g><path class="tutup gelap"/>${potong(1)}${potong(2)}<path class="tutup"/></svg>
    <div class="ke-exp-kartu"><div class="muka"></div><div class="balik"><b>Work<br>Experience</b></div></div>
    <div class="cur hd">${panah(...IRVAN)}</div><div class="cur hd">${panah(...POWER_BI)}</div>`;
  const POTONG = [...lapis.querySelectorAll('.ke-exp-pita > g:not(.jatuh)')].map((g) => ({
      garis: g.querySelectorAll('path:not(.alas)'),
      alas: g.querySelector('.alas'),
      teks: g.querySelector('text'),
      huruf: g.querySelector('textPath'),
      L: 1,
    })),
    TUTUP = lapis.querySelectorAll('.tutup'),
    TALI = tali.querySelector('.lanyard-tali'),
    JEPITAN = tali.querySelector('.lanyard-jepit'),
    JATUHAN = lapis.querySelector('.jatuh'),
    taliJatuh = buatTaliJatuh(TALI, JATUHAN),
    KARTU = lapis.querySelector('.ke-exp-kartu'),
    MUKA = lapis.querySelector('.muka'),
    BALIK = lapis.querySelector('.balik'),
    JUDUL = BALIK.querySelector('b'),
    KURSOR = [...lapis.querySelectorAll('.cur')];
  KURSOR[0].querySelector('b').textContent = 'dapat!';
  KURSOR[1].querySelector('b').textContent = 'angkat!';

  let panjang = 1,
    tebal = 60,
    ukuran = '',
    raf = 0,
    p = -1,
    lalu = 0,
    waktu = 0,
    laju = 0, // kecepatan p per detik
    adegan = null, // tali dan kartu yang sedang jatuh: { t, x, y, putar, vx, vy, vs }; sesudah tertangkap jadi selisih dari letak tujuannya
    langsung = false, // digulir terlalu kencang: jatuhnya terlewat, kartunya datang dari atas layar
    terkait = 1;
  const siapkan = () => {
    tebal = Math.min(78, innerWidth * 0.14);
    const w = innerWidth,
      h = innerHeight,
      a = tali.getBoundingClientRect(),
      ax = a.left + a.width / 2,
      kotak = tujuan.parentElement.getBoundingClientRect(),
      ujung = kotak.left > 50 ? kotak.left - 28 : 0,
      awalan = `M${ax} -90C${ax} ${h * 0.45} ${w * 0.12} ${h * 0.98} ${w * 0.45} ${h * 0.82}S${w * 1.06} ${h * 0.62} ${w * 0.84} ${h * 0.26}`,
      lanjutan = `C${w * 0.62} ${-h * 0.1} ${w * 0.4} ${h * 0.06} ${w * 0.3} ${h * 0.48}S${ujung} ${h * 0.8} ${ujung} ${h * 1.2}`,
      // potongan pertama diteruskan sedikit melewati sambungan, jadi lintasannya memakai seluruh garis
      jalur = [awalan + lanjutan, `M${w * 0.84} ${h * 0.26}${lanjutan}`];
    POTONG.forEach((g, i) => {
      g.garis.forEach((e) => e.setAttribute('d', jalur[i]));
      g.teks.style.fontSize = `${tebal * 0.46}px`;
      g.teks.setAttribute('dy', tebal * 0.16);
      g.L = g.garis[0].getTotalLength();
    });
    // hurufnya hanya mengikuti potongannya sendiri
    POTONG[0].alas.setAttribute('d', awalan);
    POTONG[1].alas.setAttribute('d', jalur[1]);
    panjang = POTONG[0].L;
    POTONG[0].L -= POTONG[1].L;
    const m = asal.cloneNode(true);
    m.querySelectorAll('.kb-tunggu').forEach((e) => e.classList.remove('kb-tunggu'));
    m.querySelectorAll('[itemprop]').forEach((e) => e.removeAttribute('itemprop'));
    m.inert = true;
    const tombol = tali.querySelector('.lanyard-tombol')?.cloneNode(true);
    if (tombol) tombol.inert = true;
    MUKA.replaceChildren(...[m, tombol, JEPITAN.cloneNode(true)].filter(Boolean));
    MUKA.style.width = `${asal.offsetWidth}px`;
    MUKA.style.height = `${asal.offsetHeight}px`;
  };

  // posisi gulir awal dan akhir, dihitung dari letak bagian saat ini
  const maju = () => {
    const T = innerHeight,
      // dihitung dari ujung About, karena About sendiri disematkan selama transisi dari hero
      bawah = ruang.getBoundingClientRect().top,
      e = exp.getBoundingClientRect(),
      k = tujuan.getBoundingClientRect(),
      mulai = Math.max(bawah - T * titikLepas(), bawah - about.offsetHeight - 120 + T * 0.1),
      akhir = Math.min(k.top - T * 0.5, e.top - 130);
    return akhir <= mulai ? (akhir > 0 ? 0 : 1) : jepit(-mulai / (akhir - mulai));
  };

  const pasang = (ya) => {
    if (ya === lapis.isConnected) return;
    if (!ya) return lapis.remove();
    const u = `${innerWidth}x${innerHeight}`;
    if (u !== ukuran || lalu === 0) siapkan();
    ukuran = u;
    document.body.append(lapis);
  };
  const gambar = () => {
    const tunggu = tujuan.classList.contains('kb-tunggu'),
      k = tujuan.getBoundingClientRect(),
      // sudah mendarat, tapi kartu aslinya belum sempat dibuka
      tahan = p >= 1 && tunggu && k.bottom > 0 && k.top < innerHeight,
      mulai = p > 0 || adegan || terkait < 1,
      jalan = (mulai && p < 1) || tahan;
    antar.p = p;
    antar.jalan = !!mulai && p < 1;
    exp.classList.toggle('exp-mendarat', p > 0.9);
    kartu.style.visibility = TALI.style.visibility = mulai ? 'hidden' : '';
    tujuan.style.visibility = p < 0.9 ? 'hidden' : '';
    pasang(jalan);
    lalu = jalan ? 1 : 0;
    if (!jalan) return;

    const w = innerWidth,
      h = innerHeight,
      r = tali.getBoundingClientRect(),
      hp = modeHp();

    const m = new DOMMatrix(getComputedStyle(kartu).transform),
      lw = asal.offsetWidth,
      lh = asal.offsetHeight,
      // menempel di lanyard aslinya selama belum jauh; sesudah talinya lepas, kartunya tidak lagi ikut halaman
      lekat = adegan || langsung ? 0 : 1 - antara(p, 0, 0.1),
      asli = kartu.getBoundingClientRect(),
      ax = campur(r.left + r.width / 2, asli.left + asli.width / 2, lekat),
      tengah = r.top + kartu.offsetTop + lh / 2,
      ay = campur(
        langsung ? -lh / 2 - 60 : Math.max(hp ? -lh / 2 - 60 : h * 0.5, tengah),
        asli.top + asli.height / 2,
        lekat,
      ),
      s1 = halus(antara(p, 0, 0.5)),
      s2 = halus(antara(p, 0.5, 0.97)),
      mx = w * (w < 768 ? 0.5 : 0.6),
      my = h * 0.5,
      x0 = campur(campur(ax, mx, s1), k.left + k.width / 2, s2),
      y0 = campur(campur(ay, my, s1) + Math.sin(s1 * Math.PI) * h * 0.1, k.top + k.height / 2, s2),
      sudut0 = (Math.atan2(m.b, m.a) * 180) / Math.PI,
      putar0 = sudut0 * lekat + Math.sin(antara(p, 0, 0.97) * Math.PI * 2) * -13,
      balik = 180 * halus(antara(p, 0.26, 0.56)),
      lebar = campur(lw, k.width, halus(antara(p, 0.56, 0.95))),
      tinggi = campur(lh, k.height, halus(antara(p, 0.56, 0.95))),
      putih = halus(antara(p, 0.7, 0.9)),
      { x, y, putar } = kartuJatuh(x0, y0, putar0, asli, sudut0);
    // pitanya mulai dari balik kartu, tempat talinya terkulai; di HP dari atas layar
    const pangkal = hp ? Math.max(0, r.top + kartu.offsetTop + 90) : Math.max(0, y),
      pita = campur(13, tebal, halus(antara(p, 0.06, 0.32))),
      kepala = campur(pangkal, panjang, halus(antara(p, 0.05, 0.62))),
      ekor = campur(hp ? pangkal * 0.62 : pangkal, panjang, halus(antara(p, hp ? 0.42 : 0.2, 0.96)));
    POTONG.forEach((g, i) => {
      // sedikit dilebihkan di sambungan, supaya tidak ada celah
      const awal = i ? POTONG[0].L : 0,
        a = Math.max(0, ekor - awal),
        b = Math.max(0, kepala - awal);
      g.teks.style.opacity = antara(p, 0.18, 0.28);
      g.garis.forEach((e) => {
        e.style.strokeWidth = pita;
        // bayangan potongan kedua mulai sedikit lebih jauh, supaya tidak menggaris di sambungan
        const blk = e.classList.contains('blk'),
          m = i && blk ? Math.max(a, 18) : a,
          n = i ? b : Math.min(b, g.L + (blk ? 24 : 3));
        e.style.strokeDasharray = `0 ${m} ${Math.max(0, n - m)} ${panjang * 2}`;
        e.style.visibility = n - m > 0.5 ? '' : 'hidden';
      });
      g.huruf.setAttribute('startOffset', campur(-1100, -80, p) - awal);
    });
    // kedua ujung pitanya membulat rapi: setengah lingkaran yang menghadap keluar
    const ujung = (di, arah) => {
      if (di < 1 || di > panjang - 1) return '';
      const a = POTONG[0].garis[0].getPointAtLength(di),
        b = POTONG[0].garis[0].getPointAtLength(di - arah * 3),
        d = Math.hypot(a.x - b.x, a.y - b.y) || 1,
        j = pita / 2,
        [ux, uy] = [(a.x - b.x) / d, (a.y - b.y) / d],
        [x, y] = [a.x - ux, a.y - uy];
      return `M${x + uy * j} ${y - ux * j}A${j} ${j} 0 0 1 ${x - uy * j} ${y + ux * j}Z`;
    };
    const tutup = kepala - ekor > 1 ? ujung(ekor, -1) + ujung(kepala, 1) : '';
    TUTUP.forEach((e) => e.setAttribute('d', tutup));

    KARTU.style.transform = `translate(${x}px,${y}px) rotate(${putar}deg) rotateY(${balik}deg)`;
    BALIK.style.width = `${lebar}px`;
    BALIK.style.height = `${tinggi}px`;
    BALIK.style.backgroundColor = `color-mix(in srgb, #fff ${putih * 100}%, #dc2626)`;
    JUDUL.style.fontSize = `${Math.min(64, lebar * 0.16)}px`;
    JUDUL.style.opacity = 1 - antara(p, 0.66, 0.8);
    MUKA.style.visibility = balik < 90 ? '' : 'hidden';
    BALIK.style.visibility = balik < 90 ? 'hidden' : '';
    KARTU.style.opacity = tunggu ? 1 : 1 - antara(p, 0.9, 1);

    // dua kursor yang menggotong kartunya
    const cos = Math.abs(Math.cos((balik * Math.PI) / 180)),
      g = (putar * Math.PI) / 180,
      datang = adegan ? halus(antara(adegan.t, 0, JATUH)) : 1,
      ada = (adegan ? datang : antara(p, 0.02, 0.1)) * (1 - antara(p, 0.88, 0.97));
    KURSOR.forEach((c, i) => {
      // datang dari samping, sampai tepat saat kartunya tertangkap
      const jauh = (1 - datang) * (i ? 260 : -260),
        ox = (i ? 0.36 : -0.4) * lebar * cos + jauh,
        oy = (i ? 0.4 : -0.36) * tinggi - Math.abs(jauh) * 0.4,
        tx = Math.min(w - (w < 768 ? 96 : 130), x + ox * Math.cos(g) - oy * Math.sin(g));
      c.style.transform = `translate(${tx}px,${Math.min(h - 50, y + ox * Math.sin(g) + oy * Math.cos(g))}px)`;
      c.style.opacity = ada;
    });
  };

  // Letak kartu selama adegan jatuh. Begitu tertangkap, sisa selisihnya dari letak yang diminta gulir diredam seperti pegas,
  // jadi tidak ada lompatan secepat apa pun halamannya digulir.
  const kartuJatuh = (x, y, putar, asli, sudut0) => {
    const kait = (x, y, putar) => {
      const a = (putar * Math.PI) / 180,
        d = asal.offsetHeight / 2 + 5;
      return { x: x + Math.sin(a) * d, y: y - Math.cos(a) * d };
    };
    if (!adegan) {
      if (terkait < 1 && p === 0) {
        JATUHAN.style.opacity = 1;
        taliJatuh.kaitkan(halus(terkait));
      } else taliJatuh.sembunyi();
      return { x, y, putar };
    }
    const d = adegan,
      dt = d.dt;
    d.t += dt;
    d.dt = 0;
    if (d.y === undefined)
      Object.assign(d, { x: asli.left + asli.width / 2, y: asli.top + asli.height / 2, putar: sudut0 });
    if (d.t < JATUH) {
      d.vs += 60 * dt;
      d.vy += 1700 * dt;
      d.y += d.vy * dt;
      d.putar += d.vs * dt;
    } else {
      if (!d.tertangkap) {
        d.tertangkap = true;
        d.x -= x;
        d.y -= y;
        d.putar -= putar;
      }
      for (const [k, v, w] of [
        ['x', 'vx', 9],
        ['y', 'vy', 9],
        ['putar', 'vs', 8],
      ]) {
        // pegas kurang redam: kartunya turun sedikit lagi, terangkat, lalu tenang
        const n = 4;
        for (let i = 0; i < n; i++) {
          d[v] += (-w * w * d[k] - 2 * 0.6 * w * d[v]) * (dt / n);
          d[k] += d[v] * (dt / n);
        }
      }
    }
    const letak = d.tertangkap ? { x: x + d.x, y: y + d.y, putar: putar + d.putar } : d;
    taliJatuh.maju(dt, kait(letak.x, letak.y, letak.putar));
    // talinya sudah terkulai di balik kartu dan memudar di sana; dari sini pitanya yang melanjutkan
    JATUHAN.style.opacity = 1 - Math.max(antara(d.t, 1.5, 1.8), antara(p, 0.22, 0.3));
    if (d.t > 1.9 && Math.abs(d.x) + Math.abs(d.y) + Math.abs(d.putar) < 0.4) adegan = null;
    return { x: letak.x, y: letak.y, putar: letak.putar };
  };

  const putarFrame = (kini) => {
    raf = 0;
    const dt = Math.min(0.05, waktu ? (kini - waktu) / 1000 : 1 / 60);
    // Experience masih jauh di bawah: belum ada yang perlu digambar
    if (p === 0 && !lalu && exp.getBoundingClientRect().top > innerHeight * 1.5) {
      waktu = 0;
      return;
    }
    waktu = kini;
    const m = maju(),
      hp = modeHp(),
      // di HP kartunya datang dari atas layar mengikuti jari, jadi tidak menutupi skill yang masih dibaca
      t = m > 0.004 ? Math.max(m, hp ? 0 : TERTANGKAP) : 0;
    if (t && p === 0 && !hp && !adegan && terkait === 1) {
      const y = kartu.getBoundingClientRect().top;
      // hanya kalau talinya memang sedang terlihat, bukan sesudah lompatan menu
      if (y > -250 && y < innerHeight * 0.95) {
        taliJatuh.mulai();
        adegan = { t: 0, dt: 0, vx: 0, vy: 0, vs: 0 };
      } else langsung = true;
    }
    const lama = p;
    if (p > 0.5) langsung = false;
    if (adegan) adegan.dt = dt * (m > 0.3 ? 2 : 1); // halamannya sudah jauh: adegannya dipercepat
    if (p < 0) p = t;
    else if (!adegan || adegan.tertangkap || !t) {
      const jarak = t - p,
        // tidak merayap di ujungnya, supaya talinya segera terkait lagi
        mau = Math.sign(jarak) * Math.min(jarak > 0 ? 1.3 : 2.1, Math.max(0.12, Math.abs(jarak) * 12));
      laju += (mau - laju) * Math.min(1, dt * (Math.abs(mau) < Math.abs(laju) ? 60 : 9));
      p = Math.abs(jarak) <= Math.max(0.0008, Math.abs(laju * dt)) ? t : jepit(p + laju * dt);
    }
    if (p === lama) laju = 0;
    // digulir naik lagi: kartunya kembali ke tempatnya, lalu talinya terkait lagi
    if (!hp && lama > 0 && p === 0) {
      terkait = 0;
      langsung = false;
    }
    if (!t && p === 0 && adegan) {
      adegan = null;
      terkait = 0;
    }
    if (terkait < 1) {
      const r = kartu.getBoundingClientRect(),
        terlihat = r.bottom > 0 && r.top < innerHeight;
      terkait = p > 0 || !terlihat ? 1 : Math.min(1, terkait + dt / MENGAIT);
    }
    gambar();
    if (p !== lama || lalu) raf = requestAnimationFrame(putarFrame);
    else waktu = 0;
  };
  const bangunkan = () => {
    raf ||= requestAnimationFrame(putarFrame);
  };
  addEventListener('scroll', bangunkan, { passive: true });
  addEventListener('resize', bangunkan);
  bangunkan();
  const lepasMendarat = pasangMendarat({
    letak: () => exp.getBoundingClientRect().top + scrollY - 120,
    siap: () => p > 0.97,
  });
  return () => {
    lepasMendarat();
    removeEventListener('scroll', bangunkan);
    removeEventListener('resize', bangunkan);
    cancelAnimationFrame(raf);
    lapis.remove();
    ruang.classList.remove('jalan');
    exp.classList.remove('exp-mendarat');
    kartu.style.visibility = TALI.style.visibility = tujuan.style.visibility = '';
    Object.assign(antar, { p: 1, jalan: false });
  };
}
