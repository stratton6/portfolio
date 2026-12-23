import fallback from '@content'

const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

// The site works without the backend (e.g. on static hosting): content falls
// back to the bundled copy of backend/portfolio/content.json.
export async function loadPortfolio() {
  try {
    const res = await fetch(`${API}/portfolio/`, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(res.status)
    const data = await res.json()
    if (!data?.profile) throw new Error('bad payload')
    return data
  } catch {
    return fallback
  }
}

export const fallbackContent = fallback

export async function sendMessage(form) {
  try {
    const res = await fetch(`${API}/contact/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(form),
    })
    const ct = res.headers.get('content-type') || ''
    if (ct.includes('application/json')) {
      const body = await res.json()
      if (res.ok) return { ok: true }
      if (res.status === 400) return { ok: false, errors: body }
      if (res.status === 429) return { ok: false, message: 'Too many messages — please try again later.' }
    }
    if (res.status !== 404 && res.status !== 405) throw new Error(res.status)
  } catch (e) {
    if (!(e instanceof TypeError)) return { ok: false, message: 'Something went wrong. Please email me directly.' }
  }
  // No backend reachable: deliver through FormSubmit instead.
  if (form.company) return { ok: true }
  const res = await fetch(`https://formsubmit.co/ajax/${fallback.profile.email}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ name: form.name, email: form.email, message: form.message, _subject: `Portfolio message from ${form.name}` }),
  })
  return res.ok ? { ok: true } : { ok: false, message: 'Could not send right now. Please email me directly.' }
}
