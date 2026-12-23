import { useEffect, useRef, useState } from 'react'
import { gsap, scrollTo } from '../lib/scroll'
import { reducedMotion } from '../lib/state'
import { useClock } from '../lib/hooks'
import Magnetic from './Magnetic'
import Icon from './Icon'

function Typer({ words }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(reducedMotion ? words[0].length : 0)
  const [del, setDel] = useState(false)
  useEffect(() => {
    if (reducedMotion) return
    const word = words[i]
    const t = setTimeout(
      () => {
        if (!del && n < word.length) setN(n + 1)
        else if (!del) setDel(true)
        else if (n > 0) setN(n - 1)
        else { setDel(false); setI((i + 1) % words.length) }
      },
      !del && n === word.length ? 1800 : del ? 35 : 70,
    )
    return () => clearTimeout(t)
  }, [n, del, i, words])
  return (
    <span className="typer" aria-label={words.join(', ')}>
      <span aria-hidden="true">{words[i].slice(0, n)}</span>
      <i aria-hidden="true" />
    </span>
  )
}

export default function Hero({ profile, loaded }) {
  const el = useRef()
  const time = useClock(profile.timezone)
  const [first, ...rest] = profile.name.split(' ')

  useEffect(() => {
    if (!loaded || reducedMotion) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.from('.hero-name .ch', { yPercent: 120, rotateX: -80, opacity: 0, duration: 1.3, stagger: 0.03 })
        .from('.hero [data-in]', { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, '-=0.9')
      // Parallax out as you scroll past.
      gsap.to('.hero-inner', {
        yPercent: -18,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: el.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [loaded])

  const chars = (word, k) =>
    [...word].map((c, i) => (
      <span className="ch" key={k + i}>{c}</span>
    ))

  return (
    <section id="home" className="hero" ref={el}>
      <div className="hero-inner">
        {profile.available && (
          <p className="badge" data-in>
            <i className="pulse" /> {profile.availability}
          </p>
        )}
        <h1 className="hero-name" aria-label={profile.name}>
          <span className="line" aria-hidden="true">{chars(first, 'a')}</span>
          <span className="line accent-line" aria-hidden="true">{chars(rest.join(' '), 'b')}</span>
        </h1>
        <p className="hero-role" data-in>
          <Typer words={profile.roles} />
        </p>
        <p className="hero-intro" data-in>{profile.intro}</p>
        <div className="hero-cta" data-in>
          <Magnetic>
            <a href="#work" className="btn btn-primary" onClick={(e) => { e.preventDefault(); scrollTo('#work') }}>
              See my work <Icon name="arrow" />
            </a>
          </Magnetic>
          <Magnetic>
            <a href={profile.cv} className="btn btn-ghost" target="_blank" rel="noopener">
              <Icon name="doc" /> Download CV
            </a>
          </Magnetic>
        </div>
      </div>
      <div className="hero-meta" data-in>
        <span><Icon name="pin" size={16} /> {profile.location}</span>
        <span><Icon name="clock" size={16} /> {time} local time</span>
        <button className="scroll-cue" onClick={() => scrollTo('#about')} aria-label="Scroll to about">
          <span>Scroll</span><i />
        </button>
      </div>
    </section>
  )
}
