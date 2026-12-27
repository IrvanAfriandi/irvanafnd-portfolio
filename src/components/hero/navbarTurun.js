// Navbar tumbuh dari nama. Nama besar di hero sudah mengecil jadi logo di kiri atas (transisi.js); setelah About terbuka,
// bidang putih muncul di sekeliling nama itu, lalu satu kursor menariknya melebar ke kanan sampai jadi navbar. Sesudah itu
// tiap menu dan tombolnya dibawa kursornya sendiri dari atas layar, mulainya tidak serempak.
// Berjalan menurut waktu, bukan gulir, supaya tetap selesai walau pengunjung berhenti menggulir.
import gsap from 'gsap';
import { CHATGPT, CLAUDE, CODEX, COPILOT, GEMINI, GROK, IRVAN, REACT, lamaGerak, panah } from './alat';

const HTML = document.documentElement;
const campur = (a, b, q) => a + (b - a) * q;
const antara = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const halus = (q) => q * q * (3 - 2 * q);
const PEMBAWA = [GEMINI, CLAUDE, IRVAN, CODEX, COPILOT, CHATGPT, GROK],
  GILIRAN = [2, 5, 0, 4, 1, 6, 3]; // urutan berangkatnya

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
  const buatKursor = (siapa, kelas = '') => {
    const el = document.createElement('div');
    el.className = `cur hd ${kelas}`;
    el.innerHTML = panah(...siapa);
    lapis.append(el);
    return el;
  };
  const PENARIK = buatKursor(REACT);
  PENARIK.querySelector('b').textContent = 'tarik!';
  const BENDA = [...TAUTAN, TOMBOL].map((e, i) => ({ e, k: buatKursor(PEMBAWA[i % 7], 'pembawa') }));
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
  const lepasGaya = (e) => ['translate', 'visibility'].forEach((s) => e.style.removeProperty(s));
  let k;
  const bersihkan = () => {
    lapis.remove();
    PUTIH.remove();
    NAV.style.removeProperty('filter');
    BINGKAI.style.removeProperty('clip-path');
    [PENANDA, ...BENDA.map((b) => b.e)].forEach(lepasGaya);
  };
  const ukur = () => {
    bersihkan();
    const b = letak(BINGKAI),
      n = letak(LOGO);
    k = { ...b, nx: n.x - b.x, nw: n.w, ukuran: getComputedStyle(LOGO).fontSize };
    BENDA.forEach((b) => (b.r = b.e.offsetWidth ? letak(b.e) : null));
    // jadwalnya dalam ms, dihitung dari jarak yang ditempuh kursornya (tempo yang sama dengan bagian lain)
    const turun = lamaGerak(k.y + k.h + 40),
      mekar = turun * 0.8,
      buka = mekar + 400,
      jadi = buka + lamaGerak(k.w - k.nx - k.nw),
      pulang = jadi + 60;
    k.jadwal = { turun, mekar, buka, jadi, pulang };
    BENDA.forEach((b, i) => {
      if (b.r) b.jam = { mulai: jadi - 20 + GILIRAN[i % 7] * 110, lama: lamaGerak(b.r.y + b.r.h + 50) };
    });
    k.lama = Math.max(pulang + turun, ...BENDA.map((b) => (b.r ? b.jam.mulai + b.jam.lama * 2 + 80 : 0)));
    gerak.duration(k.lama / 1000);
    PUTIH.style.cssText = `left:${n.x}px;top:${n.y}px;font-size:${k.ukuran}`;
    document.body.append(PUTIH, lapis);
  };
  const gambar = (p) => {
    // belum pernah diukur: gsap bisa memanggil onUpdate saat matchMedia di-revert sebelum navbar sempat dibuka
    if (!k) return;
    const n = p * k.lama,
      j = k.jadwal,
      mekar = halus(antara(n, j.mekar, j.mekar + 380)), // bidang putih muncul di sekeliling nama
      buka = halus(antara(n, j.buka, j.jadi)), // lalu melebar ke kanan
      datang = halus(antara(n, 0, j.turun)),
      pergi = halus(antara(n, j.pulang, j.pulang + j.turun)),
      atas = campur(k.h / 2, 0, mekar),
      kiri = campur(k.nx + k.nw / 2, 0, mekar),
      kanan = campur(campur(k.w - k.nx - k.nw / 2, k.w - k.nx * 2 - k.nw, mekar), 0, buka),
      utuh = buka === 1;
    // bayangannya dari pembungkus, karena bayangan bingkainya sendiri ikut terpotong
    NAV.style.filter = buka < 1 ? 'drop-shadow(0 6px 10px #1d252c2b)' : '';
    BINGKAI.style.clipPath = utuh ? '' : `inset(${atas}px ${kanan}px ${atas}px ${kiri}px round 99px)`;
    const y0 = k.y + k.h - k.h * 0.38,
      x0 = campur(k.x + k.nx + k.nw, k.x + k.w - kanan - 14, mekar),
      jauh = 1 - datang + pergi;
    // masuk dan pergi lewat tepi atas layar
    PENARIK.style.transform = `translate(${x0 + jauh * 30}px,${campur(y0, -70, jauh)}px)`;
    PENARIK.classList.toggle('kiri', x0 > innerWidth - 110);
    BENDA.forEach(({ e, k: c, r, jam }, i) => {
      c.style.visibility = r ? '' : 'hidden';
      if (!r) return;
      const { mulai: a, lama } = jam,
        q = halus(antara(n, a, a + lama)),
        pulang = halus(antara(n, a + lama + 80, a + lama * 2 + 80)),
        dx = (1 - q) * (i % 2 ? 60 : -60),
        dy = (1 - q) * -(r.y + r.h + 50);
      [e, e.classList.contains('nav-link-active') && PENANDA].filter(Boolean).forEach((b) => {
        b.style.visibility = n > a ? '' : 'hidden';
        b.style.translate = q < 1 ? `${dx}px ${dy}px` : '';
      });
      const x = r.x + r.w * 0.7;
      c.style.transform = `translate(${x + dx}px,${r.y + r.h * 0.7 + dy - pulang * (r.y + r.h + 60)}px)`;
      c.classList.toggle('kiri', x > innerWidth - 90);
    });
  };
  const s = { n: 0 },
    gerak = gsap.to(s, {
      n: 1,
      duration: 2.5, // diganti menurut jaraknya di ukur()
      ease: 'none',
      paused: true,
      onUpdate: () => gambar(s.n),
      onComplete: bersihkan,
      onReverseComplete: () => {
        bersihkan();
        HTML.classList.remove('nav-dilipat');
        HTML.classList.add('nav-di-hero');
      },
    });
  return {
    /** Letak kedua kata nama di navbar, tujuan nama besar dari hero. */
    letakNama: () => [...LOGO.children].map(letak),
    // langsung = tanpa animasi, misalnya saat halaman dimuat di tengah atau melompat ke bagian lain
    buka: (langsung) => {
      HTML.classList.remove('nav-di-hero', 'nav-dilipat');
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
        HTML.classList.remove('nav-dilipat');
        return HTML.classList.add('nav-di-hero');
      }
      if (gerak.reversed()) return;
      HTML.classList.add('nav-dilipat'); // selama ini kursor navbarDibawa.js tidak ikut campur
      if (!lapis.isConnected) ukur();
      gambar(s.n);
      // selesai sebelum nama besarnya berangkat kembali ke hero
      gerak.timeScale(Math.max(2, k.lama / 1080)).reverse();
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
      HTML.classList.remove('nav-di-hero', 'nav-dilipat');
    },
  };
}
