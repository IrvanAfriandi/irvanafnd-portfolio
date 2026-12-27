// Intro: layar kanvas dengan nama yang menunggu diklik pengunjung. Kalau didiamkan, satu kursor datang mengkliknya seperti manusia. Lalu kursor-kursor pecah dari titik kliknya dan membangun hero: satu bagian, satu kursor.
import {
  CLAUDE,
  CODEX,
  IRVAN,
  JAVASCRIPT,
  LARAVEL,
  MYSQL,
  NAMA_HTML,
  PHP,
  POWER_BI,
  REACT,
  TAILWIND,
  acak,
  buatAlat,
  lamaKetik,
  luarLayar,
  modeHp,
  panah,
} from './alat';
import { bangunBilah } from './bangunBilah';
// Letak nama di layar pembuka (satu baris, di tengah) dibanding letaknya di hero.
// susun(0) = rapat satu baris, susun(1) = posisi hero: di kiri-kanan kepala pada laptop, dua baris di HP.
export const ukurJudul = (H, jd) => {
  const w = H.clientWidth,
    t = H.clientHeight,
    hp = modeHp(),
    [s1, s2] = jd.querySelectorAll('span'),
    lebarHuruf = (e) => {
      const q = document.createRange();
      q.selectNodeContents(e);
      return q.getBoundingClientRect().width;
    },
    lb = s1.offsetHeight,
    ax2 = lebarHuruf(s1) + lb * 0.2,
    dx = ax2 - (s2.offsetLeft - s1.offsetLeft),
    dy = s1.offsetTop - s2.offsetTop,
    nw = ax2 + lebarHuruf(s2),
    nh = lb,
    sk = (w * (hp ? 0.8 : 0.62)) / nw,
    tx = w / 2 - jd.offsetLeft - (nw * sk) / 2,
    ty = t * 0.44 - H.offsetTop * 0.5 - jd.offsetTop - nh * sk * 0.75,
    geserB = (e) => [dx * (1 - Math.max(0, (e - 0.15) / 0.85)), dy * (1 - Math.min(1, e * 1.7))],
    susun = (e) => {
      const [a, b] = geserB(e);
      s2.style.transform = e >= 1 ? 'none' : `translate(${a}px,${b}px)`;
    };
  return { lb, nw, nh, sk, tx, ty, geserB, susun };
};
/** Pegangan satu tombol hero (tombolnya diperkecil, jadi geserannya dihitung balik). ke(x, y) = geser sejauh itu dari tempatnya. */
export const pegangTombol = (H, e) => {
  e.style.transition = 'none';
  const kiri = (v) => ((e.style.translate = v), e.getBoundingClientRect().left),
    k = (kiri('100px 0') - kiri('0 0')) / 100 || 1,
    r = e.getBoundingClientRect(),
    b = H.getBoundingClientRect();
  return {
    x: r.left - b.left + r.width * 0.75,
    y: r.top - b.top + r.height * 0.8,
    ke: (x, y) => (e.style.translate = `${x / k}px ${y / k}px`),
  };
};
const SABAR = 5000; // ms menunggu pengunjung mengklik namanya, sebelum kursornya datang sendiri
// lanjut: diputar ulang setelah hero dibongkar, jadi nama sudah ada di tempatnya dan tidak perlu muncul lagi
export async function putarIntro(hero, me, selesai, lanjut) {
  const { H } = hero,
    AT = H.offsetTop; /* tinggi ruang untuk bilah di atas panggung */
  const { W, anim, buat, tangan } = buatAlat(H, () => me === hero.run);
  let diklik = false;
  const tamu = buatAlat(H, () => !diklik && me === hero.run); // kursor yang datang sendiri batal begitu pengunjung mengklik
  const w = H.clientWidth,
    t = H.clientHeight,
    hp = modeHp();
  // teks ditaruh persis di posisi nama pada hero, lalu digeser dan dibesarkan ke tengah untuk pembuka
  const nm = H.querySelector('.build .nm'),
    jd = buat('judul nm', `<b>${NAMA_HTML}</b><i>Portofolio</i>`);
  jd.style.cssText = `left:${nm.offsetLeft}px;top:${nm.offsetTop}px;margin:0`;
  const { lb, nw, nh, sk, tx, ty, geserB, susun } = ukurJudul(H, jd);
  jd.style.transform = `translate(${tx}px,${ty}px) scale(${sk})`;
  jd.lastChild.style.cssText = `top:${lb + 22 / sk}px;font-size:${Math.max(20, w * 0.03) / sk}px`;
  susun(0);
  const O = { x: nm.offsetLeft + tx, y: nm.offsetTop + ty },
    K = { x: O.x, y: O.y, w: nw * sk, h: nh * sk * 1.45 },
    dalam = (x, y) => x > K.x && x < K.x + K.w && y > K.y && y < K.y + K.h;
  // latar pembuka; kotak-kotaknya persis di posisi kotak-kotak gambar hero, jadi nyambung saat foto muncul
  const lt = buat('latar', '');
  H.prepend(lt);
  lt.style.top = `${-AT}px`;
  const ks0 = hero.G.k,
    kt0 = (hero.G.hp ? 89.5 : 54.55) * ks0,
    gx = hero.G.ox + (hero.G.hp ? 9 : 45.4) * ks0,
    gy = (hero.G.hp ? 43 : 12) * ks0 + AT,
    kotak2 = (c) =>
      `<div class="kk2" style="background:linear-gradient(90deg,${c} 1px,#0000 1px) ${gx}px 0/${kt0}px 100%,linear-gradient(${c} 1px,#0000 1px) 0 ${gy}px/100% ${kt0}px"></div>`;
  let jejak = () => {};
  {
    const bw = K.w + 12,
      bh = nh * sk + 12,
      x0 = K.x - 10,
      y0 = K.y - 4 + AT,
      no = (n, v) =>
        Array.from(
          { length: Math.floor(n / 100) },
          (_, i) => `<span style="${v}:${(i + 1) * 100}px">${(i + 1) * 100}</span>`,
        ).join('');
    lt.innerHTML =
      kotak2('#ececec') +
      `<div class="gd" style="left:0;right:0;top:${y0}px;border-top-width:1px"></div><div class="gd" style="left:0;right:0;top:${y0 + bh}px;border-top-width:1px"></div><div class="gd" style="top:0;bottom:0;left:${x0}px;border-left-width:1px"></div><div class="gd" style="top:0;bottom:0;left:${x0 + bw}px;border-left-width:1px"></div>
<div class="pl2" style="left:${x0}px;top:${y0}px;width:${bw}px;height:${bh}px">${[
        [0, 0],
        [50, 0],
        [100, 0],
        [0, 50],
        [100, 50],
        [0, 100],
        [50, 100],
        [100, 100],
      ]
        .map((q) => `<u style="left:${q[0]}%;top:${q[1]}%"></u>`)
        .join(
          '',
        )}<em>${Math.round(nw * sk)} × ${Math.round(nh * sk)}</em></div><div class="rl x">${no(w, 'left')}<q></q></div><div class="rl y">${no(t + AT, 'top')}<q></q></div>`;
    const [qx, qy] = lt.querySelectorAll('q');
    jejak = (o) => {
      qx.style.transform = `translateX(${o.x}px)`;
      qy.style.transform = `translateY(${o.y + AT}px)`;
    };
  }
  if (lanjut) {
    jd.style.transition = 'none';
    jd.classList.add('ada');
  }
  void lt.offsetWidth;
  lt.classList.add('ada');
  // kursor bergerak seperti tangan manusia lalu mengklik nama
  const klikOtomatis = async () => {
    // kursor: panah biasa, berubah jadi tangan saat di atas teks
    const ks = tamu.buat(
      'tikus',
      '<svg class="pn" viewBox="0 0 24 32"><path d="M2 1v24l6-5.600 4 9.600 4.400-1.900-4-9.300 8.600-.6z" fill="#111" stroke="#fff" stroke-width="1.700" stroke-linejoin="round"/></svg><svg class="tg" viewBox="0 0 28 32"><path d="M9.500 30c-1-3.500-6.500-8-7.600-11.300-.8-2.500 2-3.600 3.800-1.700l2.300 2.600V4.200c0-3 4.400-3 4.400 0v8.300c.3-2.400 4.300-2.200 4.300.4v.8c.5-2 4.100-1.700 4.100.6v1c.7-1.500 3.700-1.100 3.700 1.200 0 6-.6 9-2.200 13.500z" fill="#fff" stroke="#111" stroke-width="1.700" stroke-linejoin="round"/></svg>',
    );
    const ax = w * (hp ? 0.86 : 0.84),
      ay = t * (hp ? 0.86 : 0.84),
      m = tamu.tangan(
        ks,
        w + 30, // masuk dari tepi kanan layar
        ay + 40,
        (o) => {
          const d = dalam(o.x, o.y);
          ks.classList.toggle('di', d);
          jd.classList.toggle('di', d);
          jejak(o);
        },
        true,
      );
    await m.diam(60);
    ks.classList.add('ada');
    await m.diam(260);
    const sx = K.x + K.w * (hp ? 0.62 : 0.6) + acak(-12, 12),
      sy = K.y + K.h * 0.42 + acak(-4, 4);
    await m.ayunBebas(ax - w * 0.03, ay - t * 0.035, 420, 0.1);
    await m.diam(110); // ragu sebentar
    await m.ayunBebas(sx + w * 0.09, sy + t * 0.16, 430, -0.16); // ayunan utama, belum sampai
    await m.ayunBebas(K.x + K.w * (hp ? 0.4 : 0.42), Math.max(24, K.y - t * (hp ? 0.055 : 0.075)), 300, 0.12);
    await m.diam(150); // kelewat ke atas teks
    await m.ayunBebas(sx - K.w * 0.05, sy + K.h * 0.1, 300, -0.22);
    await m.diam(70); // balik
    await m.ayunBebas(sx, sy, 170, 0.1);
    await m.diam(170); // pas
    ks.classList.add('tekan');
    return { x: m.x, y: m.y };
  };
  // namanya menunggu diklik; kursor-kursor tim keluar dari titik kliknya
  const tungguKlik = () =>
    new Promise((ok) => {
      const tb = document.createElement('button'),
        letak = (e) => {
          const r = H.getBoundingClientRect();
          return { x: e.clientX - r.left, y: e.clientY - r.top };
        },
        ikut = (e) => jejak(letak(e));
      tb.type = 'button';
      tb.className = 'ketuk';
      tb.setAttribute('aria-label', 'Irvan Afriandi. Hit my Name');
      tb.style.cssText = `left:${K.x - 10}px;top:${K.y - 10}px;width:${K.w + 20}px;height:${K.h + 20}px`;
      tb.innerHTML = '<span>Hit my Name</span>';
      H.append(tb);
      H.classList.add('tunggu-klik');
      H.addEventListener('pointermove', ikut, { passive: true });
      tb.addEventListener('pointerenter', () => jd.classList.add('di'));
      tb.addEventListener('pointerleave', () => jd.classList.remove('di'));
      const klik = (p) => {
        if (diklik) return;
        diklik = true;
        removeEventListener('keydown', enter);
        H.removeEventListener('pointermove', ikut);
        H.classList.remove('tunggu-klik');
        tb.remove();
        jd.classList.add('di', 'tekan');
        setTimeout(() => {
          jd.classList.remove('tekan');
          H.querySelector('.tikus')?.remove();
          ok([p.x, p.y]);
        }, 95);
      };
      // lewat keyboard tidak ada titik klik, jadi dipakai tengah nama
      const tengah = { x: K.x + K.w / 2, y: K.y + K.h * 0.42 },
        enter = (e) => {
          if (e.key === 'Enter' && document.activeElement === document.body) klik(tengah);
        };
      tb.addEventListener('click', (e) => klik(e.detail ? letak(e) : tengah));
      addEventListener('keydown', enter);
      if (lanjut) tb.focus({ preventScroll: true });
      tamu
        .W(SABAR)
        .then(klikOtomatis)
        .then(klik)
        .catch((e) => {
          if (me !== hero.run) removeEventListener('keydown', enter);
          if (e !== 'stop') console.error(e);
        });
    });
  try {
    if (!lanjut) {
      await W(60);
      jd.classList.add('ada');
      await W(450);
    }
    const [cx, cy] = await tungguKlik();
    if (me !== hero.run) return;
    // kursor yang mengklik mendapat label Irvan, kursor lain pecah dari titik klik
    lt.classList.add('lepas');
    const label = (n, bg, f) => tangan(buat('cur baru', panah(n, bg, f)), cx, cy);
    const [re, pr, cl, cx2, ir] = [REACT, POWER_BI, CLAUDE, CODEX, IRVAN].map((q) => label(...q)),
      G = hero.G,
      titikHitam = H.querySelector('.orn .ttk'),
      ornamen = [
        ...G.o.map((q) => ({ e: q.g, x: q.hx, y: q.hy })),
        { e: titikHitam, x: G.tt[0][0], y: G.tt[0][1], sampai: G.tt[G.tt.length - 1] },
      ].map((q, i) => ({ ...q, o: label(...[LARAVEL, PHP, JAVASCRIPT, TAILWIND, MYSQL][i % 5]) }));
    void H.offsetWidth;
    H.querySelectorAll('.cur').forEach((e) => e.classList.remove('baru'));
    const F = { ...hero.G.foto };
    F.h = Math.min(F.h, t - 10 - F.y);
    const kotak = (e) => ({ x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }),
      klip = (q, v) => H.querySelector(q).style.setProperty('clip-path', v, 'important');
    const klik = async (o) => {
      o.el.classList.add('klik');
      await o.diam(80);
      o.el.classList.remove('klik');
    };
    // ambil satu tombol dari luar layar (samping di HP; bawah atau kanan di laptop), bawa ke tempatnya, lalu lepas
    const seret = async (o, e, i) => {
      const p = pegangTombol(H, e),
        r = e.getBoundingClientRect(),
        ikut = () => p.ke(o.x - p.x, o.y - p.y),
        [dx, dy] = hp
          ? [i ? w - r.left + 30 : -r.right - 30, 40]
          : i
            ? [w - r.left + 30, -50]
            : [70, innerHeight - r.top + 30];
      await o.ayun(p.x + dx, p.y + dy, 0.12);
      ikut();
      e.style.opacity = 1;
      e.classList.add('seret');
      await o.ayun(p.x, p.y, -0.1, ikut);
      await klik(o);
      e.style.translate = '';
      e.classList.remove('seret');
    };
    // semuanya bekerja bersamaan; yang selesai langsung pergi lewat tepi layar terdekat
    const tunggu = (o, x, y) => o.ayun(x, y, acak(-0.2, 0.2)),
      copot = (o) => o.el.remove(),
      pergi = async (o) => {
        await o.diam(acak(120, 320));
        await o.ayun(...luarLayar(H, o.ax, o.ay, 90), 0.14);
        copot(o);
      };
    // profesi: tarik kotak teksnya dulu, lalu ketik dengan garis tegak di ujung hurufnya
    const tulisProfesi = async (o) => {
      const ro = H.querySelector('.build .ro'),
        z = kotak(ro),
        [x, y, l, g] = [z.x - 8, z.y - 4, z.w + 16, z.h + 8];
      await o.ayun(x, y, 0.1);
      const s = buat('sel', '<i class="karet"></i>'),
        ketikan = s.firstChild,
        tarik = () =>
          (s.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, o.x - x)}px;height:${Math.max(0, o.y - y)}px`);
      tarik();
      await o.ayun(x + l, y + g, 0.04, tarik);
      ro.style.clipPath = 'inset(0 100% 0 0)';
      ro.classList.add('ada');
      const n = ro.textContent.trim().length;
      await o.ayun(x + l + 8, y + g + 6);
      const ketik = (q) => {
        const i = Math.round(q * n);
        ro.style.clipPath = `inset(0 ${100 - (i / n) * 100}% 0 0)`;
        ketikan.style.left = `${8 + (z.w * i) / n}px`;
      };
      await anim(lamaKetik(n), ketik, true);
      ro.style.removeProperty('clip-path');
      s.remove();
    };
    let fotoJadi;
    const foto = new Promise((ok) => (fotoJadi = ok));
    await Promise.all([
      // bilah atas dipasang terakhir, selagi Irvan mundur melihat hasilnya
      foto.then(() => bangunBilah(() => me === hero.run)),
      (async () => {
        const [d0, d1] = geserB(0),
          rx = (cx - O.x) / sk - d0,
          ry = (cy - O.y) / sk - d1,
          ex = nm.offsetLeft + rx,
          ey = nm.offsetTop + ry;
        let selesaiGeser = false;
        const ikut = (e) => {
          const q = selesaiGeser ? 1 : e,
            z = sk + (1 - sk) * q,
            [a, b] = geserB(q);
          susun(q);
          jd.style.transform = `translate(${re.x - nm.offsetLeft - (rx + a) * z}px,${re.y - nm.offsetTop - (ry + b) * z}px) scale(${z})`;
        };
        jd.classList.add('buka', 'seret');
        await re.ayun(ex - (hp ? 0 : w * 0.012), ey - t * 0.018, 0.08, ikut, 1.4);
        selesaiGeser = true;
        await re.diam(110, ikut);
        await re.ayun(ex, ey, 0.1, ikut);
        jd.style.transform = 'none';
        jd.classList.remove('seret');
        H.classList.add('nama-jadi');
        /* pergi melesat keluar layar */ await re.ayun(re.ax + 20, re.ay + 14, 0.1);
        await re.ayun(hp ? -120 : w * 0.2, hp ? t * 0.22 : -70 - AT, 0.16);
        copot(re);
      })(),
      // profesinya diketik kursor lain
      (async () => {
        await tunggu(pr, w * (hp ? 0.3 : 0.12), t * (hp ? 0.3 : 0.75));
        await pr.diam(120);
        await tulisProfesi(pr);
        await pergi(pr);
      })(),
      // tiap ornamen dipasang kursornya sendiri
      ...ornamen.map(async ({ e, x, y, sampai, o }, i) => {
        const [a, b] = [G.ox + x * G.k, y * G.k];
        await tunggu(o, cx + (a - cx) * 0.55, cy + (b - cy) * 0.55 + acak(-40, 40));
        await o.diam([240, 620, 90, 460, 760][i % 5]);
        await o.ayun(a + 5, b + 5, acak(-0.18, 0.18));
        await klik(o);
        e.classList.add('on');
        if (sampai) await o.ayun(G.ox + sampai[0] * G.k + 5, sampai[1] * G.k + 5, 0.05);
        await pergi(o);
      }),
      // kartu About Me dan map My Projects dibawa dua kursor yang berbeda
      ...[cl, cx2].map(async (o, i) => {
        await o.diam(i * 220);
        await seret(o, H.querySelectorAll('.build .ct > *')[i], i);
        await pergi(o);
      }),
      (async () => {
        const X = F.x + F.w - (hp ? 64 : 26),
          ya = F.y + 6,
          yb = F.y + F.h - 24;
        await ir.ayun(F.x - 6, F.y - 12, -0.12);
        await ir.diam(420);
        await ir.ayun(F.x, F.y);
        const kk = buat('sel', '');
        kk.style.left = F.x + 'px';
        kk.style.top = F.y + 'px';
        const uk = () => {
          kk.style.width = Math.max(0, ir.x - F.x) + 'px';
          kk.style.height = Math.max(0, ir.y - F.y) + 'px';
        };
        uk();
        await ir.ayun(F.x + F.w, F.y + F.h, 0.06, uk);
        kk.style.width = F.w + 'px';
        kk.style.height = F.h + 'px';
        // menggosok seperti mewarnai: sketsa naik, warna turun, foto naik
        const p = () => Math.min(1, Math.max(0, (ir.y - ya) / (yb - ya))) * 100;
        ir.ax = X;
        await ir.diam(120);
        await ir.ayun(X, ya, 0.05, () => klip('.lay.sk', `inset(${p()}% 0 0 0)`));
        klip('.lay.sk', 'inset(0)');
        await ir.ayun(X - w * 0.02, yb, -0.05, () => klip('.lay.dt', `inset(0 0 ${100 - p()}% 0)`));
        klip('.lay.dt', 'inset(0)');
        await ir.ayun(X, ya, 0.05, () => klip('.lay.asli', `inset(${p()}% 0 0 0)`));
        klip('.lay.asli', 'inset(0)');
        kk.style.opacity = 0;
        fotoJadi();
        /* mundur sebentar untuk melihat hasilnya, lalu pergi paling akhir */ await ir.ayun(
          X - w * 0.03,
          ya + t * 0.09,
          0.2,
        );
        await ir.diam(330);
        await ir.ayun(w + 50, t * 0.3, -0.16);
        copot(ir);
      })(),
    ]);
    selesai();
  } catch (e) {
    if (e !== 'stop') {
      console.error(e);
      if (me === hero.run) selesai();
    }
  }
}
