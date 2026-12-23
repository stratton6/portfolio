import { useEffect, useState } from 'react'

export default function Toast({ toast }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!toast) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 2600)
    return () => clearTimeout(t)
  }, [toast])
  return (
    <div className={show ? 'toast show' : 'toast'} role="status" aria-live="polite">
      {toast?.text}
    </div>
  )
}
