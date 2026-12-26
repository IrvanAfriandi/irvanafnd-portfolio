// Perpindahan dari dua tombol hero. About Me memutar seluruh transisinya dengan tempo nyaman, sedangkan My Projects
// memakai tirai lengkungan merah yang singkat, supaya tidak menggulung melewati semua bagian di antaranya.
import gsap from 'gsap';
import { killScrollTween, scrollToSection, tandaiMelompat } from '../../utils/scrollToSection';

const LAMA = 2.8; // detik, untuk seluruh transisi ke About
const tenang = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// pengunjung keyboard melanjutkan dari bagian yang dituju, bukan dari hero
const fokuskan = (bagian) => {
  bagian.tabIndex = -1;
  bagian.focus({ preventScroll: true, focusVisible: false });
};
const letak = (bagian) =>
  bagian.awal?.() ?? bagian.getBoundingClientRect().top + scrollY - Number(bagian.dataset.geser ?? 120);
const langsung = (y) => scrollTo({ top: y, behavior: 'instant' });

export function keAbout(papanKetik) {
  const bagian = document.getElementById('biodata');
  if (!bagian) return;
  const selesai = () => papanKetik && fokuskan(bagian);
  if (tenang()) {
    langsung(letak(bagian));
    return selesai();
  }
  const putus = new AbortController(),
    opsi = { signal: putus.signal, passive: true, capture: true },
    // menggulir sendiri: kendalinya langsung kembali ke pengunjung
    lepas = () => {
      putus.abort();
      killScrollTween();
    },
    // mengklik: sisanya dipercepat
    percepat = () => {
      putus.abort();
      scrollToSection('#biodata', 120, { duration: 0.5, onDone: selesai });
    };
  const sisa = Math.min(1, (letak(bagian) - scrollY) / letak(bagian));
  scrollToSection('#biodata', 120, {
    duration: Math.max(0.75, LAMA * sisa),
    ease: 'sine.inOut',
    onDone: () => {
      if (putus.signal.aborted) return;
      putus.abort();
      selesai();
    },
  });
  addEventListener('wheel', lepas, opsi);
  addEventListener('touchmove', lepas, opsi);
  addEventListener(
    'keydown',
    (e) => {
      if (['Enter', ' ', 'Escape'].includes(e.key)) percepat();
      else if (/^(Arrow|Page|Home|End)/.test(e.key)) lepas();
    },
    { signal: putus.signal, capture: true },
  );
  // setelah klik yang memulai ini selesai diproses
  setTimeout(() => putus.signal.aborted || addEventListener('click', percepat, opsi));
}

let sibuk = false;
export function keProyek(papanKetik) {
  const bagian = document.getElementById('project');
  if (!bagian || sibuk) return;
  if (tenang()) {
    langsung(letak(bagian));
    if (papanKetik) fokuskan(bagian);
    return;
  }
  sibuk = true;
  const tirai = document.createElement('div');
  tirai.className = 'tirai-proyek';
  tirai.setAttribute('aria-hidden', 'true');
  tirai.innerHTML = '<i class="belakang"></i><i><b>My Projects</b></i>';
  document.body.append(tirai);
  const [belakang, depan] = tirai.children;
  gsap
    .timeline({
      onComplete: () => {
        tirai.remove();
        sibuk = false;
      },
    })
    .fromTo(belakang, { yPercent: 116 }, { yPercent: 0, duration: 0.5, ease: 'power3.inOut' })
    .fromTo(depan, { yPercent: 116 }, { yPercent: 0, duration: 0.5, ease: 'power3.inOut' }, 0.09)
    .call(() => {
      tandaiMelompat(true);
      langsung(letak(bagian));
    })
    // sebentar, supaya bagian yang dilewati sempat ditata di balik tirai
    .to({}, { duration: 0.45 })
    .call(() => {
      langsung(letak(bagian));
      tandaiMelompat(false);
      belakang.remove();
      if (papanKetik) fokuskan(bagian);
    })
    .to(depan, { yPercent: -116, duration: 0.6, ease: 'power3.inOut' });
}
