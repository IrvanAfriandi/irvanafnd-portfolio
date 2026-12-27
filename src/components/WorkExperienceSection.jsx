import { useEffect, useRef } from 'react';
import '../styles/section-header.css';
import { antar } from './hero/alat';
import { bangun } from './gulir/bangun';
import { pasangUsil } from './usil/usil';
import { usilExperience } from './usil/keusilan';
import { cat, centang, gambar, hapusBingkai, judul, ketik, komponen, seret } from './gulir/cara';
import { pasangTali, tarikTali } from './experience/tali';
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

const tebalkan = (kalimat) =>
  kalimat.split('*').map((kata, i) => (i % 2 ? <strong key={i}>{kata}</strong> : kata));

// foto dipasang kursor di ujung tali, lalu berayun sebentar
const gantungkan = (el, kanan, opsi) => {
  const langkah = seret(el, {
    geser: (r) => [(kanan ? 1 : -1) * r.w * 1.4, 90],
    putar: kanan ? 9 : -9,
    ...opsi,
  });
  return {
    ...langkah,
    async main(ks, alat) {
      await langkah.main.call(this, ks, alat);
      el.animate(
        { rotate: ['0deg', '3.2deg', '-2deg', '1deg', '0deg'] },
        { duration: 1500, easing: 'ease-in-out' },
      );
    },
  };
};

const langkahPengalaman = (li, i) => {
  const satu = (q) => li.querySelector(q),
    semua = (q) => [...li.querySelectorAll(q)],
    wadah = satu('.exp-gantung'),
    tali = satu('.exp-tali');
  let utama, gantungan;
  if (i) {
    const t = tarikTali(tali, { batas: wadah });
    utama = gantungkan(wadah, i % 2 === 1, { batas: wadah, setelah: t });
    gantungan = [t, utama];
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
    gantungan = [
      utama,
      tarikTali(tali, { batas: wadah, setelah: utama }),
      cat(satu('.exp-foto'), { setelah: utama, warna: '#dc2626' }),
    ];
  }
  // tulisan pertama menunggu lencananya mendarat, supaya tidak ditulis di baliknya
  const isi = i ? {} : { setelah: utama };
  return [
    gantungan,
    ketik(satu('.exp-company-title'), isi),
    ketik(satu('.exp-position'), isi),
    // tanggal, status, dan tempat: tiga tulisan, tiga kursor
    [...satu('.exp-keterangan').children].map((e) => ketik(e, { ...isi, kecil: true })),
    semua('.exp-achievement-item').map((e) => centang(e, isi)),
    semua('.exp-tag').map((e) => komponen(e, isi)),
    gambar(satu('.exp-coret'), isi),
  ];
};

// lencana: kartu merah yang mendarat dari About; yang lain foto cetak
const Pengalaman = ({ data, lencana }) => (
  <li className="exp-item">
    <svg className="exp-tali" aria-hidden="true" />
    <div className="exp-gantung">
      <svg className="exp-jepit" viewBox="0 0 24 34" aria-hidden="true">
        <rect x="4" y="0" width="16" height="11" rx="3" fill="#59636b" />
        <path d="M12 11v5" stroke="#59636b" strokeWidth="4" />
        <rect x="6.5" y="15" width="11" height="16" rx="5.5" fill="none" stroke="#87919a" strokeWidth="3" />
      </svg>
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
            <svg viewBox="0 0 20 18" aria-hidden="true">
              <path pathLength="1" d="M2 10l6 6L18 2" />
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
  const daftarRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const lepasTali = pasangTali(daftarRef.current),
      lepas = bangun(section, [
        judul(headerRef.current),
        [...daftarRef.current.children].map(langkahPengalaman),
      ]),
      lepasUsil = pasangUsil(section, usilExperience(section));
    return () => {
      lepasUsil();
      lepas();
      lepasTali();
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
        <ol ref={daftarRef} className="exp-jejak">
          {WORK_EXPERIENCE.map((e, i) => (
            <Pengalaman key={e.id} data={e} lencana={!i} />
          ))}
        </ol>
      </div>
    </section>
  );
}
