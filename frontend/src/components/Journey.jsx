import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { reducedMotion } from '../lib/state'
import Split from './Split'

const KIND = { education: 'Education', certification: 'Certification', work: 'Work' }

export default function Journey({ items }) {
  const el = useRef()
  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.tl-fill', { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true },
      })
      gsap.utils.toArray('.tl-item').forEach((it) => {
        gsap.from(it.querySelector('.tl-card'), {
          x: it.classList.contains('right') ? 60 : -60,
          opacity: 0,
          rotateY: it.classList.contains('right') ? -12 : 12,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: it, start: 'top 85%' },
        })
        ScrollTrigger.create({ trigger: it, start: 'top 60%', toggleClass: 'lit' })
      })
    }, el)
    return () => ctx.revert()
  }, [items])

  return (
    <section id="journey" className="band journey" ref={el}>
      <div className="wrap">
        <div className="section-head center">
          <p className="eyebrow" data-reveal>Journey</p>
          <Split text="Education & certifications." accent={['certifications.']} />
        </div>
        <ol className="timeline">
          <span className="tl-line" aria-hidden="true"><i className="tl-fill" /></span>
          {items.map((t, i) => (
            <li key={t.title} className={`tl-item ${i % 2 ? 'right' : 'left'}`}>
              <span className="tl-dot" aria-hidden="true" />
              <div className="tl-card">
                <div className="tl-meta">
                  <span className="period">{t.period}</span>
                  <span className={`kind k-${t.kind}`}>{KIND[t.kind]}</span>
                </div>
                <h3>{t.title}</h3>
                {t.org && <p className="org">{t.org}</p>}
                <p>{t.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

