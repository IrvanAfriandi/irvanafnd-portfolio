// Perpindahan About ke Experience, digerakkan gulir (naik = mundur):
// tali yang sudah menegang (about/taliTegang.js) lepas dari gantungannya, lalu kartu dan talinya jatuh dan kartunya ditangkap dua
// kursor. Bagian itu berjalan dengan waktunya sendiri (taliJatuh.js). Sesudah tertangkap, tali di balik kartu terbentang dan
// melebar jadi pita raksasa, lalu kartunya berbalik dan mendarat menjadi lencana pengalaman pertama mengikuti gulir.
import { IRVAN, POWER_BI, antar, modeHp, panah } from '../hero/alat';
import { pasangMendarat } from '../hero/mendarat';
import { buatPita } from './pita';
import { buatTaliJatuh } from './taliJatuh';
import { titikLepas } from './taliTegang';

const jepit = (v) => Math.min(1, Math.max(0, v));
const antara = (p, a, b) => jepit((p - a) / (b - a));
const halus = (q) => q * q * (3 - 2 * q);
const campur = (a, b, q) => a + (b - a) * q;
const TERTANGKAP = 0.15, // sesudah talinya lepas kartunya selalu sampai ke tangan kursor, walau gulirannya berhenti
  JATUH = 0.36, // detik kartunya jatuh bebas sebelum tertangkap
  MENGAIT = 0.45; // detik talinya terkait lagi saat digulir naik

export function mulaiKeExperience(ruang) {
  const about = document.getElementById('biodata'),
    exp = document.getElementById('work-experience'),
    tali = about?.querySelector('.about-lanyard'),
    kartu = tali?.querySelector('.lanyard-kartu'),
    asal = kartu?.querySelector('.about-profile-card'),
    tujuan = exp?.querySelector('.exp-gantung');
  if (!tujuan || !asal || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  ruang.classList.add('jalan');
  antar.p = 0;

  const lapis = document.createElement('div');
  lapis.className = 'ke-exp kb-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  lapis.innerHTML = `<svg class="ke-exp-pita"><g class="jatuh"></g></svg><canvas class="ke-exp-pita"></canvas>
    <div class="ke-exp-kartu"><div class="muka"></div><div class="balik"><b>Work<br>Experience</b></div></div>
    <div class="cur hd">${panah(...IRVAN)}</div><div class="cur hd">${panah(...POWER_BI)}</div>`;
  const PITA = buatPita(lapis.querySelector('canvas')),
    TALI = tali.querySelector('.lanyard-tali'),
    TALI_EXP = exp.querySelector('.exp-tali'),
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
      k = tujuan.getBoundingClientRect(),
      // pitanya berakhir di tempat tali Experience mulai turun (experience/tali.js)
      ujung = modeHp() ? 0 : k.left + k.width / 2,
      lengkung = [
        [ax, -90, ax, h * 0.45, w * 0.12, h * 0.98, w * 0.45, h * 0.82],
        [w * 0.78, h * 0.66, w * 1.06, h * 0.62, w * 0.84, h * 0.26],
        [w * 0.62, -h * 0.1, w * 0.4, h * 0.06, w * 0.3, h * 0.48],
        [w * 0.2, h * 0.9, ujung, h * 0.8, ujung, h * 1.2],
      ].flat();
    // bagian akhirnya melintas di atas bagian awalnya
    panjang = PITA.ukur(w, h, tebal, lengkung, 2);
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
    kartu.style.visibility = TALI.style.visibility = mulai ? 'hidden' : '';
    tujuan.style.visibility = TALI_EXP.style.visibility = p < 0.9 ? 'hidden' : '';
    pasang(jalan);
    lalu = jalan ? 1 : 0;
    if (!jalan) return;

    const w = innerWidth,
      h = innerHeight,
      r = tali.getBoundingClientRect(),
      hp = modeHp();

    const lw = asal.offsetWidth,
      lh = asal.offsetHeight,
      // menempel di lanyard aslinya selama belum jauh; sesudah talinya lepas, kartunya tidak lagi ikut halaman
      lekat = adegan || langsung ? 0 : 1 - antara(p, 0, 0.1),
      m = lekat ? new DOMMatrix(getComputedStyle(kartu).transform) : { a: 1, b: 0 },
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
      { x, y, putar } = kartuJatuh(x0, y0, putar0, asli, sudut0);
    // pitanya mulai dari balik kartu, tempat talinya terkulai; di HP dari atas layar
    const pangkal = hp ? Math.max(0, r.top + kartu.offsetTop + 90) : Math.max(0, y),
      pita = campur(13, tebal, halus(antara(p, 0.06, 0.32))),
      kepala = campur(pangkal, panjang, halus(antara(p, 0.05, 0.62))),
      ekor = campur(hp ? pangkal * 0.62 : pangkal, panjang, halus(antara(p, hp ? 0.42 : 0.2, 0.96)));
    PITA.gambar({ ekor, kepala, pita, awalTeks: campur(-1100, -80, p) });

    KARTU.style.transform = `translate(${x}px,${y}px) rotate(${putar}deg) rotateY(${balik}deg)`;
    if (balik >= 90) {
      BALIK.style.width = `${Math.round(lebar)}px`;
      BALIK.style.height = `${Math.round(tinggi)}px`;
      JUDUL.style.transform = `scale(${(Math.min(64, lebar * 0.16) / 64).toFixed(3)})`;
      JUDUL.style.opacity = 1 - antara(p, 0.66, 0.8);
    }
    MUKA.style.visibility = balik < 90 ? '' : 'hidden';
    BALIK.style.visibility = balik < 90 ? 'hidden' : '';
    KARTU.style.opacity = tunggu ? 1 : 1 - antara(p, 0.9, 1);

    // dua kursor yang menggotong kartunya
    const cos = Math.abs(Math.cos((balik * Math.PI) / 180)),
      g = (putar * Math.PI) / 180,
      datang = adegan ? halus(antara(adegan.t, 0, JATUH)) : 1,
      // 0 = memegang kartu, 1 = di luar tepi layar
      menjauh = adegan ? 1 - datang : 1 - halus(antara(p, 0, 0.1)) + halus(antara(p, 0.86, 0.98));
    KURSOR.forEach((c, i) => {
      // datang dari tepi layar, sampai tepat saat kartunya tertangkap, dan pergi lewat tepi yang sama
      const ox = (i ? 0.36 : -0.4) * lebar * cos,
        oy = (i ? 0.4 : -0.36) * tinggi,
        tx = Math.min(w - (w < 768 ? 96 : 130), x + ox * Math.cos(g) - oy * Math.sin(g)),
        ty = Math.min(h - 50, y + ox * Math.sin(g) + oy * Math.cos(g));
      c.style.transform = `translate(${campur(tx, i ? w + 40 : -170, menjauh)}px,${ty - menjauh * 90}px)`;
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

  // Berjalan secepat layarnya (60, 90, 120, atau 144 kali per detik). Kalau perangkatnya tidak terkejar, detail pitanya diturunkan.
  let periode = 1000 / 60,
    telat = 0;
  const pantau = (ms) => {
    if (ms <= 0 || ms > 200) return;
    if (ms < periode) periode += (ms - periode) * 0.15;
    telat = Math.max(0, telat + (ms > Math.max(periode, 6.5) * 1.6 ? 1 : -0.4));
    if (telat < 10) return;
    telat = 0;
    PITA.ringankan();
  };
  // Gulirannya berhenti padahal kartunya sudah hampir sampai: kartunya mendarat sendiri, tidak menggantung menunggu digulir lagi
  const HAMPIR = 0.6,
    DIAM = 220; // milidetik
  let gulirLalu = 0,
    arah = 1,
    y0 = scrollY,
    mendarat = false;
  const saatGulir = () => {
    arah = scrollY === y0 ? arah : Math.sign(scrollY - y0);
    y0 = scrollY;
    gulirLalu = performance.now();
    bangunkan();
  };
  const putarFrame = (kini) => {
    raf = 0;
    if (waktu && lalu) pantau(kini - waktu);
    const dt = Math.min(0.05, waktu ? (kini - waktu) / 1000 : 1 / 60);
    // Experience masih jauh di bawah: belum ada yang perlu digambar
    if (p === 0 && !lalu && exp.getBoundingClientRect().top > innerHeight * 1.5) {
      waktu = 0;
      return;
    }
    waktu = kini;
    const m = maju(),
      hp = modeHp();
    if (arah > 0 && m > HAMPIR && performance.now() - gulirLalu > DIAM) mendarat = true;
    // digulir naik sedikit belum membuatnya terbang lagi
    else if (m < 0.45) mendarat = false;
    // di HP kartunya datang dari atas layar mengikuti jari, jadi tidak menutupi skill yang masih dibaca
    const t = mendarat && m > 0.004 ? 1 : m > 0.004 ? Math.max(m, hp ? 0 : TERTANGKAP) : 0;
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
  addEventListener('scroll', saatGulir, { passive: true });
  addEventListener('resize', bangunkan);
  bangunkan();
  const lepasMendarat = pasangMendarat({
    letak: () => exp.getBoundingClientRect().top + scrollY - 120,
    siap: () => p > 0.97,
  });
  return () => {
    lepasMendarat();
    removeEventListener('scroll', saatGulir);
    removeEventListener('resize', bangunkan);
    cancelAnimationFrame(raf);
    lapis.remove();
    ruang.classList.remove('jalan');
    kartu.style.visibility = TALI.style.visibility = tujuan.style.visibility = TALI_EXP.style.visibility = '';
    Object.assign(antar, { p: 1, jalan: false });
  };
}
