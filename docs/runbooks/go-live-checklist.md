# Go-live checklist — release-2 → production

Ordered end-to-end checklist for taking `release-2` live. Work top
to bottom; don't skip the verification steps. Runbook links give
the detail for each item.

## Phase A — Pre-deploy (accounts and config)

- [ ] **CI green** on the release-2 head: `backend`,
      `frontend-build`, `e2e` ([ci-cd.md](ci-cd.md)).
- [ ] **Fly secrets complete** — `flyctl secrets list --app peak-kinetics-api`
      covers every "Yes" row in
      [secrets-inventory.md](secrets-inventory.md), especially:
  - [ ] `JWT_SECRET` ≥ 64 chars (prod refuses to start otherwise)
  - [ ] `CLOUDFLARE_TURNSTILE_SECRET` (forms fail closed without it)
  - [ ] `DATABASE_URL` / `DATABASE_USERNAME` / `DATABASE_PASSWORD`
  - [ ] `RESEND_API_KEY`
  - [ ] No wide `CORS_ALLOWED_ORIGIN_PATTERNS` override
- [ ] **R2 cache bucket exists:** `npx wrangler r2 bucket create peak-kinetics-inc-cache`
      (deploy fails without it — [cloudflare-frontend.md](cloudflare-frontend.md#r2-incremental-cache-bucket-required-before-first-deploy)).
- [ ] **R2 uploads** (can trail go-live; volume fallback works):
      bucket + token + five `R2_*` secrets per
      [r2-uploads.md](r2-uploads.md). Volume retirement is a
      separate, later step.
- [ ] **Cloudflare build settings** correct (build/deploy commands,
      root `frontend`, no `.vercel/output/static` output dir).
- [ ] **Frontend env vars** set: `NEXT_PUBLIC_API_URL`,
      `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (redeploy after setting —
      build-time values).
- [ ] **Turnstile widget** hostnames include `peakkineticspt.com`
      and `www.peakkineticspt.com`.
- [ ] **Cache Rules** in place (bypass rule above cache rule —
      [cloudflare-frontend.md](cloudflare-frontend.md#cache-rules-api-hostname)).
- [ ] **WAF rate-limit rules** for auth + form endpoints.
- [ ] **Cloudflare Access** application covers `/admin*`; Fly has
      both `CLOUDFLARE_ACCESS_*` secrets.
- [ ] **Database ready:** `peakkinetics` schema exists
      ([database-aiven.md](database-aiven.md#one-time-schema-setup));
      fresh manual backup taken
      (`pg_dump … -Fc`) before the release deploy.
- [ ] **Resend domain verified** (green in Resend dashboard) and a
      test email delivered with `dkim=pass`.
- [ ] **DNS:** apex + www → Worker custom domains; `api` CNAME →
      Fly (proxied); `flyctl certs show api.peakkineticspt.com` =
      Ready.

## Phase B — Deploy (order matters)

1. [ ] **Merge release-2 → main** via PR (all checks green).
2. [ ] **Backend first** (migrations must land before the frontend
       that may depend on new endpoints/settings):
       `flyctl deploy --app peak-kinetics-api --remote-only` from
       repo root on `main`.
3. [ ] **Verify backend:** boot log shows Flyway validated +
       migrated, no `PROD CONFIG:` errors;
       `curl https://api.peakkineticspt.com/actuator/health` → UP.
4. [ ] **Frontend:** Cloudflare builds from `main` automatically
       (or `pnpm deploy` from `frontend/`). Watch the build log to
       success.
5. [ ] **Verify frontend:** homepage loads with real clinic photos
       and the Gattis Rd address; `/admin/settings` loads.

## Phase C — Smoke tests

Run every item on the production URLs (private browser window):

- [ ] Homepage: hero, photos, hours/address correct, Book Online +
      Call buttons work; mobile sticky Call/Book bar present.
- [ ] A service page (e.g. `/services/vestibular-therapy`) and a
      condition page load with correct titles.
- [ ] **Contact/callback form:** submit a test message → success
      state → appears in Admin → Messages. (First submit after idle
      may take ~8 s — scale-to-zero cold start.)
- [ ] **Booking:** Book Online opens the scheduling flow.
- [ ] **Admin login:** Access prompt (if enabled) → app login →
      dashboard loads.
- [ ] **Settings propagation:** Admin → Site Settings → change a
      visible value (e.g. hours note) → save → public site reflects
      it within ~5 minutes → revert.
- [ ] **Upload:** Admin → Blog → upload a test image → URL loads
      (R2 domain if migrated, `/uploads/` otherwise).
- [ ] **Email:** forgot-password for your admin account → email
      arrives, reset link works and points at
      `peakkineticspt.com`.
- [ ] **Reviews:** homepage shows the live review summary (or
      nothing, if no reviews — never a fake rating); review
      submission form works.
- [ ] **WhatsApp:** chat button opens `wa.me` with page-appropriate
      prefilled text.
- [ ] **SEO basics:** `https://peakkineticspt.com/sitemap.xml`
      loads and lists service/condition/area pages;
      `robots.txt` disallows `/admin/` and `/api/`.
- [ ] **Security spot-checks:** `/admin` requires auth in a private
      window; `curl -sI https://peakkineticspt.com` shows CSP +
      HSTS headers; an unauthenticated
      `GET /api/messages/admin` returns 401/403.

## Phase D — Post-launch (first week)

- [ ] Submit sitemap in Search Console; claim/verify the Business
      Profile; paste Google URLs into Admin → Site Settings
      ([google.md](google.md)).
- [ ] Uptime monitor on `https://peakkineticspt.com` and
      `https://api.peakkineticspt.com/actuator/health`
      (UptimeRobot setup in [../week3-manual-steps.md](../week3-manual-steps.md)).
- [ ] Watch Fly metrics: machine stopped most of the day (cost
      goal); check `/actuator/metrics/http.server.requests` after a
      week vs the pre-release baseline
      ([../api-cost.md](../api-cost.md#measuring-beforeafter)).
- [ ] Retire the Fly volume once R2 uploads are verified
      ([r2-uploads.md](r2-uploads.md) step 6).
- [ ] Delete legacy GCP/Vonage GitHub secrets if the GCP VM is
      retired ([ci-cd.md](ci-cd.md#legacy-workflow-do-not-use)).

## Rollback triggers

Roll back immediately if any of these appear after deploy:

- `/actuator/health` not UP after 5 minutes, or boot loop in logs.
- Forms failing for real users (Turnstile or 500s) — check
  `CLOUDFLARE_TURNSTILE_SECRET` first; that's a fix-forward, not a
  rollback, if it's just the missing secret.
- Admin unreachable or settings edits not propagating.
- Data corruption signs (wrong content served, migration errors).

**Rollback procedure:**

1. Frontend: Cloudflare → Deployments → previous deployment →
   Rollback ([cloudflare-frontend.md](cloudflare-frontend.md#rollback)).
2. Backend: `flyctl releases rollback <last-good> --app peak-kinetics-api`,
   then health-check. Remember: code rollback doesn't undo
   migrations — additive migrations are safe; anything else needs
   the [database restore path](database-aiven.md#restore-from-backup)
   and a deliberate decision.
3. Announce/verify: re-run the smoke tests on the rolled-back
   version before declaring recovery.
