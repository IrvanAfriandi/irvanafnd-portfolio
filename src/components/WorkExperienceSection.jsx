import { useEffect, useRef, useState } from 'react';
import '../styles/section-header.css';
import { antar } from './hero/alat';
import { bangun } from './gulir/bangun';
import { pasangUsil } from './usil/usil';
import { usilExperience } from './usil/keusilan';
import { cat, gambar, hapusBingkai, judul, ketik, komponen, strip } from './gulir/cara';
import { buatLipatan } from './experience/lipat';
import './WorkExperienceSection.css';

// kata di antara *bintang* ditebalkan
const WORK_EXPERIENCE = [
  {
    id: 3,
    period: 'Nov 2026 - Present',
    role: 'Current',
    title: 'PT Toyota Motor Manufacturing Indonesia',
    position: 'Power Platform Developer',
    location: 'Karawang, West Java',
    image: '/img/tmmin.webp',
    achievements: [
      'Supporting the *digital transformation of production processes* by building apps, automations, and dashboards with Power Apps, Power Automate, and Power BI',
    ],
    tags: ['Power Apps', 'Power BI', 'Power Automate'],
  },
  {
    id: 1,
    period: 'Nov 2025 - Mei 2026',
    role: 'Internship',
    title: 'PT Bridgestone Tire Indonesia',
    position: 'Kaizen & Standard Promotion',
    location: 'Karawang, West Java',
    image: '/img/bridgestone.webp',
    achievements: [
      'Led the development of the *1D1OP digital monitoring system* using Microsoft Power Platform across *9 production sections*.',
      'Created digital checksheets with Microsoft Forms to ensure operational standards compliance, *eliminating paper usage by 100%*.',
      'Built automated workflows with Power Automate that reduced data processing time *from one week to real-time*.',
      'Developed *5 interactive Power BI dashboards* for real-time operational monitoring and decision-making.',
      'Deployed the system successfully and completed handover with maintenance documentation.',
    ],
    tags: ['Power Platform', 'Power Automate', 'Power BI'],
  },
  {
    id: 2,
    period: 'Okt 2024 - Feb 2025',
    role: 'Apprentice',
    title: 'KPU Kabupaten Cirebon',
    position: 'Human Resources, Voter Education & Public Participation',
    location: 'Cirebon, West Java',
    image: '/img/kpu.webp',
    achievements: [
      'Managed a database of *26,600+ election committee members* (PPK, PPS, KPPS) ensuring data accuracy and completeness.',
      'Developed a *violation reporting system* using Google Forms for real-time reporting and simplified data collection.',
      'Assisted in managing HR documents, operational archives, and routine reports.',
      'Supported voter awareness outreach activities in Cirebon Regency.',
      'Served as supervisor and documentation officer during the *15-day ballot-folding process*.',
      'Supported logistics distribution and delivery of ballots to polling stations over a *6-day period*.',
      'Provided on-site monitoring throughout the election to ensure smooth operations.',
    ],
    tags: ['Data Management', 'Google Forms', 'Admin Support'],
  },
];

const JUNTAI = 'M36 0C24 60 14 138 66 142S126 66 112 0';
const TAMPIL = 2; // sisanya di balik tombol "See more"

const tebalkan = (kalimat) =>
  kalimat.split('*').map((kata, i) => (i % 2 ? <strong key={i}>{kata}</strong> : kata));

// foto dibangun kursor dengan kotak seleksi di tempatnya, lalu kursor yang sama menancapkan pakunya dan fotonya berayun sebentar
const tempelkan = (el) => {
  const langkah = komponen(el, { dahulu: true }),
    paku = el.querySelector('.exp-paku'),
    lepas = (ya) => el.classList.toggle('belum-paku', ya);
  return {
    ...langkah,
    siapkan() {
      langkah.siapkan();
      lepas(true);
    },
    akhir() {
      langkah.akhir();
      lepas(false);
    },
    async main(ks, alat) {
      await langkah.main.call(this, ks, alat);
      const r = alat.ukur(paku);
      await ks[0].datang(r.x + r.w * 0.8, r.y + r.h * 0.45);
      lepas(false);
      paku.animate({ translate: ['14px -46px', '0 0'] }, { duration: 170, easing: 'ease-in' });
      await ks[0].klik();
      const miring = getComputedStyle(el).rotate;
      el.animate(
        { rotate: ['0deg', '-3.4deg', '2.6deg', '-2.2deg', miring] },
        { duration: 1100, easing: 'ease-in-out' },
      );
    },
  };
};

const langkahPengalaman = (li, i) => {
  const satu = (q) => li.querySelector(q),
    semua = (q) => [...li.querySelectorAll(q)],
    wadah = satu('.exp-gantung');
  let utama, foto;
  if (i) {
    foto = tempelkan(wadah);
  } else {
    // lencana pertama datang dari kartu profil yang terbang (about/terbangKeExperience.js), jadi cukup menunggu ia mendarat
    utama = {
      target: [wadah],
      menunggu: true,
      hapus: hapusBingkai,
      async main(ks, alat) {
        while (antar.p < 1) await alat.A.W(50);
      },
    };
    foto = [utama, cat(satu('.exp-foto'), { setelah: utama, warna: '#dc2626', dahulu: true })];
  }
  // tulisan pertama menunggu lencananya mendarat, supaya tidak ditulis di baliknya
  const isi = i ? {} : { setelah: utama };
  const langkah = [
    foto,
    ketik(satu('.exp-company-title'), isi),
    ketik(satu('.exp-position'), isi),
    // tanggal, status, dan tempat: tiga tulisan, tiga kursor
    [...satu('.exp-keterangan').children].map((e) => ketik(e, { ...isi, kecil: true })),
    semua('.exp-achievement-item').map((e) => strip(e, isi)),
    semua('.exp-tag').map((e) => komponen(e, isi)),
    gambar(satu('.exp-coret'), isi),
  ];
  // yang masih dilipat tidak dikerjakan
  const mati = () => li.classList.contains('lipat') || li.classList.contains('dibuka');
  langkah.flat(9).forEach((l) => (l.mati = mati));
  return langkah;
};

// lencana: kartu merah yang mendarat dari About, satu-satunya yang bertali; yang lain foto cetak yang ditempel paku kertas
// terlipat: baru terlihat sesudah "See more" ditekan (experience/lipat.js)
const Tali = () => (
  <>
    <svg className="exp-tali" viewBox="0 0 90 56" aria-hidden="true">
      <path className="gelap" d="M75 52C75 4 12 0 10 52" />
      <path d="M75 52C75 4 12 0 10 52" />
    </svg>
    {/* sisa talinya terkulai dari balik kartu, tidak menyambung ke mana-mana */}
    <svg className="exp-juntai" viewBox="0 0 150 160" aria-hidden="true">
      <path className="gelap" d={JUNTAI} />
      <path id="exp-juntai" d={JUNTAI} />
      <text dy=".35em">
        <textPath href="#exp-juntai" startOffset="51%" textAnchor="middle">
          IRVAN AFRIANDI
        </textPath>
      </text>
    </svg>
    <svg className="exp-jepit" viewBox="0 0 24 34" aria-hidden="true">
      <rect x="4" y="0" width="16" height="11" rx="3" fill="#59636b" />
      <path d="M12 11v5" stroke="#59636b" strokeWidth="4" />
      <rect x="6.5" y="15" width="11" height="16" rx="5.5" fill="none" stroke="#87919a" strokeWidth="3" />
    </svg>
  </>
);
const Paku = () => (
  <svg className="exp-paku" viewBox="0 0 44 52" aria-hidden="true">
    <path className="bayang" d="M14 47L33 38" />
    <g transform="rotate(24 14 46)">
      <path d="M14 46V28" stroke="#87919a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M7.5 8h13l1.6 15H5.9z" fill="#b91c1c" />
      <rect x="1.5" y="21" width="25" height="8" rx="4" fill="#dc2626" />
      <rect x="4" y="2" width="20" height="8" rx="4" fill="#dc2626" />
      <path d="M8 5h6M10.6 12.5l-.8 6.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55" />
    </g>
  </svg>
);

const Pengalaman = ({ data, lencana, terlipat }) => (
  <li className={terlipat ? 'exp-item lipat' : 'exp-item'}>
    <div className="exp-gantung">
      {lencana ? <Tali /> : <Paku />}
      <div className={lencana ? 'exp-lencana' : 'exp-cetak'}>
        <div className="exp-foto">
          <img
            src={data.image}
            alt={data.title}
            width={lencana ? 900 : 800}
            height={lencana ? 921 : 500}
            loading="lazy"
          />
        </div>
      </div>
    </div>
    <div className="exp-isi">
      <p className="exp-keterangan">
        <b>{data.period}</b>
        <span>{data.role}</span>
        <span>{data.location}</span>
      </p>
      <h3 className="exp-company-title">{data.title}</h3>
      <p className="exp-position">{data.position}</p>
      <ul className="exp-achievements">
        {data.achievements.map((kalimat) => (
          <li key={kalimat} className="exp-achievement-item">
            <svg viewBox="0 0 14 20" aria-hidden="true">
              <path pathLength="1" d="M1 10h12" />
            </svg>
            <span>{tebalkan(kalimat)}</span>
          </li>
        ))}
      </ul>
      <div className="exp-kaki">
        <ul className="exp-tags-container">
          {data.tags.map((tag) => (
            <li key={tag} className="exp-tag">
              {tag}
            </li>
          ))}
        </ul>
        {/* coretan grafik batang, hanya hiasan */}
        {data.tags.includes('Power BI') && (
          <svg className="exp-coret" viewBox="0 0 104 52" aria-hidden="true">
            <path d="M4 4v44h96" />
            <path className="btg" d="M16 47V34" />
            <path className="btg" d="M33 47V27" />
            <path className="btg" d="M50 47V31" />
            <path className="btg" d="M67 47V18" />
            <path className="btg" d="M84 47V9" />
          </svg>
        )}
      </div>
    </div>
  </li>
);

export default function WorkExperienceSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const wadahRef = useRef(null);
  const [terbuka, setTerbuka] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const wadah = wadahRef.current,
      butir = [...wadah.querySelectorAll('.exp-item')],
      akhir = butir.at(-1),
      lagi = wadah.querySelector('.exp-lagi'),
      lepas = bangun(section, [
        judul(headerRef.current),
        butir.map(langkahPengalaman),
        komponen(lagi.querySelector('button')),
      ]),
      lepasLipatan = buatLipatan(wadah, (ya, selesai) => {
        setTerbuka(ya);
        akhir.classList.toggle('dibuka', ya && !selesai);
      }),
      lepasUsil = pasangUsil(section, usilExperience(section));
    return () => {
      lepasUsil();
      lepasLipatan();
      lepas();
    };
  }, []);

  return (
    <section ref={sectionRef} id="work-experience" className="work-experience-section">
      <div className="work-experience-inner">
        <header ref={headerRef} className="section-header">
          <div className="section-label visible">
            <span className="section-line" />
            <span>My Professional Journey</span>
            <span className="section-line" />
          </div>
          <h2 className="section-title visible">
            Work <span>Experience</span>
          </h2>
        </header>
        <div ref={wadahRef} className="exp-wadah">
          <ol className="exp-jejak" id="exp-jejak">
            {WORK_EXPERIENCE.map((e, i) => (
              <Pengalaman key={e.id} data={e} lencana={!i} terlipat={i >= TAMPIL} />
            ))}
          </ol>
          <div className="exp-lagi">
            <button type="button" aria-expanded={terbuka} aria-controls="exp-jejak">
              {terbuka ? 'See less' : 'See more'}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 6l5 5 5-5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
