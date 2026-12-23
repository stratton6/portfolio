import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { reducedMotion } from '../lib/state'

// 3D perspective tilt with a moving highlight (sets --mx/--my for CSS glare).
export default function Tilt({ children, max = 12, className = '', as: Tag = 'div', ...rest }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (reducedMotion || !window.matchMedia('(hover: hover)').matches) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' })
    gsap.set(el, { transformPerspective: 900 })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      ry((px - 0.5) * max * 2)
      rx((0.5 - py) * max * 2)
      el.style.setProperty('--mx', `${px * 100}%`)
      el.style.setProperty('--my', `${py * 100}%`)
    }
    const out = () => { rx(0); ry(0) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', out)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', out)
    }
  }, [max])
  return <Tag ref={ref} className={`tilt ${className}`} {...rest}>{children}</Tag>
}
