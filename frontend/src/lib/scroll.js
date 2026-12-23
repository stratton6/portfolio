import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, reducedMotion, SECTIONS } from './state'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
let tops = []

function measure() {
  tops = SECTIONS.map(({ id }) => {
    const el = document.getElementById(id)
    return el ? el.getBoundingClientRect().top + window.scrollY : 0
  })
}

function update(y) {
  const max = document.documentElement.scrollHeight - window.innerHeight
  motion.progress = max > 0 ? y / max : 0
  // Fractional section index, measured where the viewport's middle sits.
  const mid = y + window.innerHeight * 0.5
  let s = 0
  for (let i = 0; i < tops.length - 1; i++) {
    if (mid >= tops[i + 1]) s = i + 1
    else {
      s = i + Math.max(0, (mid - tops[i]) / Math.max(1, tops[i + 1] - tops[i]))
      break
    }
  }
  motion.section = Math.min(s, SECTIONS.length - 1)
}

export function startScroll() {
  measure()
  ScrollTrigger.addEventListener('refresh', measure)
  window.addEventListener('resize', measure)

  if (reducedMotion) {
    const on = () => update(window.scrollY)
    window.addEventListener('scroll', on, { passive: true })
    on()
    return () => window.removeEventListener('scroll', on)
  }

  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.4 })
  lenis.on('scroll', (l) => {
    motion.velocity = l.velocity
    update(l.scroll)
    ScrollTrigger.update()
  })
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  update(window.scrollY)

  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    lenis = null
  }
}

export function scrollTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el && target !== 0) return
  if (lenis) lenis.scrollTo(el ?? 0, { duration: 1.6, offset: 0 })
  else if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
  else window.scrollTo(0, 0)
}

export function lockScroll(locked) {
  if (lenis) (locked ? lenis.stop() : lenis.start())
  document.documentElement.classList.toggle('locked', locked)
}

export { gsap, ScrollTrigger }
