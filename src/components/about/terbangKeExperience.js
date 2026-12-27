// Perpindahan About ke Experience, digerakkan gulir (naik = mundur):
// tali yang sudah menegang (about/taliTegang.js) lepas dari gantungannya, lalu kartu dan talinya jatuh sendiri (taliJatuh.js).
// Jatuhnya mengalir tanpa berhenti: sambil berputar pelan, tali di baliknya terbentang jadi pita raksasa dan kartunya berbalik
// jadi kartu "Work Experience", lalu mendarat menjadi lencana pengalaman pertama mengikuti gulir.
import { antar, modeHp } from '../hero/alat';
import { pasangMendarat } from '../hero/mendarat';
import { buatBantuGulir } from '../../utils/bantuGulir';
import { buatPita } from './pita';
import { buatTaliJatuh } from './taliJatuh';
import { titikLepas } from './taliTegang';

const jepit = (v) => Math.min(1, Math.max(0, v));
const antara = (p, a, b) => jepit((p - a) / (b - a));
const halus = (q) => q * q * (3 - 2 * q);
const campur = (a, b, q) => a + (b - a) * q;
const PEMBUKA = 0.56, // sesudah talinya lepas kartunya selalu mengalir sampai jadi kartu "Work Experience", walau gulirannya berhenti
  JATUH = 0.75, // detik dari jatuh bebas sampai sepenuhnya mengikuti jalurnya
  LENTUR = 9, // makin besar makin cepat sampai di jalurnya
  BERHENTI = 125, // jarak judul Experience dari atas layar saat kartunya mendarat (px)
  MENGAIT = 0.45; // detik talinya terkait lagi saat digulir naik

export function mulaiKeExperience(ruang) {
  const about = document.getElementById('biodata'),
    exp = document.getElementById('work-experience'),
    tali = about?.querySelector('.about-lanyard'),
    kartu = tali?.querySelector('.lanyard-kartu'),
    asal = kartu?.querySelector('.lanyard-putar'),
    tujuan = exp?.querySelector('.exp-gantung');
  if (!tujuan || !asal || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  ruang.classList.add('jalan');
  antar.p = 0;

  const lapis = document.createElement('div');
  lapis.className = 'ke-exp kb-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  lapis.innerHTML = `<svg class="ke-exp-pita"><g class="jatuh"></g></svg><canvas class="ke-exp-pita"></canvas>
    <div class="ke-exp-kartu"><div class="muka"></div><div class="balik"><b>Work<br>Experience</b></div></div>`;
  const PITA = buatPita(lapis.querySelector('canvas')),
    TALI = tali.querySelector('.lanyard-tali'),
    JEPITAN = tali.querySelector('.lanyard-jepit'),
    JATUHAN = lapis.querySelector('.jatuh'),
    taliJatuh = buatTaliJatuh(TALI, JATUHAN),
    KARTU = lapis.querySelector('.ke-exp-kartu'),
    MUKA = lapis.querySelector('.muka'),
    BALIK = lapis.querySelector('.balik'),
    MIRING = kartu.querySelector('.kartu-miring'),
    JUDUL = BALIK.querySelector('b');

  let panjang = 1,
    tebal = 60,
    ukuran = '',
    raf = 0,
    p = -1,
    lalu = 0,
    waktu = 0,
    mendarat = false,
    laju = 0, // kecepatan p per detik
    adegan = null, // tali dan kartu yang sedang jatuh: { t, x, y, putar, vx, vy, vs }
    langsung = false, // digulir terlalu kencang: jatuhnya terlewat, kartunya datang dari atas layar
    terkait = 1;
  const siapkan = () => {
    tebal = Math.min(78, innerWidth * 0.14);
    const w = innerWidth,
      h = innerHeight,
      a = tali.getBoundingClientRect(),
      ax = a.left + a.width / 2,
      k = tujuan.getBoundingClientRect(),
      // pitanya berakhir di atas kartu Toyota, tempat kartunya mendarat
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
    m.querySelector('.lanyard-belakang').remove();
    const tombol = tali.querySelector('.lanyard-tombol').cloneNode(true);
    tombol.inert = true;
    tombol.style.cssText = 'width:46px;height:46px';
    MUKA.replaceChildren(m, tombol, JEPITAN.cloneNode(true));
    MUKA.style.width = `${asal.offsetWidth}px`;
    MUKA.style.height = `${asal.offsetHeight}px`;
  };

  // posisi gulir awal dan akhir, dihitung dari letak bagian saat ini
  const batas = () => {
    const T = innerHeight,
      // dihitung dari ujung About, karena About sendiri disematkan selama transisi dari hero
      bawah = ruang.getBoundingClientRect().top,
      e = exp.getBoundingClientRect(),
      mulai = Math.max(bawah - T * titikLepas(), bawah - about.offsetHeight - 120 + T * 0.1),
      // mendarat tepat saat Experience sampai di posisinya, bukan sebelumnya
      akhir = e.top - BERHENTI;
    return [mulai, akhir];
  };
  const maju = () => {
    const [mulai, akhir] = batas();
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
    tujuan.style.visibility = p < 0.9 ? 'hidden' : '';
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
      // kedua bagian jalurnya bertumpuk, jadi kartunya tidak pernah berhenti di tengah
      s1 = halus(antara(p, 0, 0.6)),
      s2 = halus(antara(p, 0.42, 0.97)),
      mx = w * (w < 768 ? 0.5 : 0.6),
      my = h * 0.5,
      // selama lencananya masih jauh di bawah, kartunya menunggu di layar, tidak ikut turun ke sana
      sampai = k.top - exp.getBoundingClientRect().top + BERHENTI + k.height / 2, // letaknya saat mendarat
      x0 = campur(campur(ax, mx, s1), k.left + k.width / 2, s2),
      y0 = campur(
        campur(ay, my, s1) + Math.sin(s1 * Math.PI) * h * 0.04,
        Math.min(k.top + k.height / 2, campur(sampai, k.top + k.height / 2, antara(p, 0.9, 0.97))),
        s2,
      ),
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

    // kemiringan kartu aslinya diteruskan, lalu diluruskan sebelum berbalik
    const miring = 1 - halus(antara(p, 0.04, 0.26)),
      [mx3, my3] = MIRING.sudut ?? [0, 0];
    KARTU.style.transform = `translate(${x}px,${y}px) rotate(${putar}deg) rotateX(${mx3 * miring}deg) rotateY(${balik + my3 * miring}deg)`;
    if (balik >= 90) {
      BALIK.style.width = `${Math.round(lebar)}px`;
      BALIK.style.height = `${Math.round(tinggi)}px`;
      JUDUL.style.transform = `scale(${(Math.min(64, lebar * 0.16) / 64).toFixed(3)})`;
      JUDUL.style.opacity = 1 - antara(p, 0.66, 0.8);
    }
    MUKA.style.visibility = balik < 90 ? '' : 'hidden';
    BALIK.style.visibility = balik < 90 ? 'hidden' : '';
    KARTU.style.opacity = tunggu ? 1 : 1 - antara(p, 0.9, 1);
  };

  // Letak kartu selama adegan jatuh. Mula-mula jatuh bebas karena beratnya, lalu sedikit demi sedikit dituntun ke jalurnya
  // tanpa memantul, jadi tidak ada saat ia berhenti atau tersentak.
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
    const tujuan = { x, y, putar },
      tuntun = halus(antara(d.t, 0, JATUH)),
      n = 4,
      h = dt / n;
    for (const [k, v, berat] of [
      ['x', 'vx', 0],
      ['y', 'vy', 1700],
      ['putar', 'vs', -110],
    ]) {
      const dari = d.lalu?.[k] ?? tujuan[k],
        lajuTujuan = dt ? (tujuan[k] - dari) / dt : 0;
      for (let i = 1; i <= n && h; i++) {
        const ke = campur(dari, tujuan[k], i / n);
        d[v] +=
          (berat * (1 - tuntun) +
            tuntun * (-LENTUR * LENTUR * (d[k] - ke) - 2 * LENTUR * (d[v] - lajuTujuan))) *
          h;
        d[k] += d[v] * h;
      }
    }
    d.lalu = tujuan;
    taliJatuh.maju(dt, kait(d.x, d.y, d.putar));
    // talinya sudah terkulai di balik kartu dan memudar di sana; dari sini pitanya yang melanjutkan
    JATUHAN.style.opacity = 1 - Math.max(antara(d.t, 1.5, 1.8), antara(p, 0.22, 0.3));
    if (d.t > 1.9 && Math.abs(d.x - x) + Math.abs(d.y - y) + Math.abs(d.putar - putar) < 0.4) adegan = null;
    return { x: d.x, y: d.y, putar: d.putar };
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
  const saatGulir = () => bangunkan();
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
    // di HP kartunya datang dari atas layar mengikuti jari, jadi tidak menutupi skill yang masih dibaca
    // sesudah mendarat, digulir naik sedikit belum membuatnya terbang lagi
    mendarat = m > 0.995 || (mendarat && m > 0.8);
    const t = mendarat ? 1 : m > 0.004 ? Math.max(m, hp ? 0 : PEMBUKA) : 0;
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
    else {
      const jarak = t - p,
        sendiri = !hp && m < PEMBUKA, // mengalir dengan waktunya sendiri, bukan mengejar gulir
        // tidak merayap di ujungnya, supaya talinya segera terkait lagi
        mau =
          Math.sign(jarak) *
          Math.min(
            sendiri ? (jarak > 0 ? 0.46 : 1) : jarak > 0 ? 1.3 : 2.1,
            Math.max(0.12, Math.abs(jarak) * 12),
          );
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
    letak: () => exp.getBoundingClientRect().top + scrollY - BERHENTI + 2,
    siap: () => p > 0.97,
  });
  // Berhenti di tengah perjalanan: sisanya diteruskan pelan sampai Experience pas di posisinya, atau balik ke ujung About.
  // Bagian awalnya dibiarkan, karena skill di About mungkin masih dibaca.
  const bantu = buatBantuGulir({
    letak: () => -batas()[1] / innerHeight,
    layar: () => innerHeight,
    tuju: (t, arah) => {
      const [mulai, akhir] = batas(),
        m = -mulai / (akhir - mulai);
      if (t >= -0.004 || m < 0.02) return (bantu.utuh(), null);
      if (arah > 0) return m > 0.4 ? 2 / innerHeight : null;
      return m < 0.6 ? (mulai - akhir) / innerHeight - 0.02 : null;
    },
  });
  return () => {
    bantu.buang();
    lepasMendarat();
    removeEventListener('scroll', saatGulir);
    removeEventListener('resize', bangunkan);
    cancelAnimationFrame(raf);
    lapis.remove();
    ruang.classList.remove('jalan');
    kartu.style.visibility = TALI.style.visibility = tujuan.style.visibility = '';
    Object.assign(antar, { p: 1, jalan: false });
  };
}
