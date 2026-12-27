import './daftarSkill.css';

/** Tech stack di About: pil skill per kelompok. kelompok: [{ title, icon, skills: [{ name, fa, color }] }] */
export default function DaftarSkill({ kelompok }) {
  return (
    <ul className="skill-daftar">
      {kelompok.map(({ title, icon, skills }) => (
        <li key={title} className="skill-baris">
          <h4>
            <i className={icon} aria-hidden="true" />
            {title}
          </h4>
          <ul>
            {skills.map(({ name, fa, color }) => (
              <li key={name} style={{ '--warna': color }}>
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
