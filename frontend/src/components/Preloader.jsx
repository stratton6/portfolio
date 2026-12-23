import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { lockScroll } from '../lib/scroll'

// Counts toward real milestones (fonts, content, 3D scene) and never waits more than 5s.
export default function Preloader({ ready, onDone }) {
  const [fonts, setFonts] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [shown, setShown] = useState(0)
  const [gone, setGone] = useState(false)
  const el = useRef()
  const started = useRef(false)
  const target = (fonts ? 30 : 10) + (ready ? 70 : 0)
  const done = (fonts && ready) || timedOut

  useEffect(() => {
    document.fonts?.ready.then(() => setFonts(true)) ?? setFonts(true)
    const t = setTimeout(() => setTimedOut(true), 5000)
    lockScroll(true)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const goal = done ? 100 : Math.min(target, 95)
    const id = setInterval(() => {
      setShown((s) => (s >= goal ? s : s + Math.max(1, Math.round((goal - s) / 6))))
    }, 30)
    return () => clearInterval(id)
  }, [target, done])

  useEffect(() => {
    if (shown < 100 || started.current) return
    started.current = true
    const tl = gsap.timeline({
      onComplete: () => {
        setGone(true)
        lockScroll(false)
      },
    })
    tl.to(el.current.querySelector('.pl-inner'), { yPercent: -40, opacity: 0, duration: 0.6, ease: 'power3.in' })
      .add(onDone, '-=0.1')
      .to(el.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.2')
  }, [shown, onDone])

  if (gone) return null
  return (
    <div className="preloader" ref={el} role="status" aria-live="polite">
      <div className="pl-inner">
        <span className="pl-mark">ESK</span>
        <span className="pl-count">{Math.min(shown, 100)}%</span>
        <span className="pl-bar"><i style={{ transform: `scaleX(${Math.min(shown, 100) / 100})` }} /></span>
        <span className="pl-note">Loading the 3D scene</span>
      </div>
    </div>
  )
}
