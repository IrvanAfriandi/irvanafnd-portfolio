// Kursor mengganti warna jas dan efek foto. Fotonya tidak diubah: lapisan gambar lain dibuka di atasnya lalu ditutup lagi.
// Lapisan jas hanya menutup jasnya, jadi wajah dan bentuk badan selalu dari foto asli.
import { CSS3, TAILWIND, JAVASCRIPT, POWER_BI, IRVAN } from './alat';
const JAS = [
    ['hitam', 'jas hitam'],
    ['navy', 'biru tua'],
    ['marun', 'merah tua'],
    ['putih', 'putih bersih'],
  ],
  EFEK = [
    ['orang', 'hitam putih'],
    ['komik', 'gaya komik'],
    ['sketsa-orang', 'jadi sketsa'],
  ];
export function buatFoto(hero) {
  const { H, tamu } = hero,
    ASLI = H.querySelector('.asli');
  let keJas = 0,
    keEfek = 0;
  // gambarnya baru diunduh saat dipakai
  const lapisan = async (nama, kelas = '') => {
    const e = new Image();
    e.className = 'fx ' + kelas;
    e.alt = '';
    e.src = `/img/hero-${hero.G.hp ? 'hp' : 'laptop'}-${nama}.webp`;
    e.style.clipPath = 'inset(0 0 100% 0)';
    e.style.translate = hero.geser.map((v) => v + 'px').join(' ');
    await e.decode();
    return e;
  };
  // kursor menyapu dari atas ke bawah (buka) atau dari bawah ke atas (tutup)
  const sapu = async (o, daftar, atas, bawah, buka) => {
    const F = hero.G.foto,
      x = F.x + F.w * (hero.G.hp ? 0.84 : 0.97),
      tinggi = daftar[0].offsetHeight || H.clientHeight,
      dasar = Math.min(bawah, H.clientHeight - 20),
      ikut = () => {
        const p = Math.min(1, Math.max(0, (o.y - atas) / (dasar - atas))),
          y = atas + p * (tinggi - atas);
        daftar.forEach((e) => (e.style.clipPath = `inset(0 0 ${Math.max(0, tinggi - y)}px 0)`));
      };
    await o.datang(x, buka ? atas : dasar, 720);
    await o.klik();
    ikut();
    await o.ayun(x, buka ? dasar : atas, 1100, buka ? 0.05 : -0.05, ikut);
  };
  const batas = (y) => (hero.G.hp ? (y * 1.617 + 301) * hero.G.k : y * hero.G.k); // y memakai piksel gambar laptop
  const gantiJas = async (A) => {
    const w = H.clientWidth,
      t = H.clientHeight,
      dua = [0, 1].map(() => JAS[keJas++ % JAS.length]),
      L = await Promise.all(dua.map(([n]) => lapisan('jas-' + n))),
      a = tamu(A, ...CSS3, w + 40, t * 0.5);
    a.kata('ganti baju');
    for (let i = 0; i < 2; i++) {
      if (i) a.kata('atau ini');
      ASLI.append(L[i]);
      await sapu(a, [L[i]], batas(262), t, true);
      a.kata(dua[i][1]);
      await a.diam(1700);
    }
    const b = tamu(A, ...TAILWIND, w + 40, t * 0.7);
    b.kata('cokelat aja');
    await Promise.all([a.pulang(w + 60, t * 0.35), sapu(b, L, batas(262), t, false)]);
    L.forEach((e) => e.remove());
    b.kata('nah');
    await b.diam(500);
    await b.pulang(w + 60, t * 0.3);
  };
  const gantiEfek = async (A) => {
    const w = H.clientWidth,
      t = H.clientHeight,
      [nama, kata] = EFEK[keEfek++ % EFEK.length],
      e = await lapisan(nama, nama === 'orang' ? 'abu' : ''),
      a = tamu(A, ...POWER_BI, w + 40, t * 0.3);
    a.kata('coba efek');
    ASLI.append(e);
    await sapu(a, [e], batas(94), t, true);
    a.kata(kata);
    let mata;
    if (nama === 'sketsa-orang') mata = await hero.mataKartun(A, a);
    else await a.diam(2400);
    const b = tamu(A, ...(mata ? IRVAN : JAVASCRIPT), w + 40, t * 0.7);
    b.kata(mata ? 'hapus matanya' : 'balikin aslinya');
    const pergi = a.pulang(w + 60, t * 0.2);
    pergi.catch(() => {}); // dibatalkan di tengah jalan: ditangani lewat await di bawah
    if (mata) await hero.gosok(A, [mata], b);
    b.kata('foto asli');
    await sapu(b, [e], batas(94), t, false);
    e.remove();
    await pergi;
    await b.diam(450);
    await b.pulang(w + 60, t * 0.2);
  };
  // Foto, lengkungan, dan coretannya bergeser beberapa piksel mengikuti mouse sebagai satu kesatuan.
  let sasaran = [0, 0],
    jalan = 0;
  hero.geser = [0, 0];
  const terapkan = () => {
    const [x, y] = hero.geser,
      v = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    ASLI.querySelectorAll(':scope > picture, :scope > .fx, :scope > .lengkung').forEach(
      (e) => (e.style.translate = v),
    );
    ASLI.querySelector('.lengkung').style.setProperty('--balik', `${-x}px ${-y}px`); // namanya tetap di tempat
    hero.G?.e.style.setProperty('--gs', `${x / hero.G.k}px ${y / hero.G.k}px`);
  };
  const langkah = () => {
    const [x, y] = hero.geser,
      dx = sasaran[0] - x,
      dy = sasaran[1] - y;
    if (Math.abs(dx) + Math.abs(dy) < 0.04) {
      hero.geser = [...sasaran];
      jalan = 0;
      return terapkan();
    }
    hero.geser = [x + dx * 0.075, y + dy * 0.075];
    terapkan();
    jalan = requestAnimationFrame(langkah);
  };
  const arahkan = (x, y) => {
    sasaran = [x, y];
    if (!jalan) jalan = requestAnimationFrame(langkah);
  };
  const luruskan = () => {
    cancelAnimationFrame(jalan);
    jalan = 0;
    sasaran = [0, 0];
    hero.geser = [0, 0];
    terapkan();
  };
  // q = posisi mouse 0..1
  const ikutiMouse = (qx, qy) => arahkan((0.5 - qx) * 16, (0.5 - qy) * 10);
  return { gantiJas, gantiEfek, ikutiMouse, arahkan, luruskan };
}
