// Label kursor yang sedang menunggu di pojok kotak dipindah ke sisi yang kosong, supaya tidak menimpa tulisan di sekitarnya.
const SISI = [
  [false, false],
  [false, true],
  [true, true],
  [true, false],
]; // [kiri, naik]; bawaannya di kanan bawah
const petak = (x, y, w, h, [kiri, naik], kecil) => ({
  x: kiri ? x + 3 - w : x + 12,
  y: y + (naik ? (kecil ? -21 : -32) : kecil ? 13 : 18),
  w,
  h,
});
const irisan = (a, b) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** k = kursor yang akan berhenti di (x, y); isi = semua elemen bagian itu yang mungkin tertimpa */
export function pilihSisi(k, x, y, { ukur, lapis, isi }) {
  const b = k.el.querySelector('b'),
    kecil = k.el.classList.contains('pembawa'),
    w = b.offsetWidth,
    h = b.offsetHeight,
    lebar = lapis.clientWidth,
    dekat = { x: x - w - 10, y: y - 40, w: w * 2 + 30, h: 90 },
    alas = lapis.getBoundingClientRect(),
    R = document.createRange(),
    tulisan = [];
  isi.forEach((e) => {
    if (!irisan(ukur(e), dekat)) return;
    const jalan = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (jalan.nextNode()) {
      R.selectNodeContents(jalan.currentNode);
      for (const r of R.getClientRects())
        tulisan.push({ x: r.left - alas.left, y: r.top - alas.top, w: r.width, h: r.height });
    }
  });
  const nilai = SISI.map((s) => {
    const p = petak(x, y, w, h, s, kecil),
      keluar = Math.max(0, -p.x) + Math.max(0, p.x + p.w - lebar + 4);
    return tulisan.reduce((n, t) => n + irisan(p, t), 0) + keluar * p.h;
  });
  k.letakLabel = SISI[nilai.indexOf(Math.min(...nilai))];
}
