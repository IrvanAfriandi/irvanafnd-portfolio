// Tempat tali kartu About Me tersangkut di nama: di laptop lubang huruf "a", di HP palang huruf "A" (di kiri kepala).
// Bentuk hurufnya dibaca dari gambar huruf itu sendiri, jadi tetap pas saat kursor usil mengganti font.
import { modeHp } from './alat';

const UKUR = 200, // ukuran huruf di kanvas, px
  RUANG = 60;
const simpanan = new Map();
let kanvas;

// Goresan yang diduduki tali, dalam satuan em dari pangkal kiri dan garis dasar huruf: x, atas, bawah
const bacaHuruf = (huruf, font) => {
  const kunci = huruf + font;
  if (simpanan.has(kunci)) return simpanan.get(kunci);
  kanvas ??= document.createElement('canvas');
  const n = UKUR + RUANG * 2,
    dasar = UKUR + RUANG / 2;
  kanvas.width = kanvas.height = n;
  const c = kanvas.getContext('2d', { willReadFrequently: true });
  c.font = font;
  c.fillText(huruf, RUANG, dasar);
  const d = c.getImageData(0, 0, n, n).data,
    isi = (x, y) => d[(y * n + x) * 4 + 3] > 110,
    m = c.measureText(huruf),
    naik = m.fontBoundingBoxAscent / UKUR;
  // ruang kosong yang tidak tersambung ke luar huruf adalah lubangnya
  const luar = new Uint8Array(n * n),
    antre = [0];
  luar[0] = 1;
  while (antre.length) {
    const i = antre.pop(),
      px = i % n,
      py = (i / n) | 0;
    for (const [a, b] of [
      [px + 1, py],
      [px - 1, py],
      [px, py + 1],
      [px, py - 1],
    ]) {
      if (a < 0 || b < 0 || a >= n || b >= n || luar[b * n + a] || isi(a, b)) continue;
      luar[b * n + a] = 1;
      antre.push(b * n + a);
    }
  }
  let kiri = n,
    kanan = 0;
  for (let i = 0; i < n * n; i++) {
    if (luar[i] || isi(i % n, (i / n) | 0)) continue;
    kiri = Math.min(kiri, i % n);
    kanan = Math.max(kanan, i % n);
  }
  const x = Math.round((kiri + kanan) / 2);
  let atas = n - 1;
  while (atas > 0 && (luar[atas * n + x] || isi(x, atas))) atas--;
  let bawah = atas + 1;
  while (bawah < n - 1 && isi(x, bawah)) bawah++;
  const ada = atas > 0 && x > 0 && x < n - 1,
    hasil = ada && {
      x: (x - RUANG) / UKUR,
      atas: (atas - dasar) / UKUR,
      bawah: (bawah - dasar) / UKUR,
      naik,
    };
  simpanan.set(kunci, hasil);
  return hasil;
};

/** Letak kaitan di layar untuk elemen nama tertentu: { x, atas, bawah, dasar }, atau null kalau hurufnya tidak bisa dibaca. */
export function cariKaitan(nama) {
  const huruf = modeHp() ? 'A' : 'a',
    kata = nama.lastElementChild,
    jalan = document.createTreeWalker(kata, NodeFilter.SHOW_TEXT);
  let teks, i;
  while ((teks = jalan.nextNode())) if ((i = teks.data.indexOf(huruf)) >= 0) break;
  if (!teks) return null;
  const s = getComputedStyle(teks.parentNode),
    fs = parseFloat(s.fontSize),
    h = bacaHuruf(huruf, `${s.fontWeight} ${UKUR}px ${s.fontFamily}`),
    q = document.createRange();
  if (!h) return null;
  q.setStart(teks, i);
  q.setEnd(teks, i + 1);
  const r = q.getBoundingClientRect(),
    dasar = r.top + h.naik * fs;
  return { x: r.left + h.x * fs, atas: dasar + h.atas * fs, bawah: dasar + h.bawah * fs, dasar };
}

/** Font yang baru selesai dimuat bisa mengubah bentuk hurufnya. */
export const lupakanHuruf = () => simpanan.clear();
