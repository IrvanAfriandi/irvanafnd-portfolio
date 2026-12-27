// Ornamen hero (bintang, titik merah, titik-titik hitam, garis kotak-kotak, lengkungan) sebagai SVG di atas foto.
// Koordinatnya memakai ukuran gambar hero: 1400x788 di laptop dan 800x1422 di HP.
// Letak kepala dan lengkungan di dalam gambar, dipakai untuk menaruh nama di kiri-kanan kepala.
import { modeHp } from './alat';
import { cariKaitan } from './kaitan';
const LETAK = {
  laptop: { kepala: [567, 706], cap: 150, x0: 412.5, x1: 850.5, y0: 170, y1: 708 },
  hp: { kepala: [262, 590], atas: 455, x0: 51, x1: 768, y0: 572.5, y1: 1422 },
};
// skala foto: menutup lebar layar, dan dasar foto selalu lewat sedikit dari dasar hero supaya tidak ada celah
const skala = (hp, w, h) =>
  hp ? Math.max(w / 800, h / 1422) : Math.max(w / 1400, (h + 12) / LETAK.laptop.y1);
export function buatOrnamen(hero) {
  const { H } = hero;
  // Ukuran dan letak nama dihitung dari letak orangnya, jadi wajah tidak pernah tertutup di ukuran layar apa pun.
  const tataNama = (hp, w, k, iw) => {
    const L = hp ? LETAK.hp : LETAK.laptop,
      s = H.parentNode.style,
      contoh = H.querySelector('.lengkung .nm'), // selalu punya ukuran, juga selama intro
      fs = parseFloat(getComputedStyle(contoh).fontSize),
      [r1, r2] = [...contoh.children].map((e) => {
        const q = document.createRange();
        q.selectNodeContents(e);
        return q.getBoundingClientRect().width / fs;
      }),
      sisa = w - iw * k;
    let ox = sisa * 0.5,
      f;
    if (hp) {
      f = Math.min((w - 34) / r2, (L.atas * k - 30) / 1.7);
      // "Afriandi" diturunkan sampai kakinya sedikit tertutup rambut, supaya fotonya terasa di depan
      const sisaY = Math.max(0, L.atas * k + f * 0.07 - 36 - f * 1.68),
        renggang = Math.min(f * 0.1, sisaY * 0.6);
      s.setProperty('--nm-lh', 0.88 + renggang / f);
      s.setProperty('--nm-y', 36 + (sisaY - renggang * 1.5) + 'px');
    } else {
      const tepi = Math.max(20, w * 0.028),
        celah = (L.kepala[1] - L.kepala[0]) * k;
      f = (w - tepi * 2 - celah) / (r1 + r2);
      ox = Math.min(0, Math.max(sisa, tepi + r1 * f - L.kepala[0] * k));
      const [a, b] = L.kepala.map((x) => ox + x * k);
      f = Math.min((a - tepi) / r1, (w - tepi - b) / r2);
      const atas = L.cap * k - f * 0.13;
      s.setProperty('--nm-x', a - r1 * f + 'px');
      s.setProperty('--nm-y', atas + 'px');
      s.setProperty('--nm-celah', celah + 'px');
      s.setProperty('--nm-w1', r1 * f + 'px');
      s.setProperty('--nm-kanan', b + r2 * f + 'px');
      s.setProperty('--nm-cap', L.cap * k + 'px');
      s.setProperty('--nm-dasar', L.cap * k + f * 0.72 + 'px');
      // ruang kosong di bawah nama, dipakai LandingPage.css untuk menaruh tombol
      const dasar = L.cap * k + f * 0.72;
      s.setProperty('--ct-a', dasar + 'px');
      s.setProperty('--ct-ruang', H.clientHeight - dasar + 'px');
    }
    s.setProperty('--nm-f', f + 'px');
    // kartu About Me tepat di bawah huruf tempat talinya tersangkut; 126 = lebar kartu, 360 = lebar kartu dan map
    const kaitan = cariKaitan(contoh),
      panggung = H.getBoundingClientRect(),
      kait = kaitan?.x - panggung.left || ox + (hp ? L.x0 + 45 : L.x1 + 90 / k) * k;
    if (hp) {
      // kartunya mengisi ruang kosong di kiri kepala, tepat di bawah nama; dikecilkan kalau ruangnya sempit
      const [kepala, kepalaKanan] = L.kepala.map((x) => ox + x * k),
        skalaPenuh = Math.min(1, Math.max(0.68, w / 580)),
        skalaKartu = Math.min((kepala - 18) / 126, skalaPenuh);
      s.setProperty('--map-skala', Math.min((w - kepalaKanan - 18) / 126, skalaPenuh));
      s.setProperty('--kartu-skala', skalaKartu);
      s.setProperty(
        '--ct-x',
        Math.max(8, Math.min(kait, kepala - 10 - 63 * skalaKartu) - 63 * skalaKartu) + 'px',
      );
      s.setProperty('--ct-y', (kaitan ? kaitan.dasar - panggung.top : L.atas * k) + f * 0.16 + 'px');
    } else {
      const skalaCt = Math.min(1.1, Math.max(0.62, (w - 16 - kait) / (360 - 63)));
      s.setProperty('--ct-skala', skalaCt);
      s.setProperty('--ct-x', kait - 63 * skalaCt + 'px');
    }
    s.setProperty('--ft-x', ox + 'px');
    s.setProperty('--ft-w', iw * k + 'px');
    const jari = ((L.x1 - L.x0) / 2) * k;
    s.setProperty(
      '--lengkung-klip',
      `inset(${L.y0 * k}px ${w - ox - L.x1 * k}px ${H.clientHeight - L.y1 * k}px ${ox + L.x0 * k}px round ${jari}px ${jari}px 0 0)`,
    );
    // kotak foto (kepala sampai dasar lengkungan) untuk kotak seleksi dan penghapus
    const atasFoto = (hp ? L.atas : 98) * k,
      foto = {
        x: ox + L.x0 * k,
        y: atasFoto,
        w: (L.x1 - L.x0) * k,
        h: Math.min(L.y1 * k, H.clientHeight - 6) - atasFoto,
      };
    foto.kepala = L.kepala.map((x) => ox + x * k);
    foto.lengkung = L.y0 * k; // tinggi puncak lengkungan
    return { ox, foto };
  };
  const pasang = () => {
    const hp = modeHp(),
      iw = hp ? 800 : 1400,
      ih = hp ? 1422 : 788,
      w = H.clientWidth,
      h = H.clientHeight,
      k = skala(hp, w, h),
      { ox, foto } = tataNama(hp, w, k, iw);
    H.querySelector('.orn')?.remove();
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    e.setAttribute('class', 'orn');
    e.setAttribute('viewBox', `0 0 ${iw} ${ih}`);
    e.style.cssText = `left:${ox}px;width:${iw * k}px;height:${ih * k}px`;
    const bt = (u) =>
        `<path d="M0-${u}Q${u * 0.15}-${u * 0.15} ${u} 0Q${u * 0.15} ${u * 0.15} 0 ${u}Q-${u * 0.15} ${u * 0.15}-${u} 0Q-${u * 0.15}-${u * 0.15} 0-${u}Z"/>`,
      kn = Math.min(iw, (w - ox) / k),
      awal = Math.max(0, -ox / k),
      B = hp
        ? [['b', 712, 905, 26]] /* di atas lengkungan merah; kiri dan kanan kepala ditempati kartu dan map */
        : [
            [
              'b',
              kn - 46,
              w < 1240 ? 610 : 430,
              30,
            ] /* di layar yang lebih sempit turun, supaya tidak menabrak tombol */,
            ['b', Math.max(352, awal + 40), 392, 24],
            ['t', Math.min(1130, kn - 190), 92, 12.7],
            ['t', Math.max(96, awal + 34), 640, 12.7],
          ];
    const n = hp
        ? { x: 80, y: 1130, p: 25, r: 4.4, a: 3, b: 4 }
        : { x: Math.max(330, awal + 60), y: 580, p: 21.45, r: 3.5, a: 3, b: 6 },
      tt = [];
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) if (a < n.a && b < n.b) tt.push([n.x + a * n.p, n.y + b * n.p, a + b]);
    e.innerHTML =
      `<path class="alir"/><path class="lk"/><g class="ttk">${tt.map((q) => `<circle style="--i:${q[2] * 2}" cx="${q[0]}" cy="${q[1]}" r="${n.r}"/>`).join('')}</g>` +
      B.map(
        (q) =>
          `<g class="o" transform="translate(${q[1]} ${q[2]})">${q[0] === 'b' ? bt(q[3]) : `<circle r="${q[3]}"/>`}</g>`,
      ).join('');
    H.querySelector('.build').before(e);
    hero.G = {
      hp,
      w,
      k,
      ox,
      foto,
      e,
      tr: n.r,
      tt,
      tk: [...e.querySelectorAll('g:not(.o) circle')],
      lk: e.querySelector('.lk'),
      al: e.querySelector('.alir'),
      sl: hp ? { x: 51, y: 1060, j: 150 } : { x: 414, y: 545, j: 145 },
      b: 0,
      vb: 0,
      tarik: null,
      o: [...e.querySelectorAll('.o')].map((g, i) => ({
        g,
        jenis: B[i][0],
        hx: B[i][1],
        hy: B[i][2],
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        a: 0,
        va: 0,
        s: 1,
        f: i * 1.7,
        pegang: null,
      })),
    };
    garisAtas();
  };
  const layar = (x, y) => [hero.G.ox + x * hero.G.k, y * hero.G.k],
    gambar = (x, y) => [(x - hero.G.ox) / hero.G.k, y / hero.G.k];
  // bilah alamat di HP sering mengubah tinggi layar: cukup hitung ulang skalanya, tanpa mengulang apa pun
  const ubahSkala = () => {
    const h = H.clientHeight,
      iw = hero.G.hp ? 800 : 1400,
      ih = hero.G.hp ? 1422 : 788;
    hero.G.k = skala(hero.G.hp, hero.G.w, h);
    Object.assign(hero.G, tataNama(hero.G.hp, hero.G.w, hero.G.k, iw));
    hero.G.e.style.cssText = `left:${hero.G.ox}px;width:${iw * hero.G.k}px;height:${ih * hero.G.k}px`;
    garisAtas();
  };
  // ruang di belakang navbar tidak punya gambar, jadi garis kotak-kotaknya diteruskan dengan CSS
  const garisAtas = () => {
    const q = (hero.G.hp ? 89.5 : 54.55) * hero.G.k;
    H.style.setProperty('--kotak', q + 'px');
    H.style.setProperty('--gx', hero.G.ox + (hero.G.hp ? 9 : 45.4) * hero.G.k + 'px');
    H.style.setProperty('--gy', (hero.G.hp ? 43 : 12) * hero.G.k + H.offsetTop + 'px');
  };
  let gerak = 0;
  const diamkan = () => {
    gerak++;
    if (!hero.G) return;
    hero.G.tarik = null;
    hero.G.b = hero.G.vb = 0;
    hero.G.lk.setAttribute('d', '');
    hero.G.al.setAttribute('d', '');
    hero.G.tk.forEach((e) => e.setAttribute('r', hero.G.tr));
    hero.G.o.forEach((q) => {
      Object.assign(q, { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, s: 1, pegang: null });
      q.letak = '';
      q.g.setAttribute('transform', `translate(${q.hx} ${q.hy})`);
    });
  };
  // jalur aliran data mengikuti garis kotak-kotak di kiri dan kanan lengkungan
  const RUTE = [
    () => [
      [0, 339.3],
      [154.5, 339.3],
      [154.5, 448.4],
      [318, 448.4],
      [318, 788],
    ],
    () => [
      [1400, 612],
      [1136.4, 612],
      [1136.4, 721.5],
      [972.8, 721.5],
      [972.8, 788],
    ],
    () => [
      [1400, 339.3],
      [1300, 339.3],
      [1300, 448.4],
      [1400, 448.4],
    ],
  ];
  const hidupkan = () => {
    const me = ++gerak;
    let t0 = performance.now(),
      t = t0,
      rute = 0,
      alirT = 1.2,
      pj = 0;
    const f = (n) => {
      if (me !== gerak) return;
      const d = Math.min(0.033, Math.max(0, (n - t) / 1000));
      t = n;
      const T = (n - t0) / 1000,
        am = hero.G.hp ? 0 : Math.min(1, T / 1.5); // di HP ornamennya diam sampai disentuh
      for (const q of hero.G.o) {
        if (q.pegang) {
          q.x = q.pegang[0] - q.hx;
          q.y = q.pegang[1] - q.hy;
          q.vx = q.vy = 0;
        } else {
          q.vx += (-46 * q.x - 4.2 * q.vx) * d;
          q.vy += (-46 * q.y - 4.2 * q.vy) * d;
          q.x += q.vx * d;
          q.y += q.vy * d;
        }
        if (q.putar == null) {
          q.va += ((q.jenis === 'b' && !hero.G.hp ? 16 : 0) - q.va) * Math.min(1, d * 1.1);
          q.a += q.va * d;
        } else {
          q.a = q.putar;
          q.va = 0;
        }
        const s = q.jenis === 'b' ? 1 + Math.sin(T * 1.9 + q.f) * 0.1 * am : 1,
          by = q.pegang ? 0 : Math.sin(T * 1.3 + q.f) * (q.jenis === 'b' ? 4 : 9) * am,
          bx = q.pegang ? 0 : Math.cos(T * 0.9 + q.f) * 3 * am;
        const letak = `translate(${(q.hx + q.x + bx).toFixed(2)} ${(q.hy + q.y + by).toFixed(2)}) rotate(${q.a.toFixed(1)}) scale(${s.toFixed(3)})`;
        if (letak !== q.letak) q.g.setAttribute('transform', (q.letak = letak));
      }
      // tepi kiri lengkungan merah: ditarik lalu membal
      if (hero.G.tarik != null) {
        hero.G.b = hero.G.tarik;
        hero.G.vb = 0;
      } else {
        hero.G.vb += (-520 * hero.G.b - 7 * hero.G.vb) * d;
        hero.G.b += hero.G.vb * d;
      }
      const { y, j } = hero.G.sl,
        b = Math.max(-38, hero.G.b),
        x = hero.G.sl.x - (b < 0 ? 4 : 0);
      if (Math.abs(b) > 0.3) {
        hero.G.lk.setAttribute(
          'd',
          `M${x + 1} ${y - j}C${x + 1} ${y - j * 0.45} ${hero.G.sl.x - b} ${y - j * 0.4} ${hero.G.sl.x - b} ${y}C${hero.G.sl.x - b} ${y + j * 0.4} ${x + 1} ${y + j * 0.45} ${x + 1} ${y + j}Z`,
        );
        hero.G.lk.setAttribute('fill', b > 0 ? '#dc2626' : '#fff');
      } else if (hero.G.lk.getAttribute('d')) hero.G.lk.setAttribute('d', '');
      // gelombang di kumpulan titik hitam, tiap 5 detik
      const c = (T % 5) * 11 - 3;
      if (c < 20 && !hero.G.hp)
        hero.G.tk.forEach((e, i) => {
          const z = hero.G.tt[i][2] - c;
          e.setAttribute('r', (hero.G.tr * (1 + 0.75 * Math.exp((-z * z) / 3))).toFixed(2));
        });
      // aliran data kecil di garis kotak-kotak, hanya di laptop
      if (!hero.G.hp) {
        alirT -= d;
        if (alirT <= 0 && !pj) {
          const p = RUTE[rute++ % 3]();
          hero.G.al.setAttribute('d', 'M' + p.map((q) => q.join(' ')).join('L'));
          pj = hero.G.al.getTotalLength();
          hero.G.al.style.strokeDasharray = `70 ${pj + 80}`;
          alirT = 0;
        }
        if (pj) {
          const u = -alirT * 300;
          hero.G.al.style.strokeDashoffset = 70 - u;
          if (u > pj + 70) {
            hero.G.al.setAttribute('d', '');
            pj = 0;
            alirT = 2.5;
          }
        }
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const pos = (q) => layar(q.hx + q.x, q.hy + q.y),
    pegang = (q, o, dx, dy) => {
      q.pegang = gambar(o.x + dx, o.y + dy);
    };
  // kursor pengunjung juga bisa mendorong ornamen
  let mx, my;
  const dorong = (e) => {
    if (!hero.ornamenJalan || !hero.G) return;
    const r = H.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top,
      dx = mx == null ? 0 : x - mx,
      dy = my == null ? 0 : y - my,
      ketuk = e.type === 'pointerdown';
    mx = x;
    my = y;
    for (const q of hero.G.o) {
      if (q.pegang || q.putar != null) continue;
      const [a, b] = pos(q),
        z = Math.hypot(a - x, b - y);
      if (z > (ketuk ? 44 : 38)) continue;
      const l = z || 1,
        g = ketuk ? 260 : Math.min(200, 60 + Math.hypot(dx, dy) * 7);
      q.vx += ((a - x) / l) * g * 0.5 + dx * 4;
      q.vy += ((b - y) / l) * g * 0.5 + dy * 4;
      const c = Math.hypot(q.vx, q.vy);
      if (c > 420) {
        q.vx *= 420 / c;
        q.vy *= 420 / c;
      }
      if (q.jenis === 'b') q.va = Math.min(1100, q.va + (ketuk ? 700 : 140));
    }
    const [lx, ly] = layar(hero.G.sl.x, hero.G.sl.y);
    if (
      hero.G.tarik == null &&
      Math.abs(x - lx) < (ketuk ? 24 : 12) &&
      Math.abs(y - ly) < hero.G.sl.j * hero.G.k * 0.7 &&
      Math.abs(hero.G.b) < 6
    )
      hero.G.vb += ketuk ? 420 : Math.max(-260, Math.min(260, -dx * 40));
  };
  const lupakanPointer = () => {
    mx = my = null;
  };
  return { pasang, ubahSkala, layar, gambar, hidupkan, diamkan, pos, pegang, dorong, lupakanPointer };
}
