// Mengganti proyek: diusap atau diseret ke samping, tombol, panah keyboard, dan gulir samping trackpad.
// p tidak punya ujung: sesudah proyek terakhir kembali ke proyek pertama, ke kanan maupun ke kiri (sisanya dihitung lembar.js).

export function buatGeser({ bagian, panggung, tenang, lebar, boleh, saatPindah, bangunkan }) {
  let p = 0,
    v = 0,
    tujuan = 0,
    tarik = null, // seretan yang sedang berlangsung
    pernah = false;
  const pergi = (i) => {
    if (!boleh()) return;
    pernah = true;
    tujuan = i;
    if (tenang) p = i;
    saatPindah();
    bangunkan();
  };
  const putus = new AbortController(),
    dengar = (e, n, f, o) => e.addEventListener(n, f, { signal: putus.signal, ...o });

  dengar(panggung, 'pointerdown', (e) => {
    if (!e.isPrimary || e.button || !boleh() || e.target.closest('.pr-pager, a')) return;
    tarik = { x: e.clientX, y: e.clientY, p, kini: e.clientX, waktu: e.timeStamp, laju: 0, jalan: false };
  });
  dengar(window, 'pointermove', (e) => {
    if (!tarik || !e.isPrimary) return;
    const dx = e.clientX - tarik.x;
    if (!tarik.jalan) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(e.clientY - tarik.y) > Math.abs(dx)) return (tarik = null);
      tarik.jalan = pernah = true;
      tarik.x += Math.sign(dx) * 8;
      getSelection()?.removeAllRanges(); // menyeret dari tulisan bukan memilih teksnya
      bagian.classList.add('pr-seret');
    }
    const dt = Math.max(1, e.timeStamp - tarik.waktu);
    tarik.laju = tarik.laju * 0.6 + ((e.clientX - tarik.kini) / dt) * 0.4;
    [tarik.kini, tarik.waktu] = [e.clientX, e.timeStamp];
    // di HP jarak antarproyek kira-kira selebar layar; di laptop seretannya dibuat lebih ringan
    p = tarik.p - (e.clientX - tarik.x) / Math.min(lebar(), 760);
    v = 0;
    bangunkan();
  });
  const lepas = (e) => {
    if (!tarik) return;
    const { jalan, laju, p: awal, waktu } = tarik;
    tarik = null;
    if (!jalan) return;
    bagian.classList.remove('pr-seret');
    const cepat = e.timeStamp - waktu < 90 && Math.abs(laju) > 0.35,
      beda = p - awal;
    tujuan =
      Math.round(awal) +
      (cepat
        ? -Math.sign(laju)
        : Math.abs(beda) > 0.16
          ? Math.sign(beda) * Math.max(1, Math.round(Math.abs(beda)))
          : 0);
    saatPindah();
    // seretan bukan klik: jangan ikut membuka Lihat Detail
    if (e.type === 'pointerup') {
      const tahan = (k) => {
        k.preventDefault();
        k.stopPropagation();
      };
      addEventListener('click', tahan, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', tahan, true), 60);
    }
    bangunkan();
  };
  dengar(window, 'pointerup', lepas);
  dengar(window, 'pointercancel', lepas);

  const [kiri, kanan] = panggung.querySelectorAll('.pr-pager button');
  dengar(kiri, 'click', () => pergi(tujuan - 1));
  dengar(kanan, 'click', () => pergi(tujuan + 1));
  dengar(window, 'keydown', (e) => {
    const arah = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!arah || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select')) return;
    if (bagian.querySelector('.karya-modal-backdrop')) return;
    const r = panggung.getBoundingClientRect();
    if (Math.abs(r.top) < r.height * 0.4) pergi(tujuan + arah);
  });
  let samping = 0,
    tunggu = 0;
  dengar(
    panggung,
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.4 || e.timeStamp < tunggu) return;
      samping += e.deltaX;
      if (Math.abs(samping) < 50) return;
      pergi(tujuan + Math.sign(samping));
      samping = 0;
      tunggu = e.timeStamp + 650;
    },
    { passive: true },
  );

  return {
    p: () => p,
    // proyek yang akan utuh kalau dilepas sekarang
    tuju: () => (tarik?.jalan ? Math.round(p + Math.sign(p - tarik.p) * 0.2) : tujuan),
    pergi: (arah) => pergi(tujuan + arah),
    dipakai: () => pernah,
    lupa: () => {
      pernah = false;
    },
    // pegas tanpa memantul; mengembalikan true selama masih bergerak
    langkah(dt) {
      if (tarik?.jalan) return true;
      if (p === tujuan) return false;
      const k = 10.5;
      for (let i = 0; i < 4; i++) {
        const d = dt / 4;
        v += (k * k * (tujuan - p) - 2 * k * v) * d;
        p += v * d;
      }
      if (Math.abs(tujuan - p) < 0.0006 && Math.abs(v) < 0.004) [p, v] = [tujuan, 0];
      return p !== tujuan;
    },
    buang: () => putus.abort(),
  };
}
