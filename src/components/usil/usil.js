// Kursor usil di luar hero. Satu keusilan per waktu di seluruh halaman, dan hanya saat pengunjung berhenti menggulir.
// Aturannya: hanya hiasan yang diusili. Angka, tanggal, nama perusahaan, dan isi teks tidak pernah diubah,
// dan semua perubahan dicatat lewat ubah() supaya selalu bisa dikembalikan begitu keusilannya terhenti.
import { antar, buatAlat, buatTamu, tirai, usil } from '../hero/alat';
import { sedangMelompat } from '../../utils/scrollToSection';

const SVG = 'http://www.w3.org/2000/svg';
const daftar = []; // semua keusilan yang terpasang
let detak,
  main = null, // keusilan yang sedang berjalan
  diamSejak = 0,
  mulaiLagi = 0,
  jumlah = 0,
  y0 = 0,
  mouse = null;

const terlihat = (e) => {
  if (!e?.isConnected || (!e.offsetParent && !e.getClientRects().length)) return false;
  const r = e.getBoundingClientRect(),
    atas = Math.max(80, r.top),
    bawah = Math.min(innerHeight - 10, r.bottom);
  return (
    r.width > 0 &&
    r.left < innerWidth &&
    r.right > 0 &&
    bawah - atas >= Math.min(r.height * 0.85, innerHeight * 0.45)
  );
};
const belumJadi = (e) => e.closest('.kb-tunggu, .kb-gerak') || e.querySelector('.kb-tunggu, .kb-gerak');
const adaPembangun = () =>
  document.querySelector('.kb-lapis:not(.karya-pegang, .nav-lapis, .usil, .ke-exp) .cur');
const adaJendela = () =>
  document.body.matches('.karya-modal-open, .lightbox-modal-open') ||
  document.documentElement.style.overflow === 'hidden';
// tombol atau tautan yang sedang ditunjuk pengunjung tidak boleh bergerak
const ditunjuk = (e) => {
  const t = e.closest('a, button') || (e.matches('.karya-slide-container, .cert-card') ? e : null);
  if (!t) return false;
  if (t.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return true;
  if (!mouse) return false;
  const r = t.getBoundingClientRect();
  return (
    mouse[0] > r.left - 12 && mouse[0] < r.right + 12 && mouse[1] > r.top - 12 && mouse[1] < r.bottom + 12
  );
};

function buatPanggung(section) {
  const lapis = document.createElement('div');
  lapis.className = 'kb-lapis usil';
  lapis.setAttribute('aria-hidden', 'true');
  section.append(lapis);
  let hidup = true;
  const A = buatAlat(lapis, () => hidup),
    catatan = new Map(),
    barang = [],
    beres = [];
  const k = (e) => {
    const a = e.getBoundingClientRect(),
      b = lapis.getBoundingClientRect();
    return {
      x: a.left - b.left,
      y: a.top - b.top,
      w: a.width,
      h: a.height,
      cx: a.left - b.left + a.width / 2,
      cy: a.top - b.top + a.height / 2,
    };
  };
  const layar = () => {
    const b = lapis.getBoundingClientRect();
    return { atas: -b.top, bawah: innerHeight - b.top, w: b.width };
  };
  const u = {
    A,
    k,
    lapis,
    sempit: innerWidth < 768,
    bareng: (...f) => Promise.all(f.map((x) => x())),
    // kursor masuk dari tepi layar terdekat di sisi yang diminta
    kursor: (siapa, sisi = 'kiri', y) => {
      const l = layar(),
        o = buatTamu(A, lapis, ...siapa, sisi === 'kiri' ? -80 : l.w + 50, y ?? l.atas + innerHeight * 0.6);
      o.sisi = sisi;
      o.pergi = () => o.pulang(sisi === 'kiri' ? -130 : l.w + 90, o.ay + 70);
      return o;
    },
    ubah: (e, gaya) => {
      if (!catatan.has(e)) {
        catatan.set(e, {});
        e.classList.add('usil-gerak');
      }
      const c = catatan.get(e);
      Object.entries(gaya).forEach(([s, v]) => {
        if (!(s in c)) c[s] = e.style.getPropertyValue(s);
        e.style.setProperty(s, v);
      });
    },
    // tahan sesuatu yang harus dilepas kalau keusilannya terhenti di tengah jalan
    nanti: (f) => beres.push(f),
    // gerakkan e dari keadaan sekarang; f(q) mengembalikan gaya untuk q 0..1
    gerak: (e, ms, f) => A.anim(ms, (q) => u.ubah(e, f(q))),
    tambah: (e, induk = lapis) => {
      barang.push(e);
      induk.append(e);
      return e;
    },
    // coretan spidol; induk = null berarti di atas bagian ini, dengan satuan piksel lapisan
    coret: (garis, { induk = lapis, kotak, warna = '#dc2626', tebal = 4, isi = 'none' } = {}) => {
      const s = document.createElementNS(SVG, 'svg');
      s.setAttribute('class', 'usil-coret');
      if (kotak) s.setAttribute('viewBox', kotak);
      garis.forEach((g) => {
        const [d, w = warna, t = tebal, f = isi] = [].concat(g),
          p = document.createElementNS(SVG, 'path');
        p.setAttribute('d', d);
        p.style.cssText = `stroke:${w};stroke-width:${t};fill:${f};fill-opacity:0;visibility:hidden`;
        s.append(p);
      });
      u.tambah(s, induk);
      return [...s.children].map((e) => ({ e, L: e.getTotalLength(), isi: e.style.fill !== 'none' }));
    },
    ujung: (g, l) => {
      const q = g.e.getPointAtLength(l).matrixTransform(g.e.getScreenCTM()),
        b = lapis.getBoundingClientRect();
      return [q.x - b.left, q.y - b.top];
    },
    gambari: async (o, gs, ms) => {
      const T = gs.reduce((a, g) => a + g.L, 0);
      for (const g of gs) {
        await o.ayun(...u.ujung(g, 0), g === gs[0] ? 560 : 170, 0.1);
        g.e.style.visibility = '';
        await A.anim(Math.max(140, (ms * g.L) / T), (q) => {
          const z = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2,
            [x, y] = u.ujung(g, g.L * z);
          g.e.style.strokeDasharray = `${g.L * z} ${g.L + 40}`;
          o.taruh(x, y);
          o.ax = x;
          o.ay = y;
        });
        g.e.style.strokeDasharray = 'none';
        if (g.isi) g.e.style.fillOpacity = 1;
      }
    },
    // dihapus dengan menelusuri garisnya mundur
    hapusi: async (o, gs, ms) => {
      const T = gs.reduce((a, g) => a + g.L, 0);
      for (const g of [...gs].reverse()) {
        await o.ayun(...u.ujung(g, g.L), 170, 0.06);
        g.e.style.fillOpacity = 0;
        await A.anim(Math.max(110, (ms * g.L) / T), (q) => {
          const z = 1 - q,
            [x, y] = u.ujung(g, g.L * z);
          g.e.style.strokeDasharray = `${g.L * z} ${g.L + 40}`;
          o.taruh(x, y);
          o.ax = x;
          o.ay = y;
        });
        g.e.style.visibility = 'hidden';
      }
    },
    akhiri: () => {
      hidup = false;
      beres.splice(0).forEach((f) => f());
      catatan.forEach((c, e) => {
        const g = getComputedStyle(e),
          dari = { translate: g.translate, rotate: g.rotate, scale: g.scale };
        Object.entries(c).forEach(([s, v]) => (v ? e.style.setProperty(s, v) : e.style.removeProperty(s)));
        const [t, r, s] = [dari.translate, dari.rotate, dari.scale].map((v) => v && v !== 'none');
        if (t || r || s)
          e.animate(
            [
              {
                translate: t ? dari.translate : '0px',
                rotate: r ? dari.rotate : '0deg',
                scale: s ? dari.scale : '1',
              },
              { translate: '0px', rotate: '0deg', scale: '1' },
            ],
            { duration: 260, easing: 'ease-out' },
          );
        requestAnimationFrame(() => requestAnimationFrame(() => e.classList.remove('usil-gerak')));
      });
      catatan.clear();
      lapis.querySelectorAll('.cur').forEach((e) => e.classList.add('pergi'));
      barang.forEach((e) => {
        e.classList.add('usil-pudar');
        setTimeout(() => e.remove(), 260);
      });
      setTimeout(() => lapis.remove(), 460);
    },
  };
  return u;
}

const berhenti = () => {
  if (!main) return;
  const m = main;
  main = null;
  m.u.akhiri();
  mulaiLagi = performance.now() + 1600;
};
const boleh = () =>
  !usil.mati && !antar.jalan && !tirai.tutup && !document.hidden && !sedangMelompat() && !adaJendela();

const cek = () => {
  const t = performance.now();
  if (main) {
    if (!boleh() || ditunjuk(main.sasaran) || !terlihat(main.sasaran)) berhenti();
    return;
  }
  if (!boleh() || t - diamSejak < 2600 || t < mulaiLagi || adaPembangun()) return;
  // yang paling lama tidak tampil didahulukan
  const calon = daftar
    .map((d) => ({ d, e: d.sasaran() }))
    .filter(({ e }) => terlihat(e) && !belumJadi(e) && !ditunjuk(e))
    .sort((a, b) => a.d.terakhir - b.d.terakhir)[0];
  if (!calon) return;
  const { d, e } = calon;
  d.terakhir = ++jumlah;
  const u = buatPanggung(d.section),
    ini = { u, sasaran: e };
  main = ini;
  // ulangan berikutnya makin jarang, supaya tidak mengganggu yang sedang membaca
  const jeda = () => (d.kali++ ? 14000 : 6000) + Math.random() * 2500;
  d.main(u, e)
    .catch((x) => x !== 'stop' && console.error(x))
    .finally(() => {
      if (main !== ini) return;
      main = null;
      u.akhiri();
      mulaiLagi = performance.now() + jeda();
    });
};

const saatGulir = () => {
  diamSejak = performance.now();
  if (Math.abs(scrollY - y0) > 40) {
    y0 = scrollY;
    berhenti();
  }
};
const saatTekan = (e) => e.target.closest?.('.bug') || berhenti();
const saatMouse = (e) => (mouse = e.pointerType === 'touch' ? null : [e.clientX, e.clientY]);

/** daftarKan: [{ sasaran: () => elemen, main: async (u, elemen) => {} }] */
export function pasangUsil(section, isi) {
  if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const punya = isi.map((d, i) => ({ ...d, section, terakhir: i - isi.length, kali: 0 }));
  if (!daftar.length) {
    y0 = scrollY;
    addEventListener('scroll', saatGulir, { passive: true });
    addEventListener('resize', berhenti);
    addEventListener('pointerdown', saatTekan, true);
    addEventListener('pointermove', saatMouse, { passive: true });
    detak = setInterval(cek, 150);
  }
  daftar.push(...punya);
  return () => {
    if (main && punya.some((d) => d.section === main.u.lapis.parentElement)) berhenti();
    punya.forEach((d) => daftar.splice(daftar.indexOf(d), 1));
    if (daftar.length) return;
    clearInterval(detak);
    removeEventListener('scroll', saatGulir);
    removeEventListener('resize', berhenti);
    removeEventListener('pointerdown', saatTekan, true);
    removeEventListener('pointermove', saatMouse);
  };
}
