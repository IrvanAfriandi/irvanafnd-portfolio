import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let scrollTween = null;

function resolveScrollY(target, offsetY) {
  // Gunakan posisi element langsung tanpa refresh ScrollTrigger (menghindari race condition)
  // bagian yang disematkan di balik transisi hero memberi tahu sendiri titik gulirnya (hero/transisi.js)
  if (target.awal) return target.awal();
  const rect = target.getBoundingClientRect();
  const scrollY = window.pageYOffset || document.documentElement.scrollTop;
  return Math.max(0, rect.top + scrollY - offsetY);
}

// tuju: posisi gulir, atau fungsi yang menghitungnya lagi selama bergerak karena tinggi bagian di atasnya bisa berubah
function runScroll(tuju, { onDone, duration = 0.75, ease = 'power3.inOut' } = {}) {
  const html = document.documentElement;
  const body = document.body;
  const previousHtmlBehavior = html.style.scrollBehavior;
  const previousBodyBehavior = body.style.scrollBehavior;

  html.style.scrollBehavior = 'auto';
  body.style.scrollBehavior = 'auto';

  const currentY = window.pageYOffset || html.scrollTop || body.scrollTop || 0;
  const scrollState = { q: 0 };
  const target = typeof tuju === 'function' ? tuju : () => tuju;

  const finish = (selesai) => {
    html.style.scrollBehavior = previousHtmlBehavior;
    body.style.scrollBehavior = previousBodyBehavior;
    scrollTween = null;
    if (selesai) onDone?.();
  };

  scrollTween = gsap.to(scrollState, {
    q: 1,
    duration,
    ease,
    overwrite: 'auto',
    onUpdate: () => {
      // Pakai window.scrollTo untuk kompatibilitas semua browser + mobile
      window.scrollTo(0, currentY + (target() - currentY) * scrollState.q);
    },
    onComplete: () => finish(true),
    onInterrupt: () => finish(false),
  });
}

// dipakai kursor pembangun: saat melompat lewat menu, jangan mulai membangun dulu
let melompat = false;
export const tandaiMelompat = (ya) => (melompat = ya);
export const sedangMelompat = () => melompat || scrollTween !== null;

export function scrollToY(y) {
  scrollTween?.kill();
  scrollTween = null;
  runScroll(y);
}

export function scrollToSection(hash, offsetY = 120, opsi) {
  scrollTween?.kill();
  scrollTween = null;

  if (!hash || hash === '#') {
    runScroll(0);
    return;
  }

  const id = hash.replace(/^#/, '');
  const target = document.getElementById(id);
  if (!target) return;

  // data-geser: jarak khusus untuk bagian yang mengisi satu layar penuh
  const jarak = target.dataset.geser ? Number(target.dataset.geser) : offsetY;
  runScroll(() => resolveScrollY(target, jarak), opsi);
}

export function killScrollTween() {
  scrollTween?.kill();
  scrollTween = null;
}
