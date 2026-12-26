import './daftarSkill.css';

// garis pemisah seperti ditarik tangan, tiap baris sedikit berbeda
const GARIS = [
  'M2 5C90 3 170 7.5 268 5.2S452 3.4 598 5.8',
  'M2 6.2C120 7.6 210 3.2 330 4.6S500 7.4 598 4.4',
  'M2 4.4C70 5.8 190 6.8 300 4.2S470 4.6 598 6.2',
  'M2 5.6C140 3.4 230 5.4 350 6.6S520 3.8 598 4.8',
  'M2 4.8C100 7 240 4.6 320 5.6S490 6.8 598 5',
];

/** Tech stack di About: satu baris untuk tiap kelompok. kelompok: [{ title, skills: [{ name, fa }] }] */
export default function DaftarSkill({ kelompok }) {
  return (
    <ul className="skill-daftar">
      {kelompok.map(({ title, skills }, i) => (
        <li key={title} className="skill-baris">
          <svg className="skill-garis" viewBox="0 0 600 10" preserveAspectRatio="none" aria-hidden="true">
            <path d={GARIS[i % GARIS.length]} />
          </svg>
          <h4>{title}</h4>
          <ul>
            {skills.map(({ name, fa }) => (
              <li key={name}>
                <i className={fa} aria-hidden="true" />
                {name}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
