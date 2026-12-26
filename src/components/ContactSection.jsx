import { useEffect, useRef } from 'react';
import SectionBackdrop from './SectionBackdrop';
import '../styles/section-header.css';
import { IRVAN, LARAVEL, POWER_BI, REACT } from './hero/alat';
import { bangun } from './gulir/bangun';
import { pasangUsil } from './usil/usil';
import { usilKontak } from './usil/keusilan';
import { judul, ketik, seret } from './gulir/cara';
import './ContactSection.css';

const CONTACT_LINKS = [
  {
    icon: 'fab fa-github',
    label: 'GitHub',
    value: '@IrvanAfriandi',
    href: 'https://github.com/IrvanAfriandi',
    color: '#ffffff',
  },
  {
    icon: 'fas fa-envelope',
    label: 'Email',
    value: 'irvan.afriandi21@gmail.com',
    href: 'mailto:irvan.afriandi21@gmail.com',
    color: '#dc2626',
  },
  {
    icon: 'fab fa-instagram',
    label: 'Instagram',
    value: '@riandivn',
    href: 'https://instagram.com/riandivn',
    color: '#e1306c',
  },
  {
    icon: 'fab fa-linkedin-in',
    label: 'LinkedIn',
    value: 'Irvan Afriandi',
    href: 'https://www.linkedin.com/in/irvan21',
    color: '#0a66c2',
  },
];

export default function ContactSection() {
  const sectionRef = useRef(null);
  const cardsRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current,
      header = section.querySelector('.section-header'),
      kartu = [...cardsRef.current.children];
    // empat kartu dibawa empat kursor, masing-masing dari arahnya sendiri
    const bawa = (i, x, y, putar) =>
      seret(kartu[i], {
        geser: (r) => [x < 0 ? -(r.x + r.w * 0.6) : section.clientWidth - r.x - r.w * 0.3, y],
        putar,
        lama: 820 + i * 60,
      });
    const lepas = bangun(section, [
      {
        siapa: IRVAN,
        dari: 'kiri',
        langkah: [
          judul(header),
          ketik(header.querySelector('.section-subtitle'), { lama: 700 }),
        ],
      },
      { siapa: IRVAN, dari: 'kiri', langkah: [bawa(0, -1, 60, -9)] },
      { siapa: REACT, dari: 'kanan', langkah: [bawa(1, 1, -70, 8)] },
      { siapa: LARAVEL, dari: 'kiri', langkah: [bawa(2, -1, 130, 7)] },
      { siapa: POWER_BI, dari: 'kanan', langkah: [bawa(3, 1, 110, -8)] },
    ]);
    const lepasUsil = pasangUsil(section, usilKontak(section));
    return () => {
      lepasUsil();
      lepas();
    };
  }, []);

  return (
    <section ref={sectionRef} id="contact" className="contact-section">
      <SectionBackdrop variant="warm" />

      <div className="contact-inner">
        {/* Unified Section Header */}
        <header className="section-header visible">
          <div className="section-label visible">
            <span className="section-line" />
            <span>Let's Connect</span>
            <span className="section-line" />
          </div>

          <h2 className="section-title visible">
            Contact <span>Me</span>
          </h2>

          <p className="section-subtitle visible">
            Have a project in mind? Saya selalu terbuka untuk kolaborasi, freelance project, atau sekadar diskusi
            seputar teknologi web. Mari ciptakan sesuatu yang luar biasa bersama.
          </p>
        </header>

        <div ref={cardsRef} className="contact-cards">
          {CONTACT_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-card"
              style={{ '--accent': link.color }}
            >
              <div className="contact-card-shine" />
              <span className="contact-card-icon">
                <i className={link.icon} />
              </span>
              <span className="contact-card-body">
                <span className="contact-card-label">{link.label}</span>
                <span className="contact-card-value">{link.value}</span>
              </span>
              <span className="contact-card-arrow">→</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
