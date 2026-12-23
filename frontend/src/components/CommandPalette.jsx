import { useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS } from '../lib/state'
import { scrollTo, lockScroll } from '../lib/scroll'
import Icon from './Icon'

export default function CommandPalette({ open, onClose, profile, onTheme, notify }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef()

  const actions = useMemo(
    () => [
      ...SECTIONS.map((s) => ({ label: `Go to ${s.label}`, icon: 'arrow', run: () => scrollTo('#' + s.id) })),
      { label: 'Download CV', icon: 'doc', run: () => window.open(profile.cv, '_blank', 'noopener') },
      {
        label: 'Copy email address',
        icon: 'copy',
        run: () => navigator.clipboard?.writeText(profile.email).then(() => notify('Email copied to clipboard')),
      },
      { label: 'Send an email', icon: 'mail', run: () => (window.location.href = `mailto:${profile.email}`) },
      { label: 'Chat on WhatsApp', icon: 'chat', run: () => window.open(profile.whatsapp, '_blank', 'noopener') },
      { label: 'Open GitHub profile', icon: 'code', run: () => window.open(profile.github, '_blank', 'noopener') },
      { label: 'Toggle light / dark theme', icon: 'sun', run: onTheme },
    ],
    [profile, onTheme, notify],
  )

  const list = actions.filter((a) => a.label.toLowerCase().includes(q.trim().toLowerCase()))

  useEffect(() => {
    if (!open) return
    setQ('')
    setI(0)
    lockScroll(true)
    const t = setTimeout(() => input.current?.focus(), 30)
    return () => {
      clearTimeout(t)
      lockScroll(false)
    }
  }, [open])

  if (!open) return null

  const run = (a) => {
    onClose()
    setTimeout(a.run, 60)
  }
  const onKey = (e) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => (n + 1) % Math.max(1, list.length)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => (n - 1 + list.length) % Math.max(1, list.length)) }
    else if (e.key === 'Enter' && list[i]) run(list[i])
  }

  return (
    <div className="palette-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command menu" onKeyDown={onKey}>
        <label className="palette-search">
          <Icon name="search" />
          <input
            id="palette-input"
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setI(0) }}
            placeholder="Type a command or search…"
            aria-controls="palette-list"
            aria-activedescendant={list[i] ? `pa-${i}` : undefined}
            autoComplete="off"
          />
          <kbd>Esc</kbd>
        </label>
        <ul id="palette-list" role="listbox">
          {list.map((a, n) => (
            <li
              key={a.label}
              id={`pa-${n}`}
              role="option"
              aria-selected={n === i}
              className={n === i ? 'on' : ''}
              onMouseEnter={() => setI(n)}
              onClick={() => run(a)}
            >
              <Icon name={a.icon} />
              {a.label}
            </li>
          ))}
          {!list.length && <li className="empty">No matches for “{q}”</li>}
        </ul>
      </div>
    </div>
  )
}
