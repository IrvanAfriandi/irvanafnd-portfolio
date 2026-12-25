// Coretan spidol: menggambar kumis dan kawan-kawan di atas foto, dan menggambar skill di area kosong hero.
// File foto tidak pernah diubah, semua coretan adalah garis SVG di lapisan terpisah.
import { REACT, LARAVEL, POWER_BI, IRVAN, BOOTSTRAP, HTML5, acak } from './alat';
import { SKILL, URUTAN_SKILL } from './ikonSkill';
const CORET = {
  kumis: [
    '#141414',
    19,
    [
      'M520 566C492 536 440 540 414 574C398 598 366 590 370 556',
      'M520 566C548 536 590 528 612 552C626 568 652 556 646 528',
    ],
  ],
  kacamata: [
    '#141414',
    12,
    [
      'M437 470C436 512 408 535 374 534C338 533 314 506 315 471C316 436 342 412 376 412C412 412 438 436 437 470',
      'M646 428C646 466 620 488 588 488C554 488 530 464 530 430C530 396 554 374 588 374C622 374 646 396 646 428',
      'M437 462C458 440 508 432 531 432',
      'M315 466L232 474',
      'M646 424L708 408',
    ],
  ],
  mahkota: [
    '#dc2626',
    15,
    [
      'M302 122L262 -34L350 40L414 -70L486 26L586 -52L572 92C490 62 392 74 302 122Z',
      'M318 84C400 44 488 36 570 58',
    ],
    '#fff',
  ],
  // mata kartun untuk foto versi sketsa
  mata: [
    '#141414',
    12,
    [
      'M430 470C430 505 406 524 376 524C344 524 322 502 322 472C322 440 346 418 376 418C408 418 430 440 430 470',
      'M642 428C642 462 618 480 588 480C558 480 534 460 534 430C534 398 558 376 588 376C620 376 642 398 642 428',
      'M392 474C392 484 386 488 378 488C370 488 364 482 364 474C364 466 370 460 378 460C386 460 392 466 392 474Z',
      'M604 432C604 442 598 446 590 446C582 446 576 440 576 432C576 424 582 418 590 418C598 418 604 424 604 432Z',
    ],
    '#fff',
  ],
  kucing: [
    '#141414',
    13,
    [
      'M176 218C160 130 176 60 206 4C256 34 296 76 318 118',
      'M520 92C552 40 602 4 660 -14C682 50 690 130 680 208',
      'M392 574L236 548',
      'M394 602L238 616',
      'M640 542L772 494',
      'M644 570L776 556',
    ],
  ],
};
export function buatCoretan(hero) {
  const { H, NM, BT, layar, gambar, kt, tamu } = hero;
  let nomor = 0;
  const siapkan = (nama) => {
    const [warna, tebal, dd, isi] = CORET[nama],
      id = 'hps' + ++nomor,
      g = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
      m = hero.G.hp ? [0.4076, 241.5, 427.6] : [0.25, 528, 80];
    g.setAttribute('class', nama === 'skill' ? 'cr' : 'cr muka');
    g.setAttribute('transform', `translate(${m[1]} ${m[2]}) scale(${m[0]})`);
    g.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-900" y="-250" width="5000" height="1400"><rect x="-900" y="-250" width="5000" height="1400" fill="#fff"/><path d="" fill="none" stroke="#000" stroke-width="120" stroke-linecap="round" stroke-linejoin="round"/></mask><g mask="url(#${id})">${dd.map((d) => `<path class="gr" d="${d}" fill="${isi || 'none'}" fill-opacity="0" stroke="${warna}" stroke-width="${tebal}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
    hero.G.e.append(g);
    const p = [...g.querySelectorAll('.gr')],
      L = p.map((e) => e.getTotalLength());
    p.forEach((e, i) => {
      e.style.strokeDasharray = `0 ${L[i] + 40}`;
      e.style.visibility = 'hidden';
    });
    return { g, p, L, isi, hapus: g.querySelector('mask path'), m, muka: nama !== 'skill' };
  };
  // c.m = [skala, x, y], c.r = kemiringan (radian, hanya dipakai gambar skill)
  const putar = (x, y, r = 0) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
  const diLayar = (c, x, y) => {
    const [a, b] = putar(x, y, c.r);
    const [u, v] = layar(c.m[1] + a * c.m[0], c.m[2] + b * c.m[0]),
      [gx, gy] = c.muka ? hero.geser : [0, 0]; // coretan di wajah ikut bergeser bersama fotonya
    return [u + gx, v + gy];
  };
  const dariLayar = (c, x, y) => {
    const [gx, gy] = c.muka ? hero.geser : [0, 0],
      [a, b] = gambar(x - gx, y - gy);
    return putar((a - c.m[1]) / c.m[0], (b - c.m[2]) / c.m[0], -(c.r || 0));
  };
  const gambari = async (A, c, o, ms, pindah = 170, min = 130) => {
    const T = c.L.reduce((a, b) => a + b, 0);
    for (let i = 0; i < c.p.length; i++) {
      const e = c.p[i],
        L = c.L[i],
        a = e.getPointAtLength(0);
      await o.ayun(...diLayar(c, a.x, a.y), i ? pindah : 620, 0.12);
      e.style.visibility = '';
      await A.anim(Math.max(min, (ms * L) / T), (q) => {
        const z = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2,
          b = e.getPointAtLength(L * z),
          [x, y] = diLayar(c, b.x, b.y);
        e.style.strokeDasharray = `${L * z} ${L + 40}`;
        o.taruh(x, y, 0.25);
        o.ax = x;
        o.ay = y;
      });
      e.style.strokeDasharray = 'none';
      if (c.isi) e.style.fillOpacity = 1;
    }
  };
  // penghapus: menggosok bolak-balik mengikuti kursor sampai coretannya habis
  const gosok = async (A, cs, o, ms = 0, lebar = 84) => {
    const k = cs.map((c) => {
        const b = c.g.querySelector('g').getBBox(),
          p = [0, 1, 2, 3].map((i) => diLayar(c, b.x + b.width * (i % 2), b.y + b.height * (i >> 1))),
          X = p.map((q) => q[0]),
          Y = p.map((q) => q[1]);
        return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
      }),
      z = cs[0].m[0] * hero.G.k,
      x0 = Math.min(...k.map((b) => b[0])) - 10 * z,
      x1 = Math.max(...k.map((b) => b[2])) + 10 * z,
      y0 = Math.min(...k.map((b) => b[1])),
      y1 = Math.max(...k.map((b) => b[3])),
      n = Math.max(2, Math.ceil((y1 - y0) / (lebar * z))),
      d = cs.map(() => []);
    const catat = () => {
      cs.forEach((c, i) => {
        const [x, y] = dariLayar(c, o.x, o.y);
        d[i].push(`${x.toFixed(0)} ${y.toFixed(0)}`);
        c.hapus.setAttribute('d', 'M' + d[i].join('L'));
      });
    };
    for (let i = 0; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / n;
      await o.ayun(
        i % 2 ? x0 : x1,
        y,
        i
          ? ms || Math.max(150, ((x1 - x0) / z) * 0.42)
          : Math.max(430, Math.hypot(o.ax - x1, o.ay - y) * 1.1),
        0.03,
        i ? catat : null,
      );
      if (!i) catat();
    }
    cs.forEach((q) => q.g.remove());
  };
  const terpakai = new Set(); // tempat yang sedang ditempati gambar skill, juga oleh kejadian lain yang berjalan bersamaan
  let keSkill = 0,
    bekas = []; // titik yang dipakai putaran sebelumnya, supaya tempatnya terasa berpindah-pindah
  const FONT = 'Manrope,sans-serif',
    kuas = document.createElement('canvas').getContext('2d');
  // Kotak-kotak yang tidak boleh ditimpa, diukur dari letak isi hero yang sebenarnya.
  // Panggung hero dimulai di bawah navbar, jadi navbar tidak mungkin kena.
  const halangan = () => {
    const F = hero.G.foto,
      // nama, profesi, dan tombol memakai letak aslinya, karena bisa sedang diusili kursor lain
      k = [...hero.tetap, kt(H.querySelector('.orn .ttk'))],
      sudut = H.querySelectorAll('.ulang:not([hidden]), .hid:not([hidden])');
    sudut.forEach((e) => k.push(kt(e)));
    hero.G.o.forEach((q) => {
      const [x, y] = hero.pos(q);
      k.push({ x: x - 34, y: y - 34, w: 68, h: 68 });
    });
    k.push({ x: F.kepala[0], y: F.y, w: F.kepala[1] - F.kepala[0], h: F.h });
    return k;
  };
  const kenaLengkung = (q) => {
    const F = hero.G.foto,
      R = F.w / 2,
      x = Math.max(q.x, Math.min(F.x + R, q.x + q.w)), // titik terdekat ke sumbu tengah lengkungan
      y = q.y + q.h;
    if (q.x + q.w < F.x || q.x > F.x + F.w || y < F.lengkung) return false;
    return y > F.lengkung + R || Math.hypot(x - F.x - R, y - F.lengkung - R) < R + 8;
  };
  // pilih tempat kosong secara acak, dengan ukuran, susunan, dan kemiringan yang berbeda-beda
  const cariTempat = (nama) => {
    const w = H.clientWidth,
      t = H.clientHeight,
      hp = hero.G.hp,
      larang = [...halangan(), ...terpakai],
      jauh = [...terpakai, ...bekas],
      calon = [];
    for (let i = 0; i < 700 && calon.length < 14; i++) {
      const susut = 1 - (i / 700) * 0.4, // makin lama mencari, makin kecil gambarnya
        s = (hp ? acak(44, 60) : acak(70, 118)) * susut,
        fs = Math.max(hp ? 12 : 16, (hp ? 14 : acak(18, 24)) * susut);
      kuas.font = `800 ${fs}px ${FONT}`;
      const tw = kuas.measureText(nama).width + fs * 1.1,
        th = fs * 1.75,
        samping = Math.random() < 0.4,
        lebar = samping ? s + 12 + tw : Math.max(s, tw),
        tinggi = samping ? s : s + 10 + th,
        tepi = hp ? 8 : 18;
      if (lebar > w - tepi * 2 || tinggi > t - tepi * 2) continue;
      const q = { x: acak(tepi, w - tepi - lebar), y: acak(tepi, t - tepi - tinggi), w: lebar, h: tinggi },
        m = hp ? 5 : 14;
      if (
        larang.some(
          (k) => q.x < k.x + k.w + m && q.x + q.w > k.x - m && q.y < k.y + k.h + m && q.y + q.h > k.y - m,
        )
      )
        continue;
      if (kenaLengkung({ x: q.x - m, y: q.y - m, w: q.w + 2 * m, h: q.h + 2 * m })) continue;
      const dekat = Math.min(
        w,
        ...jauh.map((k) => Math.hypot(k.x + k.w / 2 - q.x - q.w / 2, k.y + k.h / 2 - q.y - q.h / 2)),
      );
      calon.push({ ...q, s, fs, tw, th, samping, nilai: dekat * acak(0.6, 1) });
    }
    return calon.sort((a, b) => b.nilai - a.nilai)[0];
  };
  const siapSkill = (nama, q) => {
    CORET.skill = ['#dc2626', 21, SKILL[nama].map((d) => d.replace(/-?[\d.]+/g, (v) => (v * 4).toFixed(0)))];
    const c = siapkan('skill'),
      u = q.s / 400,
      cx = q.w / 2 / u,
      cy = q.h / 2 / u,
      ix = q.samping ? 0 : cx - 200,
      r = (c.r = (acak(-7, 7) * Math.PI) / 180),
      // berputar pada titik tengahnya; titik nol ada di pojok kiri atas ikon
      [gx, gy] = putar(ix - cx, -cy, r),
      m = (c.m = [u / hero.G.k, ...gambar(q.x + q.w / 2 + gx * u, q.y + q.h / 2 + gy * u)]);
    c.ikon = [ix + 200, 200];
    c.g.setAttribute('transform', `translate(${m[1]} ${m[2]}) rotate(${(r * 180) / Math.PI}) scale(${m[0]})`);
    c.hapus.setAttribute('stroke-width', 230);
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
      T = (c.teks = {
        x: q.samping ? 400 + 12 / u : 200 - q.tw / 2 / u,
        y: q.samping ? 200 - q.th / 2 / u : 400 + 10 / u,
        w: q.tw / u,
        h: q.th / u,
        fs: q.fs / u,
        px: 1 / u,
      });
    e.setAttribute('class', 'kt-teks');
    e.innerHTML =
      `<rect class="bk-t" x="${T.x}" y="${T.y}" fill="#dc26260d" stroke="#dc2626" stroke-width="${1.5 * T.px}"/>` +
      '<g class="pg-t"></g>' +
      `<text x="${T.x + T.fs * 0.5}" y="${T.y + T.h * 0.68}" font-family="${FONT}" font-weight="800" font-size="${T.fs}" fill="#1d252c"></text>` +
      `<path class="kr-t" stroke="#dc2626" stroke-width="${2 * T.px}"/>`;
    e.style.visibility = 'hidden';
    c.g.querySelector('g').append(e);
    T.el = e;
    return c;
  };
  // seperti alat teks di aplikasi desain: tarik kotaknya dulu, lalu ketik hurufnya satu per satu
  const ketikNama = async (A, c, o, nama) => {
    const T = c.teks,
      q = (s) => T.el.querySelector(s),
      kotak = q('.bk-t'),
      teks = q('text'),
      karet = q('.kr-t');
    await o.ayun(...diLayar(c, T.x, T.y), 420, 0.12);
    await o.klik();
    T.el.style.visibility = '';
    const tarik = () => {
      const [x, y] = dariLayar(c, o.x, o.y);
      kotak.setAttribute('width', Math.max(0, x - T.x));
      kotak.setAttribute('height', Math.max(0, y - T.y));
    };
    tarik();
    await o.ayun(...diLayar(c, T.x + T.w, T.y + T.h), 520, 0.03, tarik);
    const g = 3.2 * T.px;
    q('.pg-t').innerHTML = [0, 1, 2, 3]
      .map(
        (i) =>
          `<rect x="${T.x + T.w * (i % 2) - g}" y="${T.y + T.h * (i >> 1) - g}" width="${2 * g}" height="${2 * g}" fill="#fff" stroke="#dc2626" stroke-width="${1.5 * T.px}"/>`,
      )
      .join('');
    const letakKaret = () => {
      const x = T.x + T.fs * 0.5 + (teks.textContent ? teks.getComputedTextLength() : 0) + T.fs * 0.08;
      karet.setAttribute('d', `M${x} ${T.y + T.h * 0.2}V${T.y + T.h * 0.8}`);
    };
    letakKaret();
    // kursornya minggir sedikit supaya hurufnya terlihat
    await o.ayun(...diLayar(c, T.x + T.w + 10 * T.px, T.y + T.h + 10 * T.px), 260);
    for (let i = 1; i <= nama.length; i++) {
      teks.textContent = nama.slice(0, i);
      letakKaret();
      await A.W(acak(65, 130));
    }
    await A.W(380);
    [kotak, karet, q('.pg-t')].forEach((e) => e.remove());
  };
  const corSkill = async (A) => {
    const w = H.clientWidth,
      t = H.clientHeight,
      dapat = [];
    for (let i = 0; i < (hero.G.hp ? 1 : 2); i++) {
      const nama = URUTAN_SKILL[keSkill % URUTAN_SKILL.length],
        q = cariTempat(nama);
      if (!q) break;
      dapat.push(Object.assign(q, { nama }));
      terpakai.add(q);
      keSkill++;
    }
    if (!dapat.length) return void keSkill++; // namanya tidak muat di layar ini, lanjut ke berikutnya
    bekas = [...bekas, ...dapat].slice(-4);
    const siapa = [REACT, BOOTSTRAP],
      kt1 = ['gambar skill', 'aku di sini'],
      kt2 = ['jadi', 'beres'],
      luar = (q) => [q.x + q.w / 2 < w / 2 ? -110 : w + 40, Math.min(t - 30, q.y + q.h * 0.7)];
    const cs = await Promise.all(
      dapat.map(async (q, i) => {
        const c = siapSkill(q.nama, q),
          o = tamu(A, ...siapa[i], ...luar(q));
        if (i) await o.diam(i * 650);
        o.kata(kt1[i]);
        await gambari(A, c, o, 1500, 150, 90);
        o.kata('ketik namanya');
        await ketikNama(A, c, o, q.nama);
        o.kata(kt2[i]);
        await o.diam(600);
        await o.pulang(...luar(q));
        return c;
      }),
    );
    await A.W(2200);
    const ir = tamu(A, ...HTML5, w * 0.5, t + 40);
    ir.kata('hidup dong');
    // dari kiri ke kanan supaya kursornya tidak bolak-balik: gambarnya diklik, lalu terbang jadi logo
    for (const { c, q } of cs.map((c, i) => ({ c, q: dapat[i] })).sort((a, b) => a.q.x - b.q.x)) {
      const [x, y] = diLayar(c, ...c.ikon);
      await ir.ayun(x + 6, y + 6, 620, 0.1);
      await ir.klik();
      hero.logo.lahirkan(q.nama, x, y, q.s * 1.08, (c.r * 180) / Math.PI);
      c.p.forEach((e) => e.remove());
      ir.kata('terbang!');
      c.g.animate({ opacity: [1, 0] }, { duration: 350, fill: 'forwards' });
      await ir.diam(420);
      c.g.remove();
    }
    dapat.forEach((q) => terpakai.delete(q));
    await ir.diam(500);
    await ir.pulang(ir.ax < w / 2 ? -110 : w + 60, t * 0.8);
  };
  const coret = async (A, daftar, marah, kabur) => {
    const w = H.clientWidth,
      t = H.clientHeight,
      cs = [],
      os = [];
    await Promise.all(
      daftar.map(async ([nama, siapa, kata, seru], i) => {
        const c = siapkan(nama),
          o = tamu(A, ...siapa, [w + 30, w * 0.45, w * 0.7][i % 3], [t * 0.2, -50, t + 40][i % 3]);
        cs.push(c);
        os.push(o);
        if (i) await o.diam(i * 380);
        o.kata(kata);
        await gambari(A, c, o, nama === 'mahkota' || nama === 'kucing' ? 1500 : 1200);
        o.kata(seru);
        await o.ayun(...diLayar(c, [860, -250, 900][i % 3], [420, 250, 80][i % 3]), 380, 0.16);
        await o.diam(520);
      }),
    );
    const ir = tamu(A, ...IRVAN, -90, t * 0.55);
    ir.kata(marah);
    const datang = ir.datang(...diLayar(cs[0], 150, 640), 620);
    datang.catch(() => {}); // dibatalkan di tengah jalan: ditangani lewat await di bawah
    await A.W(430);
    await Promise.all([
      datang,
      ...os.map((o, i) =>
        (async () => {
          o.kata(kabur[i % kabur.length]);
          await o.diam(i * 120);
          await o.pulang([w + 60, w * 0.5, w + 60][i % 3], [t * 0.1, -70, t * 0.7][i % 3]);
        })(),
      ),
    ]);
    await ir.diam(160);
    ir.kata('hapus, hapus');
    await gosok(A, cs, ir);
    ir.kata('nah, rapi');
    await ir.ayun(ir.ax + 18, ir.ay + 26, 260, 0.1);
    await ir.diam(620);
    await ir.pulang(-110, t * 0.6);
  };
  // foto sudah jadi sketsa: kursor menggambar mata kartun yang bisa berkedip
  const mataKartun = async (A, o) => {
    const c = siapkan('mata'),
      pusat = [
        [376, 471],
        [588, 428],
      ];
    o.kata('gambar mata ah');
    await gambari(A, c, o, 1500);
    o.kata('kedip dong');
    await o.ayun(...diLayar(c, 900, 420), 480, 0.14);
    for (const jeda of [350, 900, 130, 900]) {
      await o.diam(jeda);
      await A.anim(230, (q) => {
        const s = Math.max(0.05, Math.abs(1 - 2 * q));
        c.p.forEach((e, i) => {
          const [x, y] = pusat[i % 2];
          e.setAttribute(
            'transform',
            `translate(${x} ${y + (1 - s) * 14}) scale(1 ${s}) translate(${-x} ${-y})`,
          );
        });
      });
      c.p.forEach((e) => e.removeAttribute('transform'));
    }
    return c;
  };
  const corKumis = (A) => coret(A, [['kumis', REACT, 'kumis dikit...', 'hehe']], 'heh, fotoku!', ['kabuur']),
    corKacamata = (A) =>
      coret(
        A,
        [
          ['kacamata', LARAVEL, 'biar pinter', 'cakep'],
          ['mahkota', POWER_BI, 'pakai mahkota', 'raja!'],
        ],
        'kalian ngapain?',
        ['kabuur', 'ups'],
      ),
    corKucing = (A) => coret(A, [['kucing', REACT, 'jadi kucing', 'meong']], 'aku bukan kucing!', ['kabuur']),
    corRamai = (A) =>
      coret(
        A,
        [
          ['kumis', REACT, 'aku kumis', 'hehe'],
          ['mahkota', LARAVEL, 'aku mahkota', 'mantap'],
          ['kacamata', POWER_BI, 'aku kacamata', 'cakep'],
        ],
        'HEH, bertiga!',
        ['kabuur', 'lari!', 'ups'],
      );
  Object.assign(hero, { gosok, mataKartun });
  return { lupakanTempat: () => terpakai.clear(), corSkill, corKumis, corKacamata, corKucing, corRamai };
}
