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
- **Dependencies:** Next.js 16.5.3 (past the Dec-2026 security release), React 19.2.9 (CVE-2026-126187 RCE and CVE-2026-130165 DoS fixed), Spring Boot 4.0.11 (includes the CVE-2026-59463 fix). `pnpm audit` could not run from the build VM (registry policy returned 403), so versions were verified manually against the published security releases.

## Residual risks

- **CSP `script-src 'unsafe-inline'`:** Next.js emits inline RSC bootstrap scripts; removing `'unsafe-inline'` requires nonce-based CSP, which forces dynamic rendering and would defeat the ISR/edge caching used for API-cost control. The CSP still blocks external script origins, framing, and object embeds. Revisit if the caching strategy changes.
- **Rate limiter is in-memory:** correct for the current single-machine Fly deployment. If the backend scales to multiple machines, limits become per-instance — add Cloudflare WAF rate-limit rules as the outer layer.
- **API origin is directly reachable** at its Fly hostname, bypassing Cloudflare. The app enforces auth on its own, so this is defense-in-depth, not an open door — but Authenticated Origin Pulls (or a shared-secret header check) would close the bypass.
- **R2 presigned uploads** can only validate the *declared* type before upload (bytes go browser→R2). Type + size are bound into the signature; confirm the R2 bucket's public serving does not execute or sniff content (serve from a dedicated domain with `nosniff`).
- **JWT lifetime is 24 h** with no refresh-token rotation. Acceptable for a single-clinic admin; password changes now invalidate outstanding tokens immediately.
- **Spring Boot 4.0.x OSS support ends 2026-12-31** — plan the 4.1/4.2 upgrade promptly so security patches keep flowing. Twilio SDK 10.6.5 is held at a major-version upgrade; schedule it with the Boot upgrade.
- **PHI / BAA:** no low-cost hosting tier in the current stack includes a HIPAA BAA. Callback messages, reviews, and contact details are stored in Postgres. Keep form fields minimal (name/phone/short message), avoid collecting clinical detail through the site, and treat a BAA-capable tier as a deliberate future decision if the clinic's compliance posture requires it.

## Sam-action items

1. **Confirm Fly secrets:** `CLOUDFLARE_TURNSTILE_SECRET` set (prod now fails closed without it); `CLOUDFLARE_ACCESS_TEAM_DOMAIN` / `CLOUDFLARE_ACCESS_AUDIENCE` set (otherwise the Cloudflare Access layer on `/admin` is off and only app auth protects it); `JWT_SECRET` is ≥ 64 random characters; no `CORS_ALLOWED_ORIGIN_PATTERNS` override re-widening CORS.
2. **Cloudflare dashboard:** enable WAF managed rules + rate-limit rules for `/admin*` and form endpoints; consider Bot Fight Mode; decide on HSTS preload (the app sends HSTS without `preload`; preloading is a one-way commitment worth a deliberate yes).
3. **Origin lockdown:** enable Authenticated Origin Pulls for `api.peakkineticspt.com`, or restrict Fly ingress, so the API can't be reached around Cloudflare.
4. **Account hygiene:** 2FA enforced on GitHub, Cloudflare, Fly.io, and Aiven; review who has access to each.
5. **R2 bucket:** confirm public-access settings and that uploaded objects are served with safe content types / `nosniff`.
6. **Upgrades:** Spring Boot 4.1/4.2 move before 4.0.x support ends (2026-12-31); Twilio SDK major upgrade alongside.
7. **Compliance call:** decide whether the clinic needs BAA-covered hosting for the data the site collects (see residual risks).

## Verification performed

- Frontend: `pnpm typecheck`, `pnpm build`, and `pnpm pages:build` pass with the new headers/CSP (see commit notes). Grep confirms every `dangerouslySetInnerHTML` / JSON-LD site uses the escaping helper.
- Backend: no JDK on the build VM, so backend changes were pattern-matched against existing code; the CI `verify` job on `release-2` covers compile + Flyway migration on push. `LocalStorageServiceTest` was updated to the new validation contract (magic-byte fixtures, rejection cases).
- Note: `frontend/app/conditions/[slug]/page.tsx` (in-flight from the UX/SEO pass, not part of this commit) contains a JSON-LD block that should adopt `lib/json-ld.ts` when it lands.
