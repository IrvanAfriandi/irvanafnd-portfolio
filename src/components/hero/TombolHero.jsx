import { SLIDE_DATA } from '../Karya';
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

// Isi tombol. Tulisannya selalu terbaca tanpa disentuh.
const KartuIdentitas = () => (
  <span className="kartu-id">
    <span className="tali" aria-hidden="true" />
    <span className="badan">
      <span className="muka">
        <i aria-hidden="true" />
        About Me
      </span>
      <span className="balik" aria-hidden="true">
        <b>Irvan Afriandi</b>
        Software Engineer
        <small>Surakarta</small>
        <small>Informatics Engineering</small>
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

// e.detail 0 berarti ditekan lewat keyboard
const klik = (pindah) => (e) => {
  e.preventDefault();
  pindah(e.detail === 0);
};

export const TombolHero = () => (
  <div className="ct ct-map">
    <a href={TENTANG} onClick={klik(keAbout)}>
      <KartuIdentitas />
    </a>
    <a href={PROYEK} onClick={klik(keProyek)}>
      <MapProyek />
    </a>
  </div>
);
