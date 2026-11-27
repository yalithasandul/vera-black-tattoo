import { Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Nav from './components/Nav';
import Footer from './components/Footer';
import { useStore } from './store';
import Cursor from './components/Cursor';
import Preloader from './components/Preloader';
import { useMagnetic, useReveal, useSmoothScroll } from './hooks/useExperience';

const SECTIONS = ['flash', 'custom', 'healed', 'faq'];

export default function App() {
  const { adminMode } = useStore();
  useSmoothScroll();
  useReveal();
  useMagnetic();
  return (
    <>
      <Preloader />
      <Cursor />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          {SECTIONS.map((s) => <Route key={s} path={`/${s}`} element={<Home section={s} />} />)}
          <Route path="/artist" element={adminMode ? <Admin /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
