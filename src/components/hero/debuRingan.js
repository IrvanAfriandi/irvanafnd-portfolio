// Debu foto tanpa WebGL (debu.js): dipakai kalau HP menolak atau mengambil kembali memori grafisnya, supaya fotonya tetap
// terurai dan tidak pernah sekadar memudar. Lintasannya sama persis dengan yang dihitung di debu.js.
const halus = (a, b, v) => {
  const q = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return q * q * (3 - 2 * q);
};

/** isi: sembilan angka tiap butir (letak di foto, dua acak, letak dan warna di kursornya). foto: ImageData potongan fotonya, mulai di x0,y0 */
export function buatDebuRingan(kanvas, { isi, foto, x0, y0, sel, akhir }) {
  const g = kanvas.getContext('2d'),
    lebar = kanvas.width,
    tinggi = kanvas.height,
    hasil = g.createImageData(lebar, tinggi),
    ke = new Uint32Array(hasil.data.buffer),
    dari = new Uint32Array(foto.data.buffer),
    jumlah = isi.length / 9,
    tengah = sel >> 1;
  return (t) => {
    ke.fill(0);
    for (let n = 0, i = 0; n < jumlah; n++, i += 9) {
      const x = isi[i],
        y = isi[i + 1],
        z = isi[i + 2],
        w = isi[i + 3],
        gelombang = 0.5 + 0.25 * Math.sin(x * 0.021 + y * 0.013) + 0.25 * Math.sin(y * 0.034 - x * 0.017),
        mulai = ((y / foto.height) * 0.6 + gelombang * 0.2 + z * 0.2) * 0.5,
        k = Math.min(1, Math.max(0, (t - mulai) / 0.48));
      if (k < 0.075) {
        // belum lepas: potongan fotonya utuh
        for (let b = 0; b < sel; b++) {
          const yy = y0 + y + b;
          if (yy < 0 || yy >= tinggi) continue;
          for (let a = 0; a < sel; a++) {
            const xx = x0 + x + a;
            if (xx >= 0 && xx < lebar) ke[yy * lebar + xx] = dari[(y + b) * foto.width + x + a];
          }
        }
        continue;
      }
      const e = k * k * (3 - 2 * k),
        jauh = tinggi * Math.sin(Math.PI * e) * 0.55,
        px =
          x0 + x + (isi[i + 4] - x0 - x) * e + ((z - 0.5) * 0.5 + Math.sin(y * 0.006 + w * 2) * 0.1) * jauh,
        py = y0 + y + (isi[i + 5] - y0 - y) * e + (w - 0.5) * 0.16 * jauh,
        ukuran = Math.max(1, Math.round(sel * 0.75 + (akhir - sel * 0.75) * halus(0.3, 0.9, k))),
        c = dari[(y + tengah) * foto.width + x + tengah],
        p = halus(0.35, 0.85, k),
        ke3 = (v, n) => v + (isi[i + 6 + n] * 255 - v) * p,
        warna =
          (0xff000000 | (ke3((c >> 16) & 255, 2) << 16) | (ke3((c >> 8) & 255, 1) << 8) | ke3(c & 255, 0)) >>>
          0;
      for (let b = 0; b < ukuran; b++) {
        const yy = Math.round(py) + b;
        if (yy < 0 || yy >= tinggi) continue;
        for (let a = 0; a < ukuran; a++) {
          const xx = Math.round(px) + a;
          if (xx >= 0 && xx < lebar) ke[yy * lebar + xx] = warna;
        }
      }
    }
    g.putImageData(hasil, 0, 0);
  };
}
