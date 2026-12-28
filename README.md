# Site Progress — Daily Report (v1.0.0)

A single-page static website for daily site progress reports (built for atrium
skylight glass installation, works for any activity):

- **Activities** — one per work item, each with its own plan (image, or PDF —
  page 1 is converted in the browser).
- **Markup** — draw the area completed each day on the plan: rectangle, square
  or polygon, preset/custom colours, transparent / hatch / solid fill, each
  shape tagged with a date and optional label. Select/move, delete, undo,
  pinch/button zoom and pan.
- **Table** — Date · Item · Quantity · Unit · Remarks, with cumulative totals
  per item + unit.
- **Photos** — dated site photos with captions (compressed on-device).
- **Report / PDF** — live A4-landscape preview exactly as the PDF prints:
  heading, table (that day's rows + cumulative), plan with markup up to the
  report date (today's area outlined stronger, legend below), 2 site photos
  beside the plan; extra table rows / photos continue on extra pages.
  **Drag the plan or photos on the preview to move them**, drag the corner
  handle (or slider) to resize. Download or share a real PDF file.

No build step, no server, no accounts. `index.html` is the whole app
(`favicon.svg` beside it). The only optional network use is pdf.js from a CDN,
loaded lazily only when a PDF plan is uploaded.

## ⚠️ Where your data lives

All activities, plans, markup, table entries and photos are stored **in the
browser on the device you use** (IndexedDB) — nothing is uploaded to the host.
That means:

- Use the **same phone and same browser** every day, and don't clear that
  browser's site data.
- Tap **Backup export** regularly (one JSON file including images) and keep it
  somewhere safe (e.g. send it to yourself on WhatsApp/Telegram/Drive).
  **Backup import** restores it on any device/browser.
- Private/incognito mode may not keep data — use a normal tab.

## Hosting options

### Cloudflare Workers (static assets)

`wrangler.jsonc` is included (name `site-progress`, assets = this folder):

```bash
npx wrangler deploy
```

Or connect the GitHub repo in the Cloudflare dashboard
(Workers & Pages → Create → connect repo, no build command, output = repo root).

### Cloudflare Pages

Create a Pages project from the GitHub repo (or drag-and-drop this folder):
build command = *(none)*, output directory = `/` (root).

### GitHub Pages

Push this folder to a repo, then Settings → Pages → deploy from branch
(`main`, root). `.nojekyll` is included so files are served as-is.

All three serve the same static files; pick one. HTTPS (all of them) is
recommended so IndexedDB and the Share button work reliably on the phone.

## Version

- **v1.0.0 — 2026-12-28**: first release (activities, plan markup, quantity
  table with cumulative, dated photos, movable-image A4-landscape preview,
  PDF download/share, backup export/import).
