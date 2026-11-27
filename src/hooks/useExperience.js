import { useEffect } from 'react';
import Lenis from 'lenis';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth scrolling. Exposed on window so sections and modals can drive it.
export function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({
      autoRaf: true,       // Lenis drives its own requestAnimationFrame loop
      lerp: 0.09,          // follow-style smoothing: never "locks" on long wheel bursts
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });
    window.__lenis = lenis;
    if (locks > 0) lenis.stop(); // e.g. preloader locked before Lenis existed
    // Content height changes after fonts/images load; keep Lenis' limits in sync.
    const resize = () => lenis.resize();
    document.fonts?.ready.then(resize);
    window.addEventListener('load', resize);
    return () => { window.removeEventListener('load', resize); lenis.destroy(); window.__lenis = null; };
  }, []);
}

export function scrollToEl(el, offset = -70) {
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset, duration: 1.4 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
}

// Counted so two overlapping locks (menu + drawer) can't leave the page frozen.
let locks = 0;
export function lockScroll(on) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  document.documentElement.classList.toggle('is-locked', locked);
  if (window.__lenis) locked ? window.__lenis.stop() : window.__lenis.start();
}

// Adds .is-in to any [data-reveal] element as it enters the viewport,
// including elements rendered later (route changes, filters).
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    const scan = () => document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

// Buttons marked .magnetic lean toward the pointer.
export function useMagnetic() {
  useEffect(() => {
    if (reduced() || !window.matchMedia('(pointer: fine)').matches) return;
    let current = null;
    const move = (e) => {
      const el = e.target.closest?.('.magnetic');
      if (current && current !== el) { current.style.transform = ''; current = null; }
      if (!el) return;
      current = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
}
