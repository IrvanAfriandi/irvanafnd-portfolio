// Pita raksasa bertuliskan WORK EXPERIENCE (dipakai terbangKeExperience.js), digambar di kanvas supaya ringan:
// lintasannya dihitung sekali, hurufnya jadi gambar kecil yang tinggal ditempel, dan tiap frame hanya ada beberapa sapuan.
const TULISAN = 'WORK EXPERIENCE  •  ';
const JARAK = 5; // px antar titik lintasan
const GESER = [9, 13]; // letak sisi gelapnya
const TERANG = '#dc2626',
  GELAP = '#a81616';

/** Lengkungan bezier berurutan ([x0, y0, x1, y1, x2, y2, x3, y3, ...]) jadi titik berjarak sama. */
const ratakan = (b) => {
  const titik = [[b[0], b[1]]],
    batas = []; // panjang lintasan di akhir tiap lengkungan
  let [px, py] = b,
    sisa = 0,
    L = 0;
  for (let i = 0; i + 7 < b.length; i += 6) {
    for (let n = 1; n <= 160; n++) {
      const t = n / 160,
        u = 1 - t,
        [k0, k1, k2, k3] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t],
        x = k0 * b[i] + k1 * b[i + 2] + k2 * b[i + 4] + k3 * b[i + 6],
        y = k0 * b[i + 1] + k1 * b[i + 3] + k2 * b[i + 5] + k3 * b[i + 7],
        d = Math.hypot(x - px, y - py);
      let m = JARAK - sisa;
      for (; m <= d; m += JARAK) titik.push([px + ((x - px) * m) / d, py + ((y - py) * m) / d]);
      sisa = d - (m - JARAK);
      L += d;
      [px, py] = [x, y];
    }
    batas.push(L);
  }
  return { titik, batas, panjang: (titik.length - 1) * JARAK };
};

export function buatPita(kanvas) {
  const g = kanvas.getContext('2d');
  let W = 0,
    H = 0,
    tebal = 60,
    mutu = 1, // diturunkan kalau perangkatnya kewalahan
    skala = 1,
    jalur,
    huruf = [];

  const pasangUkuran = () => {
    // di HP cukup 1,75 piksel per titik: tidak terlihat bedanya, tapi pikselnya jauh lebih sedikit
    skala = Math.max(0.75, Math.min(devicePixelRatio || 1, W < 768 ? 1.75 : 1.5) * mutu);
    kanvas.width = Math.round(W * skala);
    kanvas.height = Math.round(H * skala);
    const f = tebal * 0.46,
      jenis = `800 ${f}px Manrope, system-ui, sans-serif`,
      gambar = {};
    g.font = jenis;
    huruf = [...TULISAN].map((h) => {
      const lebar = g.measureText(h).width;
      if (h !== ' ' && !gambar[h]) {
        const c = document.createElement('canvas'),
          k = c.getContext('2d');
        c.width = Math.ceil((lebar + 4) * skala);
        c.height = Math.ceil(f * 1.3 * skala);
        k.scale(skala, skala);
        k.font = jenis;
        k.fillStyle = '#fff';
        k.fillText(h, 2, f);
        gambar[h] = c;
      }
      return { gambar: gambar[h], maju: lebar + f * 0.06, lebar, f };
    });
  };
  const titikDi = (d) => {
    const q = Math.min(jalur.titik.length - 1.001, Math.max(0, d / JARAK)),
      i = Math.floor(q),
      [a, b] = [jalur.titik[i], jalur.titik[i + 1]];
    return [
      a[0] + (b[0] - a[0]) * (q - i),
      a[1] + (b[1] - a[1]) * (q - i),
      (b[0] - a[0]) / JARAK,
      (b[1] - a[1]) / JARAK,
    ];
  };
  const letak = (dx = 0, dy = 0) => g.setTransform(skala, 0, 0, skala, dx * skala, dy * skala);
  // satu sapuan dari jarak a sampai b; ujung = jarak yang ujungnya membulat
  const sapuan = (a, b, pita, warna, ujung) => {
    if (b - a <= 0.5) return;
    g.beginPath();
    g.moveTo(...titikDi(a));
    for (let i = Math.ceil(a / JARAK); i * JARAK < b; i++) g.lineTo(jalur.titik[i][0], jalur.titik[i][1]);
    g.lineTo(...titikDi(b).slice(0, 2));
    g.lineWidth = pita;
    g.strokeStyle = warna;
    g.stroke();
    g.fillStyle = warna;
    ujung.forEach((d) => {
      if (d < 1 || d > jalur.panjang - 1 || d < a - 1 || d > b + 1) return;
      const [x, y] = titikDi(d);
      g.beginPath();
      g.arc(x, y, pita / 2, 0, 7);
      g.fill();
    });
  };
  // a dan b: batas letak tengah hurufnya, awal: letak huruf pertama di lintasan. Hurufnya tumbuh bersama lebar pitanya
  const tulis = (a, b, pita, awal) => {
    const besar = Math.min(1, pita / tebal);
    if (besar < 0.45) return;
    let d = awal;
    for (let n = 0; d < b; n++) {
      const h = huruf[n % huruf.length],
        m = d + h.lebar / 2;
      d += h.maju;
      if (!h.gambar || m < a || m > b) continue;
      const [x, y, ux, uy] = titikDi(m),
        s = skala * besar;
      g.setTransform(ux * s, uy * s, -uy * s, ux * s, x * skala, y * skala);
      g.drawImage(
        h.gambar,
        -h.lebar / 2 - 2,
        tebal * 0.16 - h.f,
        h.gambar.width / skala,
        h.gambar.height / skala,
      );
    }
  };
  return {
    /** lengkung: titik-titik bezier; sambung: nomor lengkungan tempat pitanya mulai melintas di atas dirinya sendiri */
    ukur(w, h, t, lengkung, sambung) {
      jalur = ratakan(lengkung);
      jalur.sambung = jalur.batas[sambung - 1];
      const sama = w === W && h === H && t === tebal && huruf.length;
      [W, H, tebal] = [w, h, t];
      if (!sama) pasangUkuran();
      return jalur.panjang;
    },
    ringankan() {
      if (mutu < 0.5) return;
      mutu *= 0.75;
      pasangUkuran();
    },
    gambar({ ekor, kepala, pita, awalTeks }) {
      letak();
      g.clearRect(0, 0, W, H);
      if (kepala - ekor < 1) return;
      const L = jalur.sambung,
        ujung = [ekor, kepala];
      g.lineJoin = 'round';
      [
        [ekor, Math.min(kepala, L), 0],
        [Math.max(ekor, L), kepala, 1],
      ].forEach(([a, b, atas]) => {
        letak(...GESER);
        // sisi gelap potongan atas mulai sedikit lebih jauh, supaya tidak menggaris di sambungan
        sapuan(atas ? Math.max(a, L + 18) : a, atas ? b : Math.min(kepala, b + 24), pita, GELAP, ujung);
        letak();
        sapuan(a, atas ? b : Math.min(kepala, b + 3), pita, TERANG, ujung);
        // huruf di sambungan ditulis bersama potongan atas, supaya tidak tertutup
        const jarak = tebal * 0.28,
          batas = L - tebal * 0.5;
        if (atas) tulis(Math.max(ekor + jarak, batas), kepala - jarak, pita, awalTeks);
        else tulis(ekor + jarak, Math.min(kepala - jarak, batas - 0.01), pita, awalTeks);
      });
      letak();
    },
  };
}
