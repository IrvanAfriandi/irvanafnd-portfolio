// Perpindahan About ke Experience, digerakkan gulir (naik = mundur):
// kartu profil lepas dari talinya, talinya memanjang jadi pita raksasa melintasi layar,
// lalu kartunya berbalik, membesar, dan mendarat persis menjadi kartu Bridgestone.
import { IRVAN, POWER_BI, antar, panah } from '../hero/alat';
import { pasangMendarat } from '../hero/mendarat';

const jepit = (v) => Math.min(1, Math.max(0, v));
const antara = (p, a, b) => jepit((p - a) / (b - a));
const halus = (q) => q * q * (3 - 2 * q);
const campur = (a, b, q) => a + (b - a) * q;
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
  lapis.innerHTML = `<svg class="ke-exp-pita">${potong(1)}${potong(2)}</svg>
    <div class="ke-exp-kartu"><div class="muka"></div><div class="balik"><b>Work<br>Experience</b></div></div>
    <div class="cur hd">${panah(...IRVAN)}</div><div class="cur hd">${panah(...POWER_BI)}</div>`;
  const POTONG = [...lapis.querySelectorAll('.ke-exp-pita > g')].map((g) => ({
      garis: g.querySelectorAll('path:not(.alas)'),
      alas: g.querySelector('.alas'),
      teks: g.querySelector('text'),
      huruf: g.querySelector('textPath'),
      L: 1,
    })),
    KARTU = lapis.querySelector('.ke-exp-kartu'),
    MUKA = lapis.querySelector('.muka'),
    BALIK = lapis.querySelector('.balik'),
    JUDUL = BALIK.querySelector('b'),
    KURSOR = [...lapis.querySelectorAll('.cur')];
  KURSOR[0].querySelector('b').textContent = 'pindah dulu ya';
  KURSOR[1].querySelector('b').textContent = 'angkat!';

  let panjang = 1,
    ukuran = '',
    raf = 0,
    p = -1,
    lalu = 0;
  const siapkan = () => {
    const w = innerWidth,
      h = innerHeight,
      a = tali.getBoundingClientRect(),
      ax = a.left + a.width / 2,
      kotak = tujuan.parentElement.getBoundingClientRect(),
      ujung = kotak.left > 50 ? kotak.left - 28 : 0,
      tebal = Math.min(78, w * 0.14),
      awalan = `M${ax} -90C${ax} ${h * 0.45} ${w * 0.12} ${h * 0.98} ${w * 0.45} ${h * 0.82}S${w * 1.06} ${h * 0.62} ${w * 0.84} ${h * 0.26}`,
      lanjutan = `C${w * 0.62} ${-h * 0.1} ${w * 0.4} ${h * 0.06} ${w * 0.3} ${h * 0.48}S${ujung} ${h * 0.8} ${ujung} ${h * 1.2}`,
      // potongan pertama diteruskan sedikit melewati sambungan, jadi lintasannya memakai seluruh garis
      jalur = [awalan + lanjutan, `M${w * 0.84} ${h * 0.26}${lanjutan}`];
    POTONG.forEach((g, i) => {
      g.garis.forEach((e) => {
        e.setAttribute('d', jalur[i]);
        e.style.strokeWidth = tebal;
      });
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
    MUKA.replaceChildren(m);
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
      mulai = Math.max(bawah - T * 0.82, bawah - about.offsetHeight - 120 + T * 0.1),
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
      jalan = (p > 0 && p < 1) || tahan;
    antar.p = p;
    antar.jalan = p > 0 && p < 1;
    exp.classList.toggle('exp-mendarat', p > 0.9);
    kartu.style.visibility = p > 0 ? 'hidden' : '';
    tujuan.style.visibility = p < 0.9 ? 'hidden' : '';
    pasang(jalan);
    lalu = jalan ? 1 : 0;
    if (!jalan) return;

    const w = innerWidth,
      h = innerHeight,
      kepala = panjang * halus(antara(p, 0.02, 0.62)),
      ekor = panjang * halus(antara(p, 0.42, 0.96));
    POTONG.forEach((g, i) => {
      // sedikit dilebihkan di sambungan, supaya tidak ada celah
      const awal = i ? POTONG[0].L : 0,
        a = Math.max(0, ekor - awal),
        b = Math.max(0, kepala - awal);
      g.garis.forEach((e) => {
        // bayangan potongan kedua mulai sedikit lebih jauh, supaya tidak menggaris di sambungan
        const blk = e.classList.contains('blk'),
          m = i && blk ? Math.max(a, 18) : a,
          n = i ? b : Math.min(b, g.L + (blk ? 24 : 3));
        e.style.strokeDasharray = `0 ${m} ${Math.max(0, n - m)} ${panjang * 2}`;
        e.style.visibility = n - m > 0.5 ? '' : 'hidden';
      });
      g.huruf.setAttribute('startOffset', campur(-1100, -80, p) - awal);
    });

    const r = tali.getBoundingClientRect(),
      m = new DOMMatrix(getComputedStyle(kartu).transform),
      lw = asal.offsetWidth,
      lh = asal.offsetHeight,
      ax = r.left + r.width / 2,
      ay = Math.max(-lh / 2 - 60, r.top + kartu.offsetTop + lh / 2),
      s1 = halus(antara(p, 0, 0.5)),
      s2 = halus(antara(p, 0.5, 0.97)),
      mx = w * (w < 768 ? 0.5 : 0.6),
      my = h * 0.5,
      x = campur(campur(ax, mx, s1), k.left + k.width / 2, s2),
      y = campur(campur(ay, my, s1) + Math.sin(s1 * Math.PI) * h * 0.1, k.top + k.height / 2, s2),
      sudut0 = (Math.atan2(m.b, m.a) * 180) / Math.PI,
      putar = campur(sudut0, 0, antara(p, 0, 0.1)) + Math.sin(antara(p, 0, 0.97) * Math.PI * 2) * -13,
      balik = 180 * halus(antara(p, 0.26, 0.56)),
      lebar = campur(lw, k.width, halus(antara(p, 0.56, 0.95))),
      tinggi = campur(lh, k.height, halus(antara(p, 0.56, 0.95))),
      putih = halus(antara(p, 0.7, 0.9));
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
      ada = antara(p, 0.03, 0.12) * (1 - antara(p, 0.88, 0.97));
    KURSOR.forEach((c, i) => {
      const ox = (i ? 0.36 : -0.4) * lebar * cos,
        oy = (i ? 0.4 : -0.36) * tinggi,
        tx = Math.min(w - (w < 768 ? 96 : 130), x + ox * Math.cos(g) - oy * Math.sin(g));
      c.style.transform = `translate(${tx}px,${Math.min(h - 50, y + ox * Math.sin(g) + oy * Math.cos(g))}px)`;
      c.style.opacity = ada;
    });
  };

  // sedikit tertinggal dari gulirnya, supaya gerakannya mulus walau roda mouse melompat-lompat
  const putarFrame = () => {
    raf = 0;
    // Experience masih jauh di bawah: belum ada yang perlu digambar
    if (p === 0 && !lalu && exp.getBoundingClientRect().top > innerHeight * 1.5) return;
    const t = maju(),
      q = p < 0 || Math.abs(t - p) < 0.0008 ? t : p + Math.min(0.022, Math.max(-0.035, (t - p) * 0.2));
    const berubah = q !== p;
    p = q;
    gambar();
    if (berubah || lalu) raf = requestAnimationFrame(putarFrame);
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
    kartu.style.visibility = tujuan.style.visibility = '';
    Object.assign(antar, { p: 1, jalan: false });
  };
}
