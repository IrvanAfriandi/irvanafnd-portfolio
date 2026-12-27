// Menahan huruf yang belum diketik di dalam tombol atau pil. Isinya tidak diubah: hurufnya hanya dibuat tembus pandang
// (CSS Custom Highlight, lihat gulir.css). Di peramban lama tulisannya langsung terlihat bersama tombolnya.
const belum = typeof Highlight === 'function' && CSS.highlights ? new Highlight() : null;
if (belum) CSS.highlights.set('kb-belum', belum);

export const tahanHuruf = (e) => {
  const isi = [],
    jalan = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  while (jalan.nextNode()) if (jalan.currentNode.data.trim()) isi.push(jalan.currentNode);
  const jumlah = isi.reduce((n, t) => n + t.length, 0),
    R = document.createRange();
  let lalu = -1;
  const lepas = () => belum?.delete(R);
  return {
    jumlah,
    /** q = bagian yang sudah diketik, 0 sampai 1 */
    ketik(q) {
      let k = Math.round(q * jumlah);
      if (!belum || !jumlah || k === lalu) return;
      lalu = k;
      if (k >= jumlah) return lepas();
      let i = 0;
      while (k >= isi[i].length) k -= isi[i++].length;
      R.setStart(isi[i], k);
      R.setEndAfter(isi[isi.length - 1]);
      belum.add(R);
    },
    lepas,
  };
};
