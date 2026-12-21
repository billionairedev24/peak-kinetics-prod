# Runbook — Cloudflare frontend (Workers / OpenNext)

**Purpose:** operate everything Cloudflare-side for the frontend and
the edge in front of the API: the OpenNext Worker, build settings,
env vars, domains, cache rules, WAF, HSTS, Access, and Turnstile.

**Project:** Worker `peak-kinetics-prod` (config:
`frontend/wrangler.toml`), built with the OpenNext Cloudflare
adapter (`pnpm pages:build` → `.open-next/`). Design background:
[../opennext-migration.md](../opennext-migration.md).

## Prerequisites

- Cloudflare account access to the `peakkineticspt.com` zone and
  Workers & Pages. `npx wrangler login` for CLI work.
- Node 22 + pnpm 10 locally for preview/deploys from a laptop.

## Build and deploy settings (dashboard)

Workers & Pages → **peak-kinetics-prod** → Settings → Build:

| Setting | Value |
|---|---|
| Build command | `pnpm install && pnpm pages:build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `frontend` |
| Production branch | `main` (test on `release-2` previews first — see [ci-cd.md](ci-cd.md)) |

Deployment is driven by `frontend/wrangler.toml` (Worker entry
`.open-next/worker.js`, assets `.open-next/assets`). If the project
still has a Pages-style **build output directory**
(`.vercel/output/static`) configured, remove it — that was the old
next-on-pages adapter.

Manual deploy from a laptop (same result):

```bash
cd frontend && pnpm install && pnpm deploy
```

Local preview in the Workers runtime before deploying:
`pnpm preview`, then check homepage, a service page, and
`/admin/settings`.

## One-time platform setup

### R2 incremental-cache bucket (required before first deploy)

OpenNext stores regenerated ISR pages in R2; deploy fails without
the bucket:

```bash
cd frontend
npx wrangler r2 bucket create peak-kinetics-inc-cache
```

Binding `NEXT_INC_CACHE_R2_BUCKET` is already declared in
`wrangler.toml`, along with the `NEXT_CACHE_DO_QUEUE` Durable Object
(revalidation queue) and `WORKER_SELF_REFERENCE`. Nothing else to
configure; don't delete this bucket (it's a cache — deleting it is
safe but forces full regeneration).

### Cloudflare Images

The `IMAGES` binding powers `next/image` optimization. Free
allowance is 5,000 unique transformations/month (plenty here). If a
deploy reports the binding unavailable: dashboard → **Images →
Transformations** → enable, then redeploy.

## Environment variables

`NEXT_PUBLIC_*` values are baked in **at build time** — changing one
requires a redeploy. Set them in the dashboard (Settings →
Environment variables) per environment, or in `wrangler.toml [vars]`.

| Variable | Required? | Value / source |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `https://api.peakkineticspt.com` (already in `wrangler.toml [vars]`). Frontend appends `/api` (`frontend/lib/api-config.ts`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Yes | Site key from the Turnstile widget (below). Without it, public forms can't render the widget |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | No | Cloudflare Web Analytics token (Analytics & Logs → Web Analytics). Analytics stays off until set |

For preview environments, point `NEXT_PUBLIC_API_URL` at production
only if you accept previews writing to the prod API; otherwise leave
previews read-only in practice (forms will fail against a wrong API
URL — that's the safe failure).

## Custom domains and DNS

Zone `peakkineticspt.com` (all records proxied/orange-cloud):

| Hostname | Points to | Notes |
|---|---|---|
| `peakkineticspt.com` + `www` | Worker `peak-kinetics-prod` (Workers → Settings → Domains & Routes → add custom domains) | TLS automatic |
| `api.peakkineticspt.com` | CNAME → `peak-kinetics-api.fly.dev` | Cert on Fly ([fly-backend.md](fly-backend.md#domain-and-certificate)) |
| `uploads.peakkineticspt.com` | R2 custom domain | [r2-uploads.md](r2-uploads.md) |
| `.net` / `.shop` / `.us` zones | Bulk Redirect → `https://peakkineticspt.com` | Set up in [../cloudflare-domains.md](../cloudflare-domains.md) |

Verify after any DNS change: `curl -sI https://peakkineticspt.com`
→ 200; `curl -s https://api.peakkineticspt.com/actuator/health` →
`{"status":"UP"}`.

## Cache Rules (API hostname)

These stop ISR revalidation fetches from reaching Fly at all.
Dashboard → zone → **Caching → Cache Rules**. Order matters —
**Rule 2 above Rule 1**:

- **Rule 2 — Bypass authenticated traffic:** hostname equals
  `api.peakkineticspt.com` AND (URI path starts with `/api/admin/`
  OR request has a `Cookie` header containing `auth`) → **Bypass
  cache**.
- **Rule 1 — Cache public GETs:** hostname equals
  `api.peakkineticspt.com` AND method is GET AND URI path does not
  start with `/api/admin/` AND path does not start with
  `/api/reviews/admin/` → **Eligible for cache**, Edge TTL:
  *Respect origin* (backend sends `max-age=300,
  stale-while-revalidate=86400` + ETags).

Never cache non-GET (Cloudflare doesn't by default). Background:
[../api-cost.md](../api-cost.md#cache-layers). Verify: load the
homepage twice, then check `flyctl metrics` — the machine should
stay stopped between revalidations.

## WAF and rate limiting

Zone → **Security → WAF**:

1. Enable **Managed rules** (Cloudflare Free Managed Ruleset).
2. Add **rate-limiting rules** as the outer layer over the app's
   in-memory limiter:
   - `/api/admin/auth/*` POSTs: 10 requests / 5 min per IP → Block
     (mirrors the backend `RateLimitFilter`).
   - `/api/messages` + `/api/reviews` POSTs: 20 / 5 min per IP →
     Block.
3. Consider **Bot Fight Mode** (Security → Bots) — test the booking
   flow after enabling; it can challenge legitimate embedded
   widgets.

## HSTS

The app already sends HSTS (without `preload`). Zone → **SSL/TLS →
Edge Certificates → HSTS**: enable with max-age 12 months,
includeSubDomains on. **Preload is a one-way commitment** (removal
takes months) — submit to the preload list only as a deliberate
decision, after every subdomain (api, uploads, www) is confirmed
HTTPS-only.

## Authenticated Origin Pulls (origin lockdown)

The Fly origin (`peak-kinetics-api.fly.dev`) is directly reachable,
bypassing Cloudflare. The app enforces auth itself, so this is
defense-in-depth. To close it: zone → **SSL/TLS → Origin Server →
Authenticated Origin Pulls** → enable for `api.peakkineticspt.com`,
and configure Fly to require the client certificate (Fly supports
mTLS via `flyctl certs` / proxy config — coordinate with a deploy
window; a misconfiguration takes the API offline). Simpler
alternative: a Cloudflare Transform Rule injecting a shared-secret
header that the backend checks — requires a code change; track as a
deliberate hardening task, not a dashboard toggle.

## Cloudflare Access (/admin outer layer)

Zero Trust → **Access → Applications** → self-hosted application
covering `peakkineticspt.com/admin*` (and the API admin paths if
desired), policy: allow Sam's email(s) only, session duration 24 h.

Then wire the backend to validate Access JWTs:

```bash
flyctl secrets set --app peak-kinetics-api \
  CLOUDFLARE_ACCESS_TEAM_DOMAIN='<team>.cloudflareaccess.com' \
  CLOUDFLARE_ACCESS_AUDIENCE='<aud-tag-from-the-application>'
```

Verify: open `/admin` in a private window → Access login appears
before the app login; `curl` the API admin path without an Access
cookie → 403. Full walkthrough:
[../cloudflare-domains.md](../cloudflare-domains.md) (Access section).

## Turnstile

Dashboard → **Turnstile → Add widget**: name `peak-kinetics`,
hostnames `peakkineticspt.com`, `www.peakkineticspt.com` (add
`localhost` for dev). Widget mode: Managed.

- **Site key** → frontend env `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
  (redeploy after setting).
- **Secret key** → Fly secret `CLOUDFLARE_TURNSTILE_SECRET`
  ([fly-backend.md](fly-backend.md#secrets)). Prod fails closed
  without it — forms reject everything.

Verify: submit the contact form on the live site (should succeed);
submit with the widget blocked (should be rejected).

## Rollback

Dashboard → Workers & Pages → peak-kinetics-prod → **Deployments**
→ previous deployment → **Rollback**. Or redeploy the previous
commit. ISR cache in R2 is version-agnostic; no data migration is
involved in a frontend rollback.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Deploy fails: R2 bucket not found | `peak-kinetics-inc-cache` never created | Create it (above) and redeploy |
| Pages show stale settings >5 min | ISR revalidation blocked (DO queue / self-reference) | Check Worker logs (dashboard → Logs); confirm `WORKER_SELF_REFERENCE` binding points at `peak-kinetics-prod` |
| Images 404 / unoptimized | Images binding unavailable | Enable Images → Transformations; redeploy |
| Forms fail with Turnstile errors | Site key and secret from different widgets, or secret unset in Fly | Re-copy both keys from the same widget; redeploy frontend + restart backend |
| Admin reachable without Access prompt | Access app hostname/path mismatch, or Fly secrets unset (filter disabled) | Check the Access application paths and both `CLOUDFLARE_ACCESS_*` secrets |
