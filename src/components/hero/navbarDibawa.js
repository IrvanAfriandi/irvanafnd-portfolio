// Selama halaman digulir, navbar ditarik ke luar layar oleh satu kursor; begitu gulirannya berhenti, kursor membawanya kembali.
// Pembentukan navbar pertama kali tetap milik navbarTurun.js.
import gsap from 'gsap';
import { GITHUB, IRVAN, JAVASCRIPT, LARAVEL, POWER_BI, REACT, modeHp, panah } from './alat';

const DIAM = 500; // ms tanpa guliran sebelum navbar dibawa kembali
const TIM = [IRVAN, REACT, LARAVEL, POWER_BI, JAVASCRIPT, GITHUB];
const HTML = document.documentElement;

export function pasangNavbarDibawa(shell, menuTerbuka) {
  if (!shell || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const bingkai = shell.querySelector('.modern-nav'),
    lapis = document.createElement('div'),
    kursor = document.createElement('div');
  lapis.className = 'kb-lapis nav-lapis';
  lapis.setAttribute('aria-hidden', 'true');
  kursor.className = 'cur hd';
  lapis.append(kursor);

  // y: 0 tampil, 1 di luar layar. jauh: jarak kursor dari pegangannya
  const s = { y: 0, jauh: 1 };
  let pergi = false,
    giliran = 0,
    adegan,
    diMouse = false,
    x = 0,
    bawah = 0;
  const gambar = () => {
    const naik = s.y * (bawah + 24);
    shell.style.translate = `0 ${-naik}px`;
    kursor.style.transform = `translate(${x + s.jauh * 26}px,${bawah - 16 - naik + s.jauh * 70}px)`;
    kursor.style.opacity = 1 - s.jauh;
  };
  const siapkan = (kata) => {
    adegan?.kill();
    bawah = shell.offsetTop + shell.offsetHeight;
    if (lapis.isConnected) kursor.querySelector('b').textContent = kata;
    else {
      const hp = modeHp();
      x = bingkai.offsetLeft + bingkai.offsetWidth * (hp ? 0.62 : 0.68 + Math.random() * 0.16);
      kursor.innerHTML = panah(...TIM[giliran++ % TIM.length]);
      kursor.querySelector('b').textContent = kata;
      s.jauh = 1;
      document.body.append(lapis);
    }
    adegan = gsap.timeline({ onUpdate: gambar });
  };
  const singkirkan = () => {
    if (pergi) return;
    pergi = true;
    siapkan('permisi');
    adegan
      .to(s, { jauh: 0, duration: 0.16, ease: 'power2.out' })
      .to(s, { y: 1, duration: 0.34, ease: 'power2.in' })
      .add(() => lapis.remove());
  };
  const kembalikan = () => {
    if (!pergi) return;
    pergi = false;
    siapkan('nih');
    s.jauh = Math.min(s.jauh, s.y > 0.9 ? 0 : 1);
    adegan
      .to(s, { jauh: 0, y: 0, duration: 0.5, ease: 'back.out(1.5)' })
      .to(s, { jauh: 1, duration: 0.24, ease: 'power2.in' }, '+=0.12')
      .add(rapikan);
  };
  const rapikan = () => {
    adegan?.kill();
    lapis.remove();
    Object.assign(s, { y: 0, jauh: 1 });
    pergi = false;
    shell.style.removeProperty('translate');
  };

  const dipakai = () =>
    menuTerbuka() ||
    document.body.matches('.karya-modal-open, .lightbox-modal-open') ||
    HTML.matches('.nav-di-hero, .nav-dirakit') ||
    bingkai.matches(':has(:focus-visible)') ||
    diMouse;
  const saatMouse = (e) => {
    diMouse = e.pointerType === 'mouse' && e.type === 'pointerenter';
  };
  let lalu = scrollY,
    jalan = 0,
    tunggu;
  const saatGulir = () => {
    jalan += Math.abs(scrollY - lalu);
    lalu = scrollY;
    clearTimeout(tunggu);
    tunggu = setTimeout(() => {
      jalan = 0;
      kembalikan();
    }, DIAM);
    // sudah kembali ke hero: navbarnya diurus navbarTurun.js lagi
    if (HTML.classList.contains('nav-di-hero')) return pergi && rapikan();
    // guliran kecil dibiarkan, supaya navbarnya tidak bolak-balik
    if (jalan > 80 && !dipakai()) singkirkan();
  };
  addEventListener('scroll', saatGulir, { passive: true });
  shell.addEventListener('focusin', kembalikan);
  bingkai.addEventListener('pointerenter', saatMouse);
  bingkai.addEventListener('pointerleave', saatMouse);
  return () => {
    removeEventListener('scroll', saatGulir);
    shell.removeEventListener('focusin', kembalikan);
    bingkai.removeEventListener('pointerenter', saatMouse);
    bingkai.removeEventListener('pointerleave', saatMouse);
    clearTimeout(tunggu);
    rapikan();
  };
}
