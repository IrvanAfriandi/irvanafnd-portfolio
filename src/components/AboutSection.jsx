import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SLIDE_DATA } from './Karya';
import { rawExperiences } from './ProfessionalBackgroundSection';
import '../styles/section-header.css';
import { IRVAN, LARAVEL, POWER_BI, REACT, tirai } from './hero/alat';
import { bangun } from './gulir/bangun';
import { bingkai, ketik, deretAngka, sapu } from './gulir/cara';
import { buatLanyard } from './about/lanyard';
import { pasangTepiTirai } from './about/tepiTirai';
import { pasangUsil } from './usil/usil';
import { usilAbout } from './usil/keusilan';
import './AboutSection.css';
import './about/lanyard.css';

gsap.registerPlugin(ScrollTrigger);

const PROFILE_PHOTO = '/img/profil-about.webp';

// skill yang tampil besar; warnanya sama dengan kursornya di hero
const ANDALAN = [
  { name: 'React', bidang: 'Frontend', fa: 'fab fa-react', kelas: 'tinta' },
  { name: 'Laravel', bidang: 'Backend', fa: 'fab fa-laravel', kelas: 'merah' },
  { name: 'Power BI', bidang: 'Microsoft Platform', fa: 'fas fa-chart-column', kelas: 'muda' },
];

const SKILL_CATEGORIES = [
  {
    title: 'Frontend',
    icon: 'fas fa-display',
    skills: [
      { name: 'JavaScript', fa: 'fab fa-js', color: '#b8960c' },
      { name: 'HTML', fa: 'fab fa-html5', color: '#e44d26' },
      { name: 'CSS', fa: 'fab fa-css3-alt', color: '#264de4' },
      { name: 'Tailwind', fa: 'fab fa-css3-alt', color: '#0ea5e9' },
      { name: 'Bootstrap', fa: 'fab fa-bootstrap', color: '#7952b3' },
      { name: 'GSAP', fa: 'fas fa-bolt', color: '#4d7c0f' },
    ],
  },
  {
    title: 'Backend',
    icon: 'fas fa-server',
    skills: [
      { name: 'PHP', fa: 'fab fa-php', color: '#6b77ad' },
      { name: 'Python', fa: 'fab fa-python', color: '#3776ab' },
    ],
  },
  {
    title: 'Database',
    icon: 'fas fa-database',
    skills: [
      { name: 'MySQL', fa: 'fas fa-database', color: '#00758f' },
      { name: 'PostgreSQL', fa: 'fas fa-database', color: '#336791' },
      { name: 'Supabase', fa: 'fas fa-bolt-lightning', color: '#15803d' },
    ],
  },
  {
    title: 'Microsoft Platform',
    icon: 'fab fa-microsoft',
    skills: [
      { name: 'Excel', fa: 'fas fa-table-cells', color: '#217346' },
      { name: 'Power Automate', fa: 'fas fa-arrows-rotate', color: '#0066ff' },
      { name: 'Power Apps', fa: 'fas fa-mobile-screen-button', color: '#742774' },
      { name: 'Power Query', fa: 'fas fa-filter', color: '#1f6f8b' },
      { name: 'DAX', fa: 'fas fa-calculator', color: '#1f4e79' },
    ],
  },
  {
    title: 'Tools',
    icon: 'fas fa-screwdriver-wrench',
    skills: [
      { name: 'VS Code', fa: 'fas fa-code', color: '#007acc' },
      { name: 'Git', fa: 'fab fa-git-alt', color: '#f05032' },
      { name: 'GitHub', fa: 'fab fa-github', color: '#000000' },
      { name: 'Figma', fa: 'fab fa-figma', color: '#f24e1e' },
    ],
  },
];

const STATS = [
  { value: SLIDE_DATA.length, suffix: '', label: 'Projects Built' },
  { value: rawExperiences.length, suffix: '', label: 'Certifications' },
  // ditulis tetap, bukan dihitung dari tahun: gabungan KPU dan Bridgestone sekitar setahun
  { value: 1, suffix: '+ Year', label: 'Work Experience' },
];

function ProfileAvatar() {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="about-avatar-wrap">
      <div className="about-avatar-ring" />
      <div className="about-avatar">
        {!imgError ? (
          <img
            src={PROFILE_PHOTO}
            alt="Foto profil Irvan Afriandi – Software Engineer dari Karanganyar, Jawa Tengah"
            className="about-avatar-photo"
            loading="lazy"
            decoding="async"
            width="120"
            height="120"
            itemProp="image"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="about-avatar-fallback">RR</span>
        )}
      </div>
    </div>
  );
}

async function cobaTarik(k, alat, kartu, lanyard) {
  if (lanyard.pernah()) return;
  const r = alat.ukur(kartu),
    x = r.x + r.w * 0.62,
    y = r.y + r.h * 0.6,
    // kursor bergerak dalam koordinat lapisannya, lanyard dalam koordinat layar
    kirim = (aksi) => {
      const b = alat.lapis.getBoundingClientRect();
      aksi(k.x + b.left, k.y + b.top);
    };
  // tunggu sampai tirai hero selesai terangkat
  for (let i = 0; i < 30 && tirai.singkap; i++) await k.diam(150);
  await k.datang(x, y, 420);
  k.kata('bisa ditarik');
  try {
    kirim(lanyard.pegang);
    await k.ayun(x + Math.min(90, r.w * 0.22), y + 46, 720, 0.08, () => kirim(lanyard.seret));
    await k.diam(160);
  } finally {
    lanyard.lepas();
  }
  await k.diam(700);
}

export default function AboutSection() {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const profileRef = useRef(null);
  const rightRef = useRef(null);
  const statsRef = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      sectionRef.current?.querySelectorAll('.animate-text').forEach((textEl) => {
        textEl.setAttribute('data-text', textEl.textContent.trim());
        ScrollTrigger.create({
          trigger: textEl,
          // bagian ini diam selama transisi dari hero, jadi titiknya mundur sejauh itu
          start: () => `top+=${sectionRef.current.jarak?.() ?? 0} 65%`,
          end: () => `bottom+=${sectionRef.current.jarak?.() ?? 0} 40%`,
          scrub: 1,
          onUpdate: (self) => {
            const clip = Math.max(0, 100 - self.progress * 100);
            textEl.style.setProperty('--clip-value', `${clip}%`);
          },
        });
      });
    }, sectionRef);

    // isi bagian ini dibuat oleh tiga kursor saat masuk layar; judulnya disusun debu foto (hero/transisi.js)
    const section = sectionRef.current,
      satu = (q) => section.querySelector(q),
      lepasTepi = pasangTepiTirai(satu('.about-tirai')),
      // ujung talinya ada di balik tepi tirai, jadi tidak terlihat
      lanyard = buatLanyard(satu('.about-lanyard'), {
        pangkal: () =>
          satu('.about-tirai').getBoundingClientRect().top +
          36 -
          satu('.about-lanyard').getBoundingClientRect().top,
      }),
      // kartunya sendiri tidak dibuat di sini: ia sudah menggantung di balik tirai hero
      sosial = sapu(section.querySelectorAll('.about-profile-socials a')),
      kartuSkill = bingkai(satu('.about-skills-wrap'));
    const lepas = bangun(section, [
      {
        siapa: IRVAN,
        dari: 'kiri',
        langkah: [
          {
            ...sosial,
            // setelah kartunya jadi, satu kursor menariknya sebentar: tanda bahwa kartu ini bisa ditarik
            async main(ks, alat) {
              await sosial.main.call(this, ks, alat);
              await cobaTarik(ks[0], alat, satu('.about-profile-card'), lanyard);
            },
          },
        ],
      },
      {
        siapa: REACT,
        dari: 'kanan',
        langkah: [ketik(satu('.about-pembuka'), { tim: 2 }), ketik(satu('.about-bio'), { tim: 3 })],
      },
      {
        siapa: POWER_BI,
        dari: 'kanan',
        langkah: [
          deretAngka(
            statsRef.current.map((el) => el.parentElement),
            statsRef.current.map((el, i) => ({ el, nilai: STATS[i].value, akhiran: STATS[i].suffix })),
          ),
        ],
      },
      {
        siapa: LARAVEL,
        dari: 'kanan',
        langkah: [
          kartuSkill,
          sapu(section.querySelectorAll('.about-andalan-kartu'), { setelah: kartuSkill, tim: 3 }),
          // di HP daftar skill lebih tinggi dari layar, jadi digarap per kelompok
          ...(innerWidth < 768
            ? [...section.querySelectorAll('.about-skill-chips')].map((baris) => baris.children)
            : [section.querySelectorAll('.about-skill-chips > *')]
          ).map((isi) => sapu(isi, { setelah: kartuSkill, tim: 3 })),
        ],
      },
    ]);

    const lepasUsil = pasangUsil(section, usilAbout(section, lanyard));

    return () => {
      lepasUsil();
      lepas();
      lanyard.copot();
      lepasTepi();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="biodata"
      className="about-section"
      itemScope
      itemType="https://schema.org/Person"
    >
      <canvas className="about-tirai" aria-hidden="true" />
      <div className="about-section-glow about-section-glow--orange" />
      <div className="about-section-glow about-section-glow--amber" />
      <div className="about-grid-pattern" />

      <div className="about-section-inner">
        {/* Unified Section Header */}
        <header ref={headerRef} className="section-header">
          <div className="section-label visible">
            <span className="section-line" />
            <span>Get to know me</span>
            <span className="section-line" />
          </div>
          <h2 className="section-title visible">
            About <span>Me</span>
          </h2>
        </header>

        <div className="about-layout">
          <div ref={profileRef} className="about-profile-col">
            <div className="about-lanyard">
              <svg className="lanyard-tali" aria-hidden="true">
                <path />
                <path />
                <defs>
                  <path id="lanyard-jalur" />
                </defs>
                <text dy="2.7">
                  <textPath href="#lanyard-jalur" startOffset="50%" textAnchor="middle">
                    IRVAN AFRIANDI
                  </textPath>
                </text>
              </svg>
              <div className="lanyard-kartu">
                <svg className="lanyard-jepit" viewBox="0 0 24 34" aria-hidden="true">
                  <rect x="4" y="0" width="16" height="11" rx="3" fill="#59636b" />
                  <path d="M12 11v5" stroke="#59636b" strokeWidth="4" />
                  <rect x="6.5" y="15" width="11" height="16" rx="5.5" fill="none" stroke="#87919a" strokeWidth="3" />
                </svg>
                <div className="about-profile-card">
                  <div className="about-profile-glow" />
                  <ProfileAvatar />
                  <h3 className="about-profile-name" itemProp="name">
                    Irvan Afriandi
                  </h3>
                  <p className="about-profile-role" itemProp="jobTitle">
                    Software Engineer
                  </p>
                  <div className="about-profile-divider" />
                  <ul className="about-profile-info">
                    <li>
                      <i className="fas fa-map-marker-alt" />{' '}
                      <span itemProp="homeLocation">Karanganyar, Central Java</span>
                    </li>
                    <li>
                      <i className="fas fa-graduation-cap" />{' '}
                      <span itemProp="alumniOf">Bachelor's in Informatics Engineering</span>
                    </li>
                  </ul>
                  <div className="about-profile-socials">
                    <a
                      href="https://github.com/Irvanafriandi"
                      target="_blank"
                      rel="noopener noreferrer me"
                      aria-label="GitHub Irvan Afriandi"
                      itemProp="sameAs"
                    >
                      <i className="fab fa-github" />
                    </a>
                    <a
                      href="mailto:irvan.afriandi21@gmail.com"
                      aria-label="Email Irvan Afriandi"
                      itemProp="email"
                    >
                      <i className="fas fa-envelope" />
                    </a>
                    <a
                      href="https://id.linkedin.com/in/Irvan-rizky-Afriandi-921262338"
                      target="_blank"
                      rel="noopener noreferrer me"
                      aria-label="LinkedIn Irvan Afriandi"
                      itemProp="sameAs"
                    >
                      <i className="fab fa-linkedin" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div ref={rightRef} className="about-right-col">
            <div>
              <p className="animate-text about-pembuka">
                I turn ideas into digital solutions that are engaging and genuinely useful.
              </p>
              <p className="animate-text about-bio">
                I'm a Software Engineer with a strong foundation in web development. During an internship in
                the manufacturing industry, I also built workflow automations and dashboards with the Microsoft
                Power Platform.
              </p>
            </div>

            <div className="about-stats">
              {STATS.map((stat, i) => (
                <div key={stat.label} className="about-stat-card">
                  <p ref={(el) => (statsRef.current[i] = el)} className="about-stat-value">
                    {stat.value}
                    {stat.suffix}
                  </p>
                  <p className="about-stat-label">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="about-skills-wrap">
              <div className="about-skills-head">
                <span className="about-skills-tag">Tech Stack</span>
              </div>
              <div className="about-andalan">
                {ANDALAN.map((skill) => (
                  <div key={skill.name} className={`about-andalan-kartu ${skill.kelas}`}>
                    <i className={skill.fa} aria-hidden="true" />
                    <b>{skill.name}</b>
                    <span>{skill.bidang}</span>
                  </div>
                ))}
              </div>
              <div className="about-skills-grid">
                {SKILL_CATEGORIES.map((cat) => (
                  <div key={cat.title} className="about-skill-row">
                    <div className="about-skill-cat">
                      <i className={cat.icon} aria-hidden="true" /> {cat.title}
                    </div>
                    <div className="about-skill-chips">
                      {cat.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="about-skill-chip"
                          style={{ '--chip-color': skill.color }}
                          title={skill.name}
                        >
                          <i className={skill.fa} aria-hidden="true" />
                          <span className="chip-name">{skill.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
