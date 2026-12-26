// Selama About digulir, kartu lanyard terus ditarik turun, sampai talinya lepas dari gantungannya (terbangKeExperience.js).
const jepit = (v) => Math.min(1, Math.max(0, v));

/** Talinya lepas saat akhir About sampai di bagian layar ini (0 = atas, 1 = bawah). */
export const titikLepas = () => (innerWidth < 1024 ? 0.6 : 0.56);

export function pasangTaliTegang(section, lanyard) {
  const akar = section.querySelector('.about-lanyard'),
    kolom = section.querySelector('.about-profile-col'),
    ruang = document.querySelector('.antar-exp');
  let geser = 0;
  const atur = () => {
    if (innerWidth < 1024) {
      if (geser) akar.style.removeProperty('translate');
      geser = 0;
      return;
    }
    const lengket = ruang?.classList.contains('jalan') && getComputedStyle(kolom).position === 'sticky',
      akhir = ruang?.getBoundingClientRect().top ?? 0,
      T = innerHeight;
    let baru = 0,
      tegang = 0;
    // sudah jauh di bawah: dikembalikan ke tempatnya, supaya lanyardnya ikut beristirahat
    if (lengket && akhir > -T * 0.5) {
      const atas = parseFloat(getComputedStyle(kolom).top),
        letak = kolom.getBoundingClientRect().top,
        // sisa gulir dari kartunya mulai ikut turun sampai talinya lepas
        jarak = kolom.parentElement.getBoundingClientRect().height + section.offsetHeight * 0.05,
        sisa = akhir - T * titikLepas();
      tegang = letak > atas + 1 ? 0 : jepit(1 - sisa / jarak);
      baru = tegang * Math.min(110, T * 0.13);
      // kolomnya sudah habis, tapi kartunya tetap ikut sampai talinya lepas
      if (letak < atas) baru += atas - letak;
    }
    if (Math.abs(baru - geser) > 0.3) akar.style.translate = `0 ${(geser = baru).toFixed(1)}px`;
    lanyard.pindahPangkal();
  };
  addEventListener('scroll', atur, { passive: true });
  addEventListener('resize', atur);
  return () => {
    removeEventListener('scroll', atur);
    removeEventListener('resize', atur);
    akar.style.removeProperty('translate');
  };
}
