import './Bilah.css';

// Bilah tipis di atas hero, seperti di aplikasi desain. Navbar yang lengkap baru muncul setelah hero digulir (transisi.js).
// Isi lingkaran kursor dan statusnya diatur oleh ./timBilah.js.
export const Bilah = () => (
  <div className="bilah">
    <div className="bilah-nama">
      <i aria-hidden="true" />
      <span>irvan-afriandi-portofolio</span>
    </div>
    <p className="bilah-status" aria-hidden="true">
      sedang diedit
    </p>
    <div className="bilah-alat" role="group" aria-label="Coret-coret di hero">
      <button type="button" data-alat="spidol" aria-pressed="false" aria-label="Spidol" title="Coret-coret">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20l1.200-5L16 4.200a2.200 2.200 0 0 1 3.100 0l.7.7a2.200 2.200 0 0 1 0 3.100L9 18.800zM14 6.200l3.800 3.800" />
        </svg>
      </button>
      <button type="button" data-alat="hapus" aria-pressed="false" aria-label="Penghapus" title="Penghapus">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.500 20L3.700 15.200a2 2 0 0 1 0-2.800l8.700-8.700a2 2 0 0 1 2.800 0l5.100 5.100a2 2 0 0 1 0 2.800L12 20zM8 8.100l7.900 7.900M8.500 20H21" />
        </svg>
      </button>
    </div>
    <div className="bilah-tim" aria-hidden="true" />
    <span className="bilah-kamu" aria-hidden="true">
      Kamu
    </span>
  </div>
);
