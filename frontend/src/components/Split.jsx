import { Fragment } from 'react'

// Wraps each word in a mask so it can slide up into view.
export default function Split({ text, as: Tag = 'h2', className = '', accent }) {
  const words = text.split(' ')
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden="true">
            <span className={accent && accent.includes(w) ? 'accent' : undefined}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
