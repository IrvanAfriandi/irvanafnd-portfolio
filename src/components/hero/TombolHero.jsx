import { SLIDE_DATA } from '../Karya';
import Wadah, { LipatanTali } from '../about/Wadah';
import { keAbout, keProyek } from './pindah';
import './TombolHero.css';

const PROYEK = '#project';
const TENTANG = '#biodata';
// tiga gambar proyek asli yang keluar dari map
const KARTU = SLIDE_DATA.slice(0, 3).map((d) => d.img);

const Panah = () => (
  <svg viewBox="0 0 34 34" aria-hidden="true">
    <circle cx="17" cy="17" r="17" />
    <path d="M10 17h13M17.500 11l6 6-6 6" />
  </svg>
);
const Kartu = () => (
  <span className="intip" aria-hidden="true">
    {KARTU.map((src) => (
      <img key={src} src={src} alt="" decoding="async" fetchpriority="low" />
    ))}
  </span>
);

const UKURAN_WADAH = [126, 156]; // sama dengan .badan di TombolHero.css

// Isi tombol. Tulisannya selalu terbaca tanpa disentuh.
const KartuIdentitas = () => (
  <span className="kartu-id">
    <svg className="tali-id" aria-hidden="true">
      <svg x="-600" y="0" width="1300" height="1200">
        <path />
      </svg>
      <path />
    </svg>
    <span className="gantung">
      <LipatanTali className="jepit-id" />
      <span className="kartu-miring">
        <span className="badan">
          <Wadah atap={26} tepi={6} ukuran={UKURAN_WADAH} />
          <span className="muka">
            <i aria-hidden="true" />
            About Me
            <i className="kilau" />
          </span>
          <span className="balik" aria-hidden="true">
            <b>Irvan Afriandi</b>
            Software Engineer
            <small>
              Karanganyar,
              <br />
              Central Java
            </small>
            <small>Informatics Engineering</small>
          </span>
        </span>
      </span>
    </span>
  </span>
);
const MapProyek = () => (
  <span className="map">
    <Kartu />
    <span className="sampul">
      My Projects
      <Panah />
    </span>
  </span>
);

// Salinan untuk lapisan sketsa, intro, dan transisi. Hanya hiasan.
export const SalinanTombol = () => (
  <div className="ct ct-map">
    <div>
      <KartuIdentitas />
    </div>
    <div>
      <MapProyek />
    </div>
  </div>
);

// layar sentuh tidak punya hover: mapnya dibuka dulu sekejap waktu diketuk, baru pindah
const bukaMap = (papanKetik) => {
  const a = document.querySelector('.hero-studio .asli .map').parentNode;
  if (papanKetik || !matchMedia('(hover: none)').matches) return keProyek(papanKetik);
  a.classList.add('buka', 'diketuk');
  setTimeout(keProyek, 200);
  setTimeout(() => a.classList.remove('buka', 'diketuk'), 1400);
};
// e.detail 0 berarti ditekan lewat keyboard
const klik = (pindah) => (e) => {
  e.preventDefault();
  pindah(e.detail === 0);
};

export const TombolHero = () => (
  <div className="ct ct-map">
    <a href={TENTANG} onClick={klik(keAbout)} draggable="false">
      <KartuIdentitas />
    </a>
    <a href={PROYEK} onClick={klik(bukaMap)}>
      <MapProyek />
    </a>
  </div>
);
