// Tali lanyard yang lepas dari gantungannya: tetap utuh, jatuh menyusul kartunya, melengkung lemas, lalu terkulai di balik kartu.
// Berjalan dengan waktu dan fisikanya sendiri, tidak digerakkan gulir (dipakai terbangKeExperience.js).
const N = 16, // titik di sepanjang tali
  LANGKAH = 1 / 120,
  GRAVITASI = 2100;
const campur = (a, b, q) => a + (b - a) * q;
const f = (v) => v.toFixed(1);

// garis halus melewati titik-titiknya; sisi -1 helai depan, 1 helai belakang
const garis = (titik, sisi) => {
  const p = titik.map((t) => ({ x: t.x + t.g * sisi, y: t.y })),
    z = p.length - 1;
  let d = `M${f(p[0].x)} ${f(p[0].y)}`;
  for (let i = 1; i < z; i++)
    d += `Q${f(p[i].x)} ${f(p[i].y)} ${f((p[i].x + p[i + 1].x) / 2)} ${f((p[i].y + p[i + 1].y) / 2)}`;
  return `${d}L${f(p[z].x)} ${f(p[z].y)}`;
};

/** TALI: svg lanyard di About; wadah: <g> tempat menggambar tali yang jatuh */
export function buatTaliJatuh(TALI, wadah) {
  const [BELAKANG, DEPAN] = TALI.querySelectorAll(':scope > path'),
    nama = TALI.querySelector('textPath').textContent.trim();
  wadah.innerHTML = `<path class="gelap"/><path id="tali-jatuh"/><text dy="2.7"><textPath href="#tali-jatuh" startOffset="50%" text-anchor="middle">${nama}</textPath></text>`;
  const [GELAP, TERANG] = wadah.children;
  let titik = [],
    sisa = 0,
    ruas = 0;

  // bentuk talinya sekarang, dalam koordinat layar; g = setengah jarak kedua helainya
  const baca = () => {
    const r = TALI.getBoundingClientRect(),
      la = BELAKANG.getTotalLength(),
      lb = DEPAN.getTotalLength();
    return Array.from({ length: N + 1 }, (_, i) => {
      const a = BELAKANG.getPointAtLength((la * i) / N),
        b = DEPAN.getPointAtLength((lb * i) / N);
      return { x: r.left + (a.x + b.x) / 2, y: r.top + (a.y + b.y) / 2, g: (a.x - b.x) / 2 };
    });
  };
  const lukis = (isi) => {
    // kedua helainya bertemu di ujung atas: talinya satu lingkaran utuh, bukan potongan
    const utuh = [{ ...isi[0], g: 0 }, ...isi];
    GELAP.setAttribute('d', garis(utuh, 1));
    TERANG.setAttribute('d', garis(utuh, -1));
    wadah.style.visibility = '';
  };
  const ikat = (a, b, beratA) => {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.hypot(dx, dy) || 0.001,
      // tali hanya menahan tarikan; kalau didorong ia terlipat
      s = d > ruas ? (d - ruas) / d : d < ruas * 0.55 ? (d - ruas * 0.55) / d : 0;
    a.x += dx * s * beratA;
    a.y += dy * s * beratA;
    b.x -= dx * s * (1 - beratA);
    b.y -= dy * s * (1 - beratA);
  };

  return {
    mulai() {
      titik = baca();
      sisa = 0;
      ruas = 0;
      for (let i = 1; i <= N; i++)
        ruas += Math.hypot(titik[i].x - titik[i - 1].x, titik[i].y - titik[i - 1].y) / N;
      // begitu gantungannya lepas, bagian atasnya terayun ke samping, jadi talinya berlekuk
      titik.forEach((q, i) => {
        const k = 1 - i / N;
        Object.assign(q, { lx: q.x - (430 * k * k + 190 * Math.sin(k * 7) * k) * LANGKAH, ly: q.y });
      });
    },
    /** kait: letak penjepit kartu sekarang */
    maju(dt, kait) {
      const dari = { x: titik[N].x, y: titik[N].y },
        n = Math.floor((sisa + dt) / LANGKAH);
      sisa += dt - n * LANGKAH;
      for (let k = 1; k <= n; k++) {
        for (let i = 0; i < N; i++) {
          const q = titik[i],
            vx = (q.x - q.lx) * 0.988,
            vy = (q.y - q.ly) * 0.984;
          q.lx = q.x;
          q.ly = q.y;
          q.x += vx;
          q.y += vy + GRAVITASI * LANGKAH * LANGKAH;
        }
        titik[N].x = campur(dari.x, kait.x, k / n);
        titik[N].y = campur(dari.y, kait.y, k / n);
        for (let m = 0; m < 16; m++)
          for (let i = N; i > 0; i--) ikat(titik[i], titik[i - 1], i < N ? 0.5 : 0);
      }
      Object.assign(titik[N], kait);
      // tidak lagi tertarik ke dua sisi: kedua helainya merapat
      titik.forEach((q) => (q.g = campur(q.g, 2.5, 1 - Math.exp(-dt * 5))));
      // letak di antara dua hitungan terakhir, supaya geraknya rata di layar 90, 120, atau 144 Hz
      const a = sisa / LANGKAH;
      lukis(
        titik.map((q, i) => (i < N ? { x: q.lx + (q.x - q.lx) * a, y: q.ly + (q.y - q.ly) * a, g: q.g } : q)),
      );
    },
    /** Kebalikannya saat digulir naik: talinya terulur lagi dari kartu sampai ke gantungannya. c: 0..1 */
    kaitkan(c) {
      const semua = baca(),
        z = semua[N];
      lukis(
        semua.map((q) => ({
          x: campur(z.x, q.x, c),
          y: campur(z.y, q.y, c),
          g: q.g * c,
        })),
      );
    },
    sembunyi() {
      wadah.style.visibility = 'hidden';
    },
  };
}
