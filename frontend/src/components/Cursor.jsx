import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'

// Custom cursor for fine pointers: a dot and a lagging ring that grows over
// interactive elements and shows a label for [data-cursor].
export default function Cursor() {
  const dot = useRef()
  const ring = useRef()
  const label = useRef()
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.1 })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.1 })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest('a, button, input, textarea, [data-cursor]')
      ring.current.classList.toggle('hover', !!t)
      const text = t?.closest('[data-cursor]')?.dataset.cursor || ''
      label.current.textContent = text
      ring.current.classList.toggle('label', !!text)
    }
    const leave = () => ring.current.classList.add('hidden')
    const enter = () => ring.current.classList.remove('hidden')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [])
  return (
    <div className="cursor" aria-hidden="true">
      <div className="c-dot" ref={dot} />
      <div className="c-ring" ref={ring}><span ref={label} /></div>
    </div>
  )
}
