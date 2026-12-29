# Site Progress — Daily Report (v2.0.0)

A website for daily site progress reports (built for atrium skylight glass
installation, works for any activity):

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

## Shared storage (v2.0.0) — no PIN, by design

Hosted on **Vercel** with **Vercel Blob** storage, all activities, plans,
markup, table entries and photos are stored on the server and shared:
**anyone with the link can view, add and edit — there is no PIN or login**
(Sagar's site people all use the same link). Keep the link within the team.

- Data syncs automatically (small ● Synced / ● Saving… / ● Offline status in
  the header). Edits from two people merge per activity (newest wins);
  deletions sync too.
- Everything is also cached in the phone browser (IndexedDB), so the app
  keeps working offline and syncs when back online.
- Existing phone data from v1 uploads to the server automatically on the
  first visit to the Vercel site.
- **Backup export** still downloads one self-contained JSON file (images
  embedded); **Backup import** restores it anywhere.
- Free Hobby limits: 1 GB Blob storage, 10 GB transfer/month, 2,000
  uploads/month. Compressed photos are ~0.3–0.6 MB, so 1 GB is years of
  daily reports. Crossing a limit pauses Blob for 30 days (no bill).

## Hosting

### Vercel (main — shared storage)

Import this GitHub repo as a Vercel project (no build command; `index.html`
is served static and `api/*.js` become functions), then create a **Blob
store** in the project (Storage tab) and connect it — that sets
`BLOB_READ_WRITE_TOKEN` automatically. Redeploy once after connecting the
store. The only dependency is `@vercel/blob` (see `package.json`).

API (no auth, size/type limits only):

- `GET /api/data` — all activities as versioned JSON from private Blob
  `site-progress/data.json`
- `PUT /api/data` — save with `baseVersion`; `409` if someone else saved
  first (client merges and retries)
- `POST /api/upload` — image upload (jpeg/png/webp, max 3 MB) to private
  Blob `site-progress/images/<id>.jpg`
- `GET /api/file?p=…` — stream a stored image (path-guarded, immutable cache)
- `DELETE /api/file?p=…` — delete a stored image (cleanup)

If Blob isn't configured the API returns `503 storage-not-configured` and
the app gracefully runs local-only.

### Cloudflare (fallback — local-only)

`wrangler.jsonc` is included (name `site-progress`, assets = this folder):
`npx wrangler deploy`, or connect the repo in the Cloudflare dashboard.
Note: on Cloudflare there is no `/api`, so that copy stores data **only in
each visitor's browser** (v1 behaviour) and does not share/sync. Use the
Vercel link for the team.

## Version

- **v2.0.0 — 2026-12-29**: shared server storage on Vercel Blob (no PIN —
  anyone with the link can view/add/edit), automatic sync + merge, offline
  cache, existing phone data migrates up automatically.
- **v1.0.1 — 2026-12-28**: removed the data-storage notice from the home screen.
- **v1.0.0 — 2026-12-28**: first release (activities, plan upload, daily
  markup, quantity table with cumulative, dated photos, movable-image
  A4-landscape preview, PDF download/share, backup export/import;
  browser-only storage).
