import { useLayoutEffect, useRef } from 'react';
import { mulaiKeExperience } from './terbangKeExperience';
import './keExperience.css';

// Ruang gulir di antara About dan Experience, tempat kartu profil terbang menjadi kartu pengalaman.
// Tanpa JavaScript atau dengan animasi dimatikan, tingginya nol.
export default function KeExperience() {
  const ref = useRef(null);
  useLayoutEffect(() => mulaiKeExperience(ref.current), []);
  return <div ref={ref} className="antar-exp" aria-hidden="true" />;
}
