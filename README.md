# elishastraton.org

Personal portfolio of **Elisha Straton Kimario**: a Django REST API with a React + Three.js front end.

## Stack

| Layer | Tech |
| --- | --- |
| Back end | Django 5, Django REST Framework, WhiteNoise, SQLite |
| Front end | React 19, Vite, Three.js via React Three Fiber + drei |
| Motion | Lenis smooth scrolling, GSAP ScrollTrigger |

## Features

- Real-time 3D scene (distorting core, orbit rings, floating shapes, particle field) that moves to a new pose for each section, reacts to the pointer and to phone tilt, and scales down on mobile
- Smooth scrolling, word-by-word heading reveals, a pinned horizontal project gallery on desktop, a scroll-drawn timeline, and tool marquees that react to scroll speed
- A draggable 3D tag sphere, 3D tilt cards with glare, magnetic buttons, a custom cursor
- Command menu (Ctrl/⌘ K), light and dark themes, a live Arusha clock, copy-email
- Contact form → Django API (stored in admin, optional email notification), with spam protection (throttling + honeypot) and a FormSubmit fallback on static hosting
- Preloader that tracks real progress, reduced-motion support, still works when WebGL fails, SEO meta + JSON-LD
- Layouts for every screen from 320px phones to wide desktops

## Develop

```bash
# Back end
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_portfolio      # load content.json
.venv/bin/python manage.py createsuperuser     # for /admin
.venv/bin/python manage.py runserver

# Front end (second terminal) → http://localhost:5173 (proxies /api to Django)
cd frontend
npm install
npm run dev
```

## Edit content

All text lives in `backend/portfolio/content.json`. Run `manage.py seed_portfolio` to load it into the database, or edit everything in `/admin`. The front end bundles the same file as a fallback, so the site also works without the API.

## Production

**Full stack (Django serves everything):**

```bash
cd frontend && npm ci && npm run build
cd ../backend && cp .env.example .env   # fill in values, export them
.venv/bin/python manage.py migrate && .venv/bin/python manage.py seed_portfolio
.venv/bin/python manage.py collectstatic --noinput
.venv/bin/gunicorn config.wsgi --bind 0.0.0.0:8000
```

**Static only (GitHub Pages):** `.github/workflows/pages.yml` builds `frontend/` and publishes it, with `CNAME` kept for the custom domain. Set Settings → Pages → Source to *GitHub Actions*.

## Tests

```bash
cd backend && .venv/bin/python manage.py test portfolio
```
