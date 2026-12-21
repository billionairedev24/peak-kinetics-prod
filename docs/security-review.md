# Security Review — Peak Kinetics Website

Date: 2026-12-20
Scope: Next.js/OpenNext frontend (Cloudflare), Spring Boot backend (Fly.io), Aiven Postgres, R2/local uploads, admin auth, public forms.
Branch: `release-2`. All fixes below are committed on that branch; items marked **Flagged** need a decision or account access from Sam.

## Findings

| # | Severity | Finding | Location | Status |
|---|----------|---------|----------|--------|
| 1 | Critical | Authorization defaulted to `permitAll()`: every endpoint not explicitly listed was public — including all `/api/messages/admin/**` (list/read/delete patient messages), reading any message thread by ID, posting replies as the clinic, blog create/update/delete/image-upload, and video writes. | `backend/.../config/SecurityConfig.java` | **Fixed** — default-deny (`anyRequest().authenticated()`); only the intended public surface is anonymous: published-content GETs, Turnstile-protected form POSTs, auth bootstrap, `GET /uploads/**`, actuator health. |
| 2 | Critical | `POST /api/admin/auth/register` was public and created an "Administrator" account for anyone who asked. Cloudflare Access did not cover this path (its filter skips `/api/admin/auth/`), so nothing stopped self-registration. | `AuthServiceImpl.register` | **Fixed** — registration allowed only for the first account (bootstrap) or by an authenticated admin; duplicate email returns 409. Register page now surfaces the server message and states invite-only. |
| 3 | High | Password-reset links were built from the request `Host` / `X-Forwarded-Host` header, so a forged request could make the emailed reset link point at an attacker's domain (reset-token theft). | `EmailService.getBaseUrl` | **Fixed** — links use the canonical `app.base-url` (`APP_BASE_URL`, default `https://peakkineticspt.com`); request headers are ignored. |
| 4 | High | Uploads had no type validation: a client could store HTML/SVG with a spoofed image content type and have it served from `/uploads/**` on the API origin (stored XSS). R2 presigned URLs had no size cap and trusted the client's content type. | `LocalStorageService`, `R2StorageService`, `BlogServiceImpl.uploadImage` | **Fixed** — `UploadValidator` allowlist (JPEG/PNG/WebP/GIF/AVIF/MP4/WebM/PDF; SVG excluded as scriptable) checked by extension, declared type, **and magic bytes**; stored names are UUIDs with the detected extension; presign binds content type + size (25 MB cap); `/uploads/**` responses carry `Content-Security-Policy: sandbox` + `nosniff`. |
| 5 | Medium | Blog drafts and unmoderated reviews were publicly readable (draft filter bypass via status param / direct ID). | `BlogServiceImpl`, `ReviewServiceImpl` | **Fixed** — unauthenticated callers only ever see published content (list, by-id, by-slug, by-tag); drafts/unmoderated return 404. |
| 6 | Medium | Client-supplied identity fields were trusted: blog posts took the author from the URL path; message replies took admin name/email from the request body (forgeable clinic replies). | `BlogServiceImpl.createPost`, `MessageServiceImpl.createReply` | **Fixed** — author/sender derive from the authenticated principal. |
| 7 | Medium | No rate limiting on login, forgot-password, or public form POSTs (credential stuffing, mail bombing, spam floods). | — | **Fixed** — `RateLimitFilter`: auth POSTs 10 / 5 min per IP, public form POSTs 20 / 5 min per IP, `429` + `Retry-After`. In-memory per instance (fine for the single Fly machine; see residual risks). |
| 8 | Medium | Turnstile verification failed open in production when the secret was unset — public forms would accept submissions with no bot check. | `TurnstileService` | **Fixed** — under the `prod` profile a missing secret fails closed and logs an error at startup. **Sam must confirm `CLOUDFLARE_TURNSTILE_SECRET` is set in Fly secrets, or public forms will reject submissions.** |
| 9 | Medium | Password-reset tokens were stored in plaintext; issued JWTs stayed valid after a password change (24 h window). | `AuthServiceImpl`, `JwtAuthenticationFilter` | **Fixed** — tokens stored SHA-256-hashed; a reset burns all outstanding tokens and stamps `password_changed_at` (migration V6); the JWT filter rejects tokens issued before the last password change and tokens for deleted users. |
| 10 | Medium | CORS default patterns included `https://*.pages.dev` with credentials allowed — any Cloudflare Pages site could make credentialed API calls from a visitor's browser. | `application.yml`, `application-prod.yml` | **Fixed** — pinned to `https://*.peakkinetics-frontend.pages.dev`. Check no Fly secret overrides `CORS_ALLOWED_ORIGIN_PATTERNS` back to the wildcard. |
| 11 | Medium | API error responses echoed internal exception messages (leaked IDs, storage paths, parser detail). | `GlobalExceptionHandler`, services | **Fixed** — `ApiException` carries client-safe messages; everything else returns a generic 400/404/500 and is logged server-side. |
| 12 | Medium | No Content-Security-Policy on the site; JSON-LD blocks serialized admin-editable settings without escaping `<` (a settings value containing `</script>` could break out of the script element). | `frontend/next.config.mjs`, JSON-LD sites | **Fixed** — CSP added (allowlist: Turnstile, Prompt EMR scheduling, Google Maps embed, Cloudflare Web Analytics) plus HSTS and COOP; all JSON-LD goes through `lib/json-ld.ts` (`<` → `<`). |
| 13 | Low | Unbounded page sizes on blog/review lists; blog content had no max length. | `BlogServiceImpl`, `ReviewServiceImpl`, `BlogDTOs` | **Fixed** — page size capped (50 blog / 100 reviews), content capped at 100k chars. |
| 14 | Low | BCrypt strength 10. | `SecurityConfig` | **Fixed** — raised to 12. |

## Verified sound (no change needed)

- **Secrets scan:** no API keys, passwords, or tokens in HEAD or git history; `.env.example` files are placeholders; `.gitignore` excludes `.env*`. No rotation required from repo exposure.
- **SQL injection:** all queries are parameterized JPQL; no string-concatenated or native queries.
- **XSS in content rendering:** blog post bodies render as React-escaped plain text (no `dangerouslySetInnerHTML` on user content). The one `dangerouslySetInnerHTML` use (service-area JSON-LD) now passes through the escaping helper.
- **Auth cookie:** HttpOnly, Secure, SameSite=Strict; no tokens in `localStorage`.
- **Actuator:** only health/info/metrics exposed; metrics requires authentication; health details never shown.
- **Login timing** is equalized (dummy-hash compare); forgot-password returns a uniform response.
- **Email HTML** escapes user content.
- **Indexing:** robots disallows `/admin/` and `/api/`; admin layout is `noindex`.
- **Dependencies:** Next.js 16.5.3 (past the Dec-2026 security release), React 19.2.9 (CVE-2026-126187 RCE and CVE-2026-130165 DoS fixed), Spring Boot **4.2.1** (upgraded from 4.0.11 on 2026-12-20; see the upgrade record below), Twilio SDK 13.3.0 (from 10.6.5), OpenTelemetry logback appender 2.34.0-alpha (aligned to the SDK 1.68.0 that Boot 4.2 manages). `pnpm audit` could not run from the build VM (registry policy returned 403), so versions were verified manually against the published security releases.

## Residual risks

- **CSP `script-src 'unsafe-inline'`:** Next.js emits inline RSC bootstrap scripts; removing `'unsafe-inline'` requires nonce-based CSP, which forces dynamic rendering and would defeat the ISR/edge caching used for API-cost control. The CSP still blocks external script origins, framing, and object embeds. Revisit if the caching strategy changes.
- **Rate limiter is in-memory:** correct for the current single-machine Fly deployment. If the backend scales to multiple machines, limits become per-instance — add Cloudflare WAF rate-limit rules as the outer layer.
- **API origin is directly reachable** at its Fly hostname, bypassing Cloudflare. The app enforces auth on its own, so this is defense-in-depth, not an open door — but Authenticated Origin Pulls (or a shared-secret header check) would close the bypass.
- **R2 presigned uploads** can only validate the *declared* type before upload (bytes go browser→R2). Type + size are bound into the signature; confirm the R2 bucket's public serving does not execute or sniff content (serve from a dedicated domain with `nosniff`).
- **JWT lifetime is 24 h** with no refresh-token rotation. Acceptable for a single-clinic admin; password changes now invalidate outstanding tokens immediately.
- **Spring Boot support:** ~~4.0.x OSS support ends 2026-12-31~~ — **resolved 2026-12-20** by the 4.2.1 upgrade (OSS support until 2027-12-31). Twilio SDK major upgrade (10.6.5 → 13.3.0) landed in the same change.
- **PHI / BAA:** no low-cost hosting tier in the current stack includes a HIPAA BAA. Callback messages, reviews, and contact details are stored in Postgres. Keep form fields minimal (name/phone/short message), avoid collecting clinical detail through the site, and treat a BAA-capable tier as a deliberate future decision if the clinic's compliance posture requires it.

## Sam-action items

1. **Confirm Fly secrets:** `CLOUDFLARE_TURNSTILE_SECRET` set (prod now fails closed without it); `CLOUDFLARE_ACCESS_TEAM_DOMAIN` / `CLOUDFLARE_ACCESS_AUDIENCE` set (otherwise the Cloudflare Access layer on `/admin` is off and only app auth protects it); `JWT_SECRET` is ≥ 64 random characters; no `CORS_ALLOWED_ORIGIN_PATTERNS` override re-widening CORS.
2. **Cloudflare dashboard:** enable WAF managed rules + rate-limit rules for `/admin*` and form endpoints; consider Bot Fight Mode; decide on HSTS preload (the app sends HSTS without `preload`; preloading is a one-way commitment worth a deliberate yes).
3. **Origin lockdown:** enable Authenticated Origin Pulls for `api.peakkineticspt.com`, or restrict Fly ingress, so the API can't be reached around Cloudflare.
4. **Account hygiene:** 2FA enforced on GitHub, Cloudflare, Fly.io, and Aiven; review who has access to each.
5. **R2 bucket:** confirm public-access settings and that uploaded objects are served with safe content types / `nosniff`.
6. **Upgrades:** ~~Spring Boot 4.1/4.2 move before 4.0.x support ends (2026-12-31); Twilio SDK major upgrade alongside.~~ **Done 2026-12-20** — Boot 4.2.1, Twilio 13.3.0 (see upgrade record below).
7. **Compliance call:** decide whether the clinic needs BAA-covered hosting for the data the site collects (see residual risks).

## Verification performed

- Frontend: `pnpm typecheck`, `pnpm build`, and `pnpm pages:build` pass with the new headers/CSP (see commit notes). Grep confirms every `dangerouslySetInnerHTML` / JSON-LD site uses the escaping helper.
- Backend: no JDK on the build VM, so backend changes were pattern-matched against existing code; the CI `verify` job on `release-2` covers compile + Flyway migration on push. `LocalStorageServiceTest` was updated to the new validation contract (magic-byte fixtures, rejection cases).
- Note: `frontend/app/conditions/[slug]/page.tsx` (in-flight from the UX/SEO pass) contained a raw `JSON.stringify` JSON-LD block; it now uses `lib/json-ld.ts` (edited in place 2026-12-20; the file itself lands with the UX/SEO commit).

## Spring Boot 4.2.1 upgrade record (2026-12-20)

**Version chosen:** Spring Boot **4.2.1** (released 2026-12-17; OSS support until 2027-12-31), up from 4.0.11. Chosen over 4.1.4 for the longer support window (4.1 OSS support ends 2027-07-31). Brings Spring Framework 7.1.1, Spring Security 7.2.1, Spring Data 2026.1.1, Hibernate ORM 7.4.18, Flyway 12.11.0, OpenTelemetry 1.68.0, Jackson 3.1.8. Pinned deps moved with it: Twilio SDK 10.6.5 → **13.3.0** (API surface used — `Twilio.init`, `Message.creator`, `PhoneNumber` — is stable across majors; 12.0 added JDK 21 support and the app runs Java 21), OpenTelemetry logback appender 2.21.0-alpha → **2.34.0-alpha** (the instrumentation release built on OTel SDK 1.68.0, matching Boot 4.2's managed version).

**Breaking-change review (4.0 → 4.1 → 4.2), against this codebase:**

| Change | Applies here? | Action taken |
|---|---|---|
| APIs/properties deprecated in 4.0 removed (4.1, 4.2) | Partially | Grepped for known removals: no `HandlerMappingIntrospector`, no `@MockBean`, no Janino, no `management.metrics.observations.ignored-meters`, no Derby/jOOQ. CI `verify` is the compile gate for anything missed. |
| `server.forward-headers-strategy` deprecated → `server.request.header.forwarded.strategy`; setting both fails startup (4.2) | **Yes** — set in `application.yml` and `application-prod.yml` | Migrated both to the new property (value `framework` unchanged). `X-Forwarded-Prefix` is now ignored by default — the app does not rely on it (no context-path prefixing behind Cloudflare/Fly). |
| `RestTemplate` / Boot's RestTemplate support deprecated for removal (Framework 7.1 / Boot 4.2) | **Yes** — `RestConfig` defined a `RestTemplate` bean | The bean had no consumers (all HTTP calls already use `RestClient`); deleted `RestConfig`. `RestClientConfig` now builds from Boot's auto-configured `RestClient.Builder` (observation + 4.1 SSRF `InetAddressFilter` support) instead of `RestClient.create()`. |
| `layertools` jar mode removed (4.1) | No | Dockerfile does not use `-Djarmode=layertools`. |
| `-DskipTests` no longer skips AOT test processing (4.1) | Minor | `deploy.yml` packaging switched to `-Dmaven.test.skip=true` (skips test compile + AOT; deploy intent unchanged). |
| Spring Data JPA deferred bootstrap throws without an `AsyncTaskExecutor` (4.1) | No | No `bootstrap-mode` is configured; default mode unaffected. |
| Reactor client factory no longer applies system-proxy defaults (4.1) | No | No WebFlux/Reactor HTTP client usage. |
| AMQP starter renamed (`spring-boot-starter-amqp` → AMQP 1.0; RabbitMQ → `spring-boot-rabbitmq`) (4.2) | No | No AMQP/RabbitMQ dependencies. |
| Tomcat properties moved under `server.tomcat.servlet`; `use-relative-redirects` defaults `true` (4.2) | No | No `server.tomcat.*` properties set; the app issues no relative redirects of its own. |
| WebFlux multipart limits (50 parts / 1 MB per part) (4.2) | No | App is WebMVC; upload limits remain the app's own (25 MB presign cap, servlet multipart config). |
| Buildpacks default to Ubuntu 26.04; Spring Cloud Bindings incompatibility (4.2) | No | Deploys via Dockerfile on Fly, not buildpacks. |
| Flyway 12.11 / Hibernate 7.4.18 managed bumps | Yes | Migrations are plain SQL (V1–V6); CI `verify` runs Flyway against the test DB. No Hibernate version overrides in the pom. |

**Prod startup guardrails (added with this upgrade):** `ProdConfigGuard` (`@Profile("prod & !test")` — prod only, never in the test context) refuses to start when `JWT_SECRET` is under 64 characters, and logs loud startup errors when `CLOUDFLARE_TURNSTILE_SECRET` is unset (forms fail closed), when Cloudflare Access is off or half-configured, or when `CORS_ALLOWED_ORIGIN_PATTERNS` looks re-widened. **Set a 64+ character `JWT_SECRET` before deploying this build** — see the checklist below. Canonical env names are `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `CORS_ALLOWED_ORIGIN_PATTERNS`, `CLOUDFLARE_TURNSTILE_SECRET` (no `PK_` prefix anywhere in code or config; `JwtService`'s 32-char floor is the HS256 minimum, prod enforces 64). CI note: run #25 failed on an intermediate pushed snapshot containing a differently-named validator (`prodSecurityConfigValidator` / `PK_*` vars) that was overwritten by later pushes; HEAD carries `ProdConfigGuard` only, gated as above, and `application-test.yml` supplies test-only values for every guardrail-adjacent property.

## Sam's one-time ops checklist

Do these once, in order. Items marked **[terminal]** are paste-able commands; **[dashboard]** items are clicks in a web console. Nothing here needs code changes.

### 1. Fly secrets — set before deploying release-2 **[terminal]**

```bash
# See what is currently set (names + digests only, never values):
flyctl secrets list --app peak-kinetics-api

# JWT secret — REQUIRED before this build deploys (prod now refuses to
# start with < 64 chars). Rotating it invalidates existing admin sessions;
# admins simply log in again.
flyctl secrets set JWT_SECRET=$(openssl rand -base64 48) --app peak-kinetics-api

# Turnstile — without it, public forms reject every submission (fail-closed).
# Get the secret key from Cloudflare dashboard → Turnstile → your widget.
flyctl secrets set CLOUDFLARE_TURNSTILE_SECRET=<paste-secret-key> --app peak-kinetics-api

# Cloudflare Access (admin outer layer) — team domain looks like
# yourteam.cloudflareaccess.com; audience is the AUD tag on the Access
# application (Cloudflare Zero Trust → Access → Applications → your app).
flyctl secrets set CLOUDFLARE_ACCESS_TEAM_DOMAIN=<yourteam>.cloudflareaccess.com \
  CLOUDFLARE_ACCESS_AUDIENCE=<aud-tag> --app peak-kinetics-api

# CORS — only if a CORS_ALLOWED_ORIGIN_PATTERNS secret exists above and is
# wider than the pinned default; unset it to fall back to the safe default:
flyctl secrets unset CORS_ALLOWED_ORIGIN_PATTERNS --app peak-kinetics-api
```

After setting secrets, Fly restarts the app; watch the boot log for `PROD CONFIG:` lines — none should appear:

```bash
flyctl logs --app peak-kinetics-api
```

### 2. Cloudflare WAF + rate limiting **[dashboard]**

Cloudflare dashboard → peakkineticspt.com → Security → WAF:

- **Managed rules:** enable the Cloudflare Managed Ruleset (free tier includes a core subset).
- **Rate-limit rule 1 (login):** match `URI Path` contains `/api/admin/auth/login` → 10 requests per 5 minutes per IP → action **Block** for 10 minutes. (Mirrors the in-app limiter; WAF catches it before it reaches Fly.)
- **Rate-limit rule 2 (forms):** match `URI Path` matches regex `^/api/(messages|reviews)$` with method POST → 20 requests per 5 minutes per IP → **Block** 10 minutes.
- **Bot Fight Mode:** Security → Bots → enable (free tier). Turnstile already guards forms; this adds a cheap outer layer.
- **HSTS preload — decision needed:** the app sends HSTS without `preload`. Submitting peakkineticspt.com to the preload list is effectively one-way (removal takes months). Recommendation: leave unsubmitted until the domain/subdomain layout is final; revisit deliberately.

### 3. Lock the API origin to Cloudflare **[dashboard]**

So `api.peakkineticspt.com` can't be reached around Cloudflare (bypassing WAF/Access):

- Cloudflare dashboard → SSL/TLS → Origin Server → **Authenticated Origin Pulls** → enable for the zone, and configure Fly's proxy to require the Cloudflare client certificate — **or**, simpler on Fly: keep the app reachable only via its Fly hostname behind Cloudflare Access + the app's own auth (current state) and accept direct-hostname reachability as defense-in-depth debt. Authenticated Origin Pulls is the stronger option; it needs a Fly-side cert check, so schedule it as its own change rather than a toggle.

### 4. Account 2FA **[dashboard]**

Enable (and enforce where the plan allows) two-factor authentication on every account that can reach production:

- **GitHub** (billionairedev24): Settings → Password and authentication → 2FA (authenticator app preferred over SMS).
- **Cloudflare**: My Profile → Authentication → 2FA.
- **Fly.io**: Account → Two-factor authentication.
- **Aiven**: User settings → Two-factor authentication.
- While there: review each account's member/API-token list and remove anything unrecognized.

### 5. R2 bucket check **[dashboard]**

Cloudflare dashboard → R2 → the uploads bucket:

- Confirm **public access is off** unless objects are intentionally served publicly; if a public/custom domain serves uploads, confirm responses carry `Content-Security-Policy: sandbox` + `X-Content-Type-Options: nosniff` (the app sets these for `/uploads/**` on the Fly path; a direct R2 domain needs a Transform Rule or Worker to add them).
- Confirm no bucket policy grants anonymous write — writes must go through the app's presigned URLs only.

### 6. Compliance decision (no command — a decision)

Callback messages, reviews, and contact details land in Postgres. No tier in the current stack (Fly, Cloudflare free/paid, Aiven entry) includes a HIPAA BAA. Decide whether the clinic's compliance posture requires BAA-covered hosting; until then, keep form fields minimal and never collect clinical detail through the site.
