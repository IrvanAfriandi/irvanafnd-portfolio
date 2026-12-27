import { useLayoutEffect, useRef, useState } from 'react';

// Garis tepi wadah bening: kotak bersudut bulat dengan atap yang meruncing ke arah tali. sisip = jarak ke dalam dari tepinya.
const bentuk = (w, h, atap, sisip) => {
  const s = sisip,
    r = Math.max(4, atap * 0.42 - s * 0.6), // sudut bawah dan bahu
    datar = atap * 0.62, // separuh lebar puncaknya
    t = w / 2,
    [ki, ka, ba] = [s, w - s, h - s],
    bahu = atap + s * 0.55,
    // titik di lereng atap, q dari puncak (0) ke bahu (1)
    lereng = (q, arah) => {
      const x = t + arah * (datar + (t - s - datar) * q);
      return `${x.toFixed(1)} ${(s + (bahu - s) * q).toFixed(1)}`;
    };
  return `M${lereng(0.1, 1)}L${lereng(0.86, 1)}Q${ka} ${bahu} ${ka} ${bahu + r}V${ba - r}Q${ka} ${ba} ${ka - r} ${ba}H${ki + r}Q${ki} ${ba} ${ki} ${ba - r}V${bahu + r}Q${ki} ${bahu} ${lereng(0.86, -1)}L${lereng(0.1, -1)}Q${t - datar} ${s} ${t - datar * 0.7} ${s}H${t + datar * 0.7}Q${t + datar} ${s} ${lereng(0.1, 1)}Z`;
};

/**
 * Wadah akrilik bening untuk kartu lanyard: tiga lapis garis di kedalaman berbeda, jadi tebalnya terlihat saat miring.
 * Kacanya dari warna tembus pandang dan garis cahaya saja, tanpa backdrop-filter atau filter, supaya ringan di HP.
 * ukuran: [lebar, tinggi] yang tetap; tanpa itu mengikuti ukuran induknya.
 */
export default function Wadah({ atap, tepi, ukuran }) {
  const ref = useRef(null),
    [[w, h], setUkuran] = useState(ukuran ?? [340, 480]);
  useLayoutEffect(() => {
    if (ukuran) return;
    const induk = ref.current.parentNode,
      ukur = () => setUkuran([induk.offsetWidth, induk.offsetHeight]),
      pengamat = new ResizeObserver(ukur);
    ukur();
    pengamat.observe(induk);
    return () => pengamat.disconnect();
  }, [ukuran]);
  const luar = bentuk(w, h, atap, 0.8),
    tengah = bentuk(w, h, atap, tepi / 2),
    dalam = bentuk(w, h, atap, tepi),
    kaca = (
      <>
        <path className="kaca" d={tengah} strokeWidth={tepi} />
        <path className="garis" d={luar} />
        <path className="bibir" d={dalam} />
        <path className="glint" d={tengah} pathLength="100" strokeWidth={tepi * 0.42} />
      </>
    );
  return (
    <>
      <svg ref={ref} className="wadah" aria-hidden="true">
        {kaca}
      </svg>
      <svg className="wadah" aria-hidden="true">
        <path className="isi" d={luar} />
      </svg>
      <svg className="wadah" aria-hidden="true">
        {kaca}
      </svg>
    </>
  );
}

/** Tali yang masuk ke lubang di puncak wadah. */
export const LipatanTali = ({ className }) => (
  <svg className={className} viewBox="0 0 34 40" aria-hidden="true">
    <rect x="3" y="21" width="28" height="9" rx="4.5" fill="#5d707c" opacity="0.55" />
    <path d="M9 0h16v23q0 3-3 3H12q-3 0-3-3z" fill="#dc2626" />
    <path d="M9 9l16-3v5L9 14z" fill="#a81616" opacity="0.7" />
    <path d="M9 20h16v3q0 3-3 3H12q-3 0-3-3z" fill="#8f1212" opacity="0.75" />
  </svg>
);
