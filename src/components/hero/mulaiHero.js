// Pengatur hero: memutar intro sekali per kunjungan, lalu menyalakan kursor hidup selama hero terlihat.
import {
  NAMA_HTML,
  KURSOR_USIL,
  acak,
  buatAlat,
  buatTamu,
  IRVAN,
  kabur,
  KURSOR_AI,
  modeHp,
  usil,
} from './alat';
import { buatOrnamen } from './ornamen';
import { buatCoretan } from './coretan';
import { buatCoretTamu } from './coretTamu';
import { buatKejadian } from './kejadian';
import { putarIntro } from './intro';
import { bongkarHero, siapkanBongkar } from './bongkar';
import { buatFoto } from './foto';
import { buatBilah } from './timBilah';
import { rapikanBilah } from './bangunBilah';
import { buatKanvas } from './kanvas';
import { buatLogoTerbang } from './logoTerbang';
import { buatUlang } from './ulang';
import { buatLanyardHero } from './lanyardHero';
const KUNCI = 'intro-hero-sudah';
const sudahLihat = () => {
  if (import.meta.env.DEV) return false; // saat npm run dev, intro selalu diputar supaya gampang dicek
  try {
    return sessionStorage.getItem(KUNCI) === '1';
  } catch {
    return false;
  }
};
const tandaiLihat = () => {
  try {
    sessionStorage.setItem(KUNCI, '1');
  } catch {
    /* mode privat: intro diputar lagi, tidak masalah */
  }
};
// H = elemen .hs (panggung hero). Mengembalikan fungsi pembersih.
export function mulaiHero(H) {
  const hero = {
      H,
      G: null,
      run: 0,
      ornamenJalan: false,
      NM: H.querySelector('.asli .nm'),
      BT: ['#project', '#biodata'].map((tujuan) => H.querySelector(`.asli .ct a[href="${tujuan}"]`)), // My Projects, About Me
    },
    { NM, BT } = hero;
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches,
    ULANG = H.querySelector('.ulang'),
    PUTIH = H.querySelector('.lengkung .nm'),
    PROFESI = H.querySelector('.asli .ro');
  const putus = new AbortController();
  let tok = 0,
    tampil = true,
    sudah = 0,
    diTombol = false,
    uk;
  Object.assign(hero, buatOrnamen(hero));
  const GANTUNG = buatLanyardHero(hero),
    lalu = (f) => () => {
      f();
      GANTUNG.pasang();
    },
    pasang = lalu(hero.pasang),
    ubahSkala = lalu(hero.ubahSkala);
  hero.tarikBug = GANTUNG.tarikBug;
  const { hidupkan, diamkan, dorong, lupakanPointer } = hero;
  const kt = (e) => {
    const a = e.getBoundingClientRect(),
      b = H.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  };
  // kursor yang namanya sedang tampil tidak boleh muncul dobel, jadi diganti kursor lain yang menganggur
  const tamu = (A, ...siapa) => {
    const sibuk = new Set([...H.querySelectorAll('.cur[data-siapa]')].map((e) => e.dataset.siapa));
    let q = siapa.slice(0, 3);
    // separuh tugas diambil alih kursor AI, kecuali bagian Irvan
    const ai = q[0] !== IRVAN[0] && Math.random() < 0.5;
    if (ai || sibuk.has(q[0])) {
      const bebas = (ai ? KURSOR_AI : KURSOR_USIL).filter((x) => !sibuk.has(x[0]));
      if (bebas.length) q = bebas[Math.floor(Math.random() * bebas.length)];
    }
    const o = buatTamu(A, H, ...q, ...siapa.slice(3));
    o.el.dataset.siapa = q[0];
    return o;
  };
  Object.assign(hero, { kt, tamu, logo: buatLogoTerbang(hero) });
  const LOGO = hero.logo;
  const K = { ...buatKejadian(hero), ...buatCoretan(hero), ...buatFoto(hero) };
  // Beberapa kejadian berjalan bersamaan. Tiap kejadian menyebut bagian hero yang dipakainya,
  // jadi dua kejadian tidak pernah mengubah bagian yang sama.
  const ANTRE = [
    [K.corSkill, 'skill'],
    [K.corKumis, 'wajah'],
    [K.bugHuruf, 'nama'],
    [K.miringProfesi, 'profesi'],
    [K.gantiJas, 'jas'],
    [K.putarBintang, 'bintang'],
    [K.corSkill, 'skill'],
    [K.rebutan, 'nama'],
    [K.corKacamata, 'wajah'],
    [K.gantiEfek, 'wajah', 'jas'],
    [K.kejarKejaran, 'jalan'],
    [K.bugTombol, 'tombol'],
    [K.balikHuruf, 'nama'],
    [K.lemparTitik, 'titik'],
    [K.corSkill, 'skill'],
    [K.corKucing, 'wajah'],
    [K.cobaFont, 'nama'],
    [K.tarikLengkung, 'lengkung'],
    [K.corRamai, 'wajah'],
    [K.cobaWarna, 'nama', 'tombol'],
  ];
  const banyakJenis = ANTRE.length;
  const dipakai = new Set();
  // ambil kejadian terdepan yang bagiannya sedang bebas, lalu taruh di belakang antrean
  const ambil = () => {
    const i = ANTRE.findIndex(
      ([main, ...bagian]) => !bagian.some((q) => dipakai.has(q)) && !(hero.G.hp && main === K.lemparTitik), // titik merahnya tidak ada di HP
    );
    if (i < 0) return null;
    const [k] = ANTRE.splice(i, 1);
    ANTRE.push(k);
    return k;
  };
  const boleh = () => !tenang && tampil && !document.hidden && !H.classList.contains('intro');
  // kembalikan satu bagian ke bentuk aslinya
  const PULIH = {
    nama: () => {
      NM.innerHTML = NAMA_HTML;
      NM.removeAttribute('style');
      NM.classList.remove('seret');
    },
    tombol: () => {
      BT[0].parentNode.classList.remove('tukar');
      BT.forEach((e) => e.classList.remove('seret'));
      GANTUNG.tarikBug(false);
    },
    profesi: () => PROFESI.removeAttribute('style'),
  };
  const rapikan = () => {
    dipakai.clear();
    K.lupakanTempat();
    H.querySelectorAll('.cr, .fx').forEach((e) => e.remove());
    if (hero.G) {
      hero.G.tarik = null;
      hero.G.o.forEach((q) => {
        q.pegang = null;
        q.putar = null;
      });
    }
    Object.values(PULIH).forEach((f) => f());
    H.querySelectorAll('.hd:not(.tetap)').forEach((e) => {
      e.classList.remove('hd');
      delete e.dataset.siapa;
      kabur(e, H);
    });
  };

  // satu regu memainkan kejadian satu demi satu; beberapa regu jalan bareng dengan awal yang tidak serempak
  const regu = async (A, tunda) => {
    try {
      await A.W(tunda);
      for (;;) {
        while (diTombol) await A.W(600);
        const k = ambil();
        if (k) {
          const [main, ...bagian] = k;
          bagian.forEach((q) => dipakai.add(q));
          if (dipakai.has('lengkung')) K.arahkan(0, 0);
          await main(A);
          bagian.forEach((q) => {
            PULIH[q]?.();
            dipakai.delete(q);
          });
          sudah++;
        }
        // setelah semua kejadian tampil sekali, jedanya sedikit lebih panjang
        await A.W(sudah < banyakJenis ? acak(400, 1300) : acak(1800, 4200));
      }
    } catch (e) {
      if (e !== 'stop') console.error(e);
    }
  };
  const putar = () => {
    const me = ++tok,
      A = buatAlat(H, () => me === tok);
    hero.tetap = [...NM.querySelectorAll('span'), PROFESI, ...(hero.G.hp ? BT : [BT[0].parentNode])].map(kt);
    (hero.G.hp ? [900, 3200] : [900, 2500, 4600]).forEach((ms) => regu(A, ms));
  };
  // HP tidak punya hover: mapnya membuka sendiri sebentar, sesekali
  let jamMap;
  const intipMap = () => {
    const map = BT[0];
    clearTimeout(jamMap);
    if (!map.matches('.diketuk')) map.classList.remove('buka');
    if (!boleh() || !hero.G.hp) return;
    const buka = () => {
      map.classList.add('buka');
      jamMap = setTimeout(() => {
        if (!map.matches('.diketuk')) map.classList.remove('buka');
        jamMap = setTimeout(buka, 6500);
      }, 1700);
    };
    jamMap = setTimeout(buka, 2200);
  };
  // foto bergeser halus mengikuti mouse; diam selama lengkungannya sedang ditarik kursor
  if (!tenang && matchMedia('(hover: hover) and (pointer: fine)').matches)
    H.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch' || !boleh() || hero.G.hp || dipakai.has('lengkung'))
          return K.arahkan(0, 0);
        const r = H.getBoundingClientRect();
        K.ikutiMouse((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      },
      { signal: putus.signal, passive: true },
    );
  // dipanggil setiap keadaan berubah: batalkan kejadian yang berjalan, rapikan, lalu mulai lagi kalau boleh
  const atur = () => {
    tok++;
    rapikan();
    const b = boleh();
    if (b !== hero.ornamenJalan) {
      hero.ornamenJalan = b;
      b ? hidupkan() : diamkan();
    }
    ULANG.hidden = tenang || H.classList.contains('intro');
    usil.mati = tenang;
    BILAH.status(!tenang);
    intipMap();
    if (!b) K.luruskan();
    // logo terbang tetap ada saat kursornya istirahat, hanya berhenti bergerak
    if (b) LOGO.jalankan();
    else {
      LOGO.hentikan();
      if (H.classList.contains('intro')) LOGO.kosongkan();
      else if (tampil) LOGO.isi();
      TAMU.hentikanReaksi();
    }
    if (H.classList.contains('intro')) TAMU.tutup();
    // selama pengunjung mencoret, keusilan lain minggir dulu
    if (b && !TAMU.sibuk()) putar();
  };
  const bersih = () => {
    rapikanBilah();
    H.querySelectorAll('.latar,.judul,.ketuk,.tikus,.cur,.sel').forEach((e) => e.remove());
    H.querySelectorAll('.lay').forEach((e) => e.style.removeProperty('clip-path'));
    H.querySelectorAll('.orn .on').forEach((e) => e.classList.remove('on'));
    H.querySelector('.build .ro').classList.remove('ada');
    H.querySelectorAll('.build .ct > *').forEach((e) => {
      e.removeAttribute('style');
      e.classList.remove('seret');
    });
    H.classList.remove('intro', 'nama-jadi', 'tunggu-klik');
    document.documentElement.classList.remove('hero-intro');
  };

  const selesai = () => {
    if (!H.classList.contains('intro')) return;
    hero.run++;
    tandaiLihat();
    bersih();
    atur();
  };
  const mulaiIntro = async (lanjut) => {
    const me = ++hero.run;
    if (lanjut) siapkanBongkar(H);
    H.classList.add('intro');
    document.documentElement.classList.add('hero-intro');
    atur();
    // posisi nama diukur dari hurufnya, jadi tunggu font siap (paling lama 1,5 detik)
    await Promise.race([
      document.fonts?.load('800 80px Manrope', 'Irvan Afriandi').catch(() => {}),
      new Promise((ok) => setTimeout(ok, 1500)),
    ]);
    if (me !== hero.run) return;
    if (lanjut) {
      try {
        await bongkarHero(hero, me);
      } catch (e) {
        if (e !== 'stop') console.error(e);
        if (me === hero.run) selesai();
        return;
      }
      if (me !== hero.run) return;
    }
    bersih();
    H.classList.add('intro');
    document.documentElement.classList.add('hero-intro');
    pasang();
    putarIntro(hero, me, selesai, lanjut);
  };
  const opsi = { signal: putus.signal, passive: true };
  const TAMU = buatCoretTamu(hero, { bolehBereaksi: boleh, berubah: () => atur(), signal: putus.signal });
  const BILAH = buatBilah(H.parentNode, opsi);
  // salinan nama yang putih di dalam lengkungan selalu mengikuti nama aslinya, termasuk saat diusili kursor
  const pengikut = new MutationObserver((daftar) => {
    if (daftar.some((m) => m.type === 'childList')) PUTIH.innerHTML = NM.innerHTML;
    PUTIH.style.cssText = NM.style.cssText;
    const a = NM.querySelectorAll('*'),
      b = PUTIH.querySelectorAll('*');
    a.forEach((e, i) => {
      b[i].className = e.className;
      b[i].style.cssText = e.style.cssText;
    });
  });
  pengikut.observe(NM, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style'],
  });
  const kanvas = buatKanvas(hero, opsi);
  if (!tenang)
    buatUlang(
      hero,
      () => {
        if (H.classList.contains('intro')) return;
        kanvas.sembunyi();
        mulaiIntro(true);
      },
      opsi,
    );
  const sentuh = (e) => {
    dorong(e);
    if (hero.ornamenJalan) LOGO.dorong(e);
  };
  H.addEventListener('pointermove', sentuh, opsi);
  H.addEventListener('pointerdown', sentuh, opsi);
  // tidak mengganggu: kejadian dibatalkan begitu pengunjung menuju tombol
  const keTombol = (d) => {
    if (d && !diTombol && H.querySelector('.hd:not(.tetap)')) {
      diTombol = true;
      atur();
    }
    diTombol = d;
  };
  H.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'touch') keTombol(!!e.target.closest('.asli .ct'));
    },
    opsi,
  );
  H.addEventListener(
    'pointerleave',
    () => {
      diTombol = false;
      lupakanPointer();
      K.arahkan(0, 0);
    },
    opsi,
  );
  H.addEventListener('focusin', (e) => keTombol(!!e.target.closest('.asli .ct')), opsi);
  H.addEventListener(
    'focusout',
    () => {
      diTombol = false;
    },
    opsi,
  );
  addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') selesai();
    },
    opsi,
  );
  // Esc di atas dan gulir di sini menutup intro: yang langsung menggulir tidak perlu menunggu
  addEventListener(
    'scroll',
    () => {
      if (scrollY > 40) selesai();
    },
    opsi,
  );
  let lebar = innerWidth;
  addEventListener(
    'resize',
    () => {
      // di HP hanya bilah alamatnya yang bergeser, tinggi hero tidak berubah
      if (innerWidth === lebar && matchMedia('(pointer: coarse)').matches) return;
      lebar = innerWidth;
      clearTimeout(uk);
      uk = setTimeout(() => {
        if (H.clientWidth === hero.G.w && modeHp() === hero.G.hp) {
          LOGO.ukur();
          TAMU.ukur();
          if (!H.classList.contains('intro')) ubahSkala();
          return;
        }
        selesai();
        diamkan();
        hero.ornamenJalan = false;
        pasang();
        LOGO.kosongkan();
        TAMU.ukur();
        atur();
      }, 200);
    },
    opsi,
  );
  document.addEventListener('visibilitychange', atur, opsi);
  const pengamat = new IntersectionObserver(
    (e) => {
      const v = e[e.length - 1].intersectionRatio >= 0.45;
      if (v !== tampil) {
        tampil = v;
        atur();
      }
    },
    { threshold: [0, 0.45, 1] },
  );
  pengamat.observe(H);
  // hero tertutup lengkungan merah saat digulir (lihat transisi.js), jadi kursornya istirahat dulu
  H.addEventListener(
    'tertutup',
    (e) => {
      tampil = !e.detail;
      if (e.detail) TAMU.tutup();
      atur();
      if (e.detail && !tenang) LOGO.sebar();
    },
    opsi,
  );
  pasang();
  // lebar huruf baru pasti setelah fontnya termuat
  document.fonts?.ready.then(() => {
    if (!putus.signal.aborted && !H.classList.contains('intro')) ubahSkala();
  });
  // yang menentukan posisi layar, bukan alamat: #biodata sering tertinggal di alamat padahal halaman ada di atas
  if (tenang || sudahLihat() || scrollY > 40) atur();
  else mulaiIntro();
  return () => {
    putus.abort();
    pengamat.disconnect();
    pengikut.disconnect();
    clearTimeout(uk);
    clearTimeout(jamMap);
    hero.run++;
    tok++;
    TAMU.lepas();
    GANTUNG.copot();
    LOGO.lepas();
    bersih();
    rapikan();
    diamkan();
    H.querySelectorAll('.orn,.hd,.cur,.pilih,.kamu,.naik-lagi').forEach((e) => e.remove());
  };
}
