// Navbar tumbuh dari nama. Nama besar di hero sudah mengecil jadi logo di kiri atas (transisi.js); setelah About terbuka,
// bidang putih muncul di sekeliling nama itu, lalu dua kursor menariknya melebar ke kanan sampai jadi navbar.
// Berjalan menurut waktu, bukan gulir, supaya tetap selesai walau pengunjung berhenti menggulir.
import gsap from 'gsap';
import { IRVAN, REACT, panah } from './alat';

const HTML = document.documentElement;
const campur = (a, b, q) => a + (b - a) * q;
const antara = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const halus = (q) => q * q * (3 - 2 * q);

export function buatNavbarTurun() {
  const NAV = document.querySelector('.navbar-shell');
  if (!NAV) return { letakNama: () => null, buka() {}, tutup() {}, selesaikan() {}, lepas() {} };
  const q = (s) => NAV.querySelector(s),
    BINGKAI = q('.modern-nav'),
    TOMBOL = q('.nav-menu-toggle'),
    LOGO = q('.nav-nama'),
    PENANDA = q('.nav-penanda'),
    TAUTAN = [...NAV.querySelectorAll('.nav-center a')],
    lapis = document.createElement('div');
  lapis.className = 'kb-lapis nav-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  const KURSOR = [IRVAN, REACT].map((siapa) => {
    const el = document.createElement('div');
    el.className = 'cur hd';
    el.innerHTML = panah(...siapa);
    lapis.append(el);
    return el;
  });
  KURSOR[0].querySelector('b').textContent = 'dari nama';
  KURSOR[1].querySelector('b').textContent = 'tarik!';
  // nama putih di atas tirai, terlihat sampai bidang putih navbarnya menutupinya dengan nama yang sama berwarna gelap
  const PUTIH = LOGO.cloneNode(true);
  PUTIH.className = 'nav-nama nav-nama-putih';
  PUTIH.setAttribute('aria-hidden', 'true');
  PUTIH.removeAttribute('href');
  // letak di layar saat navbarnya tampil, walau sekarang ia sedang tersembunyi di atas
  const letak = (el) => {
    const n = NAV.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    return { x: r.left - n.left + NAV.offsetLeft, y: r.top - n.top + NAV.offsetTop, w: r.width, h: r.height };
  };
  const GERAK = [TOMBOL, PENANDA, ...TAUTAN];
  let k;
  const bersihkan = () => {
    lapis.remove();
    PUTIH.remove();
    NAV.style.removeProperty('filter');
    BINGKAI.style.removeProperty('clip-path');
    GERAK.forEach((e) => ['opacity', 'scale'].forEach((s) => e.style.removeProperty(s)));
  };
  const ukur = () => {
    bersihkan();
    const b = letak(BINGKAI),
      n = letak(LOGO);
    k = { ...b, nx: n.x - b.x, nw: n.w, ukuran: getComputedStyle(LOGO).fontSize };
    PUTIH.style.cssText = `left:${n.x}px;top:${n.y}px;font-size:${k.ukuran}`;
    document.body.append(PUTIH, lapis);
  };
  const gambar = (n) => {
    // belum pernah diukur: gsap bisa memanggil onUpdate saat matchMedia di-revert sebelum navbar sempat dibuka
    if (!k) return;
    const mekar = halus(antara(n, 0.14, 0.36)), // bidang putih muncul di sekeliling nama
      buka = halus(antara(n, 0.4, 0.82)), // lalu melebar ke kanan
      datang = halus(antara(n, 0, 0.16)),
      pergi = halus(antara(n, 0.84, 1)),
      atas = campur(k.h / 2, 0, mekar),
      kiri = campur(k.nx + k.nw / 2, 0, mekar),
      kanan = campur(campur(k.w - k.nx - k.nw / 2, k.w - k.nx * 2 - k.nw, mekar), 0, buka),
      tepi = buka === 1 ? -60 : 0;
    // bayangannya dari pembungkus, karena bayangan bingkainya sendiri ikut terpotong
    NAV.style.filter = buka < 1 ? 'drop-shadow(0 6px 10px #1d252c2b)' : '';
    BINGKAI.style.clipPath = `inset(${atas + tepi}px ${kanan + tepi}px ${atas + tepi}px ${kiri + tepi}px round 99px)`;
    const ujung = k.w - kanan;
    GERAK.forEach((e) => {
      if (!e.offsetWidth) return;
      const x =
          e === TOMBOL ? k.w - 40 : (e.offsetParent?.offsetLeft ?? 0) - BINGKAI.offsetLeft + e.offsetLeft,
        v = buka === 1 ? 1 : antara(ujung - x, 20, 130);
      e.style.opacity = v;
      if (e !== PENANDA) e.style.scale = v < 1 ? 0.7 + v * 0.3 : '';
    });
    const x0 = k.x + k.nx,
      y0 = k.y + k.h;
    [
      [campur(x0 + 4, k.x + 10, mekar), y0 - k.h * 0.3, -1],
      [campur(x0 + k.nw, k.x + ujung - 14, mekar), y0 - k.h * 0.38, 1],
    ].forEach(([x, y, arah], i) => {
      const jauh = 1 - datang + pergi;
      KURSOR[i].style.transform = `translate(${x + arah * jauh * 60}px,${y + jauh * 90}px)`;
      KURSOR[i].style.opacity = 1 - jauh;
      KURSOR[i].classList.toggle('kiri', x > innerWidth - 110);
    });
  };
  const s = { n: 0 },
    gerak = gsap.to(s, {
      n: 1,
      duration: 1.9,
      ease: 'none',
      paused: true,
      onUpdate: () => gambar(s.n),
      onComplete: bersihkan,
      onReverseComplete: () => {
        bersihkan();
        HTML.classList.add('nav-di-hero');
      },
    });
  return {
    /** Letak kedua kata nama di navbar, tujuan nama besar dari hero. */
    letakNama: () => [...LOGO.children].map(letak),
    // langsung = tanpa animasi, misalnya saat halaman dimuat di tengah atau melompat ke bagian lain
    buka: (langsung) => {
      HTML.classList.remove('nav-di-hero');
      if (langsung) {
        gerak.progress(1, true).pause();
        return bersihkan();
      }
      if (gerak.progress() === 1) return;
      if (!lapis.isConnected) ukur();
      gambar(s.n);
      gerak.timeScale(1).play();
    },
    // nama putihnya langsung diambil alih lagi oleh nama di hero
    tutup: (langsung) => {
      if (langsung || !gerak.progress()) {
        gerak.progress(0, true).pause();
        bersihkan();
        return HTML.classList.add('nav-di-hero');
      }
      if (gerak.reversed()) return;
      if (!lapis.isConnected) ukur();
      gambar(s.n);
      gerak.timeScale(3).reverse();
    },
    // pengunjung sudah lewat jauh sebelum navbarnya selesai
    selesaikan: () => {
      if (gerak.isActive() && !gerak.reversed()) {
        gerak.progress(1, true).pause();
        bersihkan();
      }
    },
    lepas: () => {
      gerak.kill();
      bersihkan();
      HTML.classList.remove('nav-di-hero');
    },
  };
}
