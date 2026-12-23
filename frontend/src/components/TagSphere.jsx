import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/state'

// A draggable 3D sphere of tags, laid out on a Fibonacci lattice and projected in CSS.
export default function TagSphere({ tags }) {
  const box = useRef()
  useEffect(() => {
    const el = box.current
    const nodes = [...el.querySelectorAll('span')]
    const n = nodes.length
    const pts = nodes.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = Math.PI * (3 - Math.sqrt(5)) * i
      return [Math.cos(th) * r, y, Math.sin(th) * r]
    })
    let ax = 0.0016, ay = 0.0032 // angular velocity
    let rotX = 0, rotY = 0
    let drag = null
    let visible = true
    let raf

    const render = () => {
      const R = el.clientWidth * 0.4
      const cx = Math.cos(rotX), sx = Math.sin(rotX), cy = Math.cos(rotY), sy = Math.sin(rotY)
      pts.forEach(([x, y, z], i) => {
        const x1 = x * cy + z * sy
        const z1 = -x * sy + z * cy
        const y2 = y * cx - z1 * sx
        const z2 = y * sx + z1 * cx
        const s = (z2 + 2) / 3
        const node = nodes[i]
        node.style.transform = `translate(-50%,-50%) translate3d(${x1 * R}px,${y2 * R}px,0) scale(${s})`
        node.style.opacity = 0.25 + ((z2 + 1) / 2) * 0.75
        node.style.zIndex = Math.round(z2 * 100) + 100
      })
    }
    const loop = () => {
      if (visible) {
        if (!drag) { ax += (0.0016 - ax) * 0.02; ay += (0.0032 - ay) * 0.02 }
        rotX += ax
        rotY += ay
        render()
      }
      raf = requestAnimationFrame(loop)
    }
    const down = (e) => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId) }
    const move = (e) => {
      if (!drag) return
      ay = (e.clientX - drag.x) * 0.0008
      ax = -(e.clientY - drag.y) * 0.0008
      drag = { x: e.clientX, y: e.clientY }
    }
    const up = () => { drag = null }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting })
    io.observe(el)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    render()
    if (!reducedMotion) loop()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [tags])
  return (
    <div className="sphere" ref={box} data-cursor="Drag" aria-label={`Tools: ${tags.join(', ')}`} role="img">
      {tags.map((t) => <span key={t} aria-hidden="true">{t}</span>)}
    </div>
  )
}
