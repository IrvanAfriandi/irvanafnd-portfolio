// Kumpulan cara membuat elemen. Tiap fungsi menghasilkan satu "langkah" untuk ./bangun.js.
// Satu langkah = satu komponen (tombol, pil, ikon, gambar) atau satu teks, dan selalu digarap satu kursor sampai selesai.
// Hanya teks yang panjang yang boleh digarap beberapa kursor (`tim`). `ks` adalah kursor-kursor yang mengerjakannya.
import { KURSOR_AI, lamaGerak, lamaKetik, layarDi, luarLayar, panah } from '../hero/alat';
import { setelahDisentuh } from '../../utils/sentuhanPertama';
import { tahanHuruf } from './huruf';

const daftarEl = (e) => (e ? (e instanceof Element ? [e] : [...e]) : []);
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const muncul = (e) => {
  e.classList.add('kb-gerak');
  e.classList.remove('kb-tunggu');
};
const NS = 'http://www.w3.org/2000/svg';
let nomor = 0;

// kotak seleksi merah ala aplikasi desain
const kotak = (alat, terang = false) => {
  const e = document.createElement('div');
  e.className = terang ? 'kb-kotak terang' : 'kb-kotak';
  e.innerHTML = '<u></u><u></u><u></u><u></u>';
  e.style.visibility = 'hidden'; // sampai diatur pertama kali
  alat.tambah(e);
  return {
    atur(x, y, w, h) {
      e.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`;
    },
    lepas() {
      e.remove();
    },
  };
};

// Semua kursor tim bergerak bersamaan; yang selesai duluan diam di tempat sambil menunggu temannya.
const bareng = async (ks, tugas) => {
  let sisa = ks.length;
  await Promise.all(
    ks.map(async (k, i) => {
      await tugas(k, i);
      sisa--;
      while (sisa > 0) await k.diam(90);
    }),
  );
};

// berhenti di (x, y) dengan label di sisi yang kosong
const tunggu = (k, alat, x, y, lk) => {
  alat.sisihkan(k, x, y);
  return k.ayun(x, y, lk);
};

// Komponen utuh: kursornya menarik kotaknya dari pojok ke pojok, lalu mengetik tulisannya di dalam kotak itu.
const bukaKotak = (e, K, r, k, sudut = '0px') => {
  const w = jepit(k.x - r.x, 0, r.w),
    h = jepit(k.y - r.y, 0, r.h);
  K.atur(r.x, r.y, w, h);
  e.style.clipPath = `inset(0 ${r.w - w}px ${r.h - h}px 0 round ${sudut})`;
};
export async function hapusBingkai([k], alat) {
  const e = this.target[0],
    r = alat.ukur(e),
    K = kotak(alat);
  K.atur(r.x, r.y, r.w, r.h);
  await k.ayun(r.x + r.w, r.y + r.h, 0.08);
  await k.ayun(r.x, r.y, 0.04, () => bukaKotak(e, K, r, k));
}
export const komponen = (el, opsi = {}) => {
  let huruf;
  const lepas = () => huruf?.lepas();
  return {
    target: daftarEl(el),
    kecil: true,
    siapkan: lepas,
    akhir: lepas,
    ...opsi,
    async main([k], alat) {
      const e = this.target[0],
        r = alat.ukur(e),
        sudut = getComputedStyle(e).borderTopLeftRadius;
      await k.datang(r.x, r.y);
      await k.klik();
      const K = kotak(alat),
        buka = () => bukaKotak(e, K, r, k, sudut);
      huruf = tahanHuruf(e);
      huruf.ketik(0);
      buka();
      muncul(e);
      await k.ayun(r.x + r.w, r.y + r.h, 0.05, buka);
      e.style.removeProperty('clip-path');
      K.atur(r.x, r.y, r.w, r.h);
      if (huruf.jumlah) {
        await tunggu(k, alat, r.x + r.w + 4, r.y + r.h + 3);
        await alat.A.anim(lamaKetik(huruf.jumlah), huruf.ketik, true);
      }
      K.lepas();
      lepas();
    },
    async hapus(ks, alat) {
      huruf = tahanHuruf(this.target[0]);
      const r = alat.ukur(this.target[0]);
      await tunggu(ks[0], alat, r.x + r.w + 4, r.y + r.h + 3, 0.08);
      if (huruf.jumlah) await alat.A.anim(lamaKetik(huruf.jumlah), (q) => huruf.ketik(1 - q), true);
      await hapusBingkai.call(this, ks, alat);
    },
  };
};

const barisTeks = (e) => {
  const R = document.createRange(),
    b = e.getBoundingClientRect(),
    baris = [];
  R.selectNodeContents(e);
  for (const r of R.getClientRects()) {
    if (r.width < 2) continue;
    const y = r.top - b.top,
      ada = baris.find((q) => Math.abs(q.y + q.h / 2 - (y + r.height / 2)) < r.height * 0.5);
    if (ada) {
      ada.x0 = Math.min(ada.x0, r.left - b.left);
      ada.x1 = Math.max(ada.x1, r.right - b.left);
      const y1 = Math.max(ada.y + ada.h, y + r.height);
      ada.y = Math.min(ada.y, y);
      ada.h = y1 - ada.y;
    } else baris.push({ x0: r.left - b.left, x1: r.right - b.left, y, h: r.height });
  }
  return { baris: baris.sort((a, c) => a.y - c.y), w: b.width };
};
// maju[i] = batas kanan bagian baris ke-i yang sudah terlihat
const bukaTeks = (e, baris, maju) => {
  const P = 12;
  let d = `${-P}px ${-P}px`;
  baris.forEach((q, i) => {
    const x = maju[i] <= q.x0 ? -P : maju[i];
    d += `,${x}px ${q.y}px,${x}px ${q.y + q.h}px`;
  });
  e.style.clipPath = `polygon(${d},${-P}px ${baris[baris.length - 1].y + baris[baris.length - 1].h}px)`;
};
// baris teks dibagi rata dan berurutan ke tiap kursor
const bagiBaris = (baris, n) => {
  const m = Math.min(n, baris.length);
  return Array.from({ length: m }, (_, i) =>
    baris
      .map((q, no) => ({ ...q, no }))
      .slice(Math.round((baris.length * i) / m), Math.round((baris.length * (i + 1)) / m)),
  );
};

// batas kotak teks: sedikit lebih besar dari tulisannya
const batasTeks = (r, baris) => {
  const x0 = Math.min(...baris.map((q) => q.x0)) - 9,
    x1 = Math.max(...baris.map((q) => q.x1)) + 9,
    y0 = baris[0].y - 5,
    y1 = Math.max(...baris.map((q) => q.y + q.h)) + 5;
  return { x: r.x + x0, y: r.y + y0, w: x1 - x0, h: y1 - y0 };
};
// tulisan terang berarti latarnya merah atau gelap, jadi kotaknya putih
const tulisanTerang = (warna) => {
  const [m, h, b] = warna.match(/[\d.]+/g).map(Number);
  return m * 0.3 + h * 0.6 + b * 0.1 > 170;
};
const karet = (alat, warna) => {
  const e = document.createElement('i');
  e.className = 'kb-karet';
  e.style.background = warna;
  e.style.visibility = 'hidden';
  alat.tambah(e);
  return {
    atur(x, y, h) {
      e.style.visibility = '';
      e.style.height = `${h}px`;
      e.style.transform = `translate(${x}px,${y}px)`;
    },
    lepas: () => e.remove(),
  };
};

// Menghapus teks dari huruf terakhir, seperti menahan tombol backspace, lalu kotaknya ikut dibuang.
async function hapusTeks(ks, alat) {
  const e = this.target[0],
    r = alat.ukur(e),
    { baris } = barisTeks(e);
  if (!baris.length) return;
  const maju = baris.map((q) => q.x1 + 12),
    bagian = bagiBaris(baris, ks.length),
    K = kotak(alat, tulisanTerang(getComputedStyle(e).color)),
    z = batasTeks(r, baris);
  K.atur(z.x, z.y, z.w, z.h);
  await bareng(ks.slice(0, bagian.length), async (k, i) => {
    for (const q of bagian[i].reverse()) {
      const y = r.y + q.y + q.h * 0.7;
      await k.ayun(r.x + q.x1, y, 0.08);
      await k.ayun(r.x + q.x0, y, 0, () => {
        maju[q.no] = k.x - r.x;
        bukaTeks(e, baris, maju);
      });
      maju[q.no] = -99;
      bukaTeks(e, baris, maju);
    }
  });
  K.lepas();
}

// Menulis teks seperti di aplikasi desain: kursor pertama menarik kotak teksnya, lalu isinya diketik di dalam kotak itu.
// Selama mengetik kursornya menunggu di tepi bawah kotak supaya tidak menutupi hurufnya. Kalau barisnya banyak,
// tiap kursor mengetik bagiannya sendiri pada waktu yang sama.
const tulisDiKotak = async (ks, e, alat) => {
  const r = alat.ukur(e),
    { baris } = barisTeks(e);
  if (!baris.length) return muncul(e);
  const maju = baris.map(() => -99),
    bagian = bagiBaris(baris, ks.length),
    warna = getComputedStyle(e).color,
    z = batasTeks(r, baris),
    K = kotak(alat, tulisanTerang(warna));
  let siap = false;
  await bareng(ks.slice(0, bagian.length), async (k, i) => {
    const C = karet(alat, warna);
    if (!i) {
      await k.datang(z.x, z.y);
      await k.klik();
      await k.ayun(z.x + z.w, z.y + z.h, 0.04, () => K.atur(z.x, z.y, k.x - z.x, k.y - z.y));
      K.atur(z.x, z.y, z.w, z.h);
      bukaTeks(e, baris, maju);
      if (e.classList.contains('kb-tunggu')) muncul(e);
      siap = true;
      await tunggu(k, alat, z.x + z.w + 6, z.y + z.h + 5);
    } else {
      await tunggu(k, alat, z.x + z.w * (i > 1 ? 0.55 : 0.1), z.y + z.h + 5, 0.1);
      while (!siap) await k.diam(50);
    }
    for (const [n, q] of bagian[i].entries()) {
      const huruf = Math.max(6, q.h * 0.42);
      C.atur(r.x + q.x0, r.y + q.y, q.h);
      await k.diam(n ? 30 : 80);
      await alat.A.anim(
        lamaKetik((q.x1 - q.x0) / huruf),
        (m) => {
          maju[q.no] = Math.ceil(((q.x1 - q.x0) * m) / huruf) * huruf + q.x0;
          bukaTeks(e, baris, maju);
          C.atur(r.x + Math.min(maju[q.no], q.x1 + 2), r.y + q.y, q.h);
        },
        true,
      );
      maju[q.no] = q.x1 + 12;
      bukaTeks(e, baris, maju);
    }
    C.lepas();
  });
  e.style.removeProperty('clip-path');
  K.lepas();
};
export const ketik = (el, opsi = {}) => ({
  target: daftarEl(el),
  hapus: hapusTeks,
  ...opsi,
  main(ks, alat) {
    return tulisDiKotak(ks, this.target[0], alat);
  },
});

// Kepala bagian: satu kursor menulis judulnya lalu mewarnai kata terakhirnya, kursor lain menulis label kecil di atasnya.
export const judul = (header, opsi = {}) => {
  const j = header?.querySelector('.section-title, .we-title'),
    label = header?.querySelector('.section-label, .we-label'),
    kata = j?.querySelector('span');
  return [
    ketik(j, {
      ...opsi,
      siapkan: () => j?.classList.add('kb-polos'),
      akhir: () => j?.classList.remove('kb-polos'),
      async main([k], alat) {
        const r = kata && alat.ukur(kata);
        await tulisDiKotak([k], j, alat);
        if (!kata) return;
        await tunggu(k, alat, r.x + r.w + 7, r.y + r.h + 2, 0.1);
        const K = kotak(alat);
        await k.ayun(r.x - 7, r.y - 2, 0.06, () =>
          K.atur(k.x, k.y, r.x + r.w + 7 - k.x, r.y + r.h + 2 - k.y),
        );
        await k.klik();
        j.classList.remove('kb-polos');
        kata.animate({ scale: [0.94, 1.05, 1] }, { duration: 340, easing: 'ease-out' });
        await k.diam(160);
        K.lepas();
      },
    }),
    ketik(label, {
      ...opsi,
      siapkan: () => label?.getAnimations().forEach((a) => a.cancel()),
    }),
  ];
};

// Geseran yang cukup jauh sampai elemennya benar-benar di luar layar, ke arah yang diminta.
const sampaiLuar = (r, [dx, dy], { bawah, w }) =>
  Math.abs(dx) < r.w * 0.3 && dy > 0
    ? [dx, Math.max(dy, bawah - r.y + 40)]
    : [dx < 0 ? Math.min(dx, -(r.x + r.w + 40)) : Math.max(dx, w - r.x + 40), dy];

// Membawa elemen dari luar layar ke tempatnya.
export const seret = (el, { geser = () => [-400, 60], putar = 0, ...opsi } = {}) => {
  const pegangan = (r) => [r.w * 0.4, r.h * 0.5]; // relatif terhadap pojok kiri atas elemen
  return {
    target: daftarEl(el),
    ...opsi,
    async hapus([k], alat) {
      const e = this.target[0],
        r = alat.ukur(e),
        P = pegangan(r),
        [dx, dy] = sampaiLuar(r, geser(r), layarDi(alat.lapis));
      await k.ayun(r.x + P[0], r.y + P[1], 0.08);
      await k.ayun(r.x + P[0] + dx, r.y + P[1] + dy, 0.06, (q) => {
        e.style.translate = `${k.x - r.x - P[0]}px ${k.y - r.y - P[1]}px`;
        e.style.rotate = `${putar * q}deg`;
      });
    },
    akhir() {
      if (this.z !== undefined) this.target[0].style.zIndex = this.z;
    },
    mulai(ukur) {
      const r = ukur(this.target[0]),
        [dx, dy] = sampaiLuar(r, geser(r), ukur.layar()),
        P = pegangan(r);
      return [r.x + P[0] + dx, r.y + P[1] + dy];
    },
    async main([k], alat) {
      const e = this.target[0],
        r = alat.ukur(e),
        P = pegangan(r),
        [dx, dy] = sampaiLuar(r, geser(r), layarDi(alat.lapis)),
        tuju = (x = 0, y = 0) => [r.x + P[0] + x, r.y + P[1] + y];
      if (Math.hypot(k.ax - tuju(dx)[0], k.ay - tuju(0, dy)[1]) > 30) await k.ayun(...tuju(dx, dy), 0.1);
      const bawa = (q) => {
        e.style.translate = `${k.x - r.x - P[0]}px ${k.y - r.y - P[1]}px`;
        e.style.rotate = `${putar * (1 - q)}deg`;
      };
      bawa(0);
      muncul(e);
      this.z = e.style.zIndex;
      e.style.zIndex = 30;
      await k.ayun(...tuju(), 0.07, bawa);
      e.style.removeProperty('translate');
      e.style.removeProperty('rotate');
      await k.klik();
    },
  };
};

// Satu kelompok digarap ramai-ramai: tiap elemen kecil dibawa kursornya sendiri dari arah berbeda, semuanya bersamaan.
// Kursor utama memasang nama kelompoknya. Kursor pembawa berlabel kecil dengan nama AI, sewarna elemen yang dibawanya.
let giliranAi = 0;
const namaAi = () => {
  const tampil = new Set([...document.querySelectorAll('.cur b')].map((b) => b.textContent)),
    bebas = KURSOR_AI.filter(([n]) => !tampil.has(n)),
    calon = bebas.length ? bebas : KURSOR_AI;
  return calon[giliranAi++ % calon.length][0];
};
// tempo kursor pembawa skill, patokan untuk lamaGerak
const TEMPO_SKILL = { bawa: (d) => jepit(d * 1.26, 560, 840), pergi: (d) => jepit(d * 1.12, 220, 560) },
  TEMPO_BIASA = { bawa: lamaGerak, pergi: lamaGerak };
const pegang = (r) => [r.x + r.w * 0.82, r.y + r.h * 0.6];
// titik asal di luar layar: kiri (kalau dekat), kanan, dan bawah bergantian
const asal = (r, i, { bawah, w }) => {
  const sisi = r.x < w * 0.3 ? ['kiri', 'kanan', 'bawah'] : ['kanan', 'bawah'],
    dari = sisi[i % sisi.length],
    miring = 30 + ((i * 37) % 80);
  if (dari === 'bawah') return [r.x + (i % 2 ? 70 : -30), Math.max(bawah, r.y) + 110];
  return [dari === 'kiri' ? -r.w - 40 : w + 20, r.y + miring];
};
const pembawa = (e, alat, x, y) => {
  const el = alat.A.buat(
    'cur hd pembawa',
    panah(namaAi(), getComputedStyle(e).getPropertyValue('--warna') || '#1d252c', '#fff'),
  );
  alat.tambah(el);
  // label pindah ke kiri selama ujung kanannya akan keluar layar
  const batas = alat.lapis.clientWidth - el.querySelector('b').offsetWidth - 18;
  return alat.A.tangan(el, x, y, (k) => el.classList.toggle('kiri', k.x > batas));
};
const pergi = async (k, H, tempo) => {
  // diulang kalau halamannya sempat digulir dan ia masih terlihat
  for (let i = 0; i < 5; i++) {
    const [x, y] = luarLayar(H, k.ax, k.ay);
    if (i && x === k.ax && y === k.ay) break;
    await k.ayunBebas(x, y, tempo.pergi(Math.hypot(x - k.ax, y - k.ay)), 0.08, null, true);
  }
  k.el.remove();
};
const pasangMasing = (barang, alat, jeda, tempo) => {
  const L = layarDi(alat.lapis);
  return barang.map(async (e, i) => {
    await alat.A.W(120 + i * jeda);
    const r = alat.ukur(e),
      [x, y] = asal(r, i, L),
      [px, py] = pegang(r),
      c = pembawa(e, alat, x + px - r.x, y + py - r.y),
      bawa = () => (e.style.translate = `${c.x - px}px ${c.y - py}px`);
    bawa();
    muncul(e);
    const lama = tempo.bawa(Math.hypot(x - r.x, y - r.y));
    await c.ayunBebas(px, py, lama, i % 2 ? 0.12 : -0.12, bawa, true);
    e.style.removeProperty('translate');
    c.el.classList.add('klik');
    e.animate({ scale: [1, r.w > 200 ? 1.02 : 1.08, 1] }, { duration: 240, easing: 'ease-out' });
    await c.diam(140);
    c.el.classList.remove('klik');
    await pergi(c, alat.lapis, tempo);
  });
};
// saat digulir naik: tiap kursor mengambil lagi elemennya sendiri
const ambilMasing = (barang, alat) => {
  const L = layarDi(alat.lapis);
  return barang.map(async (e, i) => {
    await alat.A.W(i * 50);
    const r = alat.ukur(e),
      [x, y] = asal(r, i, L),
      [px, py] = pegang(r),
      c = pembawa(e, alat, ...luarLayar(alat.lapis, px, py));
    await c.ayun(px, py, 0.08);
    await c.ayun(x + px - r.x, y + py - r.y, 0.08, () => {
      e.style.translate = `${c.x - px}px ${c.y - py}px`;
    });
    c.el.remove();
  });
};
export const bawaSatuSatu = (nama, isi, opsi = {}) => {
  const barang = daftarEl(isi);
  // kursor penulis nama berdiri di samping nama kalau isinya ada di bawah nama itu (HP), selain itu di bawah nama
  const dekatNama = (alat) => {
    const n = alat.ukur(nama);
    return alat.ukur(barang[0]).y > n.y + n.h * 0.8
      ? [n.x + n.w + 12, n.y - 6]
      : [n.x + n.w * 0.45, n.y + n.h + 2];
  };
  return {
    target: [nama, ...barang],
    bobot: 4,
    ...opsi,
    async main([k], alat) {
      await Promise.all([
        (async () => {
          await tulisDiKotak([k], nama, alat);
          await tunggu(k, alat, ...dekatNama(alat), 0.1);
        })(),
        ...pasangMasing(barang, alat, 90, TEMPO_SKILL),
      ]);
    },
    async hapus(ks, alat) {
      await Promise.all([hapusTeks.call({ target: [nama] }, ks, alat), ...ambilMasing(barang, alat)]);
    },
  };
};

// Deretan kartu: tiap kartu yang tampak dibawa kursornya sendiri; yang di luar layar sudah di tempatnya.
export const tebar = (els, opsi = {}) => {
  const tampak = (l, alat) => {
    const L = alat.lapis.clientWidth;
    return l.target.filter((e) => {
      const r = alat.ukur(e);
      return r.x < L - 20 && r.x + r.w > 20;
    });
  };
  return {
    target: daftarEl(els),
    bobot: 4,
    tanpaKursor: true, // semua kartunya dipasang para pembawa
    ...opsi,
    async main(_, alat) {
      const ada = tampak(this, alat);
      this.target.filter((e) => !ada.includes(e)).forEach(muncul);
      await Promise.all(pasangMasing(ada, alat, 130, TEMPO_BIASA));
    },
    async hapus(_, alat) {
      await Promise.all(ambilMasing(tampak(this, alat), alat));
    },
  };
};

// Kartu angka: kursornya menarik kotaknya, lalu memutar angkanya sampai nilainya.
export const angka = (kartu, { el, nilai, akhiran }, opsi = {}) => {
  const isi = (q) => (el.textContent = Math.round(nilai * q) + akhiran);
  return {
    target: daftarEl(kartu),
    hapus: hapusBingkai,
    ...opsi,
    siapkan() {
      setelahDisentuh(() => {
        if (this.target[0].classList.contains('kb-tunggu')) isi(0);
      });
    },
    akhir: () => isi(1),
    async main([k], alat) {
      const e = this.target[0],
        r = alat.ukur(e),
        a = alat.ukur(el),
        K = kotak(alat);
      await k.datang(r.x, r.y);
      const buka = () => bukaKotak(e, K, r, k);
      buka();
      muncul(e);
      await k.ayun(r.x + r.w, r.y + r.h, 0.05, buka);
      e.style.removeProperty('clip-path');
      K.lepas();
      const y = a.y + a.h * 0.75;
      await k.ayun(a.x + a.w / 2 - 34, y, 0.1);
      await k.ayun(a.x + a.w / 2 + 40, y, 0, isi);
    },
  };
};

// penutup cat ikut membulat hanya di pojok yang berimpit dengan pojok kartunya
const sudutKartu = (e) => {
  const a = e.getBoundingClientRect(),
    p = e.parentElement,
    b = p.getBoundingClientRect(),
    r = getComputedStyle(p).borderTopLeftRadius,
    dekat = (m, n) => Math.abs(m - n) < 4,
    [at, ka, ba, ki] = ['top', 'right', 'bottom', 'left'].map((s) => dekat(a[s], b[s]));
  return [at && ki, at && ka, ba && ka, ba && ki].map((y) => (y ? r : '0px')).join(' ');
};

// Mengecat gambar: satu kursor menyapu bolak-balik dari atas ke bawah.
export const cat = (el, { warna = '#fff', ...opsi } = {}) => ({
  target: daftarEl(el),
  hapus: hapusBingkai,
  ...opsi,
  async main([k], alat) {
    const e = this.target[0],
      r = alat.ukur(e),
      sudut = sudutKartu(e),
      id = `kb-cat-${++nomor}`,
      t = r.h * 0.42,
      jalan = [0, 1, 2, 3, 4]
        .map((b) => `${b ? 'L' : 'M'}${b % 2 ? r.w * 1.04 : -r.w * 0.04} ${(r.h / 4) * b}`)
        .join(''),
      s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'kb-cat');
    s.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${sudut}`;
    s.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${r.w + 20}" height="${r.h + 20}"><rect x="-10" y="-10" width="${r.w + 20}" height="${r.h + 20}" fill="#fff"/><path d="${jalan}" fill="none" stroke="#000" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/></mask><rect x="-2" y="-2" width="${r.w + 4}" height="${r.h + 4}" fill="${warna}" mask="url(#${id})"/>`;
    alat.tambah(s);
    const garis = s.querySelector('path'),
      L = garis.getTotalLength();
    garis.style.strokeDasharray = `${L} ${L * 2}`;
    garis.style.strokeDashoffset = L + t;
    muncul(e);
    await k.ayun(r.x + 10, r.y + 10, 0.1);
    await k.klik();
    const sapuan = (q) => {
      const m = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2,
        P = garis.getPointAtLength(L * m);
      garis.style.strokeDashoffset = L * (1 - m);
      k.ax = r.x + jepit(P.x, 6, r.w - 6);
      k.ay = r.y + jepit(P.y, 6, r.h - 6);
      k.taruh(k.ax, k.ay, 0.6);
    };
    await alat.A.anim(lamaGerak(L), sapuan, true);
    s.remove();
  },
});

// Satu butir daftar: kursornya menggambar centang, lalu mengetik kalimatnya di dalam kotak teks.
export const centang = (li, opsi = {}) => ({
  target: daftarEl(li),
  hapus: hapusBingkai,
  ...opsi,
  akhir() {
    const e = this.target[0];
    e.querySelector('path').removeAttribute('style');
    e.lastElementChild.style.removeProperty('clip-path');
  },
  async main([k], alat) {
    const e = this.target[0],
      garis = e.querySelector('path'),
      teks = e.lastElementChild,
      i = alat.ukur(e.querySelector('svg'));
    garis.style.strokeDasharray = '1 2';
    garis.style.strokeDashoffset = 1.2;
    teks.style.clipPath = 'inset(0 100% 0 0)';
    muncul(e);
    await k.ayun(i.x + i.w * 0.12, i.y + i.h * 0.55, 0.12);
    await k.ayun(i.x + i.w * 0.4, i.y + i.h * 0.85, 0, (q) => {
      garis.style.strokeDashoffset = 1 - q * 0.35;
    });
    await k.ayun(i.x + i.w, i.y + i.h * 0.1, 0, (q) => {
      garis.style.strokeDashoffset = 0.65 - q * 0.65;
    });
    await tulisDiKotak([k], teks, alat);
  },
});

// Menggambar garis-garis SVG satu demi satu.
export const gambar = (svg, opsi = {}) => ({
  target: daftarEl(svg),
  hapus: hapusBingkai,
  ...opsi,
  akhir() {
    this.target[0].querySelectorAll('path').forEach((p) => p.removeAttribute('style'));
  },
  async main([k], alat) {
    const e = this.target[0],
      r = alat.ukur(e),
      s = r.w / e.viewBox.baseVal.width,
      garis = [...e.querySelectorAll('path')];
    garis.forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L} ${L + 20}`;
      p.style.strokeDashoffset = L + 8;
    });
    muncul(e);
    for (const p of garis) {
      const L = p.getTotalLength(),
        a = p.getPointAtLength(0),
        b = p.getPointAtLength(L);
      await k.ayun(r.x + a.x * s, r.y + a.y * s, 0.15);
      await k.ayun(r.x + b.x * s, r.y + b.y * s, 0, (q) => {
        p.style.strokeDashoffset = L * (1 - q);
      });
    }
  },
});
