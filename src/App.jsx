import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AboutSection from './components/AboutSection';
import KeExperience from './components/about/KeExperience';
import WorkExperienceSection from './components/WorkExperienceSection';
import Karya from './components/Karya';
import ProfessionalBackgroundSection from './components/ProfessionalBackgroundSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import NotFound from './components/NotFound';
import { istirahatkanBagian } from './utils/istirahatkanBagian';
import { tetapDiBagian } from './utils/tetapDiBagian';
import './styles/hp-ringan.css';
import './styles/sambungan.css';

gsap.registerPlugin(ScrollTrigger);

// Prevent mobile URL bar expand/collapse resize from triggering heavy ScrollTrigger recalculations during scroll
ScrollTrigger.config({ ignoreMobileResize: true });

function MainPage() {
  useEffect(istirahatkanBagian, []);
  useEffect(tetapDiBagian, []);

  return (
    <>
      <Navbar />
      <main>
        <LandingPage />
        <div className="about-ruang">
          <i className="titik-awal" aria-hidden="true" />
          <i className="titik-mendarat" aria-hidden="true" />
          <AboutSection />
        </div>
        <KeExperience />
        <WorkExperienceSection />
        <Karya />
        <ProfessionalBackgroundSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}

function App() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    document.body.style.overflow = '';
    document.body.style.overflowX = 'clip';

    const refresh = () => ScrollTrigger.refresh();
    refresh();

    let resizeTimer;
    let lebar = window.innerWidth;
    const handleResize = () => {
      // di HP, bilah alamat yang muncul dan hilang saat menggulir ikut dianggap perubahan ukuran
      if (window.innerWidth === lebar && matchMedia('(pointer: coarse)').matches) return;
      lebar = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        refresh();
      }, 150);
    };

    window.addEventListener('load', refresh);
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('load', refresh);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
