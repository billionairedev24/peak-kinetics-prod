# Runbook — Fly.io backend

**Purpose:** operate the Spring Boot backend on Fly.io: deploy,
secrets, scaling, logs, rollback, domain/cert.

**App:** `peak-kinetics-api`, region `iad` (US East, same region as
Aiven Postgres). Config: `fly.toml` at repo root; image built from
`backend/Dockerfile` by Fly's remote builder.

**Current sizing (Sam's cheapest-hosting decision, Phase 5):**
1 shared CPU / 1024 MB, `auto_stop_machines = true`,
`min_machines_running = 0` — the machine stops when idle and starts
on the next request (~5–8 s JVM cold start; public pages don't call
the API, so only forms/admin ever wait). Expected ~$1–3/mo. Rationale
and revert steps: [../api-cost.md](../api-cost.md#flyio-cheapest-hosting-sams-decision).

## Prerequisites

- `flyctl` installed and logged in (`flyctl auth login`).
- Commands run from the **repo root** (where `fly.toml` lives).

## Deploy

```bash
# From repo root, on the branch you intend to ship (release-2 → main):
flyctl deploy --app peak-kinetics-api --remote-only
```

Flyway runs migrations automatically on app startup
(`spring.flyway.enabled: true`); there is no release command.
After deploy, verify:

```bash
flyctl status --app peak-kinetics-api          # machine started, health passing
flyctl logs --app peak-kinetics-api            # "Successfully validated N migrations", "Tomcat started on port(s): 8080"
curl -s https://api.peakkineticspt.com/actuator/health   # {"status":"UP"}
```

Watch for `PROD CONFIG:` lines in the boot log — the prod startup
guard (`ProdConfigGuard`) prints loud errors for missing/weak
secrets, and **refuses to start** if `JWT_SECRET` is under 64
characters. No `PROD CONFIG:` lines = clean boot.

## Secrets

Secrets are set with `flyctl secrets set` (each call restarts the
app — batch related vars in one call). Names + digests only:

```bash
flyctl secrets list --app peak-kinetics-api
```

### Inventory (derived from `application-prod.yml` + `application.yml`)

| Variable | Required? | Purpose | Where the value comes from |
|---|---|---|---|
| `DATABASE_URL` | **Yes** | JDBC URL to Aiven Postgres (`jdbc:postgresql://<host>:<port>/<db>?sslmode=require`) | Aiven console → service → Connection information ([database-aiven.md](database-aiven.md)) |
| `DATABASE_USERNAME` | **Yes** | DB user | Aiven console |
| `DATABASE_PASSWORD` | **Yes** | DB password | Aiven console |
| `JWT_SECRET` | **Yes, ≥64 chars** | Signs admin JWTs; app refuses to start below 64 chars. Rotating logs out all admins | Generate: `openssl rand -base64 64` |
| `RESEND_API_KEY` | **Yes** | Resend email API key | Resend dashboard ([email-resend.md](email-resend.md)) |
| `RESEND_FROM_ADDRESS` | No (default `PEAK KINETICS PT <no-reply@peakkineticspt.com>`) | From header | Must match a Resend-verified domain |
| `RESEND_REPLY_TO` | No (default `info@peakkineticspt.com`) | Reply-To header | — |
| `APP_BASE_URL` | No (default `https://peakkineticspt.com`) | Canonical URL in emailed links (password reset) — never derived from request headers | Only change if the public domain changes |
| `CLOUDFLARE_TURNSTILE_SECRET` | **Yes** | Server-side Turnstile verification. Missing in prod = forms fail closed (reject all) | Cloudflare → Turnstile → widget ([cloudflare-frontend.md](cloudflare-frontend.md#turnstile)) |
| `CLOUDFLARE_ACCESS_TEAM_DOMAIN` | Recommended | Enables the Cloudflare Access layer on admin routes; blank = JWT-only | Zero Trust → Settings → team domain (`<team>.cloudflareaccess.com`) |
| `CLOUDFLARE_ACCESS_AUDIENCE` | Recommended | AUD tag of the Access application; must be set with the team domain | Zero Trust → Access → Applications → your app |
| `AUTH_COOKIE_DOMAIN` | No (default `.peakkineticspt.com`) | `auth_token` cookie domain so api-issued cookies work from the apex | Only change with a domain change |
| `AUTH_COOKIE_SECURE` | No (default `true`) | Secure flag on auth cookie | Leave `true` in prod |
| `AUTH_COOKIE_SAME_SITE` | No (default `Strict`) | SameSite on auth cookie | Leave `Strict` |
| `CORS_ALLOWED_ORIGINS` | No (default apex + www) | Exact CORS origins | Only if frontend hostname changes |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | No — **leave unset** | Pattern CORS origins; default is pinned to `*.peakkineticspt.com` + `*.peakkinetics-frontend.pages.dev`. A wider override re-opens a fixed security hole | Unset unless you know why |
| `STORAGE_UPLOAD_DIR` | Set in `fly.toml` (`/app/uploads`) | Local-upload dir (volume fallback) | In `fly.toml [env]`, not a secret |
| `R2_ENDPOINT` | For R2 | `https://<account-id>.r2.cloudflarestorage.com` | [r2-uploads.md](r2-uploads.md) |
| `R2_ACCESS_KEY_ID` | For R2 | R2 token access key | [r2-uploads.md](r2-uploads.md) |
| `R2_SECRET_ACCESS_KEY` | For R2 | R2 token secret | [r2-uploads.md](r2-uploads.md) |
| `R2_BUCKET` | For R2 | `peak-kinetics-uploads` | [r2-uploads.md](r2-uploads.md) |
| `R2_PUBLIC_BASE_URL` | For R2 | `https://uploads.peakkineticspt.com` | [r2-uploads.md](r2-uploads.md) |
| `GOOGLE_BUSINESS_ENABLED` | No (default `false`) | Enables Google Business Profile sync features | [google.md](google.md) |
| `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET` / `GOOGLE_OAUTH_REFRESH_TOKEN` | If GBP sync on | Google OAuth for Business Profile API | Google Cloud console ([google.md](google.md)) |
| `GOOGLE_BUSINESS_ACCOUNT` / `GOOGLE_BUSINESS_LOCATION` | If GBP sync on | `accounts/<id>` / `locations/<id>` refs | Business Profile API / GBP dashboard |
| `TWILIO_ENABLED` | No (default `false`) | SMS sends; off = no-op | Twilio console |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` | If SMS on | Twilio credentials + sending number | Twilio console |
| `GRAFANA_OTLP_ENABLED` | No (default `false`) | OTLP traces/logs/metrics export to Grafana Cloud | Grafana Cloud |
| `GRAFANA_OTLP_ENDPOINT` / `GRAFANA_OTLP_AUTH` | If OTLP on | OTLP gateway URL + auth header value | Grafana Cloud → Connections |

Non-secret env set in `fly.toml [env]`: `SPRING_PROFILES_ACTIVE=prod`,
`STORAGE_UPLOAD_DIR=/app/uploads`,
`JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=75.0 …` (heap sized to the
1 GB machine — if you resize the machine, this still applies).

## Scaling

```bash
flyctl scale show --app peak-kinetics-api
flyctl scale vm shared-cpu-1x --memory 1024 --app peak-kinetics-api   # current size
flyctl scale count 1 --app peak-kinetics-api
```

To revert to always-warm (no cold starts, billed 24/7): edit
`fly.toml` → `auto_stop_machines = false`, `min_machines_running = 1`,
then deploy. Machine prices (iad): 1 CPU/1 GB ≈ $6.70/mo always-on;
scale-to-zero ≈ $1–3/mo at current traffic.

**Note:** the rate limiter and sessions assume a single machine. If
you ever scale to 2+ machines, add Cloudflare WAF rate-limit rules
as the outer layer (see [cloudflare-frontend.md](cloudflare-frontend.md#waf-and-rate-limiting))
and retire the uploads volume first ([r2-uploads.md](r2-uploads.md)) —
a volume pins the app to one machine.

## Logs and metrics

```bash
flyctl logs --app peak-kinetics-api                 # live tail
flyctl logs --app peak-kinetics-api | grep -i "error\|PROD CONFIG"
flyctl metrics --app peak-kinetics-api              # machine running time (cost driver)
flyctl ssh console --app peak-kinetics-api          # shell in the container
```

Per-route request counts (admin-authenticated):
`GET https://api.peakkineticspt.com/actuator/metrics/http.server.requests`
— see [../api-cost.md](../api-cost.md#measuring-beforeafter).

## Domain and certificate

`api.peakkineticspt.com` is a proxied CNAME to
`peak-kinetics-api.fly.dev` in the Cloudflare zone, with a Let's
Encrypt cert on Fly:

```bash
flyctl certs list --app peak-kinetics-api
flyctl certs show api.peakkineticspt.com --app peak-kinetics-api   # status: Ready
flyctl certs add api.peakkineticspt.com --app peak-kinetics-api    # only for a new hostname
```

Certs auto-renew. A cert stuck "pending" almost always means the DNS
record isn't proxied/pointing at Fly yet — check the Cloudflare DNS
record first.

## Volume operations

```bash
flyctl volumes list --app peak-kinetics-api
flyctl volumes create peak_uploads --app peak-kinetics-api --region iad --size 1   # recreate if needed
flyctl volumes destroy peak_uploads --app peak-kinetics-api                        # only per r2-uploads.md step 6
```

Volumes can't shrink in place. Current volume is 10 GB
(`peak_uploads`, created in Week 1); the R2 migration retires it.

## Rollback

```bash
flyctl releases --app peak-kinetics-api                  # find the last good version
flyctl releases rollback <version> --app peak-kinetics-api
flyctl status --app peak-kinetics-api && curl -s https://api.peakkineticspt.com/actuator/health
```

Caveat: rollback reverts code, **not database migrations**. If the
bad release included a Flyway migration, assess whether the old code
tolerates the new schema (additive migrations usually do); otherwise
restore from backup per [database-aiven.md](database-aiven.md#restore-from-backup)
— that's a deliberate decision, not a reflex.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Machine never goes healthy after deploy | Missing/weak secret (`JWT_SECRET` < 64 chars refuses startup) or DB unreachable | `flyctl logs` — look for `PROD CONFIG:` lines and datasource errors; check `DATABASE_URL` + Aiven IP allowlist |
| Public forms reject every submission | `CLOUDFLARE_TURNSTILE_SECRET` unset (fail-closed by design) | Set the secret (table above); confirm the frontend site key matches the same widget |
| First form submit of the day takes ~8 s | Scale-to-zero cold start — expected | Nothing broken; revert to always-warm (Scaling) if it ever matters more than the saving |
| Admin login loops / cookie not sticking | Cookie domain mismatch after a domain change | `AUTH_COOKIE_DOMAIN` must be `.peakkineticspt.com`; check `APP_BASE_URL` and CORS origins match the live hostnames |
| 429s on login/forms | Rate limiter (auth 10/5 min/IP, forms 20/5 min/IP) | Expected under abuse; if legitimate users hit it (shared NAT), the limits are in `RateLimitFilter` — change deliberately |
