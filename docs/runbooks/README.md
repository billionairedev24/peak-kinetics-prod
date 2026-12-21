# Peak Kinetics — Operations Runbooks

Step-by-step procedures for running the Peak Kinetics platform in
production. Each runbook is self-contained: purpose, prerequisites,
exact steps, how to verify it worked, how to roll back, and the
failures you're most likely to hit.

**These runbooks are the canonical home for operational procedures.**
Older docs (`docs/week1-manual-steps.md` etc.) describe the original
bootstrap; where they overlap with a runbook, follow the runbook.
Design rationale lives in the reference docs linked from each runbook
(`docs/api-cost.md`, `docs/security-review.md`, `docs/google-seo.md`,
`docs/opennext-migration.md`, `docs/deployment-overview.md`).

## The platform in one picture

| Piece | Where | Runbook |
|---|---|---|
| Frontend (Next.js/OpenNext) | Cloudflare Workers, `peak-kinetics-prod` | [cloudflare-frontend.md](cloudflare-frontend.md) |
| Backend (Spring Boot) | Fly.io app `peak-kinetics-api` (iad) | [fly-backend.md](fly-backend.md) |
| Database | Aiven Postgres, schema `peakkinetics` | [database-aiven.md](database-aiven.md) |
| Uploads | Cloudflare R2 `peak-kinetics-uploads` (Fly volume until migrated) | [r2-uploads.md](r2-uploads.md) |
| Email | Resend | [email-resend.md](email-resend.md) |
| Google presence | Business Profile + Search Console | [google.md](google.md) |
| CI / dependencies | GitHub Actions + Dependabot | [ci-cd.md](ci-cd.md) |
| Every secret, one table | — | [secrets-inventory.md](secrets-inventory.md) |
| Taking release-2 live | — | [go-live-checklist.md](go-live-checklist.md) |

## Conventions

- `<placeholder>` = a value from Sam's accounts (password manager,
  dashboard). Never commit real values; runbooks name variables only.
- Commands assume `flyctl` and `wrangler` are installed and logged in
  (`flyctl auth login`, `npx wrangler login`).
- **Branch flow:** work lands on `release-2`, is tested there, then
  merges to `main` for production. See [ci-cd.md](ci-cd.md).
- After any production change, run the smoke tests in
  [go-live-checklist.md](go-live-checklist.md#phase-c--smoke-tests).

## Quick answers

| I want to… | Go to |
|---|---|
| Deploy a backend change | [fly-backend.md](fly-backend.md#deploy) |
| Change the clinic address/phone/hours | Admin → Site Settings (no deploy; see [go-live-checklist.md](go-live-checklist.md#phase-c--smoke-tests)) |
| Rotate a secret | [secrets-inventory.md](secrets-inventory.md) |
| See why forms are failing | [fly-backend.md](fly-backend.md#troubleshooting) |
| Roll back a bad deploy | [fly-backend.md](fly-backend.md#rollback) / [cloudflare-frontend.md](cloudflare-frontend.md#rollback) |
| Restore the database | [database-aiven.md](database-aiven.md#restore-from-backup) |
