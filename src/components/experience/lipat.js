// "See more" / "See less" di Work Experience. Ruang pengalaman yang dilipat terbuka halus dan tombolnya terdorong turun di jalurnya
// sendiri, tidak pernah berpindah tempat. Dilipat: ruangnya menutup lagi, dan layarnya ikut naik sampai tombolnya kembali ke
// tempatnya di layar waktu "See more" ditekan, jadi pengunjung tidak terlempar ke bagian lain.
import { lipatan } from '../../utils/lipatan';

const LAMA = 900;
const jepit = (v, a, b) => Math.min(b, Math.max(a, v));
const halus = (q) => 0.5 - Math.cos(Math.PI * q) / 2;

/**
 * akar : .exp-wadah
 * saatBuka(ya, selesai): dipanggil saat mulai dan sesudah selesai
 */
export function buatLipatan(akar, saatBuka) {
  const daftar = akar.querySelector('.exp-jejak'),
    li = daftar.lastElementChild,
    lagi = akar.querySelector('.exp-lagi'),
    tombol = lagi.querySelector('button'),
    HTML = document.documentElement,
    tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let terbuka = false,
    lagiNanti = false,
    raf = 0,
    tempat = 0.5; // letak tombolnya di layar waktu "See more" ditekan

  const y = () => lagi.getBoundingClientRect().top;
  const lipat = (ya) => li.classList.toggle('lipat', ya);

  const ganti = () => {
    // diklik lagi di tengah gerakannya: dibalik begitu gerakan ini selesai
    if (raf) return (lagiNanti = !lagiNanti);
    const buka = !terbuka,
      T = innerHeight,
      mulaiY = y();
    if (buka) tempat = mulaiY / T;
    terbuka = buka;
    const pulang = () => jepit(tempat * T, 90, T - 130);
    if (tenang) {
      lipat(!buka);
      if (!buka) scrollBy({ top: y() - pulang(), behavior: 'instant' });
      saatBuka(buka, true);
      return;
    }
    lipatan.jalan = true;
    HTML.style.overflowAnchor = 'none';
    lipat(false);
    const sela = parseFloat(getComputedStyle(daftar).rowGap),
      tinggi = li.offsetHeight,
      atas = li.getBoundingClientRect().top;
    // q: 0 terlipat, 1 terbuka. Isinya tetap setinggi aslinya, hanya ruangnya yang membuka.
    const taruh = (q) => {
      li.style.height = `${tinggi * q}px`;
      li.style.marginTop = `${-sela * (1 - q)}px`;
    };
    akar.classList.add('melipat');
    li.style.gridTemplateRows = `${tinggi}px`;
    li.inert = !buka;
    taruh(buka ? 0 : 1);
    saatBuka(buka, false);

    const t0 = performance.now(),
      // dibuka: layarnya turun sedikit kalau pengalaman berikutnya masih terlalu di bawah; dilipat: tombolnya pulang
      turun = buka ? jepit(atas - T * 0.3, 0, T * 0.6) : 0;
    let sendiri = true,
      sudah = 0,
      yLalu = scrollY,
      geseran = 0; // guliran pengunjung sendiri di tengah jalan
    const pegang = () => (sendiri = false),
      PEGANG = ['wheel', 'touchstart', 'keydown'];
    PEGANG.forEach((n) => addEventListener(n, pegang, { passive: true }));
    const gulirkan = (delta) => {
      if (Math.abs(delta) > 0.2) scrollBy({ top: delta, behavior: 'instant' });
      yLalu = scrollY;
    };
    const maju = (n) => {
      const q = jepit((n - t0) / LAMA, 0, 1),
        e = halus(q);
      geseran += scrollY - yLalu;
      taruh(buka ? e : 1 - e);
      if (!buka) gulirkan(y() - (mulaiY + (pulang() - mulaiY) * e - geseran));
      else if (sendiri) {
        gulirkan(turun * e - sudah);
        sudah = turun * e;
      } else yLalu = scrollY;
      if (q < 1) {
        raf = requestAnimationFrame(maju);
        return;
      }
      const sebelum = y();
      ['height', 'marginTop', 'gridTemplateRows'].forEach((k) => (li.style[k] = ''));
      li.inert = false;
      lipat(!buka);
      akar.classList.remove('melipat');
      gulirkan(y() - sebelum);
      PEGANG.forEach((k) => removeEventListener(k, pegang));
      saatBuka(buka, true);
      raf = requestAnimationFrame(() => {
        raf = 0;
        HTML.style.overflowAnchor = '';
        lipatan.jalan = false;
        if (!lagiNanti) return;
        lagiNanti = false;
        ganti();
      });
    };
    raf = requestAnimationFrame(maju);
  };
  tombol.addEventListener('click', ganti);
  return () => {
    tombol.removeEventListener('click', ganti);
    cancelAnimationFrame(raf);
    HTML.style.overflowAnchor = '';
    lipatan.jalan = false;
  };
}
