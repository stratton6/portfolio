import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { reducedMotion } from '../lib/state'
import Split from './Split'
import TagSphere from './TagSphere'

export default function Skills({ skills, tools }) {
  const el = useRef()
  const groups = [...new Set(skills.map((s) => s.group))]

  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.bar i').forEach((bar) => {
        gsap.from(bar, {
          scaleX: 0,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: { trigger: bar, start: 'top 92%' },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [skills])

  return (
    <section id="skills" className="band skills" ref={el}>
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow" data-reveal>Skills</p>
          <Split text="A toolkit for the whole stack." accent={['whole']} />
          <p className="lead" data-reveal>From the terminal to the browser — the languages, frameworks and systems I work with every week. Drag the sphere to spin it.</p>
        </div>
        <div className="skills-grid">
          <div className="sphere-wrap" data-reveal>
            <TagSphere tags={tools} />
          </div>
          <div className="skill-groups">
            {groups.map((g, gi) => (
              <div className="skill-group" key={g} data-reveal={gi * 0.08}>
                <h3>{g}</h3>
                <ul>
                  {skills.filter((s) => s.group === g).map((s) => (
                    <li key={s.name}>
                      <span className="sk-name">{s.name}</span>
                      <span className="sk-val">{s.level}%</span>
                      <span className="bar" role="meter" aria-valuenow={s.level} aria-valuemin="0" aria-valuemax="100" aria-label={s.name}>
                        <i style={{ width: `${s.level}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
