import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { loadPortfolio, fallbackContent } from './lib/api'
import { useMedia, useTheme } from './lib/hooks'
import { motion, reducedMotion } from './lib/state'
import { startScroll, gsap, ScrollTrigger } from './lib/scroll'
import Preloader from './components/Preloader'
import Nav from './components/Nav'
import Cursor from './components/Cursor'
import CommandPalette from './components/CommandPalette'
import Progress from './components/Progress'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Skills from './components/Skills'
import Work from './components/Work'
import Journey from './components/Journey'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Toast from './components/Toast'
import SafeScene from './components/SafeScene'

const Scene = lazy(() => import('./three/Scene'))

export default function App() {
  const [data, setData] = useState(null)
  const [sceneReady, setSceneReady] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [theme, toggleTheme] = useTheme()
  const mobile = useMedia('(max-width: 760px)')
  const root = useRef()

  useEffect(() => {
    loadPortfolio().then(setData)
  }, [])

  const notify = useCallback((text) => {
    setToast({ text, id: Date.now() })
  }, [])

  // Pointer + device tilt feed the 3D scene's parallax.
  useEffect(() => {
    const onMove = (e) => {
      motion.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      motion.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onTilt = (e) => {
      if (e.gamma == null) return
      motion.pointerX = Math.max(-1, Math.min(1, e.gamma / 30))
      motion.pointerY = Math.max(-1, Math.min(1, (45 - e.beta) / 30))
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('deviceorientation', onTilt, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('deviceorientation', onTilt)
    }
  }, [])

  // Keyboard shortcut for the command palette.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Smooth scroll + scroll-linked reveals, once content is on the page.
  useLayoutEffect(() => {
    if (!data) return
    const stop = startScroll()
    const ctx = gsap.context(() => {
      if (reducedMotion) return
      gsap.utils.toArray('.split').forEach((el) => {
        gsap.from(el.querySelectorAll('.w > span'), {
          yPercent: 115,
          rotate: 4,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.04,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          delay: Number(el.dataset.reveal) || 0,
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })
    }, root)
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => {
      ctx.revert()
      stop()
      window.removeEventListener('load', refresh)
    }
  }, [data])

  const content = data || fallbackContent

  return (
    <div ref={root} className={loaded ? 'app is-loaded' : 'app'}>
      <a className="skip" href="#about">Skip to content</a>
      <Preloader ready={!!data && sceneReady} onDone={() => setLoaded(true)} />
      <SafeScene onFail={() => setSceneReady(true)}>
        <Suspense fallback={null}>
          <Scene theme={theme} mobile={mobile} onReady={() => setSceneReady(true)} />
        </Suspense>
      </SafeScene>
      <div className="grain" aria-hidden="true" />
      <Progress />
      <Cursor />
      <Nav theme={theme} onTheme={toggleTheme} onPalette={() => setPaletteOpen(true)} profile={content.profile} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        profile={content.profile}
        onTheme={toggleTheme}
        notify={notify}
      />
      {data && (
        <main>
          <Hero profile={data.profile} loaded={loaded} />
          <Marquee items={data.tools} />
          <About profile={data.profile} />
          <Skills skills={data.skills} tools={data.tools} mobile={mobile} />
          <Work projects={data.projects} />
          <Journey items={data.timeline} />
          <Contact profile={data.profile} notify={notify} />
        </main>
      )}
      {data && <Footer profile={data.profile} />}
      <Toast toast={toast} />
    </div>
  )
}
