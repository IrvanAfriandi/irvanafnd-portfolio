// Pengunjung ikut mencoret. Spidol dan penghapusnya ada di bilah atas dan harus dinyalakan dulu.
// Setelah pengunjung berhenti sebentar, kursor tim ikut menambahi, lalu Irvan datang menghapus semuanya.
// Coretannya hanya gambar di kanvas ini: tidak disimpan dan tidak dikirim ke mana pun.
import { IRVAN, KURSOR_USIL, buatAlat, buatTamu, modeHp } from './alat';

const PUJIAN = ['wah, ikutan!', 'keren, tambahin ya', 'aku juga mau'],
  SELESAI = ['mantap', 'cakep kan?', 'nah, lengkap'],
  TEGURAN = ['siapa yang nyoret?', 'heh, webku!', 'waduh, rame amat'];
const pilih = (a) => a[Math.floor(Math.random() * a.length)];
const garis = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

// berubah(sedangDipakai) dipanggil saat kursor lain perlu minggir atau boleh kembali
export function buatCoretTamu(hero, { bolehBereaksi, berubah, signal }) {
  const { H } = hero,
    studio = H.parentNode,
    papan = document.createElement('canvas'),
    tombol = [...studio.querySelectorAll('.bilah-alat button')],
    pesan = document.createElement('div');
  papan.className = 'papan';
  papan.setAttribute('aria-hidden', 'true');
  pesan.className = 'papan-pesan';
  pesan.setAttribute('role', 'status');
  H.append(papan, pesan);
  const g = papan.getContext('2d');
  let mode = '',
    skala = 1,
    titik = null,
    kotak = null, // batas semua coretan yang ada
    baru = 0, // panjang coretan yang belum ditanggapi
    putaran = 0,
    bereaksi = false,
    jam,
    jamPesan,
    terakhir = 0;

  const ukur = () => {
    skala = Math.min(devicePixelRatio || 1, 2);
    papan.width = Math.round(H.clientWidth * skala);
    papan.height = Math.round(H.clientHeight * skala);
    g.scale(skala, skala);
    g.lineCap = g.lineJoin = 'round';
    papan.classList.remove('ada');
    kotak = null;
    baru = 0;
  };
  const luaskan = (x, y) => {
    papan.classList.add('ada');
    kotak ??= [x, y, x, y];
    kotak = [Math.min(kotak[0], x), Math.min(kotak[1], y), Math.max(kotak[2], x), Math.max(kotak[3], y)];
  };
  const tarik = (a, b, warna, tebal, hapus) => {
    g.globalCompositeOperation = hapus ? 'destination-out' : 'source-over';
    g.strokeStyle = warna;
    g.lineWidth = tebal;
    g.beginPath();
    g.moveTo(...a);
    // lewat titik tengah, supaya coretannya melengkung halus dan tidak patah-patah
    if (b.length > 2) g.quadraticCurveTo(...b);
    else g.lineTo(...b);
    g.stroke();
  };
  const bersihkan = () => {
    g.clearRect(0, 0, papan.width, papan.height);
    papan.classList.remove('ada');
    kotak = null;
    baru = 0;
  };

  // ---- kursor tim ----
  const hentikanReaksi = () => {
    putaran++;
    clearTimeout(jam);
    H.querySelectorAll('.cur.tetap').forEach((e) => e.remove());
    if (bereaksi) {
      bereaksi = false;
      berubah(!!mode);
    }
  };
  const tamu = (A, siapa, x, y) => {
    const o = buatTamu(A, H, ...siapa, x, y);
    o.el.classList.add('tetap');
    o.el.dataset.siapa = siapa[0];
    return o;
  };
  // tambahan kecil di sekitar coretan pengunjung; masing-masing daftar garis, tiap garis daftar titik
  const tambahan = () => {
    const w = H.clientWidth,
      t = H.clientHeight,
      r = modeHp() ? 15 : 22,
      [x0, y0, x1, y1] = kotak,
      di = (x, y) => [Math.min(w - r * 2, Math.max(r * 2, x)), Math.min(t - r * 2, Math.max(r * 2, y))],
      kanan = di(x1 + r * 2, y0),
      kiri = di(x0 - r * 2, (y0 + y1) / 2),
      bawahX = Math.max(12, Math.min(x0, w - 110)),
      bawahY = Math.min(t - 16, y1 + r),
      lebar = Math.min(w - 12 - bawahX, Math.max(90, x1 - x0));
    return [
      // garis bawah bergelombang
      [garis(40, (q) => [bawahX + lebar * q, bawahY + Math.sin(q * lebar * 0.16) * 5])],
      // bintang
      [
        garis(5, (q) => {
          const s = -Math.PI / 2 + q * 4 * Math.PI;
          return [kanan[0] + Math.cos(s) * r, kanan[1] + Math.sin(s) * r];
        }),
      ],
      // wajah tersenyum
      [
        garis(26, (q) => [kanan[0] + Math.cos(q * 6.4 - 1.5) * r, kanan[1] + Math.sin(q * 6.4 - 1.5) * r]),
        garis(2, (q) => [kanan[0] - r * 0.35, kanan[1] - r * 0.35 + q * 4]),
        garis(2, (q) => [kanan[0] + r * 0.35, kanan[1] - r * 0.35 + q * 4]),
        garis(12, (q) => [
          kanan[0] + Math.cos(2.7 - q * 2.3) * r * 0.55,
          kanan[1] + Math.sin(2.7 - q * 2.3) * r * 0.55,
        ]),
      ],
      // hati
      [
        garis(34, (q) => {
          const s = q * 2 * Math.PI;
          return [
            kiri[0] + 16 * Math.sin(s) ** 3 * (r / 17),
            kiri[1] -
              (13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) * (r / 17),
          ];
        }),
      ],
    ];
  };
  const menambahi = async (A, siapa, bentuk, tunda) => {
    const w = H.clientWidth,
      dariKanan = bentuk[0][0][0] > w / 2,
      o = tamu(A, siapa, dariKanan ? w + 40 : -110, bentuk[0][0][1] + 60);
    o.kata(pilih(PUJIAN));
    if (tunda) await o.diam(tunda);
    for (const [i, g1] of bentuk.entries()) {
      await o.ayun(...g1[0], i ? 170 : 620, 0.1);
      let k = 0;
      const panjang = g1.reduce(
        (s, b, j) => (j ? s + Math.hypot(b[0] - g1[j - 1][0], b[1] - g1[j - 1][1]) : 0),
        0,
      );
      await A.anim(Math.max(120, panjang * 5), (q) => {
        const sampai = q * (g1.length - 1);
        while (k < Math.floor(sampai)) {
          tarik(g1[k], g1[k + 1], '#1d252c', modeHp() ? 4 : 5);
          luaskan(...g1[++k]);
        }
        const a = g1[k],
          b = g1[Math.min(g1.length - 1, k + 1)],
          z = sampai - k;
        o.taruh(a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z);
      });
      [o.ax, o.ay] = g1.at(-1);
    }
    o.kata(pilih(SELESAI));
    await o.ayun(o.ax + 20, o.ay + 24, 300, 0.12);
    await o.diam(700);
    await o.pulang(dariKanan ? w + 60 : -120, o.ay + 80);
  };
  const tunggu = async (A, ms) => {
    while (titik || performance.now() - terakhir < ms) await A.W(200);
  };
  const reaksi = async () => {
    if (!kotak || bereaksi || !bolehBereaksi()) return;
    const me = ++putaran,
      A = buatAlat(H, () => me === putaran);
    bereaksi = true;
    berubah(true);
    try {
      baru = 0;
      const b = tambahan(),
        teman = [...KURSOR_USIL].sort(() => Math.random() - 0.5),
        // satu di dekat coretan, satu lagi di sisi lain
        isi = modeHp() ? [pilih(b)] : [pilih([b[0], b[3]]), pilih([b[1], b[2]])];
      await Promise.all(isi.map((x, i) => menambahi(A, teman[i], x, i * 500)));
      await tunggu(A, 2600);
      const t = H.clientHeight,
        ir = tamu(A, IRVAN, -90, t * 0.6),
        [x0, y0, x1, y1] = kotak,
        n = Math.max(2, Math.min(7, Math.ceil((y1 - y0) / 64))),
        lebar = Math.max(70, ((y1 - y0) / n) * 1.5);
      ir.kata(pilih(TEGURAN));
      await ir.datang(x1 + 10, y0, 620);
      await ir.diam(450);
      ir.kata('hapus, hapus');
      let lalu = [ir.ax, ir.ay];
      const gosok = () => {
        tarik(lalu, [ir.x, ir.y], '#000', lebar, true);
        lalu = [ir.x, ir.y];
      };
      for (let i = 1; i <= n; i++) {
        const y = y0 + ((y1 - y0) * i) / n;
        await ir.ayun(i % 2 ? x0 - 10 : x1 + 10, y, Math.max(200, (x1 - x0) * 0.5), 0.03, gosok);
      }
      // coretan yang dibuat pengunjung selagi Irvan menghapus dibiarkan, dan ditanggapi di putaran berikutnya
      if (!baru) bersihkan();
      ir.kata('nah, rapi');
      await ir.diam(800);
      await ir.pulang(-120, t * 0.7);
      bereaksi = false;
      berubah(!!mode);
      if (baru > 90) jadwalkan();
    } catch (e) {
      if (e !== 'stop') console.error(e);
    }
  };
  const jadwalkan = () => {
    clearTimeout(jam);
    if (baru > 90 && !bereaksi) jam = setTimeout(reaksi, 1500);
  };

  // ---- pengunjung ----
  const letak = (e) => {
    const r = papan.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const goresan = (p) => {
    const hapus = mode === 'hapus',
      t = titik,
      tengah = [(t.p[0] + p[0]) / 2, (t.p[1] + p[1]) / 2];
    tarik(t.m, [...t.p, ...tengah], '#dc2626', hapus ? 44 : modeHp() ? 5 : 6, hapus);
    if (!hapus) {
      baru += Math.hypot(p[0] - t.p[0], p[1] - t.p[1]);
      luaskan(...p);
    }
    t.p = p;
    t.m = tengah;
  };
  papan.addEventListener(
    'pointerdown',
    (e) => {
      if (!mode || titik || e.button) return;
      e.preventDefault();
      papan.setPointerCapture(e.pointerId);
      clearTimeout(jam);
      const p = letak(e);
      titik = { id: e.pointerId, p, m: p };
      goresan([p[0] + 0.1, p[1]]);
      pesan.classList.remove('ada');
    },
    { signal },
  );
  papan.addEventListener(
    'pointermove',
    (e) => {
      if (titik?.id !== e.pointerId) return;
      const semua = e.getCoalescedEvents?.() ?? [];
      (semua.length ? semua : [e]).forEach((q) => goresan(letak(q)));
    },
    { signal },
  );
  const angkat = (e) => {
    if (titik?.id !== e.pointerId) return;
    titik = null;
    terakhir = performance.now();
    if (mode !== 'hapus') jadwalkan();
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) =>
    papan.addEventListener(n, angkat, { signal }),
  );

  const aturMode = (m) => {
    if (m === mode) return;
    const sebelum = !!mode;
    mode = m;
    titik = null;
    H.classList.toggle('mencoret', !!m);
    H.classList.toggle('menghapus', m === 'hapus');
    tombol.forEach((b) => b.setAttribute('aria-pressed', b.dataset.alat === m));
    clearTimeout(jamPesan);
    pesan.classList.toggle('ada', !!m);
    if (m) {
      pesan.textContent = `${m === 'hapus' ? 'Gosok coretannya' : 'Coret sesukamu di sini'}. ${
        matchMedia('(hover: hover)').matches ? 'Tekan Esc' : 'Ketuk ikonnya lagi'
      } untuk selesai`;
      jamPesan = setTimeout(() => pesan.classList.remove('ada'), 4200);
    }
    if (sebelum !== !!m && !bereaksi) berubah(!!m);
  };
  tombol.forEach((b) =>
    b.addEventListener('click', () => aturMode(mode === b.dataset.alat ? '' : b.dataset.alat), { signal }),
  );
  addEventListener('keydown', (e) => e.key === 'Escape' && aturMode(''), { signal });
  ukur();
  return {
    sibuk: () => !!mode || bereaksi,
    hentikanReaksi,
    ukur: () => {
      hentikanReaksi();
      ukur();
    },
    tutup: () => {
      aturMode('');
      hentikanReaksi();
      bersihkan();
    },
    lepas: () => {
      clearTimeout(jamPesan);
      aturMode('');
      hentikanReaksi();
      papan.remove();
      pesan.remove();
    },
  };
}
