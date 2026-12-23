// Mutable, frame-rate state shared between the DOM (Lenis/GSAP) and the 3D scene.
// Kept outside React so updating it never triggers re-renders.
export const motion = {
  progress: 0, // 0..1 over the whole page
  section: 0, // float: 0 = hero, 1 = about, ... fractional between sections
  velocity: 0, // Lenis scroll velocity
  pointerX: 0, // -1..1
  pointerY: 0,
}

export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]
