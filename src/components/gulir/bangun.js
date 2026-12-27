// Mesin "kursor membangun halaman".
// - Turun: elemen baru yang masuk layar dibuat kursor. Satu komponen atau satu teks = satu kursor; banyak kursor bekerja
//   bersamaan di tugasnya masing-masing, urutannya bebas, dan yang selesai mengambil tugas lain di dekatnya.
// - Naik: elemen di sisi bawah layar yang sedang ditinggalkan dihapus kursor, lalu dibangun lagi saat dilewati lagi.
// Aturan supaya tidak mengganggu:
// - elemen disembunyikan lewat JS, jadi kalau skrip gagal isinya tetap terlihat
// - digulir cepat atau menunggu terlalu lama: isinya langsung lengkap
// - begitu berhenti menggulir, yang terlihat di layar selalu dilengkapi lagi
// - pengunjung yang mematikan animasi di perangkatnya langsung melihat halaman jadi
import {
  acak,
  antar,
  buatAlat,
  buatTamu,
  kabur,
  KURSOR_AI,
  layarDi,
  SEMUA_KURSOR,
  tirai,
} from '../hero/alat';
import { sedangMelompat } from '../../utils/scrollToSection';
import { pilihSisi } from './label';
import './gulir.css';

const MENUNGGU = 0,
  DIBUAT = 1,
  BERES = 2,
  DIHAPUS = 3;
const LAJU_CEPAT = 3.2, // px per milidetik
  PALING_LAMA = 9000, // milidetik menunggu giliran sebelum dilengkapi tanpa kursor
  TEMPO_PERTAMA = 0.7,
  TEMPO_ULANG = 0.62,
  BATAS_BUAT = 0.92, // bagian tinggi layar
  BATAS_HAPUS = 0.68;
const semuaBagian = new Set();
const namaDipakai = new Set(); // satu nama hanya untuk satu kursor di seluruh halaman
let giliran = 0; // supaya nama yang membantu berganti-ganti
const gulir = { laju: 0, y: 0, t: 0, naik: 0 };
let detak;
// jumlah kursor yang sedang bekerja di seluruh halaman; tugas yang memanggil pembawa sendiri punya bobot lebih
const beban = (menghapus, kecuali) =>
  [...semuaBagian]
    .flatMap((p) => [...p.pekerja])
    .filter((w) => !!w.menghapus === menghapus && w !== kecuali)
    .reduce((n, w) => n + (w.langkah?.bobot || w.langkah?.tim || 1), 0);

// memeriksa letak semua langkah cukup beberapa kali sedetik, bukan di tiap bingkai gulir
const JEDA_CEK = 90;
let cekLalu = 0;
const cekSemua = () => {
  const t = performance.now();
  if (t - cekLalu < JEDA_CEK) return;
  cekLalu = t;
  semuaBagian.forEach((p) => p.cek());
};
const saatGulir = () => {
  const t = performance.now(),
    dt = Math.max(8, t - gulir.t),
    dy = scrollY - gulir.y;
  gulir.laju = dt > 200 ? 0 : gulir.laju * 0.5 + (Math.abs(dy) / dt) * 0.5;
  // jarak naik yang terkumpul; lompatan lewat menu tidak dihitung
  gulir.naik = dy > 0 || sedangMelompat() ? 0 : gulir.naik - dy;
  gulir.y = scrollY;
  gulir.t = t;
  cekSemua();
};
const saatDetak = () => {
  const diam = performance.now() - gulir.t;
  if (diam > 120) gulir.laju = 0;
  if (diam > 800) gulir.naik = 0;
  cekSemua();
};
const daftar = (p) => {
  semuaBagian.add(p);
  if (semuaBagian.size > 1) return;
  gulir.y = scrollY;
  addEventListener('scroll', saatGulir, { passive: true });
  detak = setInterval(saatDetak, 120);
};
const cabut = (p) => {
  if (!semuaBagian.delete(p) || semuaBagian.size) return;
  removeEventListener('scroll', saatGulir);
  clearInterval(detak);
};

/**
 * akar    : elemen section (position: relative) tempat kursor bergerak
 * langkah : daftar tugas dari ./cara.js. Isinya { target, siapa, tim, bobot, kecil, batas, setelah, siapkan, mulai, main, hapus, akhir }
 *           siapa = nama kursor yang didahulukan, setelah = langkah yang harus jadi lebih dulu, kecil = label kursornya kecil,
 *           tanpaKursor / menunggu = dikerjakan tanpa kursor utama / hanya saat dibangun
 */
export function bangun(akar, langkah) {
  if (!akar || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const semua = langkah.flat(9).filter((l) => l && l.target.length);
  if (!semua.length) return () => {};
  const hp = innerWidth < 768,
    maksKursor = hp ? 5 : 9;
  // urutan pengerjaannya diacak supaya tidak berbaris dari atas ke bawah
  semua.forEach((l) => (l.acak = Math.random()));

  const lapis = document.createElement('div');
  lapis.className = 'kb-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  akar.append(lapis);
  const ukur = (e) => {
    const a = e.getBoundingClientRect(),
      b = lapis.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  };
  ukur.layar = () => layarDi(lapis);
  const pekerja = new Set(),
    isi = [...new Set(semua.flatMap((l) => l.target))];

  const lepasGaya = (e) =>
    ['clip-path', 'translate', 'rotate', 'opacity'].forEach((s) => e.style.removeProperty(s));
  const sembunyikan = (l) => {
    l.status = MENUNGGU;
    l.masuk = 0;
    l.barang.splice(0).forEach((b) => b.remove());
    l.target.forEach((e) => {
      e.classList.add('kb-tunggu');
      e.classList.remove('kb-gerak');
      lepasGaya(e);
    });
    l.siapkan?.();
  };
  const tuntas = (l) => {
    l.status = BERES;
    l.pernah = true;
    l.barang.splice(0).forEach((b) => b.remove());
    l.akhir?.();
    l.target.forEach((e) => {
      e.classList.add('kb-gerak');
      e.classList.remove('kb-tunggu');
      lepasGaya(e);
      requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('kb-gerak')));
    });
  };
  const usir = (k) => {
    setTimeout(() => namaDipakai.delete(k.siapa), kabur(k.el, lapis));
  };
  // w = satu tim: { hidup, langkah, ks: [kursor], menghapus }
  const pecat = (w) => {
    w.hidup = false;
    pekerja.delete(w);
    w.ks.forEach(usir);
  };
  // hentikan kursor yang sedang mengerjakan langkah ini, kalau ada
  const lepaskan = (l) => pekerja.forEach((w) => w.langkah === l && pecat(w));

  const alatUntuk = (A, l) => ({
    A,
    ukur,
    lapis,
    // kursornya akan berhenti di (x, y): labelnya dipindah ke sisi yang tidak menimpa tulisan
    sisihkan: (k, x, y) => pilihSisi(k, x, y, { ukur, lapis, isi }),
    tambah: (e) => {
      l.barang.push(e);
      lapis.append(e);
      return e;
    },
  });
  const siap = (l) => l.status === MENUNGGU && l.masuk && (!l.setelah || l.setelah.status === BERES);
  const muat = (l, w) => {
    const n = beban(false, w);
    return !n || n + (l.bobot || l.tim || 1) <= maksKursor;
  };
  // yang lebih dulu terlihat didahulukan, selebihnya acak
  const gilir = (l) => l.masuk / 700 + l.acak * 2;
  const berikut = (w) => {
    const k = w.ks[0],
      jauh = (l) => {
        const r = ukur(l.target[0]);
        return Math.hypot(r.x + r.w / 2 - (k?.x || 0), r.y - (k?.y || 0)) * (0.7 + l.acak * 0.6);
      };
    return semua
      .filter((l) => siap(l) && muat(l, w))
      .map((l) => [jauh(l), l])
      .sort((a, b) => a[0] - b[0])[0]?.[1];
  };

  // nama kursor: yang diminta langkahnya dulu, sisanya diambil dari nama yang sedang menganggur
  const pilihNama = (l, n) => {
    const g = giliran++ % SEMUA_KURSOR.length,
      calon = [l.siapa, ...SEMUA_KURSOR.slice(g), ...SEMUA_KURSOR.slice(0, g), ...KURSOR_AI];
    const unik = calon.filter((x, i, d) => x && d.indexOf(x) === i),
      bebas = unik.filter((x) => !namaDipakai.has(x));
    // semua nama sedang dipakai: lebih baik ada dua kursor bernama sama daripada tugasnya tanpa kursor
    return [...bebas, ...unik.filter((x) => namaDipakai.has(x))].slice(0, n);
  };
  const panggil = (w, A, l, letak) => {
    const n = l.tanpaKursor || (l.menunggu && !w.menghapus) ? 0 : Math.min(l.tim || 1, hp ? 2 : 3);
    while (w.ks.length > n) usir(w.ks.pop());
    pilihNama(l, n - w.ks.length).forEach((siapa) => {
      const k = buatTamu(A, lapis, ...siapa, ...letak(w.ks.length, n));
      k.siapa = siapa;
      namaDipakai.add(siapa);
      w.ks.push(k);
    });
    w.ks.forEach((k) => {
      k.letakLabel = null;
      k.kata(k.siapa[0]); // tugas sebelumnya bisa saja mengganti tulisan labelnya
      k.el.classList.toggle('pembawa', hp || !!l.kecil);
    });
  };
  // masuk dari tepi layar yang paling dekat dengan tugasnya
  const dekat = (l) => {
    const r = ukur(l.target[0]);
    return [r.x + r.w * acak(0.2, 0.9), r.y + r.h / 2 + acak(-60, 160)];
  };
  const kerjakan = async (l) => {
    const w = { hidup: true, langkah: l, ks: [] };
    pekerja.add(w);
    l.status = DIBUAT;
    const A = buatAlat(lapis, () => w.hidup, l.pernah ? TEMPO_ULANG : TEMPO_PERTAMA);
    try {
      while (l) {
        w.langkah = l;
        l.status = DIBUAT;
        const ini = l;
        panggil(w, A, l, () => ini.mulai?.(ukur) || dekat(ini));
        await l.main(w.ks, alatUntuk(A, l));
        tuntas(l);
        w.langkah = null;
        for (let n = 0; !(l = berikut(w)) && n < 2 && w.ks.length; n++) {
          if (!semua.some((x) => x.status === MENUNGGU && x.masuk)) break;
          await Promise.all(w.ks.map((k) => k.diam(80)));
        }
        if (l) l.status = DIBUAT;
        cekSemua();
      }
      pekerja.delete(w);
      await Promise.all(
        w.ks.map(async (k) => {
          await k.pulang(k.ax + acak(-80, 80), k.ay + acak(0, 60));
          namaDipakai.delete(k.siapa);
        }),
      );
    } catch (e) {
      if (e !== 'stop') {
        console.error(e);
        pecat(w);
        semua.forEach((x) => x.status !== BERES && tuntas(x));
      }
    }
  };

  const hapus = async (l) => {
    const w = { hidup: true, langkah: l, ks: [], menghapus: true };
    pekerja.add(w);
    const A = buatAlat(lapis, () => w.hidup, TEMPO_PERTAMA);
    let selesai = () => {};
    try {
      while (l) {
        const ini = l,
          anak = semua.filter((x) => x.setelah === ini);
        anak.forEach((x) => {
          if (x.status === MENUNGGU) return;
          lepaskan(x);
          // isinya ikut terhapus bersama bingkainya
          x.status = DIHAPUS;
        });
        w.langkah = l;
        l.status = DIHAPUS;
        selesai = () => [ini, ...anak].forEach(sembunyikan);
        const r = ukur(l.target[0]);
        // penghapus datang dari bawah layar, karena yang dihapus selalu ada di sisi bawah
        panggil(w, A, l, () => [r.x + r.w * acak(0.2, 0.8), ukur.layar().bawah + 30]);
        l.target.forEach((e) => e.classList.add('kb-gerak'));
        await l.hapus(w.ks, alatUntuk(A, l));
        selesai();
        // lanjut ke yang lain selama masih digulir naik
        l = gulir.naik > 50 && antreHapus().find((x) => bolehHapus(x, w));
      }
      pecat(w);
    } catch (e) {
      if (e !== 'stop') {
        console.error(e);
        pecat(w);
        selesai();
      }
    }
  };
  const antreHapus = () => semua.filter((l) => l.buang && l.status === BERES).sort((a, b) => a.acak - b.acak);
  // semua kursor sedang sibuk: tunggu giliran, elemennya tetap utuh sampai ada yang sempat
  const bolehHapus = (l, w) => {
    const n = beban(true, w);
    return !n || n + (l.bobot || 1) <= maksKursor;
  };

  semua.forEach((l) => {
    l.barang = [];
    sembunyikan(l);
  });

  const p = {
    pekerja,
    cek() {
      const t = performance.now(),
        T = innerHeight,
        b = akar.getBoundingClientRect(); // bukan isinya: isi bagian yang jauh sedang tidak dihitung peramban
      // bagian yang jauh dari layar: di atas sudah pasti jadi, di bawah kembali menunggu
      const jauhAtas = b.bottom < -80 && !tirai.tutup,
        jauhBawah = b.top > T + 80 || (tirai.tutup && b.bottom > 0);
      if (jauhAtas || jauhBawah) {
        const letak = jauhAtas ? 'atas' : 'bawah';
        if (p.letak === letak) return;
        p.letak = letak;
        [...pekerja].forEach(pecat);
        semua.forEach((l) => {
          if (jauhAtas && l.status !== BERES) tuntas(l);
          if (jauhBawah && l.status !== MENUNGGU) sembunyikan(l);
        });
        return;
      }
      p.letak = '';
      const lompat = sedangMelompat(),
        naik = gulir.naik > 50 && !lompat,
        mentok = scrollY + T >= document.documentElement.scrollHeight - 6;
      for (const l of semua) {
        const r = (l.batas || l.target[0]).getBoundingClientRect(),
          bergeser = l.atas !== undefined && r.top > l.atas + 0.5,
          lewat = r.bottom < 40,
          dibawah = r.top > T + 60;
        l.atas = r.top;
        if (l.status === BERES) {
          // elemen yang sedang disematkan tidak bergeser, jadi tidak ikut terhapus
          l.buang = naik && bergeser && r.top > T * BATAS_HAPUS && r.top < T && gulir.laju < LAJU_CEPAT;
          if (dibawah) sembunyikan(l);
          continue;
        }
        if (l.status === DIHAPUS) {
          if (dibawah && pekerja.size) {
            lepaskan(l);
            sembunyikan(l);
          } else if (lewat) {
            lepaskan(l);
            tuntas(l);
          }
          continue;
        }
        if (dibawah) {
          if (l.status === DIBUAT) {
            lepaskan(l);
            sembunyikan(l);
          }
          l.masuk = 0;
          continue;
        }
        const tampak =
          !lewat && (r.top < T * BATAS_BUAT || (mentok && r.top < T)) && !(naik && r.top > T * BATAS_HAPUS);
        if (tampak && !lompat && !document.hidden) l.masuk ||= t;
        const telat = l.status === MENUNGGU && l.masuk && t - l.masuk > PALING_LAMA,
          cepat = !lompat && !naik && gulir.laju > LAJU_CEPAT && r.top < T;
        if (lewat || telat || cepat) {
          lepaskan(l);
          tuntas(l);
        }
      }
      // digulir naik turun dengan cepat: tunggu dulu kursor yang masih berjalan keluar layar
      if (lompat || document.hidden || namaDipakai.size > maksKursor * 2) return;
      for (const l of antreHapus()) {
        if (beban(true) >= maksKursor) break;
        if (l.status === BERES && bolehHapus(l)) hapus(l);
      }
      // adegan kartu terbang ke Experience sedang jalan: pekerjaan baru menunggu gulirannya melambat, supaya adegannya mulus
      if (antar.jalan && gulir.laju > 0.25) return;
      for (const l of semua.filter(siap).sort((a, b) => gilir(a) - gilir(b))) {
        if (beban(false) >= maksKursor) break;
        if (muat(l)) kerjakan(l);
      }
    },
  };
  // pengunjung yang memakai keyboard tidak boleh mendarat di elemen yang belum terlihat
  const saatFokus = (e) => {
    if (!e.target.closest('.kb-tunggu')) return;
    [...pekerja].forEach(pecat);
    semua.forEach((l) => l.status !== BERES && tuntas(l));
  };
  akar.addEventListener('focusin', saatFokus);
  daftar(p);

  return () => {
    cabut(p);
    akar.removeEventListener('focusin', saatFokus);
    [...pekerja].forEach(pecat);
    semua.forEach((l) => l.status !== BERES && tuntas(l));
    lapis.remove();
  };
}
