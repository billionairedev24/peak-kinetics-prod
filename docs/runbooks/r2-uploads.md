# Runbook — Cloudflare R2 uploads

**Purpose:** move patient/admin file uploads off the Fly volume
(`peak_uploads`, ~$0.15/GB/mo, pins the app to one machine) onto
Cloudflare R2, then retire the volume. The code already supports R2:
`R2StorageService` activates when **all five** `R2_*` settings are
present; otherwise `LocalStorageService` (the volume) is used. Partial
config falls back to local — by design, so a half-finished setup can't
break uploads.

**Background:** [../api-cost.md](../api-cost.md#uploads--cloudflare-r2-one-time-setup-for-sam)

## How uploads flow once R2 is on

- Small admin uploads: browser → backend → R2 (`storeFile`), after
  `UploadValidator` checks extension, declared type, and magic bytes.
  Objects are stored under UUID names with the allowlisted content
  type (JPEG/PNG/WebP/GIF/AVIF/MP4/WebM/PDF; SVG excluded).
- Large uploads: backend issues a **presigned PUT URL** (type + size
  bound into the signature, 25 MB cap); the browser uploads directly
  to R2.
- Returned URLs are `R2_PUBLIC_BASE_URL + "/" + key`, i.e.
  `https://uploads.peakkineticspt.com/<uuid>.<ext>`.

## Prerequisites

- Cloudflare account with R2 enabled (dashboard → R2; the free tier
  covers this site: 10 GB storage, no egress fees).
- `flyctl` logged in. Current uploads working on the volume (don't
  start this during an incident).

## Steps

### 1. Create the bucket and its public domain

1. Cloudflare dashboard → **R2** → **Create bucket** →
   name `peak-kinetics-uploads`, location: automatic (or North
   America). Leave the public `r2.dev` URL **disabled** — files are
   served only through the custom domain below.
2. Bucket → **Settings → Custom Domains → Connect domain** →
   `uploads.peakkineticspt.com`. Cloudflare creates the DNS record in
   the `peakkineticspt.com` zone automatically; wait for status
   **Active**.
3. **Hardening:** bucket → Settings → confirm *Public access* is off
   (no `r2.dev` subdomain). In the `peakkineticspt.com` zone, add a
   **Transform Rule / Response Header rule** for hostname
   `uploads.peakkineticspt.com` setting
   `X-Content-Type-Options: nosniff` (uploaded objects must never be
   content-sniffed into HTML on a clinic domain — see
   [../security-review.md](../security-review.md) residual risks).
   Objects are only ever written by the backend with allowlisted
   content types; there is no public write path.

### 2. Create a least-privilege API token

1. R2 → **Manage R2 API Tokens → Create API token**.
2. Permissions: **Object Read & Write**. Scope: **Apply to specific
   buckets only** → `peak-kinetics-uploads`. (Not account-wide, not
   Admin.)
3. Save the **Access Key ID** and **Secret Access Key** in the
   password manager. The secret is shown once.
4. Note your **Account ID** (R2 overview page) — the endpoint is
   `https://<account-id>.r2.cloudflarestorage.com`.

### 3. Set the five Fly secrets

```bash
flyctl secrets set --app peak-kinetics-api \
  R2_ENDPOINT='https://<account-id>.r2.cloudflarestorage.com' \
  R2_ACCESS_KEY_ID='<access-key-id>' \
  R2_SECRET_ACCESS_KEY='<secret-access-key>' \
  R2_BUCKET='peak-kinetics-uploads' \
  R2_PUBLIC_BASE_URL='https://uploads.peakkineticspt.com'
```

Setting secrets restarts the app. Watch the boot:

```bash
flyctl logs --app peak-kinetics-api
```

### 4. Verify activation

1. Boot log shows `R2 storage configured for bucket=peak-kinetics-uploads`
   (not `R2 not configured … Using local storage fallback`).
2. In **Admin → Blog**, upload a test image. Confirm:
   - the returned URL is on `uploads.peakkineticspt.com`,
   - the object appears in the R2 bucket (dashboard → bucket →
     Objects),
   - the URL loads in a private browser window.
3. Submit a public form with an attachment path if applicable, and
   confirm no 500s in `flyctl logs`.

### 5. Migrate existing volume files

Old uploads keep working at their old `/uploads/**` URLs while the
volume is mounted. Before retiring it, copy any still-referenced
files to R2 and update references:

```bash
# List what's on the volume
flyctl ssh console --app peak-kinetics-api -C "ls -la /app/uploads"

# Pull the files down
flyctl ssh sftp get /app/uploads/<file> --app peak-kinetics-api

# Push to R2 (wrangler, from your laptop)
npx wrangler r2 object put peak-kinetics-uploads/<file> --file <file>
```

Then find content referencing the old URLs (blog posts in Admin →
Blog; check `GET /api/blog` output for `/uploads/`) and re-upload or
edit those posts so URLs point at `uploads.peakkineticspt.com`.
Files not referenced anywhere can be skipped — the volume is deleted
in step 6, so anything unmigrated is gone.

### 6. Retire the volume (only after step 4 passes)

1. Remove the `[[mounts]]` block from `fly.toml`.
2. Deploy: `flyctl deploy --app peak-kinetics-api` (from repo root).
3. Verify health: `curl https://api.peakkineticspt.com/actuator/health`
   → `200`, and repeat the step-4 upload test.
4. Destroy the volume:

```bash
flyctl volumes destroy peak_uploads --app peak-kinetics-api
```

## Rollback

- **Prod no longer falls back:** `ProdConfigGuard` refuses startup if
  any of the five `R2_*` secrets is missing, so unsetting one takes
  the API down (loudly) rather than writing uploads to ephemeral
  disk. Local-disk fallback is dev-only. Blog image uploads also go
  to R2 when configured.
- **To revert to a volume:** re-add the `[[mounts]]` block and
  `STORAGE_UPLOAD_DIR=/app/uploads` to `fly.toml`, recreate the
  volume (`flyctl volumes create peak_uploads --app peak-kinetics-api
  --region iad --size 1`), relax the ProdConfigGuard R2 check, and
  redeploy. R2 objects are unaffected.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Log says "Using local storage fallback" after setting secrets | One of the five `R2_*` values is blank/misspelled — `isConfigured()` requires all five | `flyctl secrets list` and compare names against step 3; re-set the batch |
| Upload returns 500 / signature errors in log | Token scoped to the wrong bucket, or endpoint uses the wrong account ID | Recreate the token scoped to `peak-kinetics-uploads`; endpoint must be `https://<account-id>.r2.cloudflarestorage.com` (no bucket in the host) |
| Uploaded URL 404s | Custom domain not Active yet, or `R2_PUBLIC_BASE_URL` has a trailing path | Check bucket → Custom Domains status; base URL is exactly `https://uploads.peakkineticspt.com` |
| Presigned (large) upload fails in browser but small uploads work | R2 CORS: presigned PUTs come from the site origin | Bucket → Settings → CORS policy: allow `PUT` from `https://peakkineticspt.com` and `https://www.peakkineticspt.com` |
