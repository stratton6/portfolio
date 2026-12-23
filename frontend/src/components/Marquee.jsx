import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { motion, reducedMotion } from '../lib/state'

// Two rows of tools that drift in opposite directions and speed up with scroll velocity.
export default function Marquee({ items }) {
  const rows = [useRef(), useRef()]
  useEffect(() => {
    if (reducedMotion) return
    const x = [0, 0]
    const tick = (_, dt) => {
      const boost = 1 + Math.min(Math.abs(motion.velocity) * 0.25, 8)
      const dir = motion.velocity < 0 ? -1 : 1
      rows.forEach((r, i) => {
        const el = r.current
        if (!el) return
        const w = el.scrollWidth / 2
        x[i] -= (i ? -1 : 1) * dir * 0.04 * dt * boost
        x[i] = ((x[i] % w) + w) % w
        el.style.transform = `translate3d(${-x[i]}px,0,0) skewX(${Math.max(-8, Math.min(8, -motion.velocity * 0.3))}deg)`
      })
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const half = Math.ceil(items.length / 2)
  const sets = [items.slice(0, half), items.slice(half)]
  return (
    <div className="marquee" aria-label="Tools I use">
      {sets.map((set, r) => (
        <div className={`mq-row ${r ? 'alt' : ''}`} key={r}>
          <div className="mq-track" ref={rows[r]}>
            {[...set, ...set, ...set, ...set].map((t, i) => (
              <span key={i} aria-hidden={i >= set.length}>
                {t}<i>✦</i>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
