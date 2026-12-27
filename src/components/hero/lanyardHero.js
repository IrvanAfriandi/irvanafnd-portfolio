// Kartu About Me di hero: talinya tersangkut di huruf nama (kaitan.js), bisa ditarik dan berayun (about/lanyard.js).
// Helai depan lewat di depan goresan huruf, helai belakang lewat di baliknya.
import { buatLanyard } from '../about/lanyard';
import { cariKaitan, lupakanHuruf } from './kaitan';

const LIPAT = 3; // tali terlihat sedikit di atas goresan yang didudukinya

export function buatLanyardHero(hero) {
  const { H } = hero,
    NAMA = H.querySelector('.lengkung .nm'), // selalu mengikuti nama yang asli dan selalu punya ukuran
    AKAR = H.querySelector('.asli .kartu-id'),
    BALIK = H.querySelector('.asli .tali-balik'),
    SALINAN = [...H.querySelectorAll('.kartu-id')].filter((e) => e !== AKAR);
  let lanyard, bentuk, kaitan;

  // letak kaitan dalam satuan kartu; kartunya diperkecil atau dibesarkan CSS
  const ukurKaitan = () => {
    const k = cariKaitan(NAMA);
    if (!k) return;
    const r = AKAR.getBoundingClientRect(),
      f = r.width / AKAR.clientWidth || 1,
      p = H.getBoundingClientRect();
    kaitan = { x: (k.x - r.left) / f, y: (k.atas - r.top) / f - LIPAT, bawah: (k.bawah - r.top) / f - 2 };
    BALIK.style.transform = `translate(${r.left - p.left}px,${r.top - p.top}px) scale(${f})`;
    // helai belakang di lapisan depan baru mulai di bawah huruf
    [AKAR, ...SALINAN].forEach((e) => {
      const s = e.querySelector('.tali-id svg');
      s.setAttribute('y', kaitan.bawah);
      s.setAttribute('viewBox', `-600 ${kaitan.bawah} 1300 1200`);
    });
  };
  const pasang = () => {
    ukurKaitan();
    // ukurannya sama (misalnya hanya bilah alamat HP yang bergeser): ayunannya dibiarkan jalan
    const baru = `${AKAR.clientWidth}x${AKAR.clientHeight}`;
    if (baru === bentuk) lanyard.pindahPangkal();
    else {
      bentuk = baru;
      lanyard?.copot();
      lanyard = buatLanyard(AKAR, {
        kartu: '.gantung',
        tali: '.tali-id',
        balik: BALIK.querySelector('path'),
        pangkal: () => kaitan ?? 0,
        pita: 9,
        bukaan: 3,
        hembusan: 2.4,
        diHero: true,
        taliPendek: 24, // di HP talinya memang pendek
        boleh: () => !H.classList.contains('intro'),
      });
    }
    // salinan untuk sketsa dan intro memakai bentuk tali yang diam
    const d = lanyard.bentukDiam();
    SALINAN.forEach((e) => e.querySelectorAll('.tali-id path').forEach((p, i) => p.setAttribute('d', d[i])));
  };
  // nama diusili kursor: talinya pindah mengikuti hurufnya
  const susul = () => {
    if (!lanyard) return;
    ukurKaitan();
    lanyard.pindahPangkal();
  };
  const fontBaru = () => {
    lupakanHuruf();
    susul();
  };
  const pengamat = new MutationObserver(susul);
  pengamat.observe(NAMA, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  document.fonts?.addEventListener('loadingdone', fontBaru);
  AKAR.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && lanyard?.sentil(0.9));

  // bug menarik kartunya ke samping, sampai bugnya tertangkap
  let ditarikBug = false;
  const tarikBug = (ya) => {
    if (ya === ditarikBug || !lanyard) return;
    ditarikBug = ya;
    if (!ya) return lanyard.lepas();
    const r = AKAR.querySelector('.gantung').getBoundingClientRect(),
      x = r.left + r.width * 0.85,
      y = r.bottom - 8;
    lanyard.pegang(x, y);
    lanyard.seret(x + r.width * 0.45, y - r.height * 0.12);
  };
  return {
    pasang,
    tarikBug,
    copot() {
      pengamat.disconnect();
      document.fonts?.removeEventListener('loadingdone', fontBaru);
      lanyard?.copot();
    },
  };
}
