import { useEffect, useLayoutEffect, useRef, useCallback, useState } from 'react';

import { pasangUsil } from './usil/usil';
import { usilProyek } from './usil/keusilan';
import { buatLembar } from './karya/lembar';
import './karya/proyek.css';

export const SLIDE_DATA = [
  {
    "name": "Monitoring 1D1OP Digital",
    "img": "/img/monitoring-1d1op-bridgestone.webp",
    "imgHp": "/img/projects-hp/monitoring-1d1op-bridgestone.webp",
    "category": "Manufaktur / Proyek Magang",
    "description": "Sistem monitoring kerja operator dari checksheet kertas jadi formulir digital, laporan otomatis, dan 5 dashboard Power BI.",
    "tags": [
      "Microsoft Forms",
      "Power Automate",
      "Power BI"
    ],
    "detail": {
      "fullDescription": "Proyek magang di PT Bridgestone Tire Indonesia. Monitoring 1D1OP memastikan operator bekerja sesuai prosedur standar. Sebelumnya Foreman mencetak checksheet, menulis temuan di kertas, lalu hasilnya di-scan dan diinput ulang. Sekarang Foreman scan QR di area kerja dan mengisi dari HP, lalu laporan terkirim lewat email, data tersimpan, dan hasilnya tampil di dashboard Power BI. Semua gambar adalah ilustrasi dengan data contoh, bukan tampilan atau data asli perusahaan.",
      "highlights": [
        "Formulir Microsoft Forms dibuka lewat QR, dan pilihan NG memunculkan isian detail temuan.",
        "Alur Power Automate mengirim laporan email dan menyimpan data monitoring ke database.",
        "5 dashboard Power BI untuk aktivitas monitoring, kontrol harian Foreman, temuan, tindakan, dan operator.",
        "Pemakaian kertas turun dari 3 lembar per seksi setiap hari menjadi 0.",
        "Pelaporan berubah dari mingguan menjadi real-time.",
        "Isi checksheet divalidasi bersama pengawas seksi setiap minggu, dan Foreman dilatih memakai sistemnya."
      ],
      "technologies": [
        "Microsoft Forms",
        "Power Automate",
        "Power BI"
      ],
      "images": [
        "/img/monitoring-1d1op-bridgestone.webp"
      ],
      "gallery": [
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/01-dashboard-kontrol-harian.webp",
          "caption": "Dashboard Daily Control Foreman: monitoring harian tiap Foreman."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/02-dashboard-aktivitas.webp",
          "caption": "Dashboard 1D1OP Activity: target, aktual, dan temuan per bulan dan seksi."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/03-dashboard-tindakan.webp",
          "caption": "Dashboard Finding Action: temuan NG dan tindak lanjutnya."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/04-dashboard-operator.webp",
          "caption": "Dashboard Weak Operator: operator yang perlu pendampingan."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/05-dashboard-temuan-foreman.webp",
          "caption": "Dashboard Finding Activity: temuan yang dicatat tiap Foreman."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/06-formulir.webp",
          "caption": "Formulir digital: pilihan NG membuka isian detail dan tindakan."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/07-alur-otomatis.webp",
          "caption": "Alur otomatis dari formulir, laporan email, database, sampai Power BI."
        },
        {
          "src": "/img/projects/monitoring-1d1op-bridgestone/08-sebelum-sesudah.webp",
          "caption": "Alur monitoring sebelum dan sesudah digital."
        }
      ]
    }
  },
  {
    "name": "Edukasi Gizi Anak SD",
    "img": "/img/game-edukasi-gizi-makanan.webp",
    "imgHp": "/img/projects-hp/game-edukasi-gizi-makanan.webp",
    "link": "https://github.com/IrvanAfriandi/game-edukasi-gizi-makanan",
    "category": "EdTech / Edukasi",
    "description": "Media belajar gizi interaktif dengan materi dan permainan susun menu untuk siswa sekolah dasar.",
    "tags": [
      "Laravel",
      "PHP",
      "MySQL"
    ],
    "detail": {
      "fullDescription": "Aplikasi web ini menyajikan materi edukasi gizi dan permainan susun menu untuk siswa sekolah dasar. Pengguna dapat mempelajari delapan topik gizi, memilih empat makanan, lalu melihat skor permainan beserta penjelasan keragaman kategori. Project ini dibangun menggunakan Laravel, PHP, Blade, JavaScript, dan MySQL.",
      "highlights": [
        "Delapan materi edukasi dengan manfaat zat gizi, aktivitas, dan contoh makanan.",
        "Halaman detail materi dilengkapi pengingat keamanan dalam memilih dan menyiapkan makanan.",
        "Permainan memilih empat makanan berbeda melalui dialog berdasarkan kategori.",
        "Piring visual menampilkan pilihan makanan sebelum hasil dihitung.",
        "Skor maksimal 100 berdasarkan poin pilihan dan keragaman kategori.",
        "Halaman hasil menjelaskan skor, bonus keragaman, dan makanan yang dipilih."
      ],
      "technologies": [
        "PHP 8.1+",
        "Laravel 10",
        "Laravel Sanctum 3",
        "Laravel Tinker 2",
        "Blade",
        "JavaScript",
        "Axios",
        "HTML5",
        "CSS3",
        "Bootstrap 5",
        "jQuery",
        "SweetAlert2",
        "Owl Carousel",
        "WOW.js",
        "Easing",
        "Waypoints",
        "CounterUp",
        "Lightbox",
        "Font Awesome",
        "Bootstrap Icons",
        "Google Fonts (DM Sans, Inter)",
        "Guzzle 7",
        "MySQL",
        "MariaDB",
        "Composer",
        "Node.js",
        "Laravel Vite Plugin",
        "Vite 5",
        "npm",
        "PHPUnit"
      ],
      "images": [
        "/img/game-edukasi-gizi-makanan.webp"
      ],
      "gallery": [
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/01-beranda-hero.webp",
          "caption": "Hero edukasi gizi untuk siswa sekolah dasar."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/02-pilihan-program.webp",
          "caption": "Pintu masuk dari beranda menuju edukasi dan permainan."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/03-katalog-delapan-topik.webp",
          "caption": "Katalog delapan topik edukasi gizi."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/04-katalog-topik-lanjutan.webp",
          "caption": "Materi lanjutan: serat, zat besi, lemak sehat, dan vitamin D."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/05-kartu-edukasi-hover.webp",
          "caption": "Kartu materi edukasi saat diarahkan kursor."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/06-materi-protein.webp",
          "caption": "Materi protein, fungsi, dan aktivitas belajar singkat."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/07-contoh-makanan-protein.webp",
          "caption": "Galeri contoh makanan sumber protein beserta tipsnya."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/08-modal-pilih-makanan.webp",
          "caption": "Dialog pilihan makanan yang dikelompokkan berdasarkan kategori."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/09-validasi-pilihan.webp",
          "caption": "Validasi saat menu belum memiliki empat pilihan."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/10-menu-empat-makanan.webp",
          "caption": "Piring permainan setelah empat pilihan dari tiga kategori."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/11-hasil-skor-100.webp",
          "caption": "Hasil skor 100 dengan bonus keragaman penuh dan rincian poin."
        },
        {
          "src": "/img/projects/game-edukasi-gizi-makanan/12-hasil-skor-70.webp",
          "caption": "Hasil skor 70 dengan pilihan dari dua kategori gizi."
        }
      ]
    }
  },
  {
    "name": "Aplikasi Data Karyawan",
    "img": "/img/sim-karyawan-hanjuan-engineering.webp",
    "imgHp": "/img/projects-hp/sim-karyawan-hanjuan-engineering.webp",
    "link": "https://github.com/IrvanAfriandi/SIM-Karyawan-hanjuan-engineering",
    "category": "Kepegawaian",
    "description": "Aplikasi pengelolaan karyawan, absensi, dan pengajuan cuti dengan akses admin dan karyawan.",
    "tags": [
      "Laravel",
      "PHP",
      "MySQL"
    ],
    "detail": {
      "fullDescription": "Aplikasi Data Karyawan membantu admin dan karyawan mengelola administrasi SDM, absensi, serta pengajuan cuti. Aplikasi dibangun dengan Laravel 10 dan antarmuka Argon Dashboard; akses fitur dibedakan menjadi role admin dan karyawan.",
      "highlights": [
        "Dashboard ringkas untuk admin dan karyawan.",
        "Pengelolaan akun dengan role admin dan karyawan.",
        "Pengelolaan data karyawan, divisi, jabatan, dan jenis cuti.",
        "Pencatatan absensi harian karyawan.",
        "Pengajuan cuti serta alur persetujuan admin.",
        "Unggah foto pada data karyawan."
      ],
      "technologies": [
        "Laravel 10",
        "PHP 8.1+",
        "MySQL (default konfigurasi)",
        "SQLite (basis data demo screenshot)",
        "Argon Dashboard 2.0.4",
        "Bootstrap 5",
        "Chart.js",
        "SweetAlert2",
        "Laravel Sanctum",
        "Vite"
      ],
      "images": [
        "/img/sim-karyawan-hanjuan-engineering.webp"
      ],
      "gallery": [
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/01-dashboard-admin.webp",
          "caption": "Dashboard admin dengan ringkasan dan aktivitas karyawan."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/02-manajemen-pengguna.webp",
          "caption": "Daftar akun pengguna beserta role akses."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/03-form-edit-foto-karyawan-bagian-1.webp",
          "caption": "Form edit karyawan terisi dengan foto dummy terpilih (bagian 1 dari 2)."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/04-form-edit-foto-karyawan-bagian-2.webp",
          "caption": "Form edit karyawan terisi dengan foto dummy terpilih (bagian 2 dari 2)."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/05-foto-karyawan-berhasil-diunggah-bagian-1.webp",
          "caption": "Foto dummy berhasil disimpan pada data karyawan (bagian 1 dari 2)."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/06-foto-karyawan-berhasil-diunggah-bagian-2.webp",
          "caption": "Foto dummy berhasil disimpan pada data karyawan (bagian 2 dari 2)."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/07-konfirmasi-persetujuan-cuti-bagian-1.webp",
          "caption": "Konfirmasi admin sebelum menyetujui pengajuan cuti (bagian 1 dari 2)."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/08-konfirmasi-persetujuan-cuti-bagian-2.webp",
          "caption": "Konfirmasi admin sebelum menyetujui pengajuan cuti (bagian 2 dari 2)."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/09-dashboard-karyawan.webp",
          "caption": "Dashboard karyawan dengan ringkasan data pribadi."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/10-absensi-harian-berhasil.webp",
          "caption": "Status absensi harian setelah karyawan mencatat kehadiran."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/11-form-pengajuan-cuti.webp",
          "caption": "Form pengajuan cuti karyawan terisi dengan data contoh."
        },
        {
          "src": "/img/projects/sim-karyawan-hanjuan-engineering/12-login.webp",
          "caption": "Form login aplikasi untuk autentikasi pengguna."
        }
      ]
    }
  },
  {
    "name": "HyperCare",
    "img": "/img/sistem-diagnosis-gangguan-kehamilan.webp",
    "imgHp": "/img/projects-hp/sistem-diagnosis-gangguan-kehamilan.webp",
    "link": "https://github.com/IrvanAfriandi/sistem-pakar-diagnosis-penyakit-hipertensi-pada-ibu-hamil",
    "category": "Sistem Pakar Kesehatan",
    "description": "Sistem pakar untuk membantu diagnosis hipertensi pada ibu hamil.",
    "tags": [
      "Laravel",
      "PHP",
      "Certainty Factor"
    ],
    "detail": {
      "fullDescription": "HyperCare adalah aplikasi sistem pakar untuk membantu proses diagnosis penyakit terkait hipertensi pada ibu hamil. Aplikasi ini menyediakan alur konsultasi publik serta panel admin dan petugas untuk mengelola data pasien, penyakit, gejala, dan basis pengetahuan. Project dibangun dengan Laravel 10, PHP, dan database relasional.",
      "highlights": [
        "Dashboard statistik konsultasi dan data kesehatan",
        "Manajemen pasien, pengguna, penyakit, dan gejala",
        "Basis pengetahuan dengan nilai Certainty Factor",
        "Alur konsultasi publik berbasis tingkat gejala",
        "Hasil diagnosis dengan tingkat keyakinan",
        "Riwayat konsultasi dan ekspor laporan"
      ],
      "technologies": [
        "Laravel 10",
        "PHP 8.1+",
        "MySQL",
        "SQLite untuk database screenshot sementara",
        "Blade Templates",
        "Bootstrap 5",
        "Font Awesome",
        "SweetAlert2",
        "Vite",
        "Laravel Sanctum"
      ],
      "images": [
        "/img/sistem-diagnosis-gangguan-kehamilan.webp"
      ],
      "gallery": [
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/01-dashboard-admin.webp",
          "caption": "Dashboard admin menampilkan statistik pasien, konsultasi, penyakit, dan gejala."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/02-data-pasien-admin.webp",
          "caption": "Daftar pasien dummy dengan pencarian nama aktif."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/03-form-pasien-admin.webp",
          "caption": "Form tambah pasien terisi data contoh di dalam modal."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/04-manajemen-pengguna-admin.webp",
          "caption": "Form manajemen pengguna untuk menetapkan role admin atau petugas."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/05-data-penyakit-admin.webp",
          "caption": "Daftar penyakit dan form tambah kondisi kesehatan contoh."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/06-data-gejala-admin.webp",
          "caption": "Daftar gejala dengan pencarian aktif."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/07-basis-pengetahuan-admin.webp",
          "caption": "Basis pengetahuan Certainty Factor dengan filter dan form aturan."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/08-riwayat-konsultasi-admin.webp",
          "caption": "Riwayat konsultasi dengan modal detail dan opsi laporan."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/09-dashboard-petugas.webp",
          "caption": "Dashboard yang dapat diakses oleh role petugas."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/10-login.webp",
          "caption": "Halaman login untuk autentikasi pengguna aplikasi."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/11-form-diagnosis-publik.webp",
          "caption": "Form diagnosis dengan gejala dan nilai keyakinan terisi."
        },
        {
          "src": "/img/projects/sistem-diagnosis-gangguan-kehamilan/12-hasil-diagnosis-publik.webp",
          "caption": "Hasil diagnosis menampilkan penyakit utama dan tingkat kepercayaan."
        }
      ]
    }
  },
  {
    "name": "Sistem Informasi Logistik KPU Kabupaten Cirebon",
    "img": "/img/sistem-logistik-kpu-kabupaten-cirebon.webp",
    "imgHp": "/img/projects-hp/sistem-logistik-kpu-kabupaten-cirebon.webp",
    "link": "https://github.com/IrvanAfriandi/sistem-logistik-kpu-kabupaten-cirebon",
    "category": "Logistik Pemilu",
    "description": "Pengelolaan logistik pemilu, dari surat suara dan perlengkapan hingga packing dan distribusi.",
    "tags": [
      "Laravel",
      "MySQL",
      "Bootstrap 5"
    ],
    "detail": {
      "fullDescription": "Aplikasi ini mendukung pengelolaan logistik pemilu untuk operator Admin dan PPK, termasuk pencatatan surat suara, perlengkapan, serta proses sortir, packing, dan distribusi. Proyek dibangun dengan Laravel 10 dan Blade, dengan antarmuka berbasis Mazer dan Bootstrap.",
      "highlights": [
        "Dashboard administrasi sebagai pintu masuk modul logistik.",
        "Pencatatan box surat suara, jenis, dan statusnya.",
        "Manajemen akun PPK dan pengisian profil dengan foto.",
        "Halaman kerja PPK untuk memantau progres sortir-lipat."
      ],
      "technologies": [
        "Laravel 10",
        "PHP 8.1+",
        "MySQL (default konfigurasi)",
        "SQLite (database sementara screenshot)",
        "Blade",
        "Bootstrap 5 (antarmuka Mazer)",
        "JavaScript",
        "Vite",
        "Laravel Sanctum",
        "barryvdh/laravel-dompdf",
        "Guzzle"
      ],
      "images": [
        "/img/sistem-logistik-kpu-kabupaten-cirebon.webp"
      ],
      "gallery": [
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/01-dashboard.webp",
          "caption": "Dashboard utama Admin untuk navigasi pengelolaan logistik."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/02-dashboard-lanjutan.webp",
          "caption": "Dashboard utama Admin untuk navigasi pengelolaan logistik. (bagian lanjutan)."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/03-login.webp",
          "caption": "Form masuk untuk Admin dan PPK."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/04-daftar-box-surat-suara.webp",
          "caption": "Daftar box surat suara dengan data uji dan pencarian aktif."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/05-daftar-box-surat-suara-lanjutan.webp",
          "caption": "Daftar box surat suara dengan data uji dan pencarian aktif. (bagian lanjutan)."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/06-pemantauan-sorlip-ppk.webp",
          "caption": "Halaman PPK untuk memantau progres sortir-lipat petugas."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/07-pemantauan-sorlip-ppk-lanjutan.webp",
          "caption": "Halaman PPK untuk memantau progres sortir-lipat petugas. (bagian lanjutan)."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/08-pilih-foto-profil.webp",
          "caption": "Form akun PPK berisi data contoh dan foto dummy yang telah dipilih."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/09-pilih-foto-profil-lanjutan.webp",
          "caption": "Form akun PPK berisi data contoh dan foto dummy yang telah dipilih. (bagian lanjutan)."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/10-unggah-foto-berhasil.webp",
          "caption": "Konfirmasi setelah foto dummy akun PPK berhasil diunggah."
        },
        {
          "src": "/img/projects/sistem-logistik-kpu-kabupaten-cirebon/11-unggah-foto-berhasil-lanjutan.webp",
          "caption": "Konfirmasi setelah foto dummy akun PPK berhasil diunggah. (bagian lanjutan)."
        }
      ]
    }
  },
  {
    "name": "Sistem Penilaian Isian Singkat Otomatis",
    "img": "/img/sistem-penilaian-otomatis.webp",
    "imgHp": "/img/projects-hp/sistem-penilaian-otomatis.webp",
    "link": "https://github.com/IrvanAfriandi/sistem-penilaian-otomatis-isian-singkat",
    "category": "Pendidikan",
    "description": "Kelola ujian dan nilai jawaban isian singkat dengan bantuan AI.",
    "tags": [
      "React",
      "Flask",
      "AI"
    ],
    "detail": {
      "fullDescription": "Aplikasi untuk mengelola kelas, mata pelajaran, siswa, ujian, peserta, dan penilaian jawaban isian singkat. Frontend dibangun dengan React dan backend Flask yang terhubung ke database MySQL serta model computer vision dan NLP.",
      "highlights": [
        "Dashboard statistik kelas, siswa, mata pelajaran, dan ujian",
        "Pengelolaan kelas, mata pelajaran, dan data siswa dengan pencarian",
        "Pembuatan ujian, pengelolaan soal, peserta, dan progres pengerjaan",
        "Upload jawaban dan ekstraksi teks tulisan tangan berbasis model AI",
        "Review jawaban, penilaian otomatis, dan hasil nilai per soal",
        "Ekspor lembar soal ke PDF"
      ],
      "technologies": [
        "Python",
        "Flask 3.1",
        "Flask-SQLAlchemy",
        "Flask-JWT-Extended",
        "MySQL",
        "PyMySQL",
        "React 18",
        "TypeScript",
        "Vite",
        "Tailwind CSS",
        "Radix UI",
        "Recharts",
        "PyTorch",
        "Ultralytics YOLOv8",
        "CRNN",
        "Transformers",
        "Sentence Transformers",
        "jsPDF"
      ],
      "images": [
        "/img/sistem-penilaian-otomatis.webp"
      ],
      "gallery": [
        {
          "src": "/img/projects/sistem-penilaian-otomatis/01-dashboard.webp",
          "caption": "Dashboard ringkas dengan statistik kelas, siswa, mata pelajaran, dan ujian."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/02-daftar-kelas.webp",
          "caption": "Daftar kelas dengan jumlah siswa dan aksi pengelolaan."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/03-pencarian-mata-pelajaran.webp",
          "caption": "Daftar mata pelajaran dengan pencarian aktif."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/04-daftar-siswa.webp",
          "caption": "Daftar siswa dummy dengan pencarian aktif."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/05-daftar-ujian.webp",
          "caption": "Daftar ujian dengan ringkasan peserta dan progres."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/06-detail-ujian.webp",
          "caption": "Detail ujian, progres pengumpulan, dan daftar peserta."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/07-edit-soal.webp",
          "caption": "Form pengelolaan soal ujian dengan data contoh."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/08-detail-jawaban-peserta.webp",
          "caption": "Detail jawaban dan penilaian peserta ujian."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/09-upload-jawaban.webp",
          "caption": "Form upload jawaban dengan file contoh dummy yang sudah dipilih."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/10-penilaian-otomatis.webp",
          "caption": "Alur review jawaban dan penilaian otomatis berbasis AI."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/11-hasil-penilaian.webp",
          "caption": "Hasil penilaian per soal dengan nilai dummy."
        },
        {
          "src": "/img/projects/sistem-penilaian-otomatis/12-login.webp",
          "caption": "Halaman login aplikasi."
        }
      ]
    }
  }
];

let savedScrollY = 0;

// Di laptop hero disematkan, jadi body tidak boleh digeser saat jendela Lihat Detail terbuka
const LAPTOP = '(min-width: 1025px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';

const isGithub = (link) => typeof link === 'string' && link.includes('github.com');

const sembunyikanNavbar = (ya) => {
  const navbar = document.querySelector('.navbar-shell');
  if (!navbar) return;
  navbar.classList.toggle('nav-hidden', ya);
  navbar.classList.toggle('nav-visible', !ya);
  navbar.style.visibility = ya ? 'hidden' : '';
  navbar.style.opacity = ya ? '0' : '';
  navbar.style.pointerEvents = ya ? 'none' : '';
};

export default function Karya() {
  const sectionRef = useRef(null);
  const modalRef = useRef(null);

  const [modalProject, setModalProject] = useState(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [photoLightbox, setPhotoLightbox] = useState(null); // { src, caption, index }
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const openModal = useCallback((project) => {
    // Save scroll position first
    savedScrollY = window.scrollY;
    setModalProject(project);
    setGalleryIdx(0);
    // Di laptop cukup kunci gulirnya: body tidak boleh digeser karena hero sedang disematkan
    if (matchMedia(LAPTOP).matches) {
      document.documentElement.style.overflow = 'hidden';
      sembunyikanNavbar(true);
      return;
    }
    // Freeze background: pin body with position:fixed
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100%';
    document.body.classList.add('karya-modal-open');
    sembunyikanNavbar(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalProject(null);
    setPhotoLightbox(null);
    sembunyikanNavbar(false);
    document.documentElement.style.overflow = '';
    if (!document.body.classList.contains('karya-modal-open')) return;
    // Restore exact scroll position
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    document.body.style.overflow = '';
    document.body.style.height = '';
    document.body.classList.remove('karya-modal-open');
    // Restore scroll position after styles are restored
    requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    });
  }, []);

  // Keyboard navigation for photo lightbox
  useEffect(() => {
    if (!photoLightbox) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setPhotoLightbox(null);
      } else if (e.key === 'ArrowLeft' && modalProject?.detail?.gallery?.length > 1) {
        setPhotoLightbox((prev) => {
          if (!prev) return null;
          const len = modalProject.detail.gallery.length;
          const nextIdx = (prev.index - 1 + len) % len;
          return { ...modalProject.detail.gallery[nextIdx], index: nextIdx };
        });
      } else if (e.key === 'ArrowRight' && modalProject?.detail?.gallery?.length > 1) {
        setPhotoLightbox((prev) => {
          if (!prev) return null;
          const len = modalProject.detail.gallery.length;
          const nextIdx = (prev.index + 1) % len;
          return { ...modalProject.detail.gallery[nextIdx], index: nextIdx };
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photoLightbox, modalProject]);

  useLayoutEffect(() => {
    const section = sectionRef.current,
      lepasLembar = buatLembar(section, setActiveSlideIdx, (i) => openModal(SLIDE_DATA[i])),
      lepasUsil = pasangUsil(section, usilProyek(section));

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      lepasUsil();
      lepasLembar();
    };
  }, [closeModal, openModal]);

  return (
    <section id="project" ref={sectionRef} className="karya-section relative" data-geser="0">
      <style>{`
        /* Prevent background scroll when modal is open */
        body.karya-modal-open {
          overflow: hidden !important;
          position: fixed !important;
          width: 100% !important;
          touch-action: none;
        }

        /* Hide navbar when modal is open */
        body.karya-modal-open ~ * .navbar-shell,
        body.karya-modal-open .navbar-shell {
          display: none !important;
          visibility: hidden !important;
        }

        /* Ensure modal backdrop is the only scrollable area */
        .karya-modal-backdrop {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          overflow-y: auto !important;
          overscroll-behavior: contain;
        }

        /* MODAL STYLES */
        .karya-modal-backdrop {
          position: fixed !important;
          inset: 0;
          z-index: 10060 !important;
          background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          overflow-y: auto;
          animation: karyaFadeIn 0.25s ease-out;
        }

        /* Hide scrollbar but keep functionality */
        .karya-modal-backdrop::-webkit-scrollbar {
          width: 0px;
          background: transparent;
        }
        .karya-modal-backdrop {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        @keyframes karyaFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .karya-modal-dialog {
          background: #111216;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 16px;
          max-width: 720px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 30px rgba(220, 38, 38, 0.15);
          animation: karyaModalUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          color: #f3f4f6;
        }

        /* Hide scrollbar in modal dialog */
        .karya-modal-dialog::-webkit-scrollbar {
          width: 0px;
          background: transparent;
        }
        .karya-modal-dialog {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        @keyframes karyaModalUp {
          from { transform: translateY(20px) scale(0.97); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }

        .karya-modal-header {
          padding: 1.25rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          position: sticky;
          top: 0;
          background: rgba(17, 18, 22, 0.95);
          backdrop-filter: blur(10px);
          z-index: 10;
        }

        .karya-modal-category {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #ef4444;
          margin-bottom: 0.2rem;
        }

        .karya-modal-title {
          font-size: 1.4rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }

        .karya-modal-close {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #d1d5db;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .karya-modal-close:hover {
          background: rgba(220, 38, 38, 0.25);
          border-color: rgba(220, 38, 38, 0.5);
          color: #ffffff;
          transform: rotate(90deg) scale(1.05);
        }

        .karya-modal-body {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .karya-modal-hero-img-wrap {
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          background: #000000;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .karya-modal-hero-img {
          width: 100%;
          max-height: 360px;
          object-fit: cover;
          display: block;
          cursor: zoom-in;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .karya-modal-hero-img:hover {
          transform: scale(1.03);
        }

        .karya-modal-img-caption {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 0.6rem 1rem;
          background: linear-gradient(transparent, rgba(0, 0, 0, 0.85));
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.9);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .karya-modal-zoom-hint {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.72rem;
          color: #ef4444;
          font-weight: 500;
        }

        .karya-modal-gallery-thumbs {
          display: flex;
          gap: 0.5rem;
          overflow-x: auto;
          padding-bottom: 0.35rem;
        }

        .karya-modal-thumb-btn {
          flex: 0 0 76px;
          height: 52px;
          border-radius: 8px;
          overflow: hidden;
          border: 2px solid transparent;
          background: transparent;
          cursor: pointer;
          padding: 0;
          opacity: 0.6;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .karya-modal-thumb-btn.active,
        .karya-modal-thumb-btn:hover {
          opacity: 1;
          border-color: #dc2626;
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
        }
        .karya-modal-thumb-btn img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .karya-modal-subtitle {
          font-size: 0.9rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #f87171;
          margin: 0 0 0.5rem;
        }

        .karya-modal-desc {
          font-size: 0.92rem;
          line-height: 1.6;
          color: #d1d5db;
          margin: 0;
        }

        .karya-modal-highlights-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .karya-modal-highlight-item {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          font-size: 0.88rem;
          color: #e5e7eb;
          line-height: 1.45;
        }

        .karya-modal-strip {
          flex-shrink: 0;
          width: 0.75rem;
          height: 2px;
          margin-top: calc(0.725em - 1px);
          border-radius: 2px;
          background: #dc2626;
        }

        .karya-modal-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }

        .karya-modal-tag {
          font-size: 0.72rem;
          font-weight: 600;
          padding: 0.25rem 0.65rem;
          border-radius: 6px;
          background: rgba(220, 38, 38, 0.15);
          border: 1px solid rgba(220, 38, 38, 0.3);
          color: #fca5a5;
        }

        .karya-modal-footer {
          padding: 1.25rem 1.5rem;
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(17, 18, 22, 0.95);
        }

        .karya-modal-btn-cancel {
          padding: 0.6rem 1.2rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #d1d5db;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .karya-modal-btn-cancel:hover {
          background: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }

        .karya-modal-btn-visit {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.6rem 1.3rem;
          border-radius: 8px;
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          border: 1px solid rgba(239, 68, 68, 0.4);
          color: #ffffff;
          font-weight: 600;
          font-size: 0.85rem;
          text-decoration: none;
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.35);
          transition: all 0.2s ease;
        }
        .karya-modal-btn-visit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(220, 38, 38, 0.5);
        }

        /* LIGHTBOX STYLES */
        .karya-lightbox-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          background: rgba(0, 0, 0, 0.94);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          animation: karyaFadeIn 0.2s ease-out;
        }

        .karya-lightbox-close {
          position: absolute;
          top: 1.5rem;
          right: 1.5rem;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #ffffff;
          font-size: 1.3rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          z-index: 10;
        }
        .karya-lightbox-close:hover {
          background: #dc2626;
          border-color: #ef4444;
          transform: scale(1.1) rotate(90deg);
        }

        .karya-lightbox-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #ffffff;
          font-size: 2rem;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          z-index: 10;
        }
        .karya-lightbox-nav:hover {
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          border-color: rgba(220, 38, 38, 0.5);
          transform: translateY(-50%) scale(1.1);
          box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4);
        }
        .karya-lightbox-nav.prev { left: 1.5rem; }
        .karya-lightbox-nav.next { right: 1.5rem; }

        .karya-lightbox-content {
          max-width: 90vw;
          max-height: 85vh;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .karya-lightbox-content img {
          max-width: 100%;
          max-height: 75vh;
          object-fit: contain;
          border-radius: 8px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
        }
        .karya-lightbox-caption {
          margin-top: 1rem;
          color: #d1d5db;
          font-size: 0.95rem;
          text-align: center;
        }
      `}</style>

      {/* lembar judul, potongannya, dan kursornya digambar karya/lembar.js */}
      <div className="pr-gerbang">
        <div className="pr-panggung">
          <div className="pr-judul" aria-hidden="true" />

          <ol className="pr-jalur">
            {SLIDE_DATA.map((p, i) => (
              <li key={p.name} className={i === activeSlideIdx ? 'pj-baris pj-buka' : 'pj-baris'}>
                <div className="pr-gadget">
                  <div className="pr-merah" />
                  <span className="pr-bayang pc" />
                  <button type="button" className="pr-pc" aria-label={`Lihat detail ${p.name}`}>
                    <span className="pr-kaca">
                      <span className="pr-bilah">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="pr-isi">
                        <img src={p.img} alt="" width="1920" height="870" draggable="false" decoding="async" />
                      </span>
                    </span>
                  </button>
                  {/* proyek tanpa tangkapan layar HP cukup tampil di PC */}
                  {p.imgHp && (
                    <>
                      <span className="pr-bayang hp" />
                      <button type="button" className="pr-hp" aria-label={`Tampilkan versi HP ${p.name}`}>
                        <span className="pr-isi">
                          <img src={p.imgHp} alt="" width="520" height="1125" draggable="false" decoding="async" />
                        </span>
                      </button>
                    </>
                  )}
                </div>
                <div className="pj-teks">
                  <div>
                    <div className="pj-kepala">
                      <p className="pj-kategori">{p.category}</p>
                      <h3 className="pj-nama">{p.name}</h3>
                    </div>
                  </div>
                  <div>
                    <p className="pj-uraian">{p.description}</p>
                    <div className="pj-bawah">
                      <ul className="pj-tag">
                        {p.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <div className="pj-aksi">
                        <button type="button" className="pj-detail" onClick={() => openModal(p)}>
                          Lihat Detail
                        </button>
                        {p.link && (
                          <a className="pj-tautan" href={p.link} target="_blank" rel="noopener noreferrer">
                            {isGithub(p.link) ? 'GitHub' : 'Visit'}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* isi tombol Lihat Detail, supaya terbaca Google tanpa diklik */}
                  <div hidden>
                    <p>{p.detail?.fullDescription || p.description}</p>
                    <ul>
                      {p.detail?.highlights?.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div className="pr-kepala">
            <h2>
              <small>Featured Projects</small>
              <span className="pr-nama">
                My <em>Projects</em>
              </span>
            </h2>
            <div className="pr-pager" role="group" aria-label="Ganti proyek">
              <span className="pr-hitung" aria-live="polite">
                <b>1</b> / {SLIDE_DATA.length}
              </span>
              <span className="pr-garis" aria-hidden="true">
                <i style={{ width: `${100 / SLIDE_DATA.length}%` }} />
              </span>
              <button type="button" aria-label="Proyek sebelumnya">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14.5 6.5 9 12l5.5 5.5" />
                </svg>
              </button>
              <button type="button" aria-label="Proyek berikutnya">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9.5 6.5 15 12l-5.5 5.5" />
                </svg>
              </button>
            </div>
          </div>
          <div className="kb-lapis pr-kursor" aria-hidden="true" />
        </div>
      </div>

      {/* Project Detail Modal */}
      {modalProject && (
        <div
          ref={modalRef}
          className="karya-modal-backdrop"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="karya-modal-title"
        >
          <div
            className="karya-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="karya-modal-header">
              <div className="karya-modal-title-wrap">
                <span className="karya-modal-category">
                  {modalProject.category}
                </span>
                <h3 id="karya-modal-title" className="karya-modal-title">
                  {modalProject.name}
                </h3>
              </div>
              <button
                type="button"
                className="karya-modal-close"
                onClick={closeModal}
                aria-label="Tutup modal"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="karya-modal-body">
              {/* Featured / Active Image Display */}
              <div className="karya-modal-hero-img-wrap">
                <img
                  src={modalProject.detail?.gallery?.[galleryIdx]?.src || modalProject.img}
                  alt={modalProject.detail?.gallery?.[galleryIdx]?.caption || modalProject.name}
                  className="karya-modal-hero-img"
                  onClick={() => {
                    const gal = modalProject.detail?.gallery;
                    if (gal && gal[galleryIdx]) {
                      setPhotoLightbox({ ...gal[galleryIdx], index: galleryIdx });
                    } else {
                      setPhotoLightbox({ src: modalProject.img, caption: modalProject.name, index: 0 });
                    }
                  }}
                  title="Klik untuk memperbesar gambar"
                />
                <span className="karya-modal-img-caption">
                  {modalProject.detail?.gallery?.[galleryIdx]?.caption || modalProject.name}
                  <span className="karya-modal-zoom-hint">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg> Perbesar
                  </span>
                </span>
              </div>

              {/* Gallery Thumbnails */}
              {modalProject.detail?.gallery && modalProject.detail.gallery.length > 1 && (
                <div className="karya-modal-gallery-thumbs">
                  {modalProject.detail.gallery.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`karya-modal-thumb-btn ${idx === galleryIdx ? 'active' : ''}`}
                      onClick={() => setGalleryIdx(idx)}
                      aria-label={`Lihat gambar ${idx + 1}`}
                    >
                      <img src={item.src} alt={item.caption} loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              )}

              {/* Description */}
              <div className="karya-modal-desc-wrap">
                <h4 className="karya-modal-subtitle">Tentang Proyek</h4>
                <p className="karya-modal-desc">
                  {modalProject.detail?.fullDescription || modalProject.description}
                </p>
              </div>

              {/* Highlights */}
              {modalProject.detail?.highlights && modalProject.detail.highlights.length > 0 && (
                <div className="karya-modal-highlights-wrap">
                  <h4 className="karya-modal-subtitle">Fitur & Keunggulan</h4>
                  <ul className="karya-modal-highlights-list">
                    {modalProject.detail.highlights.map((h, i) => (
                      <li key={i} className="karya-modal-highlight-item">
                        <i className="karya-modal-strip" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tech Stack Tags */}
              {(modalProject.detail?.technologies?.length ? modalProject.detail.technologies : modalProject.tags)?.length > 0 && (
                <div className="karya-modal-tags-wrap">
                  <h4 className="karya-modal-subtitle">Teknologi yang Digunakan</h4>
                  <div className="karya-modal-tags">
                    {(modalProject.detail?.technologies?.length ? modalProject.detail.technologies : modalProject.tags).map((tag) => (
                      <span key={tag} className="karya-modal-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="karya-modal-footer">
              <button
                type="button"
                className="karya-modal-btn-cancel"
                onClick={closeModal}
              >
                Tutup
              </button>
              {modalProject.link && modalProject.link !== '#' && (
                <a
                  href={modalProject.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="karya-modal-btn-visit"
                >
                  <span>{isGithub(modalProject.link) ? 'Lihat di GitHub' : 'Kunjungi Situs'}</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Photo Lightbox */}
      {photoLightbox && (
        <div
          className="karya-lightbox-overlay"
          onClick={() => setPhotoLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="karya-lightbox-close"
            onClick={() => setPhotoLightbox(null)}
            aria-label="Tutup preview layar penuh"
          >
            ✕
          </button>

          {modalProject?.detail?.gallery && modalProject.detail.gallery.length > 1 && (
            <>
              <button
                type="button"
                className="karya-lightbox-nav prev"
                onClick={(e) => {
                  e.stopPropagation();
                  const len = modalProject.detail.gallery.length;
                  const nextIdx = (photoLightbox.index - 1 + len) % len;
                  setPhotoLightbox({ ...modalProject.detail.gallery[nextIdx], index: nextIdx });
                }}
                aria-label="Foto sebelumnya"
              >
                ‹
              </button>
              <button
                type="button"
                className="karya-lightbox-nav next"
                onClick={(e) => {
                  e.stopPropagation();
                  const len = modalProject.detail.gallery.length;
                  const nextIdx = (photoLightbox.index + 1) % len;
                  setPhotoLightbox({ ...modalProject.detail.gallery[nextIdx], index: nextIdx });
                }}
                aria-label="Foto berikutnya"
              >
                ›
              </button>
            </>
          )}

          <div className="karya-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={photoLightbox.src} alt={photoLightbox.caption || 'Preview'} />
            {photoLightbox.caption && (
              <p className="karya-lightbox-caption">{photoLightbox.caption}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
