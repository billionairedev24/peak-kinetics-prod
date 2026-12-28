# API Cost Reduction (Phase 5)

Goal: public page views must not cost API requests. The Spring Boot API on
Fly.io now serves **admin traffic and form submissions only**; everything a
visitor reads is served from cache.

## How public content is served now

| Content | Before | After |
|---|---|---|
| Site settings | Server fetch, 5-min ISR | Unchanged, plus Cloudflare edge cache on the API response |
| Reviews (homepage) | Browser fetched `/api/reviews` on every visit | Server-fetched with 1-hour ISR; rendered into the page |
| Videos (homepage) | Browser fetched `/api/videos` on every visit | Server-fetched with 1-hour ISR |
| Blog list | Browser fetched `/api/blog` on every visit | Server-fetched with 1-hour ISR; search filters locally |
| Blog post | Browser fetched `/api/blog/{id}` | Server-fetched with 1-hour ISR |
| Contact / callback / review forms | POST to API | Unchanged (always dynamic, never cached) |
| Admin | Authenticated API calls | Unchanged (never cached) |

Freshness: new reviews, videos, and blog posts appear on the public site
within **1 hour** (settings within 5 minutes). If a post must appear
immediately, redeploying the frontend forces a refresh; on-demand
revalidation can be added later if needed.

## Cache layers

1. **Next.js ISR** (`frontend/lib/public-data-server.ts`) — each payload is
   fetched at most once per revalidation window across all visitors.
   OpenNext stores regenerated pages in R2.
2. **Cloudflare edge cache on API responses** — server fetches send
   `cf: { cacheTtl, cacheEverything }`, and the backend sends
   `Cache-Control: public, max-age=300, stale-while-revalidate=86400`
   plus ETags (`ShallowEtagHeaderFilter`), so repeat fetches are cheap
   revalidations, often 304s.
3. **Cloudflare Cache Rules (dashboard — Sam, one-time setup)** for the API
   hostname (`api.peakkineticspt.com`):
   - Rule 1 — *Cache public GETs*: hostname equals `api.peakkineticspt.com`
     AND method is GET AND URI path does not start with `/api/admin/`
     AND path does not start with `/api/reviews/admin/`
     → Cache eligibility: **Eligible for cache**, Edge TTL: *Respect origin*
     (the backend headers above drive it).
   - Rule 2 — *Bypass authenticated traffic*: request has a `Cookie`
     header containing `auth` (or any cookie) OR path starts with
     `/api/admin/` → **Bypass cache**. Place this rule **above** Rule 1.
   - Never cache non-GET requests (Cloudflare doesn't by default).
   Dashboard rules can't be set from this repo; the code-side layers above
   work without them, but Rule 1 is what stops ISR revalidation fetches
   from reaching Fly.io at all.

## Fly.io: cheapest hosting (Sam's decision)

`fly.toml` now runs the cheapest safe configuration:
`auto_stop_machines = true`, `auto_start_machines = true`,
`min_machines_running = 0`, and **1 shared CPU / 1024 MB** (the smallest
size the JVM runs safely on — 512 MB risks OOM during boot + Flyway).
The machine stops when idle and starts on the next request.

**Expected result:** machine ≈ **$1–3/month** at admin/form-only traffic
(billed only while running), uploads $0 on the R2 free tier once the
volume is retired (below), vs ≈ $15/month today (always-on 2 CPU / 2 GB
+ volume). Aiven Postgres is unchanged.

**Cold-start tradeoff:** the first request after an idle spell waits for
the JVM to boot (~5–8s). Who can hit that:
- A patient submitting the contact/callback/review form (the form shows
  its normal sending state; the request completes after boot).
- Sam opening the admin panel after a quiet period.
- The hourly ISR revalidation fetch — invisible to visitors, and the
  fetch has a 3s timeout with a static fallback, so a cold start during
  revalidation just means the previous cached page serves a little longer.

Public page views never wait on the API anymore, so the cold start is no
longer on the patient-facing path. If form latency ever matters more than
the saving, revert in `fly.toml`: `auto_stop_machines = false`,
`min_machines_running = 1` (always-warm, billed 24/7).

## Uploads → Cloudflare R2 (one-time setup for Sam)

Uploads currently land on the `peak_uploads` Fly volume (~$0.15/GB/mo,
and it pins the app to one machine). The code already supports R2
(`R2StorageService`, with `LocalStorageService` as fallback): when all
five `R2_*` settings are present, uploads go to R2 and return
`uploads.peakkineticspt.com` URLs. Do these steps **in order**:

> Steps 1–2 are automated by `./scripts/setup-r2.sh` (interactive, re-runnable;
> it stages the secrets, which go live on the next manual backend deploy).

1. **Create the bucket:** Cloudflare dashboard → R2 → Create bucket
   `peak-kinetics-uploads`. Add a custom domain `uploads.peakkineticspt.com`
   to the bucket (R2 → bucket → Settings → Custom Domains) so files are
   publicly readable. Create an R2 API token (R2 → Manage API Tokens)
   with Object Read & Write on this bucket; note the Access Key ID and
   Secret Access Key.
2. **Set the five secrets** (triggers a redeploy):
   ```
   flyctl secrets set --app peak-kinetics-api \
     R2_ENDPOINT='https://<account-id>.r2.cloudflarestorage.com' \
     R2_ACCESS_KEY_ID='…' \
     R2_SECRET_ACCESS_KEY='…' \
     R2_BUCKET='peak-kinetics-uploads' \
     R2_PUBLIC_BASE_URL='https://uploads.peakkineticspt.com'
   ```
3. **Verify activation:** `flyctl logs --app peak-kinetics-api` should
   show `R2 storage configured for bucket=peak-kinetics-uploads` (not
   "Using local storage fallback"). Upload a test image in Admin → Blog
   and confirm the returned URL is on `uploads.peakkineticspt.com` and
   the object appears in the R2 bucket. Existing volume uploads keep
   working at their old URLs until migrated; copy any still-referenced
   files to R2 if their URLs are in live content.
4. **Only after step 3 passes:** remove the `[[mounts]]` block from
   `fly.toml`, redeploy (`flyctl deploy`), then destroy the volume:
   `flyctl volumes destroy peak_uploads --app peak-kinetics-api`.
   Removing the mount before R2 is verified would lose uploads, which
   is why the block is still in `fly.toml` today.

## Measuring before/after

Actuator metrics are exposed to authenticated users only:

```
GET /actuator/metrics/http.server.requests
```

Returns per-route request counts (`uri` tag). To compare:
1. Before deploying Phase 5 (or from existing logs), note the counts for
   `/api/reviews`, `/api/videos`, `/api/blog/**`, `/api/site-settings`
   over a representative day.
2. A week after deploy, read the same metric (counts reset on restart —
   with scale-to-zero, use `fly logs` request lines or Grafana OTLP
   export if enabled for durable numbers).
3. Expect public GET routes to drop to roughly one request per
   revalidation window (plus edge-cache misses), while POST routes
   (forms) stay flat — that's real usage, not waste.

`fly metrics` also shows machine running time: after Phase 5 the machine
should be stopped most of the day, which is where the bill drops.

## What must stay dynamic (and why)

- **POST /api/messages, POST /api/reviews** — form submissions; caching
  would lose patient messages.
- **/api/admin/**, /api/reviews/admin/**, blog admin endpoints** —
  authenticated; never cached, `Cache-Control` is not set on them.
- **Blog list with a non-published status filter** (admin draft views) —
  the controller only adds cache headers for published listings, and
  single posts only when the post itself is published.
