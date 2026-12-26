// Kejadian kecil yang dimainkan kursor hidup: ganti font, ganti warna, bug, dan mendorong ornamen.
import {
  NAMA_HTML,
  REACT,
  LARAVEL,
  POWER_BI,
  JAVASCRIPT,
  PHP,
  PYTHON,
  CSS3,
  GITHUB,
  TAILWIND,
  acak,
} from './alat';
export const KEPIK =
  '<svg viewBox="-16 -16 32 32"><g class="kk"><path d="M-9-5l-5-3M-10 1h-5M-8 6l-5 4"/><path d="M9-5l5-3M10 1h5M8 6l5 4"/></g><path d="M-3-12l-3-3M3-12l3-3" stroke="#1d252c" stroke-width="1.500" stroke-linecap="round"/><circle cy="-9" r="4.500" fill="#1d252c"/><ellipse cy="1" rx="9" ry="10" fill="#dc2626" stroke="#1d252c" stroke-width="1.500"/><path d="M0-9v20" stroke="#1d252c" stroke-width="1.500"/><g fill="#1d252c"><circle cx="-4.500" cy="-2" r="1.900"/><circle cx="4.500" cy="-2" r="1.900"/><circle cx="-4" cy="5" r="1.700"/><circle cx="4" cy="5" r="1.700"/></g></svg>';
export function buatKejadian(hero) {
  const { H, NM, BT, layar, gambar, pos, pegang, kt, tamu } = hero;
  // dua kursor berebut warna nama, makin lama makin cepat, lalu dilerai
  const rebutan = async (A) => {
    const k = kt(NM),
      w = H.clientWidth,
      t = H.clientHeight,
      a = tamu(A, ...LARAVEL, -90, k.y + k.h),
      b = tamu(A, ...POWER_BI, w * 0.5, t + 40),
      P = [k.x + k.w * 0.34, k.y + k.h * 0.5],
      Q = [k.x + k.w * 0.7, k.y + k.h * 0.88];
    await Promise.all([
      a.datang(...P),
      (async () => {
        await b.diam(200);
        await b.datang(...Q);
      })(),
    ]);
    NM.classList.add('seret');
    const W1 = [
      ['#dc2626', 'merah!', a],
      ['#1d252c', 'hitam!', b],
      ['#dc2626', 'merah dong', a],
      ['#1d252c', 'hitam aja', b],
      ['#dc2626', 'MERAH', a],
      ['#1d252c', 'HITAM', b],
      ['#dc2626', 'merah!!', a],
      ['#1d252c', 'hitam!!', b],
    ];
    for (let i = 0; i < W1.length; i++) {
      const [c, s, o] = W1[i],
        l = o === a ? b : a,
        p = o === a ? P : Q;
      o.kata(s);
      await Promise.all([o.ayun(p[0] + acak(-14, 14), p[1] + acak(-9, 9), 260), l.diam(260)]);
      o.el.classList.add('klik');
      NM.style.color = c;
      await Promise.all([a.diam(Math.max(150, 460 - i * 60)), b.diam(Math.max(150, 460 - i * 60))]);
      o.el.classList.remove('klik');
    }
    const ir = tamu(A, ...GITHUB, w * 0.6, -40);
    ir.kata('udah, udah');
    await Promise.all([ir.datang(k.x + k.w * 0.55, k.y + k.h * 0.3, 620), a.diam(700), b.diam(700)]);
    await ir.klik();
    NM.innerHTML = NAMA_HTML.replace('<span>', '<span style="color:#dc2626">');
    NM.style.color = '';
    ir.kata('bagi dua, adil');
    a.kata('oke');
    b.kata('oke deh');
    await Promise.all([ir.diam(1100), a.diam(1100), b.diam(1100)]);
    NM.classList.remove('seret');
    await Promise.all([
      a.pulang(-120, k.y + k.h * 1.2),
      (async () => {
        await b.diam(260);
        await b.pulang(w * 0.55, t + 70);
      })(),
      (async () => {
        await ir.diam(420);
        await ir.klik();
        NM.innerHTML = NAMA_HTML;
        await ir.pulang(w * 0.6, -70);
      })(),
    ]);
  };
  const cobaFont = async (A) => {
    const k = kt(NM),
      w = H.clientWidth,
      o = tamu(A, ...REACT, -90, k.y + k.h * 3);
    await o.datang(k.x + k.w * 0.6, k.y + k.h * 0.86);
    NM.classList.add('seret');
    await o.diam(260);
    for (const [f, t] of [
      ['"Playfair Display",serif', 'coba serif'],
      ['"JetBrains Mono",monospace', 'kalau mono?'],
      ['Kalam,cursive', 'tulisan tangan?'],
      ['', 'balik ke awal aja'],
    ]) {
      await o.klik();
      NM.style.fontFamily = f;
      NM.querySelectorAll('span').forEach((e) => (e.style.fontSize = f.includes('Mono') ? '.74em' : ''));
      o.kata(t);
      await o.ayun(o.ax + acak(18, 34), o.ay + acak(-6, 6), 420);
      await o.diam(f ? 820 : 700);
    }
    NM.classList.remove('seret');
    await o.pulang(-120, k.y + k.h * 2.5);
  };
  const cobaWarna = async (A) => {
    const k = kt(NM),
      b = kt(BT[0]),
      w = H.clientWidth,
      t = H.clientHeight,
      o = tamu(A, ...LARAVEL, w * 0.3, t + 40);
    await o.datang(k.x + k.w * 0.55, k.y + k.h * 0.86);
    NM.classList.add('seret');
    await o.diam(220);
    await o.klik();
    NM.style.color = '#dc2626';
    o.kata('namanya merah?');
    await o.diam(950);
    await o.klik();
    NM.innerHTML = NAMA_HTML.replace('<span>', '<span style="color:#dc2626">');
    NM.style.color = '';
    o.kata('atau setengah');
    await o.diam(950);
    NM.classList.remove('seret');
    await o.datang(b.x + b.w * 0.8, b.y + b.h * (hero.G.hp ? 0.12 : 0.75), 480);
    await o.klik();
    BT[0].parentNode.classList.add('tukar');
    o.kata('tombolnya ditukar');
    await o.diam(1000);
    await o.klik();
    BT[0].parentNode.classList.remove('tukar');
    NM.innerHTML = NAMA_HTML;
    o.kata('udah pas kok');
    await o.diam(750);
    await o.pulang(w * 0.35, t + 60);
  };
  // bug: kepik kecil yang berjalan sendiri dan juga bisa diklik pengunjung
  const serangga = (A, x, y) => {
    const e = document.createElement('button');
    e.className = 'bug hd';
    e.tabIndex = -1;
    e.setAttribute('aria-hidden', 'true');
    e.innerHTML = KEPIK;
    H.append(e);
    const g = { x, y, a: 0, kena: false, oleh: '' },
      p = () => (e.style.transform = `translate(${g.x}px,${g.y}px) rotate(${g.a}deg)`);
    p();
    g.jalan = async (bx, by, ms) => {
      if (g.kena) return;
      const x0 = g.x,
        y0 = g.y,
        d = Math.hypot(bx - x0, by - y0),
        h = Math.atan2(by - y0, bx - x0) * 57.3 + 90;
      e.classList.add('gerak');
      await A.anim(ms, (q) => {
        if (g.kena) return;
        const v = Math.sin((q * d) / 16) * Math.min(5, d * 0.05) * Math.sin(Math.PI * q);
        g.x = x0 + (bx - x0) * q - ((by - y0) / d) * v;
        g.y = y0 + (by - y0) * q + ((bx - x0) / d) * v;
        g.a = h + Math.cos((q * d) / 16) * 9;
        p();
      });
      e.classList.remove('gerak');
    };
    g.tangkap = (oleh) => {
      if (g.kena) return;
      g.kena = true;
      g.oleh = oleh;
      e.classList.add('pop');
      if (oleh === 'kamu') {
        const c = document.createElement('div');
        c.className = 'lunas hd';
        c.innerHTML = '<b>Kena!</b>';
        c.style.transform = `translate(${Math.min(Math.max(g.x, 64), H.clientWidth - 64)}px,${g.y}px)`;
        H.append(c);
        setTimeout(() => c.remove(), 1300);
      }
      setTimeout(() => e.remove(), 320);
      g.pulih && g.pulih();
    };
    e.onclick = (ev) => {
      ev.stopPropagation();
      g.tangkap('kamu');
    };
    return g;
  };
  // kursor mengejar bug: bug sempat kabur sekali, lalu tertangkap. kalau pengunjung lebih dulu, kursornya berterima kasih
  const kejar = async (A, g, o, kx, ky) => {
    o.kata('eh, ada bug');
    await o.datang(g.x - 2, g.y - 2, 820);
    if (!g.kena) {
      await Promise.all([
        g.jalan(kx, ky, 420),
        (async () => {
          await o.diam(120);
          o.kata('jangan kabur!');
        })(),
      ]);
    }
    if (!g.kena) {
      await o.datang(g.x - 2, g.y - 2, 430);
      await o.klik();
      g.tangkap('kursor');
    }
    o.kata(g.oleh === 'kamu' ? 'wah, makasih!' : 'beres');
    await o.diam(950);
  };
  const bugHuruf = async (A) => {
    const k = kt(NM),
      w = H.clientWidth,
      t = H.clientHeight;
    NM.innerHTML = hero.G.hp
      ? NAMA_HTML.replace('Afr', 'Af<s class="hr">r</s>') // huruf f dipakai tali kartu
      : NAMA_HTML.replace('Af', 'A<s class="hr">f</s>');
    const hr = NM.querySelector('.hr'),
      z = kt(hr),
      sisi = hero.G.hp ? -1 : 1, // di laptop datang dari kanan, supaya tidak berjalan di atas wajah
      g = serangga(A, hero.G.hp ? -24 : w + 24, k.y + k.h * 0.98);
    g.pulih = () => hr.classList.remove('jatuh');
    await g.jalan(z.x + z.w / 2 + sisi * 40, k.y + k.h * 0.98, 1500);
    await g.jalan(z.x + z.w / 2, z.y + z.h * 0.98, 380);
    if (!g.kena) hr.classList.add('jatuh');
    await A.W(650);
    const o = tamu(A, ...PYTHON, w + 20, t * 0.3);
    await kejar(A, g, o, z.x + z.w / 2 + 74, k.y + k.h * 0.95);
    await o.pulang(w + 60, t * 0.25);
  };
  const bugTombol = async (A) => {
    const b = kt(BT[1]),
      w = H.clientWidth,
      t = H.clientHeight,
      hp = hero.G.hp,
      g = serangga(A, hp ? w + 20 : b.x + b.w + 150, hp ? b.y - 120 : t + 20);
    g.pulih = () => hero.tarikBug(false);
    await g.jalan(b.x + b.w - 6, b.y + (hp ? -8 : b.h + 10), 1300);
    if (!g.kena) hero.tarikBug(true);
    await A.W(650);
    const o = tamu(A, ...POWER_BI, -90, t * 0.7);
    await kejar(A, g, o, b.x + b.w * 0.45, b.y + (hp ? -16 : b.h + 22));
    await o.pulang(-120, t * 0.75);
  };
  const putarBintang = async (A) => {
    const q = hero.G.o[0],
      [x, y] = pos(q),
      w = H.clientWidth,
      R = hero.G.hp ? 17 : 21,
      o = tamu(A, ...LARAVEL, w * 0.45, -40);
    await o.datang(x + R, y);
    await o.klik();
    o.kata('putar ah');
    await A.anim(620, (p) => {
      const e = p * p * (3 - 2 * p),
        a = e * 5.2;
      o.taruh(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.95, 0.5);
      q.putar = a * 57.3;
    });
    o.ax = x + Math.cos(5.2) * R;
    o.ay = y + Math.sin(5.2) * R;
    q.putar = null;
    q.va = 1500;
    o.kata('wuiih');
    await o.ayun(x + (hero.G.hp ? 26 : -64), y + 58, 420, 0.2);
    await o.diam(1500);
    await o.pulang(w * 0.5, -60);
  };
  const lemparTitik = async (A) => {
    const q = hero.G.o[2],
      [x, y] = pos(q),
      w = H.clientWidth,
      t = H.clientHeight,
      T = layar(1180, 470),
      a = tamu(A, ...PHP, w * 0.3, -40),
      b = tamu(A, ...POWER_BI, w * 0.5, t + 30);
    await Promise.all([
      a.datang(x + 4, y + 4),
      (async () => {
        await b.diam(250);
        await b.datang(T[0] + 6, T[1] + 6);
      })(),
    ]);
    await a.klik();
    a.kata('tangkap!');
    const ik = () => pegang(q, a, -4, -4);
    await a.ayun(x - 46, y - 22, 360, 0.1, ik);
    await a.diam(130, ik);
    await a.ayun(x + 30, y - 36, 150, -0.1, ik);
    const x0 = a.x - 4,
      y0 = a.y - 4;
    await Promise.all([
      A.anim(760, (p) => {
        q.pegang = gambar(x0 + (T[0] - x0) * p, y0 + (T[1] - y0) * p * p - 70 * 4 * p * (1 - p) * 0.6);
      }),
      a.ayun(x + 70, y - 14, 300, 0.1),
      b.diam(760),
    ]);
    b.kata('dapet!');
    const ib = () => pegang(q, b, -6, -6);
    await b.ayun(T[0] + 12, T[1] + 24, 150, 0, ib);
    await b.ayun(T[0] + 6, T[1] + 6, 260, 0, ib);
    await b.diam(420, ib);
    b.kata('nih, balikin');
    await Promise.all([
      b.ayun(x + 6, y + 6, 720, -0.14, ib),
      (async () => {
        await a.diam(200);
        a.kata('mantap');
      })(),
    ]);
    q.pegang = null;
    await b.diam(450);
    await Promise.all([a.pulang(w * 0.42, -60), b.pulang(w * 0.55, -60)]);
  };
  const tarikLengkung = async (A) => {
    const L = hero.G.sl,
      [x, y] = layar(L.x, L.y),
      w = H.clientWidth,
      t = H.clientHeight,
      o = tamu(A, ...REACT, hero.G.hp ? w * 0.4 : w * 0.35, t + 40),
      m = hero.G.hp ? 44 : 92;
    await o.datang(x + 3, y);
    await o.klik();
    o.kata('ditarik...');
    const ik = () => {
      hero.G.tarik = Math.max(0, (x + 3 - o.x) / hero.G.k);
    };
    await o.ayun(x + 3 - m * hero.G.k * 0.72, y + 4, 520, 0.04, ik);
    await o.diam(180, ik);
    await o.ayun(x + 3 - m * hero.G.k, y, 420, 0, ik);
    await o.diam(260, ik);
    hero.G.tarik = null;
    o.kata('boing!');
    hero.G.o.forEach((q, i) => {
      q.vy -= 190 + i * 30;
      q.vx += (i % 2 ? -1 : 1) * 60;
      if (q.jenis === 'b') q.va += 420;
    });
    await o.ayun(o.ax - 10, o.ay + 14, 240, 0.2);
    await o.diam(1100);
    await o.pulang(w * 0.4, t + 60);
  };
  // satu huruf dibalik, lalu dibetulkan kursor lain
  const balikHuruf = async (A) => {
    const w = H.clientWidth,
      t = H.clientHeight;
    NM.innerHTML = NAMA_HTML.replace('v', '<s class="hr putar">v</s>');
    const hr = NM.querySelector('.hr'),
      z = kt(hr),
      a = tamu(A, ...CSS3, -90, t * 0.6);
    await a.datang(z.x + z.w * 0.6, z.y + z.h * 0.6);
    await a.klik();
    hr.classList.add('balik');
    a.kata('kebalik, hehe');
    await a.ayun(z.x + z.w * 1.1, z.y + z.h * 0.86, 520, 0.12);
    await a.diam(700);
    const b = tamu(A, ...GITHUB, w * 0.3, -40);
    b.kata('siapa nih yang balik?');
    await Promise.all([
      b.datang(z.x + z.w * 0.55, z.y + z.h * 0.45, 700),
      (async () => {
        await a.diam(350);
        a.kata('bukan aku');
        await a.pulang(-110, t * 0.7);
      })(),
    ]);
    await b.klik();
    hr.classList.remove('balik');
    b.kata('nah, lurus');
    await b.diam(900);
    await b.pulang(w * 0.25, -60);
  };
  // tulisan profesi dimiringkan dari ujungnya, lalu diluruskan lagi
  const miringProfesi = async (A) => {
    const e = H.querySelector('.asli .ro'),
      k = kt(e),
      w = H.clientWidth,
      x = k.x + k.w + 4,
      y = k.y + k.h * 0.6,
      turun = hero.G.hp ? 14 : 30,
      ikut = (o) => () => (e.style.rotate = `${Math.atan2(o.y - y, k.w) * 57.3}deg`),
      a = tamu(A, ...TAILWIND, w * 0.35, -40);
    await a.datang(x, y, 620);
    await a.klik();
    a.kata('miringin dikit');
    await a.ayun(x - 3, y + turun, 620, 0.04, ikut(a));
    a.kata('lebih nyeni');
    await a.diam(900);
    const b = tamu(A, ...JAVASCRIPT, -90, k.y + 20);
    b.kata('eh, lurusin');
    await Promise.all([
      b.datang(x - 3, y + turun, 760),
      (async () => {
        await a.diam(520);
        a.kata('yaah');
        await a.pulang(w * 0.42, -60);
      })(),
    ]);
    await b.klik();
    await b.ayun(x, y, 560, -0.04, ikut(b));
    e.style.rotate = '';
    b.kata('rapi');
    await b.diam(650);
    await b.pulang(-120, k.y + 60);
  };
  // dua kursor main kejar-kejaran; jalurnya lewat ruang kosong, tidak di atas wajah
  const kejarKejaran = async (A) => {
    const w = H.clientWidth,
      t = H.clientHeight,
      b = kt(BT[0].parentNode),
      p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute(
      'd',
      hero.G.hp
        ? `M-60 ${t * 0.66}C${w * 0.3} ${t * 0.58} ${w * 0.5} ${t * 0.84} ${w * 0.72} ${t * 0.74}S${w * 0.7} ${t * 0.58} ${w * 0.52} ${t * 0.68}S${w * 0.8} ${t * 0.86} ${w + 70} ${t * 0.7}`
        : `M-90 26C${w * 0.3} 6 ${w * 0.62} 44 ${w * 0.8} 34S${w + 10} ${b.y - 40} ${w * 0.9} ${b.y + b.h * 1.6}S${b.x + 40} ${b.y + b.h + 10} ${b.x + b.w * 0.43} ${b.y + b.h + 90}S${w * 0.86} ${t * 0.86} ${w + 110} ${t * 0.62}`,
    );
    const L = p.getTotalLength(),
      lama = hero.G.hp ? 3600 : 5200;
    await Promise.all(
      [
        [PYTHON, 'coba tangkap!', 0],
        [CSS3, 'sini kamu!', 380],
      ].map(async ([siapa, kata, tunda]) => {
        const a = p.getPointAtLength(0),
          o = tamu(A, ...siapa, a.x, a.y);
        o.kata(kata);
        await o.diam(tunda + 1);
        await A.anim(lama, (q) => {
          const c = p.getPointAtLength(
            L * (q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2) * 0.35 + L * q * 0.65,
          );
          o.taruh(c.x, c.y);
        });
        o.el.remove();
      }),
    );
  };
  return {
    cobaFont,
    bugHuruf,
    cobaWarna,
    bugTombol,
    putarBintang,
    lemparTitik,
    tarikLengkung,
    rebutan,
    balikHuruf,
    miringProfesi,
    kejarKejaran,
  };
}
