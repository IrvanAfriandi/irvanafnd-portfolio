// Navbar baru datang setelah About terbuka: dua kursor membawanya turun dari atas layar, lalu menariknya melebar.
// Berjalan menurut waktu, bukan gulir, supaya tetap selesai walau pengunjung berhenti menggulir.
import gsap from 'gsap';
import { IRVAN, REACT, panah } from './alat';

const HTML = document.documentElement;
const campur = (a, b, q) => a + (b - a) * q;
const antara = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const halus = (q) => q * q * (3 - 2 * q);

export function buatNavbarTurun() {
  const NAV = document.querySelector('.navbar-shell');
  if (!NAV) return { buka() {}, tutup() {}, lepas() {} };
  const q = (s) => NAV.querySelector(s),
    BINGKAI = q('.modern-nav'),
    TOMBOL = q('.nav-menu-toggle'),
    TAUTAN = [...NAV.querySelectorAll('.nav-center a')],
    lapis = document.createElement('div');
  lapis.className = 'kb-lapis nav-lapis nav-turun';
  lapis.setAttribute('aria-hidden', 'true');
  const KURSOR = [IRVAN, REACT].map((siapa) => {
    const el = document.createElement('div');
    el.className = 'cur hd';
    el.innerHTML = panah(...siapa);
    lapis.append(el);
    return el;
  });
  KURSOR[0].querySelector('b').textContent = 'ini navbarnya';
  KURSOR[1].querySelector('b').textContent = 'tarik!';
  let k;
  const bersihkan = () => {
    lapis.remove();
    NAV.style.removeProperty('filter');
    BINGKAI.style.removeProperty('clip-path');
    BINGKAI.style.removeProperty('translate');
    [TOMBOL, ...TAUTAN].forEach((e) => ['opacity', 'scale'].forEach((s) => e.style.removeProperty(s)));
  };
  const ukur = () => {
    bersihkan();
    document.body.append(lapis);
    const b = BINGKAI.getBoundingClientRect(),
      a = (e) => e.getBoundingClientRect(),
      menu = q('.nav-center').offsetWidth > 0,
      // awalnya hanya selebar About sampai Projects; di HP selebar tombol menunya
      kiri = menu ? a(q('.nav-center a[href="#biodata"]')).left - 16 : a(TOMBOL).left - 12,
      kanan = menu ? a(q('.nav-center a[href="#project"]')).right + 16 : b.right;
    k = { x: b.left, y: b.top, w: b.width, h: b.height, kiri: kiri - b.left, kanan: b.right - kanan, menu };
    KURSOR[1].classList.toggle('kiri', b.right > innerWidth - 90);
  };
  const gambar = (n) => {
    // belum pernah diukur: gsap bisa memanggil onUpdate saat matchMedia di-revert sebelum navbar sempat dibuka
    if (!k) return;
    const turun = 1 - (1 - antara(n, 0, 0.36)) ** 3,
      buka = halus(antara(n, 0.38, 0.76)),
      pergi = halus(antara(n, 0.78, 1)),
      dy = -(k.y + k.h + 80) * (1 - turun),
      kiri = campur(k.kiri, 0, buka),
      kanan = campur(k.kanan, 0, buka),
      tepi = buka === 1 ? -60 : 0;
    // bayangannya dari pembungkus, karena bayangan bingkainya sendiri ikut terpotong
    NAV.style.filter = buka < 1 ? 'drop-shadow(0 8px 14px #1d252c33)' : '';
    BINGKAI.style.translate = `0 ${dy}px`;
    BINGKAI.style.clipPath = `inset(${tepi}px ${kanan + tepi}px ${tepi}px ${kiri + tepi}px round 99px)`;
    TAUTAN.forEach((e, i) => {
      if (i > 0 && i < 4) return;
      const v = antara(n, 0.46 + Math.abs(i - 2) * 0.05, 0.58 + Math.abs(i - 2) * 0.05);
      e.style.opacity = v;
      e.style.scale = v < 1 ? 0.6 + v * (1.6 - v * 0.8) * 0.5 : 1;
    });
    if (k.menu) TOMBOL.style.scale = antara(n, 0.66, 0.78);
    KURSOR.forEach((el, i) => {
      const x = k.x + (i ? k.w - kanan - (k.menu ? 6 : 16) : kiri + 4),
        y = k.y + k.h * 0.62 + dy;
      el.style.transform = `translate(${x + (i ? 1 : -1) * pergi * 50}px,${y - pergi * (k.y + k.h + 60)}px)`;
      el.style.opacity = 1;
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
    tutup: (langsung) => {
      if (langsung || !gerak.progress()) {
        gerak.progress(0, true).pause();
        bersihkan();
        return HTML.classList.add('nav-di-hero');
      }
      if (!lapis.isConnected) ukur();
      gerak.timeScale(2.2).reverse();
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
