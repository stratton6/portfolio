import { useEffect, useRef } from 'react'
import { motion, SECTIONS } from '../lib/state'
import { scrollTo } from '../lib/scroll'

// Top progress bar + side section rail (desktop).
export default function Progress() {
  const bar = useRef()
  const rail = useRef()
  useEffect(() => {
    let id
    let last = -1
    const loop = () => {
      bar.current.style.transform = `scaleX(${motion.progress})`
      const active = Math.round(motion.section)
      if (active !== last) {
        last = active
        rail.current.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === active))
      }
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <>
      <div className="progress" ref={bar} aria-hidden="true" />
      <nav className="rail" ref={rail} aria-label="Sections">
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => scrollTo('#' + s.id)} aria-label={s.label}>
            <span>{s.label}</span>
          </button>
        ))}
      </nav>
    </>
  )
}
