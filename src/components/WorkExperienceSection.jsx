import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../styles/section-header.css';
import { IRVAN, LARAVEL, POWER_BI, REACT, antar } from './hero/alat';
import { bangun } from './gulir/bangun';
import { pasangUsil } from './usil/usil';
import { usilExperience } from './usil/keusilan';
import { bingkai, cat, centang, gambar, judul, ketik, sapu, seret } from './gulir/cara';
import './WorkExperienceSection.css';

const WORK_EXPERIENCE = [
  {
    id: 3,
    period: 'Nov 2026 - Present',
    role: 'Current',
    title: 'PT Toyota Motor Manufacturing Indonesia',
    position: 'Power Platform Developer',
    location: 'Karawang, West Java',
    color: '#dc2626',
    achievements: [
      'Supporting the digital transformation of production processes by building apps, automations, and dashboards with Power Apps, Power Automate, and Power BI',
    ],
    tags: ['Power Apps', 'Power BI', 'Power Automate'],
  },
  {
    id: 1,
    yearStart: 2025,
    yearEnd: 2026,
    period: 'Nov 2025 - Mei 2026',
    role: 'Internship',
    title: 'PT Bridgestone Tire Indonesia',
    position: 'Kaizen & Standard Promotion',
    location: 'Karawang, West Java',
    icon: 'fa-industry',
    color: '#dc2626',
    image: '/img/bridgestone.webp',
    achievements: [
      'Led the development of the 1D1OP digital monitoring system using Microsoft Power Platform across 9 production sections.',
      'Created digital checksheets with Microsoft Forms to ensure operational standards compliance, eliminating paper usage by 100%.',
      'Built automated workflows with Power Automate that reduced data processing time from one week to real-time.',
      'Developed 5 interactive Power BI dashboards for real-time operational monitoring and decision-making.',
      'Deployed the system successfully and completed handover with maintenance documentation.',
    ],
    tags: ['Power Platform', 'Power Automate', 'Power BI'],
    stats: [
      { value: '9', label: 'Departemen' },
      { value: '100', label: 'Digital' },
    ],
  },
  {
    id: 2,
    yearStart: 2024,
    yearEnd: 2025,
    period: 'Okt 2024 - Feb 2025',
    role: 'Apprentice',
    title: 'KPU Kabupaten Cirebon',
    position: 'Human Resources, Voter Education & Public Participation',
    location: 'Cirebon, West Java',
    icon: 'fa-landmark',
    color: '#2563eb',
    image: '/img/kpu.webp',
    achievements: [
      'Managed a database of 26,600+ election committee members (PPK, PPS, KPPS) ensuring data accuracy and completeness.',
      'Developed a violation reporting system using Google Forms for real-time reporting and simplified data collection.',
      'Assisted in managing HR documents, operational archives, and routine reports.',
      'Supported voter awareness outreach activities in Cirebon Regency.',
      'Served as supervisor and documentation officer during the 15-day ballot-folding process.',
      'Supported logistics distribution and delivery of ballots to polling stations over a 6-day period.',
      'Provided on-site monitoring throughout the election to ensure smooth operations.',
    ],
    tags: ['Data Management', 'Google Forms', 'Admin Support'],
    stats: [
      { value: '26.6', label: 'Data Entry' },
      { value: '5', label: 'Bulan' },
    ],
  },
];

// Animated counter with intersection observer
const AnimatedNumber = ({ value, suffix = '' }) => {
  const ref = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true;
            const numericValue = parseFloat(value.replace(/[^0-9.]/g, ''));
            if (isNaN(numericValue)) return;

            const duration = 1500;
            const startTime = performance.now();

            const animate = (currentTime) => {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              const easeOut = 1 - Math.pow(1 - progress, 3);
              const current = numericValue * easeOut;

              if (value.includes('K')) {
                el.textContent = current.toFixed(1) + 'K' + suffix;
              } else if (value.includes('%')) {
                el.textContent = Math.round(current) + '%' + suffix;
              } else if (value.includes('.')) {
                el.textContent = current.toFixed(1) + suffix;
              } else {
                el.textContent = Math.round(current) + suffix;
              }

              if (progress < 1) {
                requestAnimationFrame(animate);
              }
            };

            requestAnimationFrame(animate);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, suffix]);

  return <span ref={ref}>0</span>;
};

// Experience Card Component
const ExperienceCard = ({ experience, index }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const section = card.closest('section'),
      satu = (q) => card.querySelector(q),
      kartu = bingkai(card, { batas: satu('.exp-card-image') }),
      isi = { setelah: kartu };
    // kartu pertama datang dari kartu profil yang terbang (about/terbangKeExperience.js), jadi cukup menunggu ia mendarat
    if (!index)
      Object.assign(kartu, {
        mulai: () => [-500, 0],
        async main(ks, alat) {
          while (antar.p < 1) await alat.A.W(50);
        },
      });
    return bangun(section, [
      {
        siapa: POWER_BI,
        dari: 'kanan',
        langkah: [
          kartu,
          cat(satu('.exp-card-image'), { ...isi, khusus: true }),
          gambar(satu('.exp-coret'), { ...isi, khusus: true }),
        ],
      },
      {
        siapa: LARAVEL,
        dari: 'kiri',
        langkah: (innerWidth < 768
          ? [...card.querySelectorAll('.exp-achievement-item')]
          : [card.querySelectorAll('.exp-achievement-item')]
        ).map((li) => centang(li, { ...isi, tim: 3 })),
      },
      {
        siapa: REACT,
        dari: 'kanan',
        langkah: [
          ketik(satu('.exp-company-title'), { ...isi, lama: 320 }),
          sapu(card.querySelectorAll('.exp-position, .exp-company-location'), isi),
        ],
      },
      { siapa: IRVAN, dari: 'kanan', langkah: [sapu(card.querySelectorAll('.exp-tag'), isi)] },
    ]);
  }, [index]);


  return (
    <article
      ref={cardRef}
      className="exp-card visible"
      style={{ '--card-accent': experience.color }}
    >
      {/* Image Side */}
      <div className="exp-card-image">
        {experience.image ? (
          <img
            src={experience.image}
            alt={experience.title}
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.style.background = `linear-gradient(135deg, ${experience.color}25, ${experience.color}45)`;
            }}
          />
        ) : (
          <div className="exp-tanpa-foto" aria-hidden="true">
            <i className="fas fa-mobile-screen-button" />
            <i className="fas fa-chart-column" />
            <i className="fas fa-arrows-rotate" />
          </div>
        )}
        {/* Floating particles effect */}
        <div className="exp-card-particles">
          <span className="particle"></span>
          <span className="particle"></span>
          <span className="particle"></span>
        </div>
        <div className="exp-card-year">
          {experience.period}
        </div>
      </div>

      {/* Content Side */}
      <div className="exp-card-content">
        <div className="exp-company-info">
          <h3 className="exp-company-title">
            {experience.title}
            <span className="exp-role-badge">{experience.role}</span>
          </h3>
          <p className="exp-position">{experience.position}</p>
          <p className="exp-company-location">
            <i className="fas fa-map-marker-alt" />
            {experience.location}
          </p>
        </div>



        <div className="exp-achievements">
          <ul className="exp-achievements-list">
            {experience.achievements.map((achievement, i) => (
              <li key={i} className="exp-achievement-item">
                <span className="exp-achievement-icon">
                  <svg viewBox="0 0 20 18" aria-hidden="true">
                    <path pathLength="1" d="M2 10l6 6L18 2" />
                  </svg>
                </span>
                <span>{achievement}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="exp-tags-container">
          {experience.tags.map((tag, i) => (
            <span key={i} className="exp-tag">
              <i className="fas fa-hashtag" />
              {tag}
            </span>
          ))}
          {/* coretan grafik batang, hanya hiasan */}
          {experience.tags.includes('Power BI') && (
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
    </article>
  );
};

export default function WorkExperienceSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const INITIAL_SHOW = 2;
  const [visibleCount, setVisibleCount] = useState(INITIAL_SHOW);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const lepas = bangun(section, [
      {
        siapa: IRVAN,
        dari: 'kiri',
        langkah: [
          judul(headerRef.current),
          seret(section.querySelector('.exp-see-more-btn'), { geser: () => [-160, 60], putar: 8 }),
        ],
      },
    ]);
    const lepasUsil = pasangUsil(section, usilExperience(section));
    return () => {
      lepasUsil();
      lepas();
    };
  }, []);

  // tinggi halaman berubah saat KPU dibuka/ditutup, jadi posisi gulir Projects dihitung ulang
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [visibleCount]);

  const handleToggle = () => {
    if (visibleCount >= WORK_EXPERIENCE.length) {
      setVisibleCount(INITIAL_SHOW);
    } else {
      setVisibleCount(WORK_EXPERIENCE.length);
    }
  };

  const visibleExperiences = WORK_EXPERIENCE.slice(0, visibleCount);
  const hasMore = visibleCount < WORK_EXPERIENCE.length;

  return (
    <section ref={sectionRef} id="work-experience" className="work-experience-section">
      <div className="work-experience-inner">
        {/* Unified Section Header */}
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

        {/* Cards Container */}
        <div className="exp-cards-container">
          {visibleExperiences.map((experience, index) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              index={index}
            />
          ))}
        </div>

        {/* pengalaman yang belum dibuka tetap ada di halaman, supaya terbaca Google */}
        {hasMore && (
          <div hidden>
            {WORK_EXPERIENCE.slice(visibleCount).map((e) => (
              <article key={e.id}>
                <h3>{e.title}</h3>
                <p>
                  {e.role}, {e.position}, {e.location}, {e.period}
                </p>
                <ul>
                  {e.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}

        {/* See More / Show Less Button */}
        <div className="exp-see-more-container">
          <button
            type="button"
            className={`exp-see-more-btn ${!hasMore ? 'show-less' : ''}`}
            onClick={handleToggle}
          >
            <span>{hasMore ? 'See More' : 'Show Less'}</span>
            <i className={`fas fa-chevron-${hasMore ? 'down' : 'up'}`} />
          </button>
        </div>
      </div>
    </section>
  );
}
