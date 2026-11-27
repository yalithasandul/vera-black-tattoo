import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import FlashGallery from '../components/FlashGallery';
import About from '../components/About';
import Sketchbook from '../components/Sketchbook';
import StudioStrip from '../components/StudioStrip';
import SignaturePiece from '../components/SignaturePiece';
import Masterpieces from '../components/Masterpieces';
import CustomWizard from '../components/CustomWizard';
import HealedGallery from '../components/HealedGallery';
import Testimonials from '../components/Testimonials';
import FaqAccordion from '../components/FaqAccordion';
import { scrollToEl } from '../hooks/useExperience';

export default function Home({ section }) {
  const { key } = useLocation();
  // Routes like #/flash scroll to their section on the single page.
  useEffect(() => {
    if (!section) return;
    const t = setTimeout(() => scrollToEl(document.getElementById(section)), 30);
    return () => clearTimeout(t);
  }, [section, key]);

  return (
    <>
      <Hero />
      <Marquee />
      <StudioStrip />
      <SignaturePiece />
      <FlashGallery />
      <HealedGallery />
      <Masterpieces />
      <Sketchbook />
      <About />
      <CustomWizard />
      <Marquee reverse items={['Fresh vs healed', 'Free touch-ups', '18+ with ID', 'Single-use needles', 'Vegan inks', 'Aftercare included']} />
      <Testimonials />
      <FaqAccordion />
    </>
  );
}
