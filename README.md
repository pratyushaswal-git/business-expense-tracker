# Business Expense Manager

Offline-first expense tracker for Indian SMBs. PWA, INR-by-default, GST when you need it.
Built with React + Vite + Dexie (IndexedDB).

- **App:** `/app/*` — Dashboard, Transactions, Reports, Settings
- **Marketing site:** `/` — Hero, features, Privacy, Terms, Contact

---

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # serve the built dist/ locally
```

The app has no backend dependency for normal use — everything is in IndexedDB.
The contact form on the marketing site posts to a Vercel Edge function
(`api/contact.js`) which calls [Resend](https://resend.com) to deliver the email.

---

## Environment variables (production only)

The contact form needs these set in **Vercel → Project Settings → Environment Variables**.
Local dev doesn't need them unless you want to test form submission end-to-end (use
`vercel dev` to run the Edge function locally with env vars from `.env.local`).

| Name             | Required | Default                  | Purpose |
|------------------|----------|--------------------------|---------|
| `RESEND_API_KEY` | yes      | —                        | `re_xxx` from [resend.com/api-keys](https://resend.com/api-keys). |
| `TO_EMAIL`       | no       | `pratyush.aswal@gmail.com` | Where demo requests are delivered. |
| `FROM_EMAIL`     | no       | `onboarding@resend.dev`   | Resend's shared sender works without domain verification. Swap to `noreply@<your-domain>` once you've verified a custom domain in Resend. |

Email subject lines are always prefixed with `[Expense Manager]` so they're easy
to filter in your inbox.

---

## Project layout

```
api/
  contact.js              Vercel Edge function (Resend integration)
src/
  App.jsx                 Thin top-level router (/app/* vs /*)
  main.jsx                React root + Providers (Theme, Density, Palette, Toast, Confirm)
  components/             App-side UI (modals, table, sidebar, topbar, charts, widgets)
  components/AppShell.jsx Layout for /app/* (sidebar + topbar + outlet + global modals)
  landing/                Marketing site (LandingNav, Hero, FeatureBlock, Footer, ContactForm…)
  routes/                 App pages (Dashboard, Transactions, Reports, Settings)
  routes/landing/         Marketing pages (Home, Privacy, Terms, Contact)
  hooks/                  Dexie-bound React hooks
  lib/                    Pure helpers (format, gst, alerts, safeWrite, icons, …)
  db/                     Dexie schema + seed + demo data
  styles.css              Single design-token sheet for the whole app + landing
public/
  icon-192.png, icon-512.png   PWA icons
  screenshots/                 Marketing screenshots (captured from the running app)
vite.config.js            Vite + vite-plugin-pwa (manifest scope = /app/)
vercel.json               SPA rewrites, CSP, cache headers
```

---

## Deployment

The repo is deploy-ready on Vercel:

```bash
vercel --prod
```

After the first deploy, set `RESEND_API_KEY` in the Vercel dashboard, then redeploy
(or trigger a deploy by pushing). The marketing site lives at `/`, the app at `/app/`.

The PWA manifest is scoped to `/app/`, so new installs open straight to the app.
Already-installed PWAs whose cached `start_url` is `/` are bounced to `/app/` by
the landing's `StandaloneRedirect` component (display-mode check).

---

## Tech

| Layer         | Choice                                    |
|---------------|-------------------------------------------|
| Framework     | React 18 + Vite                           |
| Storage       | Dexie.js (IndexedDB)                      |
| Routing       | React Router v6 (with v7 future flags on) |
| Charts        | Hand-written SVG (no Recharts)            |
| Offline       | Workbox via vite-plugin-pwa               |
| Contact form  | Resend (Vercel Edge function)             |
| Deploy        | Vercel                                    |
