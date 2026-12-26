// Tepi tirai yang tersisa di atas About setelah tirai hero terangkat. Tali lanyard menggantung dari baliknya.
// Bentuk dan goyangannya dihitung dengan cara yang sama (hero/kain.js), jadi pergantian dari tirai hero tidak kelihatan.
import { buatKain } from '../hero/kain';
import { modeHp, tirai, usil } from '../hero/alat';

/** Letak tirai setelah terangkat penuh. dasar dan ayun: lihat kain.js */
export const letakAkhir = (w) => ({
  dasar: 70,
  ayun: 32,
  pegang: w < 600 ? [w * 0.14, w * 0.8] : [w * 0.26, w * 0.74],
});

export function pasangTepiTirai(kanvas) {
  const kain = buatKain(kanvas),
    tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ke = 0,
    raf = 0,
    tampak = false,
    w = 0;
  const gambar = () => w && kain.gambar({ wujud: 1, naik: 1, ...letakAkhir(w) });
  const putar = () => {
    raf = 0;
    if (!tampak) return;
    // masih tertutup tirai hero: belum perlu digambar
    // goyangannya pelan, jadi di HP cukup digambar tiap tiga frame
    if (!tirai.tutup && !usil.mati && (!modeHp() || !(ke++ % 3))) gambar();
    if (!tenang) raf = requestAnimationFrame(putar);
  };
  const ukur = () => {
    w = kanvas.clientWidth;
    if (!w) return;
    const layar = document.querySelector('.hero-studio')?.clientHeight || innerHeight;
    kain.ukur(w, layar, kanvas.clientHeight);
    kanvas.classList.toggle('polos', !gambar());
  };
  const pengamat = new ResizeObserver(ukur),
    mata = new IntersectionObserver(([e]) => {
      tampak = e.isIntersecting;
      if (tampak && !raf) putar();
    });
  ukur();
  pengamat.observe(kanvas);
  mata.observe(kanvas);
  return () => {
    pengamat.disconnect();
    mata.disconnect();
    cancelAnimationFrame(raf);
    tampak = false;
  };
}
