import { useState } from 'react'
import { sendMessage } from '../lib/api'
import { useClock } from '../lib/hooks'
import Split from './Split'
import Magnetic from './Magnetic'
import Icon, { GitHubIcon } from './Icon'

const EMPTY = { name: '', email: '', message: '', company: '' }

function validate(f) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.'
  if (f.message.trim().length < 10) e.message = 'Your message should be at least 10 characters.'
  return e
}

export default function Contact({ profile, notify }) {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [note, setNote] = useState('')
  const time = useClock(profile.timezone)

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setState('sending')
    const res = await sendMessage(form)
    if (res.ok) {
      setState('sent')
      setForm(EMPTY)
      notify('Message sent — thank you!')
    } else {
      setState('error')
      if (res.errors) setErrors(Object.fromEntries(Object.entries(res.errors).map(([k, v]) => [k, [].concat(v)[0]])))
      setNote(res.message || 'Please check the highlighted fields.')
    }
  }

  const copy = () => navigator.clipboard?.writeText(profile.email).then(() => notify('Email copied to clipboard'))

  return (
    <section id="contact" className="band contact">
      <div className="wrap contact-grid">
        <div className="contact-intro">
          <p className="eyebrow" data-reveal>Get in touch</p>
          <Split as="h2" className="huge" text="Let's build something together." accent={['together.']} />
          <p className="lead" data-reveal>
            Internship opportunities, collaboration ideas, or just want to talk Django, Git or Linux? I'm always happy to connect.
          </p>
          <ul className="channels" data-reveal>
            <li>
              <a href={`mailto:${profile.email}`}><Icon name="mail" /><span><small>Email</small>{profile.email}</span></a>
              <button className="icon-btn" onClick={copy} aria-label="Copy email address"><Icon name="copy" /></button>
            </li>
            <li>
              <a href={profile.whatsapp} target="_blank" rel="noopener"><Icon name="chat" /><span><small>WhatsApp</small>{profile.phone}</span></a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener"><GitHubIcon /><span><small>GitHub</small>@{profile.github.split('/').pop()}</span></a>
            </li>
            <li>
              <span className="static"><Icon name="pin" /><span><small>Location · {time} now</small>{profile.location} · Remote-ready</span></span>
            </li>
          </ul>
        </div>

        <form className="form" onSubmit={submit} noValidate data-reveal="0.1">
          {state === 'sent' ? (
            <div className="sent" role="status">
              <span className="sent-icon"><Icon name="send" size={28} /></span>
              <h3>Message received.</h3>
              <p>Thanks for reaching out — I'll get back to you soon, usually within a day.</p>
              <button type="button" className="btn btn-ghost" onClick={() => setState('idle')}>Send another</button>
            </div>
          ) : (
            <>
              <div className={errors.name ? 'field bad' : 'field'}>
                <input id="c-name" name="name" value={form.name} onChange={set('name')} placeholder=" " autoComplete="name" aria-invalid={!!errors.name} aria-describedby="e-name" />
                <label htmlFor="c-name">Your name</label>
                <span id="e-name" className="err">{errors.name}</span>
              </div>
              <div className={errors.email ? 'field bad' : 'field'}>
                <input id="c-email" name="email" type="email" value={form.email} onChange={set('email')} placeholder=" " autoComplete="email" aria-invalid={!!errors.email} aria-describedby="e-email" />
                <label htmlFor="c-email">Email address</label>
                <span id="e-email" className="err">{errors.email}</span>
              </div>
              <div className={errors.message ? 'field bad' : 'field'}>
                <textarea id="c-message" name="message" rows="5" value={form.message} onChange={set('message')} placeholder=" " aria-invalid={!!errors.message} aria-describedby="e-message" maxLength={5000} />
                <label htmlFor="c-message">Tell me about your project or opportunity</label>
                <span id="e-message" className="err">{errors.message}</span>
              </div>
              <input className="hp" id="c-company" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={set('company')} aria-hidden="true" />
              <Magnetic strength={0.2}>
                <button className="btn btn-primary btn-wide" disabled={state === 'sending'}>
                  {state === 'sending' ? 'Sending…' : 'Send message'} <Icon name="send" />
                </button>
              </Magnetic>
              {state === 'error' && <p className="form-note" role="alert">{note}</p>}
            </>
          )}
        </form>
      </div>
    </section>
  )
}
