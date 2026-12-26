import { useEffect, useState } from 'react';

const KONTAK = [
  ['fas fa-envelope', 'irvan.afriandi21@gmail.com', 'mailto:irvan.afriandi21@gmail.com'],
  ['fab fa-github', 'IrvanAfriandi', 'https://github.com/IrvanAfriandi'],
  ['fab fa-linkedin', 'irvan21', 'https://www.linkedin.com/in/irvan21'],
  ['fab fa-instagram', '@riandivn', 'https://instagram.com/riandivn'],
];

/** Kartu lanyard dua sisi. Klik membaliknya; tarikan dan klik di tautan tidak ikut membalik (about/lanyard.js menahan klik setelah tarikan). */
export default function BalikKartu({ children }) {
  const [balik, setBalik] = useState(false);

  // kartu yang terbang ke Experience selalu memperlihatkan sisi depannya, jadi dibalik lagi sebelum berangkat
  useEffect(() => {
    if (!balik) return;
    const cek = () => {
      const r = document.getElementById('biodata')?.getBoundingClientRect();
      if (r && (r.bottom < innerHeight * 0.76 || r.top > innerHeight * 0.6)) setBalik(false);
    };
    addEventListener('scroll', cek, { passive: true });
    return () => removeEventListener('scroll', cek);
  }, [balik]);

  return (
    <div
      className="lanyard-dua-sisi"
      data-balik={balik}
      onClick={(e) => !e.target.closest('a') && setBalik((b) => !b)}
    >
      <div className="lanyard-putar">
        <div className="lanyard-sisi" inert={balik ? '' : undefined}>
          {children}
        </div>
        <div className="lanyard-sisi lanyard-belakang" inert={balik ? undefined : ''}>
          <p className="lanyard-kampus">
            <span>Informatics Engineering</span>
            Universitas Muhammadiyah Cirebon
          </p>
          <ul>
            {KONTAK.map(([fa, teks, href]) => (
              <li key={href}>
                <a
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer me"
                >
                  <i className={fa} aria-hidden="true" />
                  {teks}
                </a>
              </li>
            ))}
          </ul>
          <p className="lanyard-status">Open to opportunities</p>
        </div>
      </div>
      <button type="button" className="lanyard-tombol" aria-pressed={balik}>
        <i className="fas fa-rotate" aria-hidden="true" /> {balik ? 'Back' : 'Flip'}
      </button>
    </div>
  );
}
