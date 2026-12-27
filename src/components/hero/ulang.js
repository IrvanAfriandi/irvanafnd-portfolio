// Memutar intro lagi: di paling atas, terus gulir naik dengan mouse atau trackpad. Ada juga tombolnya, untuk HP dan keyboard.
// Tidak terpicu hanya karena sampai di atas atau lewat menu Home, dan gestur tarik di HP tidak disentuh sama sekali.
const TENANG = 700, // milidetik tanpa gulir sesudah sampai di atas; sisa dorongan trackpad tidak dihitung
  CUKUP = 420; // jarak naik yang harus terkumpul (sekitar empat sampai lima putaran roda mouse)
export function buatUlang(hero, mulai, opsi) {
  const { H } = hero,
    petunjuk = document.createElement('div');
  petunjuk.className = 'naik-lagi';
  petunjuk.setAttribute('aria-hidden', 'true');
  petunjuk.innerHTML = '<i></i><span>Terus gulir naik untuk memutar intro lagi</span>';
  H.append(petunjuk);
  let siap = scrollY <= 0,
    jumlah = 0,
    terakhir = 0,
    tutup;
  const batal = () => {
    jumlah = 0;
    petunjuk.classList.remove('ada');
    petunjuk.style.setProperty('--isi', 0);
  };
  addEventListener(
    'wheel',
    (e) => {
      const kini = performance.now(),
        jeda = kini - terakhir;
      terakhir = kini;
      if (e.ctrlKey || H.classList.contains('intro')) return;
      if (scrollY > 0) {
        siap = false;
        return batal();
      }
      if (e.deltaY >= 0) return batal();
      if (!siap && jeda < TENANG) return;
      siap = true;
      // satu putaran roda dihitung paling banyak 100, apa pun satuannya
      jumlah += Math.min(100, -e.deltaY * (e.deltaMode ? 33 : 1));
      petunjuk.classList.add('ada');
      petunjuk.style.setProperty('--isi', Math.min(1, jumlah / CUKUP));
      clearTimeout(tutup);
      if (jumlah >= CUKUP) {
        batal();
        siap = false;
        mulai();
      } else tutup = setTimeout(batal, 1400);
    },
    opsi,
  );
  H.querySelector('.ulang').addEventListener('click', mulai, opsi);
}
