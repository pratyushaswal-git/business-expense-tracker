# Screenshots

The marketing site (`/`) references PNG screenshots from this folder. When a
file is missing, the page falls back to a styled placeholder card — nothing
breaks, just looks less polished.

To replace the placeholders with real screenshots, capture these views at the
listed viewport, save as PNG, and drop them in here. The filenames are wired
in `src/landing/Hero.jsx` and `src/routes/landing/Home.jsx`.

| File                | Used in              | Source view                                                              | Viewport     |
|---------------------|----------------------|--------------------------------------------------------------------------|--------------|
| `dashboard.png`     | Hero                 | `/app/` with demo data loaded, full Dashboard                            | 1280 × 800   |
| `quick-add.png`     | Feature: Quick capture | `/app/` with the quick-add bar focused, preview chips visible           | 1280 × 360   |
| `gst-modal.png`     | Feature: GST + parties | Add Transaction modal open, GST section expanded, preview panel visible | 720 × 720    |
| `recurring.png`     | Feature: Recurring   | `/app/` with at least one rule due → Recurring Due Widget expanded       | 1280 × 600   |
| `reports.png`       | Feature: Multi-account | `/app/reports` with charts populated                                   | 1280 × 800   |

## Quick recipe (any browser)

1. `npm run dev`, open `http://localhost:5173/app/`
2. Settings → Data → **Load demo data** (yes, replace)
3. For each view in the table above:
   - Resize the window to the listed viewport (DevTools → device emulation works)
   - Capture with your OS / browser tool (Chrome: Cmd/Ctrl+Shift+P → "Capture full size screenshot")
   - Save as `<filename>.png` in this folder
4. Refresh `/` — the placeholders are gone

## Notes

- 2x retina captures (e.g. 2560 × 1600) are fine; the page scales them down responsively.
- PNG is preferred; the layout looks better against the gradient blob backgrounds.
- Vercel auto-serves PNGs with long cache headers (see `vercel.json`).
