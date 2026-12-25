// Kebalikan intro: kursor-kursor membongkar hero sampai tersisa nama di kanvas, lalu intro diputar lagi.
import { NAMA_HTML, REACT, LARAVEL, POWER_BI, IRVAN, buatAlat, buatTamu } from './alat';
import { ukurJudul } from './intro';
import { bongkarBilah, tahanBilah } from './bangunBilah';
const pasangKlip = (H, q, v) => H.querySelector(q).style.setProperty('clip-path', v, 'important');
// Dipanggil tepat sebelum kelas "intro" dipasang, supaya hero yang sudah jadi tidak sempat berkedip.
export function siapkanBongkar(H) {
  ['.lay.sk', '.lay.dt', '.lay.asli'].forEach((q) => pasangKlip(H, q, 'inset(0)'));
  H.classList.add('nama-jadi');
  tahanBilah();
  H.querySelector('.build .ro').classList.add('ada');
  H.querySelector('.build .ct').style.opacity = 1;
  H.querySelectorAll('.orn .o, .orn .ttk').forEach((e) => e.classList.add('on'));
}
export async function bongkarHero(hero, me) {
  const { H } = hero,
    A = buatAlat(H, () => me === hero.run),
    w = H.clientWidth,
    t = H.clientHeight,
    hp = hero.G.hp,
    F = hero.G.foto,
    nm = H.querySelector('.build .nm'),
    ct = H.querySelector('.build .ct'),
    ro = H.querySelector('.build .ro'),
    klip = (q, v) => pasangKlip(H, q, v),
    tamu = (...a) => buatTamu(A, H, ...a);
  const jd = A.buat('judul nm ada', `<b>${NAMA_HTML}</b>`);
  jd.style.cssText = `left:${nm.offsetLeft}px;top:${nm.offsetTop}px;margin:0;transition:none;color:var(--ink)`;
  jd.classList.add('buka');

  const X = F.x + F.w - (hp ? 50 : 10),
    ya = F.y + 10,
    yb = Math.min(F.y + F.h, t) - 20,
    ir = tamu(...IRVAN, w + 40, t * 0.25),
    pb = tamu(...POWER_BI, w * 0.7, t + 50),
    la = tamu(...LARAVEL, hp ? -60 : w * 0.3, t + 40),
    re = tamu(...REACT, hp ? w * 0.6 : w * 0.15, -60),
    persen = () => Math.min(1, Math.max(0, (ir.y - ya) / (yb - ya))) * 100;
  ir.kata('ulang dari awal');
  let fotoHabis;
  const foto = new Promise((ok) => (fotoHabis = ok));
  await Promise.all([
    bongkarBilah(() => me === hero.run),
    // Irvan menggosok foto balik jadi warna datar, jadi sketsa, lalu hilang
    (async () => {
      await ir.ayun(X, ya, 520, 0.12);
      await ir.ayun(X - w * 0.02, yb, 560, -0.05, () => klip('.lay.asli', `inset(${persen()}% 0 0 0)`));
      klip('.lay.asli', 'inset(100% 0 0 0)');
      await ir.ayun(X, ya, 500, 0.05, () => klip('.lay.dt', `inset(0 0 ${100 - persen()}% 0)`));
      klip('.lay.dt', 'inset(0 0 100% 0)');
      await ir.ayun(X - w * 0.02, yb, 500, -0.05, () => klip('.lay.sk', `inset(${persen()}% 0 0 0)`));
      klip('.lay.sk', 'inset(100% 0 0 0)');
      fotoHabis();
      await ir.pulang(w + 60, t * 0.7);
    })(),
    // Power BI menyeret tombol keluar
    (async () => {
      const x = ct.offsetLeft + ct.offsetWidth * 0.5,
        y = ct.offsetTop + ct.offsetHeight * 0.8;
      await pb.diam(180);
      await pb.ayun(x, y, 560, 0.14);
      await pb.klik();
      ct.classList.add('seret');
      await pb.ayun(x + w * 0.05, t + 130, 640, 0.12, () => {
        ct.style.transform = `translate(${pb.x - x}px,${pb.y - y}px)`;
      });
      ct.style.opacity = 0;
      pb.el.remove();
    })(),
    // Laravel memetik ornamen satu per satu
    (async () => {
      const daftar = [
        ...hero.G.o.map((q) => [q.g, ...hero.pos(q)]),
        [H.querySelector('.orn .ttk'), ...hero.layar(...hero.G.tt[4])],
      ].sort((a, b) => a[1] - b[1]);
      for (const [e, x, y] of daftar) {
        await la.ayun(x + 4, y + 4, hp ? 460 : 300, 0.12);
        await la.klik();
        e.classList.remove('on');
      }
      await la.pulang(w + 60, t * 0.4);
    })(),
    // React menarik nama kembali ke tengah kanvas
    (async () => {
      const { sk, tx, ty, susun } = ukurJudul(H, jd),
        x = nm.offsetLeft + nm.offsetWidth * (hp ? 0.4 : 0.2),
        y = nm.offsetTop + nm.offsetHeight * 0.55;
      await re.diam(700);
      await re.ayun(x, y, 620, 0.12);
      ro.classList.remove('ada');
      await foto;
      await re.klik();
      // pegangan kursor ikut membesar bersama namanya
      const px = x - nm.offsetLeft,
        py = y - nm.offsetTop,
        x1 = nm.offsetLeft + tx + px * sk,
        y1 = nm.offsetTop + ty + py * sk;
      jd.classList.add('seret');
      jd.classList.remove('buka');
      jd.style.color = 'var(--red)';
      await re.ayun(x1, y1, 820, 0.06, (e) => {
        const z = 1 + (sk - 1) * e;
        susun(1 - e);
        jd.style.transform = `translate(${re.x - nm.offsetLeft - px * z}px,${re.y - nm.offsetTop - py * z}px) scale(${z})`;
      });
      susun(0);
      jd.style.transform = `translate(${tx}px,${ty}px) scale(${sk})`;
      jd.classList.remove('seret');
      await re.pulang(w * 0.3, t + 70);
    })(),
  ]);
}
