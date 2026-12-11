# Business Expense Manager

An offline-first income and expense tracker for small businesses and freelancers in India. Amounts are in
rupees, GST is there when you need it and hidden when you don't, and nothing leaves your device: every
record is stored in the browser (IndexedDB) and the app installs and works offline as a PWA.

**Live:** https://business-expense-tracker-nine.vercel.app (the app itself is at `/app`)

---

## Features

- **Dashboard:** balance across accounts, monthly income, expenses and profit, a monthly trend, top
  categories, budgets and recurring items that are due.
- **Transactions:** a fast table with search, filters and tags. Add from anywhere with `N`, open the command
  palette with `⌘K` / `Ctrl+K`, or use quick-add. Deleting moves a row to a 30-day trash instead of erasing it.
- **GST done properly:** choose during onboarding whether you're GST-registered (or decide later). Pick a
  rate (0, 5, 12, 18 or 28%) and the app splits it into CGST and SGST when you and the client or vendor are in
  the same state, or charges IGST when you're not. The party's GSTIN is copied onto each transaction, so old
  reports don't change when a contact is edited.
- **Clients and vendors**, several accounts and tags. Quick-add understands
  payment words like "gpay" or "card" and files them under the right mode.
- **Recurring transactions** (weekly, every N weeks, monthly, yearly or every N days) and **monthly budgets per
  category**, shown as green, amber or red bars.
- **Reports** by month, quarter or year, with CSV export.
- **Settings:** light and dark themes, colour palettes, compact or comfortable density, alerts.
- **Marketing site** at `/` with live UI mockups, privacy and terms pages, and a demo-request form.

## How it's built

| | |
|---|---|
| UI | React 18, React Router 6 |
| Build | Vite 5 |
| Storage | Dexie (IndexedDB), with versioned schema migrations |
| Offline | Workbox through `vite-plugin-pwa`, scoped to `/app/` |
| Charts | Hand-written SVG, no chart library |
| Styling | Tailwind CSS and one design-token stylesheet shared by the app and the landing page |
| Contact form | A Vercel Edge function that sends email through Resend |
| Hosting | Vercel, with a strict Content-Security-Policy in `vercel.json` |

Some decisions worth pointing out:

- **No backend for your data.** Only the demo-request form talks to a server. The database schema has
  been migrated five times in place (`src/db/db.js`), so existing users keep their data across upgrades.
- **Two apps in one deploy.** The marketing site and the app share one build. The PWA manifest is scoped to
  `/app/`, so the installed app opens straight into the dashboard, and installs that cached the old start
  URL are redirected there.
- **Small, dependency-free helpers** in `src/lib/`: GST maths (`gst.js`), cadence maths for recurring entries
  (`rrule.js`), an RFC 4180 CSV writer (`csv.js`), period bucketing for reports (`period.js`), and
  `safeWrite`, which wraps every database write with success and error toasts.
- **Checked on a 375px phone:** the transactions table becomes cards and the settings sections collapse.

## Run it locally

You need Node 18+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the build locally
```

The app needs no environment variables. The demo-request form needs `RESEND_API_KEY` in Vercel (optionally
`TO_EMAIL` and `FROM_EMAIL`); use `vercel dev` to run the Edge function locally.

## Project layout

```
api/contact.js            # Edge function: demo requests → Resend
src/
├── App.jsx               # routes: marketing site at /, app at /app/*
├── routes/               # Dashboard, Transactions, Reports, Settings
├── routes/landing/       # Home, Privacy, Terms
├── components/           # modals, table, command palette, quick-add, onboarding, charts
├── landing/              # marketing sections and mockups
├── db/                   # Dexie schema and migrations, seed and demo data
├── hooks/                # Dexie-backed React hooks
├── lib/                  # GST, recurrence, CSV, formatting, alerts, safeWrite
└── styles.css            # design tokens
vite.config.js            # Vite and PWA manifest
vercel.json               # SPA rewrites, CSP, cache headers
```

## Author

Built by [Pratyush](https://pratyushbuilds.com/engineering), a software engineer in Hyderabad, India.

## License

© Pratyush. The source is public to read and learn from. It is not licensed for reuse or
redistribution.
