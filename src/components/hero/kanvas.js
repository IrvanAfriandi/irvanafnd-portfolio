// Hero terasa seperti kanvas desain: kotak seleksi saat elemen disentuh mouse, label "Kamu", dan ornamen yang bisa diseret.
// Hanya untuk perangkat bermouse. Semua hiasannya pointer-events: none, jadi tombol tetap bisa diklik.
export function buatKanvas(hero, opsi) {
  const { H, NM, kt, pos } = hero;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return { sembunyi() {} };
  const buat = (kelas, isi) => {
    const e = document.createElement('div');
    e.className = kelas;
    e.innerHTML = isi;
    e.setAttribute('aria-hidden', 'true');
    H.append(e);
    return e;
  };
  const pilih = buat(
      'pilih',
      ['0,0', '100%,0', '0,100%', '100%,100%']
        .map((q) => `<u style="left:${q.split(',')[0]};top:${q.split(',')[1]}"></u>`)
        .join('') + '<em></em>',
    ),
    ukuran = pilih.querySelector('em'),
    kamu = buat('kamu', '<b>Kamu</b>');
  let seret = null,
    lalu = '';

  const kenaOrnamen = (x, y) =>
    hero.ornamenJalan &&
    hero.G.o.find((q) => {
      const [a, b] = pos(q);
      return !q.pegang && q.putar == null && Math.hypot(a - x, b - y) < 34;
    });
  // kotak huruf saja, tanpa ruang kosong di atas dan bawah baris
  const kotakKata = (e) => {
    const q = document.createRange();
    q.selectNodeContents(e);
    const a = q.getBoundingClientRect(),
      b = H.getBoundingClientRect(),
      f = parseFloat(getComputedStyle(e).fontSize),
      t = kt(e);
    return { x: a.left - b.left, y: t.y + f * 0.08, w: a.width, h: f * 0.82 };
  };
  const cari = (x, y) => {
    const dalam = (k) => x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h;
    for (const e of NM.children) {
      const k = kotakKata(e);
      if (dalam(k)) return { nama: 'kata' + e.textContent, k };
    }
    const r = kt(H.querySelector('.asli .ro'));
    if (dalam(r)) return { nama: 'profesi', k: { x: r.x - 8, y: r.y - 6, w: r.w + 16, h: r.h + 12 } };
    const F = hero.G.foto;
    if (dalam(F)) return { nama: 'foto', k: F, dalam: true };
    return null;
  };
  const tandai = (p) => {
    pilih.classList.toggle('ada', !!p);
    const kunci = p ? p.nama + Math.round(p.k.x) + ',' + Math.round(p.k.y) : '';
    if (kunci === lalu) return;
    lalu = kunci;
    if (!p) return;
    pilih.classList.toggle('dalam', !!p.dalam);
    pilih.style.cssText = `transform:translate(${p.k.x}px,${p.k.y}px);width:${p.k.w}px;height:${p.k.h}px`;
    ukuran.textContent = `${Math.round(p.k.w)} × ${Math.round(p.k.h)}`;
  };
  const sembunyi = () => {
    tandai(null);
    kamu.classList.remove('ada');
    H.classList.remove('bisa-seret');
  };
  const letak = (e) => {
    const r = H.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const lepas = () => {
    if (!seret) return;
    const { q } = seret;
    // ornamen tinggal di tempat baru, tapi tidak boleh hilang dari layar
    if (q.pegang) {
      const [kiri, atas] = hero.gambar(24, 24),
        [kanan, bawah] = hero.gambar(H.clientWidth - 24, H.clientHeight - 24);
      q.hx = Math.min(kanan, Math.max(kiri, q.pegang[0]));
      q.hy = Math.min(bawah, Math.max(atas, q.pegang[1]));
      q.x = q.y = 0;
    }
    q.pegang = null;
    seret = null;
    H.classList.remove('sedang-seret');
  };

  H.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const [x, y] = letak(e);
      if (H.classList.contains('intro')) {
        // saat nama menunggu diklik, kursor pengunjung tetap berlabel
        sembunyi();
        kamu.style.transform = `translate(${x}px,${y}px)`;
        kamu.classList.toggle('ada', H.classList.contains('tunggu-klik') && !e.target.closest?.('.skip'));
        return;
      }
      if (H.classList.contains('mencoret')) {
        sembunyi();
        kamu.style.transform = `translate(${x}px,${y}px)`;
        kamu.classList.toggle('kiri', x > H.clientWidth - 90);
        kamu.classList.toggle('ada', !e.target.closest?.('a, button'));
        return;
      }
      if (seret) {
        // kejadian lain bisa membatalkan pegangan, jadi dipasang ulang tiap gerakan
        seret.q.pegang = hero.gambar(x - seret.dx, y - seret.dy);
      }
      const tombol = !seret && e.target.closest?.('a, button'),
        orn = !tombol && !seret && kenaOrnamen(x, y);
      kamu.style.transform = `translate(${x}px,${y}px)`;
      kamu.classList.toggle('kiri', x > H.clientWidth - 90);
      kamu.classList.toggle('ada', !tombol);
      H.classList.toggle('bisa-seret', !!orn);
      tandai(tombol || orn || seret ? null : cari(x, y));
    },
    opsi,
  );
  H.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' || e.button || e.target.closest('a, button, .papan')) return;
      const [x, y] = letak(e),
        q = kenaOrnamen(x, y);
      if (!q) return;
      e.preventDefault(); // supaya teks tidak ikut terpilih
      const [a, b] = pos(q);
      seret = { q, dx: x - a, dy: y - b };
      q.pegang = hero.gambar(a, b);
      H.classList.add('sedang-seret');
      tandai(null);
    },
    { signal: opsi.signal },
  );
  addEventListener('pointerup', lepas, opsi);
  addEventListener('pointercancel', lepas, opsi);
  H.addEventListener('pointerleave', () => !seret && sembunyi(), opsi);
  return { sembunyi };
}
