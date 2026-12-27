import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToSection } from '../utils/scrollToSection';
import { bangun } from './gulir/bangun';
import { pasangUsil } from './usil/usil';
import { usilFooter } from './usil/keusilan';
import { ketik, komponen } from './gulir/cara';
import './Footer.css';

gsap.registerPlugin(ScrollTrigger);

const QUICK_LINKS = [
  { label: 'Home', href: '#beranda' },
  { label: 'About', href: '#biodata' },
  { label: 'Projects', href: '#project' },
  { label: 'Contact', href: '#contact' },
];

const SOCIAL_LINKS = [
  { icon: 'fab fa-github', href: 'https://github.com/IrvanAfriandi', label: 'GitHub Irvan Afriandi' },
  { icon: 'fab fa-instagram', href: 'https://instagram.com/riandivn', label: 'Instagram Irvan Afriandi' },
  { icon: 'fab fa-linkedin', href: 'https://id.linkedin.com/in/irvan21', label: 'LinkedIn Irvan Afriandi' },
];

export default function Footer() {
  const footerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.footer-top-glow', {
        scaleX: 0,
        duration: 1.2,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 92%',
          toggleActions: 'play none none reverse',
        },
      });
    }, footerRef);

    // satu tulisan satu kursor, satu ikon atau tautan satu kursor
    const semua = (q) => [...footerRef.current.querySelectorAll(q)];
    const lepas = bangun(footerRef.current, [
      semua('.footer-avatar, .footer-socials a, .footer-links a, .footer-contact li').map((e) => komponen(e)),
      semua('.footer-brand h3, .footer-brand > p, .footer-col h4, .footer-copy').map((e) => ketik(e)),
      komponen(semua('.footer-top-btn')),
    ]);

    const lepasUsil = pasangUsil(footerRef.current, usilFooter(footerRef.current));

    return () => {
      lepasUsil();
      lepas();
      ctx.revert();
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fungsi untuk menangani klik pada Quick Links
  const handleQuickLinkClick = (e, href) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      scrollToSection(href);
    }
  };

  return (
    <footer ref={footerRef} className="footer">
      <div className="footer-top-glow" />
      <div className="footer-bg-orb footer-bg-orb--1" />
      <div className="footer-bg-orb footer-bg-orb--2" />

      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-brand-header">
              {/* ========== DIUBAH ========== */}
              <img
                src="/img/profil.webp"
                alt="Irvan Afriandi – Software Engineer"
                className="footer-avatar"
                itemProp="image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                  const fallback = document.createElement('span');
                  fallback.className = 'footer-avatar';
                  fallback.textContent = 'IA';
                  e.target.parentNode.replaceChild(fallback, e.target);
                }}
              />
              {/* ========== END DIUBAH ========== */}
              <h3 itemProp="name">Irvan Afriandi</h3>
            </div>
            <p>
              Software Engineer yang penuh semangat yang berfokus pada penciptaan
              pengalaman web yang indah dan fungsional.
            </p>
            <div className="footer-socials">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={social.label}
                  itemProp="sameAs"
                >
                  <i className={social.icon} />
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleQuickLinkClick(e, link.href)}
                  >
                    <span className="footer-link-dot" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Info</h4>
            <ul className="footer-contact">
              <li>
                <i className="fas fa-envelope" />
                <a href="mailto:irvan.afriandi21@gmail.com" itemProp="email">irvan.afriandi21@gmail.com</a>
              </li>
              <li>
                <i className="fas fa-map-marker-alt" />
                <span itemProp="homeLocation">Karanganyar, Central Java</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">
            © {new Date().getFullYear()} - Irvan Afriandi. All Rights Reserved.
          </p>
          <button type="button" className="footer-top-btn" onClick={scrollToTop} aria-label="Back to top">
            <i className="fas fa-arrow-up" />
          </button>
        </div>
      </div>
    </footer>
  );
}