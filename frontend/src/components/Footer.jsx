import { scrollTo } from '../lib/scroll'
import { SECTIONS } from '../lib/state'
import Icon, { GitHubIcon } from './Icon'

export default function Footer({ profile }) {
  return (
    <footer className="footer">
      <div className="wrap foot-top">
        <nav aria-label="Footer">
          {SECTIONS.map((s) => (
            <a key={s.id} href={'#' + s.id} onClick={(e) => { e.preventDefault(); scrollTo('#' + s.id) }}>{s.label}</a>
          ))}
        </nav>
        <div className="foot-social">
          <a className="icon-btn" href={profile.github} target="_blank" rel="noopener" aria-label="GitHub"><GitHubIcon /></a>
          <a className="icon-btn" href={profile.whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp"><Icon name="chat" /></a>
          <a className="icon-btn" href={`mailto:${profile.email}`} aria-label="Email"><Icon name="mail" /></a>
          <button className="icon-btn" onClick={() => scrollTo(0)} aria-label="Back to top"><Icon name="up" /></button>
        </div>
      </div>
      <p className="wordmark" aria-hidden="true">{profile.name}</p>
      <div className="wrap foot-bottom">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Arusha, Tanzania</span>
      </div>
    </footer>
  )
}
