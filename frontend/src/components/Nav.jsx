import { useEffect, useRef, useState } from 'react'
import { motion, SECTIONS } from '../lib/state'
import { scrollTo, lockScroll } from '../lib/scroll'
import Icon from './Icon'

export default function Nav({ theme, onTheme, onPalette, profile }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const lastY = useRef(0)
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    let id
    const loop = () => {
      const a = Math.round(motion.section)
      setActive((p) => (p === a ? p : a))
      const y = window.scrollY
      setScrolled(y > 40)
      if (Math.abs(y - lastY.current) > 6) {
        setHidden(y > lastY.current && y > 400)
        lastY.current = y
      }
      id = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    lockScroll(open)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    requestAnimationFrame(() => scrollTo('#' + id))
  }

  return (
    <>
    <header className={`nav ${hidden && !open ? 'nav-hidden' : ''} ${scrolled ? 'nav-solid' : ''}`}>
      <a href="#home" className="brand" onClick={go('home')} aria-label={`${profile.name}, back to top`}>
        <span className="brand-mark" aria-hidden="true">ES</span>
        <span>Elisha<b>.</b></span>
      </a>
      <nav className="links" aria-label="Main">
        {SECTIONS.slice(1).map((s, i) => (
          <a key={s.id} href={'#' + s.id} onClick={go(s.id)} className={active === i + 1 ? 'on' : ''}>
            {s.label}
          </a>
        ))}
      </nav>
      <div className="nav-tools">
        <button className="kbd-btn" onClick={onPalette} aria-label="Open command menu">
          <Icon name="search" size={16} />
          <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>
        <button className="icon-btn" onClick={onTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
        <button className="icon-btn burger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
    </header>

      <div id="mobile-menu" className={open ? 'menu open' : 'menu'} aria-hidden={!open}>
        <nav aria-label="Mobile">
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={'#' + s.id} onClick={go(s.id)} tabIndex={open ? 0 : -1} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : '0s' }}>
              {s.label}
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={`mailto:${profile.email}`} tabIndex={open ? 0 : -1}>{profile.email}</a>
          <span>{profile.location}</span>
        </div>
      </div>
    </>
  )
}
