// Mesin "kursor membangun halaman".
// - Turun: elemen baru yang masuk layar dibuat oleh tim kursor. Satu elemen selalu digarap bareng oleh satu tim.
// - Naik: elemen di sisi bawah layar yang sedang ditinggalkan dihapus kursor, lalu dibangun lagi saat dilewati lagi.
// Aturan supaya tidak mengganggu:
// - elemen disembunyikan lewat JS, jadi kalau skrip gagal isinya tetap terlihat
// - digulir cepat atau menunggu terlalu lama: isinya langsung lengkap
// - begitu berhenti menggulir, yang terlihat di layar selalu dilengkapi lagi
// - pengunjung yang mematikan animasi di perangkatnya langsung melihat halaman jadi
import { acak, buatAlat, buatTamu, SEMUA_KURSOR, tirai } from '../hero/alat';
import { sedangMelompat } from '../../utils/scrollToSection';
import './gulir.css';

const MENUNGGU = 0,
  DIBUAT = 1,
  BERES = 2,
  DIHAPUS = 3;
const LAJU_CEPAT = 3.2, // px per milidetik
  PALING_LAMA = 6500, // milidetik menunggu giliran sebelum dilengkapi tanpa kursor
  TEMPO_PERTAMA = 0.85,
  TEMPO_ULANG = 0.75,
  BATAS_BUAT = 0.92, // bagian tinggi layar
  BATAS_HAPUS = 0.68;
const semuaBagian = new Set();
const namaDipakai = new Set(); // satu nama hanya untuk satu kursor di seluruh halaman
const gulir = { laju: 0, y: 0, t: 0, naik: 0 };
let detak;
const jumlahTim = (menghapus) =>
  [...semuaBagian].flatMap((p) => [...p.pekerja]).filter((w) => !!w.menghapus === menghapus).length;

const cekSemua = () => semuaBagian.forEach((p) => p.cek());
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
 * akar  : elemen section (position: relative) tempat kursor bergerak
 * jalur : [{ siapa, dari, langkah: [langkah] }]. Tim mendahulukan langkah di jalurnya sendiri,
 *         lalu membantu jalur lain yang belum selesai (kecuali langkah dengan `khusus: true`).
 * langkah (dibuat oleh ./cara.js): { target, tim, batas, setelah, khusus, siapkan, mulai, main, hapus, akhir }
 */
export function bangun(akar, jalur) {
  if (!akar || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  jalur.forEach((j) => {
    j.langkah = j.langkah.filter((l) => l && l.target.length);
  });
  const semua = jalur.flatMap((j) => j.langkah.map((l) => Object.assign(l, { jalur: j })));
  if (!semua.length) return () => {};
  const hp = innerWidth < 768,
    maksTim = hp ? 2 : 4;

  const lapis = document.createElement('div');
  lapis.className = 'kb-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  akar.append(lapis);
  const ukur = (e) => {
    const a = e.getBoundingClientRect(),
      b = lapis.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  };
  const pekerja = new Set();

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
  const tuntas = (l, halus) => {
    l.status = BERES;
    l.pernah = true;
    l.barang.splice(0).forEach((b) => b.remove());
    l.akhir?.();
    l.target.forEach((e) => {
      const tadinya = e.classList.contains('kb-tunggu');
      e.classList.add('kb-gerak');
      e.classList.remove('kb-tunggu');
      lepasGaya(e);
      if (halus && tadinya) e.animate({ opacity: [0, 1] }, { duration: 220, easing: 'ease-out' });
      requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('kb-gerak')));
    });
  };
  const usir = (k) => {
    k.el.classList.add('pergi');
    setTimeout(() => {
      k.el.remove();
      namaDipakai.delete(k.siapa);
    }, 450);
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
    tambah: (e) => {
      l.barang.push(e);
      lapis.append(e);
      return e;
    },
  });
  const tepi = (kanan) => {
    const r = lapis.getBoundingClientRect();
    return [kanan ? r.width + 50 : -70, -r.top + innerHeight * acak(0.3, 0.75)];
  };
  const siap = (l) =>
    l.status === MENUNGGU && l.masuk && (!l.setelah || l.setelah.status === BERES);
  const berikut = (j) => j.langkah.find(siap) || semua.find((l) => siap(l) && !l.khusus);

  // nama kursor: pemilik jalurnya dulu, sisanya diambil dari nama yang sedang menganggur
  const pilihNama = (l, n) => {
    const calon = [l.jalur.siapa, ...SEMUA_KURSOR].filter((x, i, d) => d.indexOf(x) === i);
    return calon.filter((x) => !namaDipakai.has(x)).slice(0, n);
  };
  const panggil = (w, A, l, letak) => {
    const n = Math.min(l.tim || 1, hp ? 2 : 3);
    while (w.ks.length > n) usir(w.ks.pop());
    pilihNama(l, n - w.ks.length).forEach((siapa) => {
      const k = buatTamu(A, lapis, ...siapa, ...letak(w.ks.length, n));
      k.siapa = siapa;
      namaDipakai.add(siapa);
      w.ks.push(k);
    });
  };
  const kerjakan = async (l) => {
    const j = l.jalur,
      w = { hidup: true, langkah: l, ks: [] };
    pekerja.add(w);
    l.status = DIBUAT;
    const A = buatAlat(lapis, () => w.hidup, l.pernah ? TEMPO_ULANG : TEMPO_PERTAMA),
      sisi = (i) => tepi((j.dari === 'kanan') === (i % 2 === 0));
    try {
      while (l) {
        w.langkah = l;
        l.status = DIBUAT;
        const ini = l;
        panggil(w, A, l, (i, n) => ini.mulai?.(ukur, i, n) || sisi(i));
        await l.main(w.ks, alatUntuk(A, l));
        tuntas(l);
        w.langkah = null;
        cekSemua();
        for (let n = 0; !(l = berikut(j)) && n < 2; n++) {
          if (!semua.some((x) => x.status === MENUNGGU && x.masuk)) break;
          await Promise.all(w.ks.map((k) => k.diam(120)));
        }
      }
      pekerja.delete(w);
      await Promise.all(
        w.ks.map(async (k, i) => {
          await k.pulang(...sisi(i));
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
    // semua tim sedang sibuk: tunggu giliran, elemennya tetap utuh sampai ada yang sempat
    if (jumlahTim(true) >= maksTim || SEMUA_KURSOR.length - namaDipakai.size < 2) return;
    const anak = semua.filter((x) => x.setelah === l);
    anak.forEach((x) => {
      if (x.status === MENUNGGU) return;
      lepaskan(x);
      // isinya ikut terhapus bersama bingkainya
      x.status = DIHAPUS;
    });
    l.status = DIHAPUS;
    const selesai = () => [l, ...anak].forEach(sembunyikan),
      w = { hidup: true, langkah: l, ks: [], menghapus: true };
    pekerja.add(w);
    const A = buatAlat(lapis, () => w.hidup, TEMPO_PERTAMA);
    try {
      const r = ukur(l.target[0]);
      panggil(w, A, l, (i) => [
        i ? r.x + r.w + 60 : r.x - 60,
        r.y + Math.min(r.h, 200) * (i ? 0.8 : 0.2) + 30,
      ]);
      l.target.forEach((e) => e.classList.add('kb-gerak'));
      await l.hapus(w.ks, alatUntuk(A, l));
      selesai();
      pecat(w);
    } catch (e) {
      if (e !== 'stop') {
        console.error(e);
        pecat(w);
        selesai();
      }
    }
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
          if (dibawah) sembunyikan(l);
          // elemen yang sedang disematkan tidak bergeser, jadi tidak ikut terhapus
          else if (naik && bergeser && r.top > T * BATAS_HAPUS && r.top < T) {
            if (gulir.laju < LAJU_CEPAT && !document.hidden) hapus(l);
          }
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
          !lewat &&
          (r.top < T * BATAS_BUAT || (mentok && r.top < T)) &&
          !(naik && r.top > T * BATAS_HAPUS);
        if (tampak && !lompat && !document.hidden) l.masuk ||= t;
        const telat = l.status === MENUNGGU && l.masuk && t - l.masuk > PALING_LAMA,
          cepat = !lompat && !naik && gulir.laju > LAJU_CEPAT && r.top < T;
        if (lewat || telat || cepat) {
          lepaskan(l);
          tuntas(l, !lewat);
        }
      }
      if (lompat || document.hidden) return;
      for (const l of semua) {
        if (jumlahTim(false) >= maksTim) break;
        if (SEMUA_KURSOR.length - namaDipakai.size < 2) break;
        if (siap(l)) kerjakan(l);
      }
    },
  };
  // pengunjung yang memakai keyboard tidak boleh mendarat di elemen yang belum terlihat
  const saatFokus = (e) => {
    if (!e.target.closest('.kb-tunggu')) return;
    [...pekerja].forEach(pecat);
    semua.forEach((l) => l.status !== BERES && tuntas(l, true));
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
