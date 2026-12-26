// Kumpulan cara membuat elemen. Tiap fungsi menghasilkan satu "langkah" untuk ./bangun.js.
// Satu langkah selalu digarap satu tim (`tim` = jumlah kursor), dan `ks` adalah kursor-kursor tim itu.
import { setelahDisentuh } from '../../utils/sentuhanPertama';

const daftarEl = (e) => (e ? (e instanceof Element ? [e] : [...e]) : []);
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const muncul = (e) => {
  e.classList.add('kb-gerak');
  e.classList.remove('kb-tunggu');
};
const NS = 'http://www.w3.org/2000/svg';
let nomor = 0;

// kotak seleksi merah ala aplikasi desain
const kotak = (alat) => {
  const e = document.createElement('div');
  e.className = 'kb-kotak';
  e.innerHTML = '<u></u><u></u><u></u><u></u>';
  e.style.visibility = 'hidden'; // sampai diatur pertama kali
  alat.tambah(e);
  return {
    atur(x, y, w, h) {
      e.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`;
    },
    lepas() {
      e.classList.add('pergi');
      setTimeout(() => e.remove(), 300);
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
const klikSemua = (ks) => Promise.all(ks.map((k) => k.klik()));

// Dua kursor menarik pojok yang berlawanan; elemennya terbuka mengikuti kotak di antara keduanya.
const bukaKotak = (e, K, r, [a, b], sudut = '0px') => {
  const x0 = jepit(a.x - r.x, 0, r.w),
    y0 = jepit(a.y - r.y, 0, r.h),
    x1 = jepit(b.x - r.x, x0, r.w),
    y1 = jepit(b.y - r.y, y0, r.h);
  K.atur(r.x + x0, r.y + y0, x1 - x0, y1 - y0);
  e.style.clipPath = `inset(${y0}px ${r.w - x1}px ${r.h - y1}px ${x0}px round ${sudut})`;
};

async function hapusBingkai(ks, alat) {
  const e = this.target[0],
    r = alat.ukur(e),
    K = kotak(alat),
    cx = r.x + r.w / 2,
    cy = r.y + r.h / 2,
    lama = jepit((r.w + r.h) * 0.45, 260, 480);
  K.atur(r.x, r.y, r.w, r.h);
  await bareng(ks.slice(0, 2), (k, i) => k.ayun(r.x + i * r.w, r.y + i * r.h, 200, 0.08));
  await bareng(ks.slice(0, 2), (k) => k.ayun(cx, cy, lama, 0.05, () => bukaKotak(e, K, r, ks)));
}

export const bingkai = (el, opsi = {}) => ({
  target: daftarEl(el),
  tim: 2,
  hapus: hapusBingkai,
  ...opsi,
  async main(ks, alat) {
    const e = this.target[0],
      r = alat.ukur(e),
      sudut = getComputedStyle(e).borderTopLeftRadius,
      cx = r.x + r.w / 2,
      cy = r.y + r.h / 2,
      dua = ks.slice(0, 2);
    await bareng(dua, (k, i) =>
      k.datang(cx + (i ? 1 : -1) * r.w * 0.17, cy + (i ? 1 : -1) * r.h * 0.17, opsi.datang || 460),
    );
    await klikSemua(dua);
    const K = kotak(alat),
      buka = () => bukaKotak(e, K, r, ks, sudut);
    muncul(e);
    buka();
    const lama = jepit((r.w + r.h) * 0.75, 420, 820);
    await bareng(dua, (k, i) =>
      k.ayun(i ? r.x + r.w + 2 : r.x - 2, i ? r.y + r.h + 2 : r.y - 2, lama + i * 60, 0.05, buka),
    );
    e.style.removeProperty('clip-path');
    K.atur(r.x, r.y, r.w, r.h);
    K.lepas();
    if (opsi.lalu) await opsi.lalu(ks, alat);
  },
});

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

// Menghapus teks dari huruf terakhir, seperti menahan tombol backspace.
async function hapusTeks(ks, alat) {
  const e = this.target[0],
    r = alat.ukur(e),
    { baris } = barisTeks(e);
  if (!baris.length) return;
  const maju = baris.map((q) => q.x1 + 12),
    bagian = bagiBaris(baris, ks.length);
  await bareng(ks.slice(0, bagian.length), async (k, i) => {
    for (const q of bagian[i].reverse()) {
      const y = r.y + q.y + q.h * 0.7;
      await k.ayun(r.x + q.x1, y, 170, 0.08);
      await k.ayun(r.x + q.x0, y, jepit((q.x1 - q.x0) * 0.8, 160, 340), 0, () => {
        maju[q.no] = k.x - r.x;
        bukaTeks(e, baris, maju);
      });
      maju[q.no] = -99;
      bukaTeks(e, baris, maju);
    }
  });
}

// Menulis teks; kalau barisnya banyak, tiap kursor mengetik bagiannya sendiri pada waktu yang sama.
export const ketik = (el, opsi = {}) => ({
  target: daftarEl(el),
  tim: 2,
  hapus: hapusTeks,
  ...opsi,
  async main(ks, alat) {
    const e = this.target[0],
      r = alat.ukur(e),
      { baris } = barisTeks(e);
    if (!baris.length) return;
    const maju = baris.map(() => -99),
      bagian = bagiBaris(baris, ks.length),
      laju = opsi.laju || 1.15; // milidetik per piksel
    let mulai = false;
    await bareng(ks.slice(0, bagian.length), async (k, i) => {
      for (const [n, q] of bagian[i].entries()) {
        const y = r.y + q.y + q.h * 0.7;
        if (n) await k.ayun(r.x + q.x0, y, 200, 0.08);
        else {
          await k.datang(r.x + q.x0, y, 460 + i * 60);
          await k.klik();
          if (!mulai) {
            mulai = true;
            bukaTeks(e, baris, maju);
            muncul(e);
          }
        }
        const huruf = Math.max(6, q.h * 0.42);
        await k.ayun(r.x + q.x1 + 6, y, jepit((q.x1 - q.x0) * laju, 220, 620), 0, () => {
          maju[q.no] = Math.ceil((k.x - r.x - q.x0) / huruf) * huruf + q.x0;
          bukaTeks(e, baris, maju);
        });
        maju[q.no] = q.x1 + 12;
        bukaTeks(e, baris, maju);
      }
    });
    e.style.removeProperty('clip-path');
  },
});

// Judul bagian: satu kursor menulis, kursor kedua memasang kotak seleksi lalu mewarnai kata terakhir.
export const judul = (header, opsi = {}) => {
  const j = header?.querySelector('.section-title, .we-title'),
    label = header?.querySelector('.section-label, .we-label'),
    kata = j?.querySelector('span'),
    tulis = ketik(j, { laju: 1.9 });
  return {
    target: [j, label].filter(Boolean),
    tim: 2,
    ...opsi,
    async hapus(ks, alat) {
      label?.animate({ opacity: [1, 0] }, { duration: 420, fill: 'forwards' });
      const r = alat.ukur(kata || j),
        K = kotak(alat);
      await bareng(ks.slice(0, 2), async (k, i) => {
        if (!i) return hapusTeks.call({ target: [j] }, [k], alat);
        await k.ayun(r.x - 7, r.y + r.h + 2, 170, 0.1);
        await k.ayun(r.x + r.w + 7, r.y - 2, 260, 0.05, () =>
          K.atur(r.x - 7, k.y, k.x - r.x + 7, r.y + r.h + 2 - k.y),
        );
      });
    },
    siapkan() {
      j?.classList.add('kb-polos');
      label?.getAnimations().forEach((a) => a.cancel());
    },
    akhir: () => j?.classList.remove('kb-polos'),
    async main(ks, alat) {
      if (label) {
        muncul(label);
        label.animate({ opacity: [0, 1] }, { duration: 420 });
      }
      const r = kata && alat.ukur(kata);
      let K,
        jadi = false;
      await bareng(ks.slice(0, 2), async (k, i) => {
        if (!i) {
          await tulis.main.call({ target: [j] }, [k], alat);
          jadi = true;
          return;
        }
        if (!kata) return;
        // teman satunya sudah menunggu di ujung kata, lalu menarik kotak seleksi begitu tulisannya jadi
        await k.datang(r.x + r.w + 26, r.y + r.h + 12, 620);
        while (!jadi) await k.diam(60);
        await k.ayun(r.x + r.w + 7, r.y + r.h + 2, 130);
        K = kotak(alat);
        await k.ayun(r.x - 7, r.y - 2, 320, 0.06, () =>
          K.atur(k.x, k.y, r.x + r.w + 7 - k.x, r.y + r.h + 2 - k.y),
        );
        await k.klik();
        j.classList.remove('kb-polos');
        kata.animate({ scale: [0.94, 1.05, 1] }, { duration: 340, easing: 'ease-out' });
        await k.diam(160);
        K.lepas();
      });
    },
  };
};

// Membawa elemen bersama-sama: tiap kursor memegang sisi yang berbeda.
export const seret = (el, { geser = () => [-400, 60], putar = 0, lama = 860, ...opsi } = {}) => {
  // titik pegangan relatif terhadap pojok kiri atas elemen
  const pegangan = (r, n) =>
    n < 2
      ? [[r.w * 0.4, r.h * 0.5]]
      : [
          [r.w * 0.12, r.h * 0.62],
          [r.w * 0.86, r.h * 0.4],
        ];
  return {
    target: daftarEl(el),
    tim: 2,
    ...opsi,
    async hapus(ks, alat) {
      const e = this.target[0],
        r = alat.ukur(e),
        dua = ks.slice(0, 2),
        P = pegangan(r, dua.length),
        arah = Math.sign(geser(r)[0]) || 1;
      await bareng(dua, (k, i) => k.ayun(r.x + P[i][0], r.y + P[i][1], 220, 0.08));
      await bareng(dua, (k, i) =>
        k.ayun(r.x + P[i][0] + arah * 240, r.y + P[i][1] + 100, 480, 0.06, (q) => {
          if (i) return;
          e.style.translate = `${k.x - r.x - P[0][0]}px ${k.y - r.y - P[0][1]}px`;
          e.style.rotate = `${putar * q}deg`;
          e.style.opacity = 1 - q * q * q;
        }),
      );
    },
    akhir() {
      if (this.z !== undefined) this.target[0].style.zIndex = this.z;
    },
    mulai(ukur, i, n) {
      const r = ukur(this.target[0]),
        [dx, dy] = geser(r),
        P = pegangan(r, n)[i];
      return P && [r.x + P[0] + dx, r.y + P[1] + dy];
    },
    async main(ks, alat) {
      const e = this.target[0],
        r = alat.ukur(e),
        dua = ks.slice(0, 2),
        P = pegangan(r, dua.length),
        [dx, dy] = geser(r),
        tuju = (i, x = 0, y = 0) => [r.x + P[i][0] + x, r.y + P[i][1] + y];
      if (dua.some((k, i) => Math.hypot(k.ax - tuju(i, dx)[0], k.ay - tuju(i, 0, dy)[1]) > 30))
        await bareng(dua, (k, i) => k.ayun(...tuju(i, dx, dy), 460, 0.1));
      const bawa = (q) => {
        e.style.translate = `${dua[0].x - r.x - P[0][0]}px ${dua[0].y - r.y - P[0][1]}px`;
        e.style.rotate = `${putar * (1 - q)}deg`;
      };
      bawa(0);
      muncul(e);
      this.z = e.style.zIndex;
      e.style.zIndex = 30;
      e.animate({ opacity: [0, 1] }, { duration: 180 });
      // kursor pertama menentukan letak elemen, kursor kedua mengimbangi di sisi seberang
      await bareng(dua, (k, i) => k.ayun(...tuju(i), lama, 0.07, i ? null : bawa));
      e.style.removeProperty('translate');
      e.style.removeProperty('rotate');
      await klikSemua(dua);
    },
  };
};

// Elemen kecil dikelompokkan per baris, lalu disapu dari dua ujung sekaligus.
const susunBaris = (els, alat) => {
  const baris = [];
  for (const e of els) {
    const r = alat.ukur(e),
      isi = { e, x: r.x + r.w / 2, r },
      ada = baris.find((b) => Math.abs(b.y - (r.y + r.h / 2)) < r.h * 0.6);
    if (ada) ada.isi.push(isi);
    else baris.push({ y: r.y + r.h / 2, isi: [isi] });
  }
  baris.forEach((b) => b.isi.sort((p, q) => p.x - q.x));
  return baris;
};
const tigaTitik = (isi, arah) => [
  arah > 0 ? isi[0].r.x - 8 : isi[isi.length - 1].r.x + isi[isi.length - 1].r.w + 8,
  arah > 0 ? isi[isi.length - 1].x + 8 : isi[0].x - 8,
];
const sapuBaris = async (ks, b, sentuh, lama) => {
  const n = Math.min(ks.length, b.isi.length > 1 ? 2 : 1),
    tengah = Math.ceil(b.isi.length / n);
  await bareng(ks.slice(0, n), async (k, i) => {
    const isi = i ? b.isi.slice(tengah) : b.isi.slice(0, tengah),
      arah = i ? -1 : 1,
      [x0, x1] = tigaTitik(isi, arah);
    await k.ayun(x0, b.y, 300, 0.1);
    await k.ayun(x1, b.y + 4, lama + isi.length * 60, 0.02, () => {
      for (const q of isi)
        if (!q.kena && (k.x - q.x) * arah >= -12) {
          q.kena = true;
          sentuh(q.e);
        }
    });
  });
};
// Satu baris disapu dari dua ujung; kalau barisnya banyak, tiap kursor memegang barisnya sendiri.
const sapuSemua = async (ks, baris, sentuh, lama) => {
  if (baris.length < 2) return baris.length && sapuBaris(ks, baris[0], sentuh, lama);
  await bareng(ks, async (k, i) => {
    for (const b of baris.filter((_, n) => n % ks.length === i))
      await sapuBaris([k], b, sentuh, lama);
  });
};
async function hapusSapu(ks, alat) {
  await sapuSemua(
    ks,
    susunBaris(this.target, alat).reverse(),
    (e) =>
      e.animate(
        { opacity: [1, 0], scale: [1, 0.4] },
        { duration: 220, easing: 'ease-in', fill: 'forwards' },
      ),
    200,
  );
  await ks[0].diam(220);
}
function siapkanSapu() {
  this.target.forEach((e) =>
    e.getAnimations().forEach((a) => a.effect.getTiming().fill === 'forwards' && a.cancel()),
  );
}
export const sapu = (els, opsi = {}) => ({
  target: daftarEl(els),
  tim: 2,
  hapus: hapusSapu,
  siapkan: siapkanSapu,
  ...opsi,
  async main(ks, alat) {
    await sapuSemua(
      ks,
      susunBaris(this.target, alat),
      (e) => {
        muncul(e);
        e.animate(
          { opacity: [0, 1, 1], scale: [0.5, 1.12, 1] },
          { duration: 320, easing: 'ease-out' },
        );
      },
      260,
    );
  },
});

// Baris-baris yang dipisah garis tipis: garisnya ditarik kursor dari kiri ke kanan, isinya muncul begitu dilewati.
// Anak pertama tiap baris adalah garisnya.
export const tarikBaris = (baris, opsi = {}) => {
  const isi = daftarEl(baris).map((b) => [b.firstElementChild, ...b.querySelectorAll('h4, li')]);
  return {
    target: isi.flat(),
    tim: 3,
    hapus: hapusSapu,
    siapkan: siapkanSapu,
    ...opsi,
    async main(ks, alat) {
      await bareng(ks, async (k, n) => {
        for (const [garis, ...kata] of isi.filter((_, i) => i % ks.length === n)) {
          const r = alat.ukur(garis),
            sisa = kata.map((e) => ({ e, x: alat.ukur(e).x }));
          const y = r.y + r.h / 2;
          await k.ayun(r.x, y, 260, 0.08);
          garis.style.clipPath = 'inset(0 100% 0 0)';
          muncul(garis);
          await k.ayun(r.x + r.w, y, 520, 0, () => {
            garis.style.clipPath = `inset(0 ${100 - jepit((k.x - r.x) / r.w, 0, 1) * 100}% 0 0)`;
            for (const q of sisa)
              if (!q.kena && k.x > q.x) {
                q.kena = true;
                muncul(q.e);
                q.e.animate(
                  { opacity: [0, 1], translate: ['0 10px', '0 0'] },
                  { duration: 260, easing: 'ease-out' },
                );
              }
          });
          garis.style.removeProperty('clip-path');
        }
      });
    },
  };
};

// Beberapa bingkai sejenis dalam satu tugas: tiap kursor menarik satu bingkai, lalu mengisi angkanya.
export const deretAngka = (kartu, angka, opsi = {}) => {
  const isi = (i, q) =>
    (angka[i].el.textContent = Math.round(angka[i].nilai * q) + angka[i].akhiran);
  return {
    target: daftarEl(kartu),
    tim: 3,
    hapus: hapusSapu,
    ...opsi,
    siapkan() {
      siapkanSapu.call(this);
      setelahDisentuh(() => {
        if (this.target[0].classList.contains('kb-tunggu')) angka.forEach((_, i) => isi(i, 0));
      });
    },
    akhir: () => angka.forEach((_, i) => isi(i, 1)),
    async main(ks, alat) {
      await bareng(ks, async (k, n) => {
        for (let i = n; i < this.target.length; i += ks.length) {
          const e = this.target[i],
            r = alat.ukur(e),
            a = alat.ukur(angka[i].el),
            K = kotak(alat);
          await k.datang(r.x, r.y, 380 + n * 50);
          muncul(e);
          await k.ayun(r.x + r.w, r.y + r.h, 520, 0.05, () => {
            const w = jepit(k.x - r.x, 0, r.w),
              h = jepit(k.y - r.y, 0, r.h);
            K.atur(r.x, r.y, w, h);
            e.style.clipPath = `inset(0 ${r.w - w}px ${r.h - h}px 0)`;
          });
          e.style.removeProperty('clip-path');
          K.lepas();
          const y = a.y + a.h * 0.75;
          await k.ayun(a.x + a.w / 2 - 34, y, 260, 0.1);
          await k.ayun(a.x + a.w / 2 + 40, y, 440, 0, (q) => isi(i, q));
        }
      });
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

// Mengecat gambar: satu kursor mengecat dari atas, satunya dari bawah, sampai bertemu di tengah.
export const cat = (el, { warna = '#fff', ...opsi } = {}) => ({
  target: daftarEl(el),
  tim: 2,
  hapus: hapusBingkai,
  ...opsi,
  async main(ks, alat) {
    const e = this.target[0],
      r = alat.ukur(e),
      sudut = sudutKartu(e),
      id = `kb-cat-${++nomor}`,
      n = Math.min(2, ks.length),
      t = (r.h / 4) * 1.8;
    // tiga sapuan bolak-balik per kursor; kursor kedua mulai dari pojok kanan bawah
    const jalan = (i) =>
      [0, 1, 2]
        .map((b) => {
          const y = ((n > 1 ? r.h / 2 : r.h) / 2) * b,
            x = b % 2 ? r.w + t * 0.15 : -t * 0.15;
          return `${b ? 'L' : 'M'}${i ? r.w - x : x} ${i ? r.h - y : y}`;
        })
        .join('');
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', 'kb-cat');
    s.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${sudut}`;
    s.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${r.w + 20}" height="${r.h + 20}"><rect x="-10" y="-10" width="${r.w + 20}" height="${r.h + 20}" fill="#fff"/>${ks
      .slice(0, n)
      .map(
        (_, i) =>
          `<path d="${jalan(i)}" fill="none" stroke="#000" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/>`,
      )
      .join(
        '',
      )}</mask><rect x="-2" y="-2" width="${r.w + 4}" height="${r.h + 4}" fill="${warna}" mask="url(#${id})"/>`;
    alat.tambah(s);
    const garis = [...s.querySelectorAll('path')],
      L = garis[0].getTotalLength();
    garis.forEach((g) => {
      g.style.strokeDasharray = `${L} ${L * 2}`;
      g.style.strokeDashoffset = L + t;
    });
    muncul(e);
    await bareng(ks.slice(0, n), async (k, i) => {
      await k.ayun(r.x + (i ? r.w - 10 : 10), r.y + (i ? r.h - 10 : 10), 460, 0.1);
      await k.klik();
      await alat.A.anim(1150 + i * 90, (q) => {
        const m = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2,
          P = garis[i].getPointAtLength(L * m);
        garis[i].style.strokeDashoffset = L * (1 - m);
        k.ax = r.x + jepit(P.x, 6, r.w - 6);
        k.ay = r.y + jepit(P.y, 6, r.h - 6);
        k.taruh(k.ax, k.ay, 0.6);
      });
    });
    s.style.opacity = 0;
    await ks[0].diam(180);
  },
});

// Daftar digarap bareng: satu menggambar centangnya, yang lain bergantian menyusul membuka tulisannya.
export const centang = (li, opsi = {}) => ({
  target: daftarEl(li),
  tim: 2,
  hapus: hapusSapu,
  siapkan: siapkanSapu,
  ...opsi,
  akhir() {
    this.target.forEach((e) => {
      e.querySelector('path').removeAttribute('style');
      e.lastElementChild.style.removeProperty('clip-path');
    });
  },
  async main(ks, alat) {
    const butir = this.target.map((e) => {
      const garis = e.querySelector('path'),
        teks = e.lastElementChild;
      garis.style.strokeDasharray = '1 2';
      garis.style.strokeDashoffset = 1.2;
      teks.style.clipPath = 'inset(0 100% 0 0)';
      muncul(e);
      return { garis, teks, i: alat.ukur(e.querySelector('svg')), r: alat.ukur(teks) };
    });
    const gambarCentang = async (k, { garis, i }) => {
      await k.ayun(i.x + i.w * 0.12, i.y + i.h * 0.55, 230, 0.12);
      await k.ayun(i.x + i.w * 0.4, i.y + i.h * 0.85, 90, 0, (q) => {
        garis.style.strokeDashoffset = 1 - q * 0.35;
      });
      await k.ayun(i.x + i.w, i.y + i.h * 0.1, 140, 0, (q) => {
        garis.style.strokeDashoffset = 0.65 - q * 0.65;
      });
    };
    const bukaTulisan = async (k, { teks, r }) => {
      await k.ayun(r.x, r.y + r.h * 0.6, 260, 0.1);
      await k.ayun(r.x + r.w, r.y + r.h * 0.6, 520, 0.01, () => {
        teks.style.clipPath = `inset(0 ${jepit(r.x + r.w - k.x, 0, r.w)}px 0 0)`;
      });
    };
    if (ks.length < 2)
      for (const b of butir) {
        await gambarCentang(ks[0], b);
        await bukaTulisan(ks[0], b);
      }
    else
      await bareng(ks, async (k, n) => {
        if (!n) for (const b of butir) await gambarCentang(k, b);
        else
          for (let i = n - 1; i < butir.length; i += ks.length - 1) await bukaTulisan(k, butir[i]);
      });
  },
});

// Menggambar garis-garis SVG; garisnya dibagi bergiliran ke semua kursor.
export const gambar = (svg, opsi = {}) => ({
  target: daftarEl(svg),
  tim: 2,
  hapus: hapusBingkai,
  ...opsi,
  akhir() {
    this.target[0].querySelectorAll('path').forEach((p) => p.removeAttribute('style'));
  },
  async main(ks, alat) {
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
    await bareng(ks, async (k, i) => {
      for (const p of garis.filter((_, n) => n % ks.length === i)) {
        const L = p.getTotalLength(),
          a = p.getPointAtLength(0),
          b = p.getPointAtLength(L);
        await k.ayun(r.x + a.x * s, r.y + a.y * s, 220, 0.15);
        await k.ayun(r.x + b.x * s, r.y + b.y * s, jepit(L * 6, 180, 420), 0, (q) => {
          p.style.strokeDashoffset = L * (1 - q);
        });
      }
    });
  },
});

// Menebar kartu: kartu tengah dipasang berdua, lalu tiap kursor menarik sisanya ke sisi masing-masing.
export const tebar = (els, opsi = {}) => ({
  target: daftarEl(els),
  tim: 2,
  // kartu dikumpulkan dari dua sisi jadi satu tumpukan, lalu ditarik turun
  async hapus(ks, alat) {
    const L = alat.lapis.clientWidth,
      kartu = this.target.map((e) => ({ e, r: alat.ukur(e) })),
      y = Math.min(...kartu.map((c) => c.r.y)) + 60,
      dua = ks.slice(0, 2);
    await bareng(dua, (k, i) => k.ayun(L * (i ? 0.85 : 0.15), y, 260, 0.08));
    await bareng(dua, (k, i) =>
      k.ayun(L / 2 + (i ? 40 : -40), y + 90, 560, 0.04, (q) => {
        if (i) return;
        kartu.forEach(({ e, r }) => {
          e.style.translate = `${(L / 2 - r.x - r.w / 2) * q}px ${90 * q * q}px`;
          e.style.opacity = 1 - q * q * q;
        });
      }),
    );
  },
  ...opsi,
  async main(ks, alat) {
    const L = alat.lapis.clientWidth,
      kartu = this.target
        .map((e) => ({ e, r: alat.ukur(e) }))
        .map((c) => ({ ...c, cx: c.r.x + c.r.w / 2 }))
        .sort((a, b) => Math.abs(a.cx - L / 2) - Math.abs(b.cx - L / 2)),
      [tengah, ...sisa] = kartu,
      tampak = sisa.filter((c) => c.r.x < L && c.r.x + c.r.w > 0),
      dua = ks.slice(0, 2);
    await seret(tengah.e, { geser: () => [40, 340], putar: -7, lama: 760 }).main.call(
      { target: [tengah.e] },
      dua,
      alat,
    );
    const y = tengah.r.y + tengah.r.h * 0.45;
    await bareng(dua, async (k, i) => {
      const arah = i ? 1 : -1,
        sisi = tampak.filter((c) => (c.cx - tengah.cx) * arah > 0);
      if (!sisi.length) return;
      await k.ayun(tengah.cx + arah * 60, y, 260, 0.1);
      sisi.forEach((c) => {
        c.e.style.translate = `${tengah.cx - c.cx}px 0`;
        muncul(c.e);
      });
      const jauh = Math.min(L / 2 - 30, Math.abs(sisi[sisi.length - 1].cx - tengah.cx));
      await k.ayun(tengah.cx + arah * jauh, y, 820 + i * 70, 0.05, (q) =>
        sisi.forEach((c) => {
          c.e.style.translate = `${(tengah.cx - c.cx) * (1 - q)}px 0`;
          c.e.style.rotate = `${arah * 9 * Math.sin(Math.PI * q)}deg`;
        }),
      );
    });
  },
});
