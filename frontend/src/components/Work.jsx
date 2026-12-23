import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { reducedMotion } from '../lib/state'
import Split from './Split'
import Tilt from './Tilt'
import Icon from './Icon'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'programs', label: 'Programs' },
]
const STATUS = { live: 'Live', building: 'In progress', done: 'Completed' }

function Cover({ p, i }) {
  // A small 3D-feeling illustration per project, built from layered shapes.
  const initials = p.title.replace(/[^A-Za-z +]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
  return (
    <div className={`cover cover-${i % 4}`} aria-hidden="true">
      <span className="cv-orb" />
      <span className="cv-ring" />
      <span className="cv-grid" />
      <span className="cv-mark">{initials}</span>
    </div>
  )
}

export default function Work({ projects }) {
  const [filter, setFilter] = useState('all')
  const section = useRef()
  const track = useRef()
  const list = projects.filter((p) => filter === 'all' || p.category === filter)

  useLayoutEffect(() => {
    if (reducedMotion) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px)', () => {
      const distance = () => Math.max(0, track.current.scrollWidth - window.innerWidth + 64)
      gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current.querySelector('.work-pin'),
          pin: true,
          scrub: 1,
          start: 'top top',
          end: () => '+=' + distance(),
          invalidateOnRefresh: true,
        },
      })
    })
    mm.add('(max-width: 899px)', () => {
      gsap.utils.toArray('.project', track.current).forEach((card) => {
        gsap.from(card, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 90%' } })
      })
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [filter])

  return (
    <section id="work" className="band work" ref={section}>
      <div className="work-pin">
        <div className="wrap work-head">
          <div>
            <p className="eyebrow">Selected work</p>
            <Split text="Projects & experience." accent={['experience.']} />
          </div>
          <div className="filters" role="tablist" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button key={f.id} role="tab" aria-selected={filter === f.id} className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>
                {f.label}
                <span>{f.id === 'all' ? projects.length : projects.filter((p) => p.category === f.id).length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="track-wrap">
          <div className="track" ref={track}>
            {list.map((p, i) => {
              const Wrap = p.url ? 'a' : 'div'
              return (
                <Tilt as="article" key={p.title} className="project" max={6} data-cursor={p.url ? 'Open' : undefined}>
                  <Wrap {...(p.url ? { href: p.url, target: '_blank', rel: 'noopener' } : {})} className="project-link">
                    <Cover p={p} i={i} />
                    <div className="project-body">
                      <div className="project-top">
                        <span className="kicker">{p.kicker}</span>
                        <span className={`status s-${p.status}`}>{STATUS[p.status]}</span>
                      </div>
                      <h3>{p.title}</h3>
                      <p>{p.description}</p>
                      <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                      {p.link_label && (
                        <span className={p.url ? 'project-cta' : 'project-cta muted'}>
                          {p.link_label} {p.url && <Icon name="out" size={16} />}
                        </span>
                      )}
                    </div>
                  </Wrap>
                </Tilt>
              )
            })}
            <div className="project project-end">
              <p>Have an idea worth building?</p>
              <a href="#contact" className="btn btn-primary">Start a project <Icon name="arrow" /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
