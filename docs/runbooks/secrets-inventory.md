# Secrets inventory — Peak Kinetics

Every secret and environment variable across the platform: name,
where it lives, what it does, and how to rotate it. **Names only —
never write values in this file or anywhere in the repo.** Values
live in Fly secrets, Cloudflare dashboard env vars, GitHub secrets,
and Sam's password manager.

Coverage: derived from `backend/src/main/resources/application*.yml`,
`fly.toml`, `frontend/wrangler.toml`, frontend `process.env` usage,
and `.github/workflows/*.yml` (2026-12-20).

## Backend — Fly secrets (`flyctl secrets set --app peak-kinetics-api`)

| Name | Required | Purpose | Rotation |
|---|---|---|---|
| `DATABASE_URL` | Yes | JDBC URL to Aiven Postgres | Aiven: reset user password / new service → set new URL trio → verify boot |
| `DATABASE_USERNAME` | Yes | DB user | With `DATABASE_URL` |
| `DATABASE_PASSWORD` | Yes | DB password | Aiven → reset password → `flyctl secrets set` → verify `/actuator/health` |
| `JWT_SECRET` | Yes (≥64 chars) | Signs admin JWTs; prod refuses to start below 64 chars | `openssl rand -base64 64` → set → all admins re-login. Rotate on any suspicion of exposure |
| `RESEND_API_KEY` | Yes | Resend email sending | Resend: create new key → set → test send → delete old key |
| `RESEND_FROM_ADDRESS` | No (default set) | From header; domain must be Resend-verified | Config change, not a secret rotation |
| `RESEND_REPLY_TO` | No (default set) | Reply-To header | Config change |
| `APP_BASE_URL` | No (default set) | Canonical URL in emailed links | Config change; only with a domain change |
| `CLOUDFLARE_TURNSTILE_SECRET` | Yes | Turnstile server verification (fail-closed without it) | Turnstile widget → rotate secret → set → test a form |
| `CLOUDFLARE_ACCESS_TEAM_DOMAIN` | Recommended | Enables CF Access JWT validation on admin routes | Changes only if the Zero Trust team changes |
| `CLOUDFLARE_ACCESS_AUDIENCE` | Recommended | AUD tag of the Access application | Access app → copy AUD → set (pair with team domain) |
| `AUTH_COOKIE_DOMAIN` | No (default `.peakkineticspt.com`) | Auth cookie domain | Only with a domain change |
| `AUTH_COOKIE_SECURE` | No (default `true`) | Auth cookie Secure flag | Leave `true` |
| `AUTH_COOKIE_SAME_SITE` | No (default `Strict`) | Auth cookie SameSite | Leave `Strict` |
| `CORS_ALLOWED_ORIGINS` | No (default apex+www) | Exact CORS origins | Only if frontend hostname changes |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | **Leave unset** | Pattern CORS origins; default is pinned. A wider override re-opens a fixed hole | If present and wide: `flyctl secrets unset` |
| `R2_ENDPOINT` | For R2 | `https://<account-id>.r2.cloudflarestorage.com` | Stable per account |
| `R2_ACCESS_KEY_ID` | For R2 | R2 token (Object R/W, bucket-scoped) | R2: create new token → set pair → test upload → delete old token |
| `R2_SECRET_ACCESS_KEY` | For R2 | R2 token secret | With `R2_ACCESS_KEY_ID` |
| `R2_BUCKET` | For R2 | `peak-kinetics-uploads` | Config change |
| `R2_PUBLIC_BASE_URL` | For R2 | `https://uploads.peakkineticspt.com` | Config change |
| `GOOGLE_BUSINESS_ENABLED` | No (default `false`) | GBP API sync switch | Config change |
| `GOOGLE_OAUTH_CLIENT_ID` | If GBP sync | Google OAuth client | Google Cloud console → rotate → re-run OAuth flow for a new refresh token |
| `GOOGLE_OAUTH_CLIENT_SECRET` | If GBP sync | Google OAuth secret | With client ID |
| `GOOGLE_OAUTH_REFRESH_TOKEN` | If GBP sync | Long-lived refresh token for the GBP account | Re-run OAuth consent flow; revoke old token in Google account |
| `GOOGLE_BUSINESS_ACCOUNT` | If GBP sync | `accounts/<id>` ref | Config change |
| `GOOGLE_BUSINESS_LOCATION` | If GBP sync | `locations/<id>` ref | Config change |
| `TWILIO_ENABLED` | No (default `false`) | SMS switch (off = no-op) | Config change |
| `TWILIO_ACCOUNT_SID` | If SMS | Twilio account SID | Twilio console |
| `TWILIO_AUTH_TOKEN` | If SMS | Twilio auth token | Twilio: roll token → set → test SMS |
| `TWILIO_PHONE_NUMBER` | If SMS | Sending number | Config change |
| `GRAFANA_OTLP_ENABLED` | No (default `false`) | OTLP export switch | Config change |
| `GRAFANA_OTLP_ENDPOINT` | If OTLP | Grafana Cloud OTLP gateway | Grafana Cloud → Connections |
| `GRAFANA_OTLP_AUTH` | If OTLP | OTLP Authorization header value | Grafana: new API key → set → verify ingestion |

Non-secret backend env in `fly.toml [env]` (versioned in git):
`SPRING_PROFILES_ACTIVE=prod`, `STORAGE_UPLOAD_DIR=/app/uploads`,
`JAVA_TOOL_OPTIONS` (heap sizing).

## Frontend — Cloudflare env vars (dashboard or `wrangler.toml [vars]`)

Build-time values (`NEXT_PUBLIC_*`): changing one requires a
redeploy. None are secret in the cryptographic sense (they ship to
browsers), but treat the dashboard as their source of truth.

| Name | Required | Purpose | Rotation |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `https://api.peakkineticspt.com` (in `wrangler.toml`) | Config change |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Yes | Turnstile widget site key (pairs with Fly's `CLOUDFLARE_TURNSTILE_SECRET`) | Rotate with the widget secret |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | No | Cloudflare Web Analytics beacon token | Analytics & Logs → Web Analytics → regenerate |

CI-only (not production config): `PLAYWRIGHT_BASE_URL`, `CI` —
set by GitHub Actions / Playwright config.

## GitHub Actions secrets

Current CI (`ci.yml`) needs **no secrets** (read-only token only).
The legacy `deploy.yml` references retired GCP/Vonage secrets
(`GCP_VM_SSH_KEY`, `GCP_VM_USER`, `INSTANCE_IP`, `VONAGE_API_KEY`,
`VONAGE_API_SECRET`, `VONAGE_FROM_NUMBER`, plus DB/JWT/Resend/Google
copies). The workflow is dispatch-only and superseded — delete
these GitHub secrets once Sam confirms the GCP VM is retired
(see [ci-cd.md](ci-cd.md#legacy-workflow-do-not-use)).

## Rotation playbook (any secret)

1. Create the new value at the provider (don't delete the old yet).
2. `flyctl secrets set NAME='<new>' --app peak-kinetics-api` (or
   dashboard env for frontend vars + redeploy).
3. Verify: boot log clean (no `PROD CONFIG:` lines), health 200,
   and the dependent flow works (form submit, email send, upload,
   admin login — per the table's runbook).
4. Delete/revoke the old value at the provider.
5. Update the password manager entry with the rotation date.

## Hygiene checklist (quarterly)

- [ ] `flyctl secrets list` matches this inventory — no mystery
      vars, no `CORS_ALLOWED_ORIGIN_PATTERNS` override.
- [ ] 2FA on GitHub, Cloudflare, Fly.io, Aiven, Resend, Google.
- [ ] R2 token still bucket-scoped; no account-wide tokens exist.
- [ ] No secret values in git history (`git log -p | grep` spot
      check; the 2026-12-20 audit was clean).
- [ ] Turnstile + Access secrets still set (forms + admin gate
      depend on them).
