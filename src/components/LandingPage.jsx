import { useLayoutEffect, useRef } from 'react';
import './LandingPage.css';
import { mulaiHero } from './hero/mulaiHero';
import { buatTransisi } from './hero/transisi';
import { LAYAR_HP, NAMA_HTML } from './hero/alat';
import { SalinanTombol, TombolHero } from './hero/TombolHero';
import { Bilah } from './hero/Bilah';
import './gulir/gulir.css';

const Profesi = () => <p className="ro">Software Engineer</p>;

// Salinan isi hero untuk lapisan sketsa, warna datar, dan intro. Hanya hiasan, jadi disembunyikan dari pembaca layar.
const SalinanIsi = () => (
  <div className="mid">
    <Profesi />
    <div className="nm" dangerouslySetInnerHTML={{ __html: NAMA_HTML }} />
    <SalinanTombol />
  </div>
);

const Foto = ({ jenis = '', alt = '', ...props }) => (
  <picture>
    <source media={LAYAR_HP} srcSet={`/img/hero-hp${jenis}.webp`} type="image/webp" />
    <img src={`/img/hero-laptop${jenis}.webp`} alt={alt} decoding="async" {...props} />
  </picture>
);

const LandingPage = () => {
  const sectionRef = useRef(null);
  const studioRef = useRef(null);
  const panggungRef = useRef(null);

  // useLayoutEffect supaya hero jadi tidak sempat terlihat sebelum intro mulai
  useLayoutEffect(() => {
    const hentikan = mulaiHero(panggungRef.current);

    const lepas = buatTransisi(sectionRef.current, studioRef.current);

    return () => {
      lepas();
      hentikan();
    };
  }, []);

  return (
    <section ref={sectionRef} id="beranda">
      <div ref={studioRef} className="hero-studio">
        <Bilah />
        {/* Isi panggung diubah langsung oleh ./hero/mulaiHero.js, jadi komponen ini sengaja tanpa state */}
        <div ref={panggungRef} className="hs">
          <div className="lay sk" aria-hidden="true">
            <Foto jenis="-sketsa" />
            <SalinanIsi />
          </div>
          <div className="lay dt" aria-hidden="true">
            <Foto jenis="-datar" />
            <SalinanIsi />
          </div>
          <div className="lay asli">
            <Foto alt="Foto Irvan Afriandi" fetchpriority="high" />
            <div className="pandu" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="mid">
              <Profesi />
              {/* helai tali kartu About Me yang lewat di belakang huruf (hero/lanyardHero.js) */}
              <svg className="tali-id tali-balik" aria-hidden="true">
                <path />
              </svg>
              <h1
                className="nm"
                aria-label="Irvan Afriandi"
                dangerouslySetInnerHTML={{ __html: NAMA_HTML }}
              />
              <TombolHero />
            </div>
            {/* nama berubah putih di dalam lengkungan, lalu orangnya berdiri di depan nama */}
            <div className="lengkung" aria-hidden="true">
              <div className="nm" dangerouslySetInnerHTML={{ __html: NAMA_HTML }} />
            </div>
            <Foto jenis="-orang" />
          </div>
          <div className="build" aria-hidden="true">
            <SalinanIsi />
          </div>
          <button type="button" className="skip">
            Lewati
          </button>
          <button type="button" className="ulang" aria-label="Putar intro lagi" title="Putar intro lagi">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 3.500v4.500h4.500M3.600 8a6.800 6.800 0 1 1-.4 3.600" />
            </svg>
          </button>
          <button type="button" className="hid" aria-label="Hentikan animasi kursor">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path className="jd" d="M6 4v12M14 4v12" />
              <path className="pl" d="M6 3.5v13l11-6.5z" />
            </svg>
          </button>
        </div>
        {/* Lapisan transisi saat digulir, digerakkan oleh ./hero/transisi.js */}
        <div className="bk" aria-hidden="true">
          {/* layar merah, tulisan skill, dan judul About yang disusun debu: digerakkan di transisi.js */}
          <div className="bk-merah">
            <canvas className="bk-kain" />
            <div className="bk-baris" />
            <div className="bk-isi">
              <SalinanIsi />
            </div>
          </div>
          <div className="bk-judul">
            <h2 className="section-title visible">
              About <span>Me</span>
            </h2>
          </div>
          <div className="bk-orang">
            <Foto jenis="-orang" />
          </div>
          <canvas className="bk-debu" />
          <i className="bk-kaki" />
          {/* di HP tombolnya ada di depan foto, jadi perlu lapisan sendiri */}
          <div className="bk-isi depan">
            <SalinanIsi />
          </div>
          <div className="kb-kotak">
            <u />
            <u />
            <u />
            <u />
            <em />
          </div>
          <div className="cur hd" />
          <div className="cur hd kiri" />
        </div>
      </div>
    </section>
  );
};

export default LandingPage;
