import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { reducedMotion } from '../lib/state'
import Split from './Split'
import Tilt from './Tilt'

function Counter({ value, suffix }) {
  const el = useRef()
  useEffect(() => {
    if (reducedMotion) return
    const o = { v: 0 }
    const tw = gsap.to(o, {
      v: value,
      duration: 2,
      ease: 'power3.out',
      scrollTrigger: { trigger: el.current, start: 'top 90%' },
      onUpdate: () => { if (el.current) el.current.textContent = Math.round(o.v) + suffix },
    })
    return () => tw.kill()
  }, [value, suffix])
  return <b ref={el}>{value + suffix}</b>
}

export default function About({ profile }) {
  return (
    <section id="about" className="band about">
      <div className="wrap about-grid">
        <div className="about-photo" data-reveal>
          <Tilt max={10} className="photo-card">
            <img src={profile.photo} alt={`Portrait of ${profile.name}`} width="800" height="1200" loading="lazy" />
            <div className="photo-shine" />
          </Tilt>
          <div className="chip chip-a">Based in <b>Arusha, TZ</b></div>
          <div className="chip chip-b">Full-stack <b>& Git</b></div>
          <div className="chip chip-c">Daily OS <b>Windows / Linux</b></div>
        </div>

        <div className="about-text">
          <p className="eyebrow" data-reveal>About me</p>
          <Split text="Building things that matter, one commit at a time." accent={['matter,']} />
          {profile.about.map((p, i) => (
            <p key={i} className="lead" data-reveal={0.1 * i}>{p}</p>
          ))}
          <dl className="stats">
            {profile.stats.map((s) => (
              <div key={s.label} data-reveal>
                <dt>{s.label}</dt>
                <dd><Counter value={s.value} suffix={s.suffix} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="wrap traits">
        {profile.traits.map((t, i) => (
          <Tilt key={t.title} className="trait" max={8} data-reveal={i * 0.08}>
            <span className="trait-shape" aria-hidden="true" />
            <h3>{t.title}</h3>
            <p>{t.text}</p>
          </Tilt>
        ))}
      </div>
    </section>
  )
}
