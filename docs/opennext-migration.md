# OpenNext migration — next-on-pages → @opennextjs/cloudflare

The frontend adapter moved from the deprecated `@cloudflare/next-on-pages`
to the OpenNext Cloudflare adapter (`@opennextjs/cloudflare`). OpenNext runs
the Next.js **Node.js runtime** on Workers (via `nodejs_compat`) instead of
the Edge runtime, which removes the old adapter's route constraints and
unblocks future Next.js features.

## What changed in code

| Piece | Before | After |
|---|---|---|
| Adapter | `@cloudflare/next-on-pages` | `@opennextjs/cloudflare` 1.21.2 |
| Next.js | 16.1.7 | 16.5.3 (adapter requires ≥ 16.5.2) |
| Build command | `next-on-pages` → `.vercel/output/static` | `opennextjs-cloudflare build` → `.open-next/` |
| Worker entry | `.vercel/output/static/_worker.js/index.js` | `.open-next/worker.js` |
| Static assets | `.vercel/output/static` | `.open-next/assets` |
| ISR cache | none configured | R2 incremental cache + Durable Object queue |
| Image optimization | unsupported by adapter | Cloudflare Images (`IMAGES` binding) |

Scripts (`frontend/package.json`):

- `pnpm pages:build` — OpenNext build (dashboard build command unchanged)
- `pnpm preview` — build + run locally in the Workers runtime
- `pnpm deploy` — build + `wrangler deploy`
- `pnpm cf-typegen` — regenerate `cloudflare-env.d.ts` from wrangler config

Config files:

- `frontend/open-next.config.ts` — R2 incremental cache + DO queue +
  cache interception. No tag cache: the app doesn't use
  `revalidateTag`/`revalidatePath`.
- `frontend/wrangler.toml` — bindings: `ASSETS`, `WORKER_SELF_REFERENCE`,
  `NEXT_INC_CACHE_R2_BUCKET`, `NEXT_CACHE_DO_QUEUE` (+ SQLite migration),
  `IMAGES`.
- `frontend/next.config.mjs` — calls `initOpenNextCloudflareForDev()` so
  `next dev` can see bindings (no-op in production builds).

## One-time setup before the first deploy

1. **Create the R2 cache bucket** (deploy fails without it):

   ```bash
   cd frontend
   npx wrangler r2 bucket create peak-kinetics-inc-cache
   ```

2. **Check the Cloudflare dashboard build settings** for the Worker
   (Workers & Pages → peak-kinetics-prod → Settings → Build):
   - Build command: `pnpm install && pnpm pages:build` (unchanged)
   - Deploy command: `npx wrangler deploy` (unchanged)
   - Root directory: `frontend`
   - If the project was configured as a Pages project with build output
     directory `.vercel/output/static`, remove that setting — deployment is
     driven by `wrangler.toml` now.

3. **Cloudflare Images**: the `IMAGES` binding powers `next/image`
   optimization. The free allowance (5,000 unique transformations/month)
   covers this site's photo set many times over. If the deploy reports the
   binding is unavailable, enable Images in the dashboard
   (Images → Transformations) and redeploy.

4. **Analytics token** (optional): set `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` in
   the dashboard environment variables to turn on Cloudflare Web Analytics
   (token from Analytics & Logs → Web Analytics). It is a build-time
   variable, so redeploy after setting it.

## Why R2 + a queue (ISR correctness)

The site revalidates pages on a 5-minute TTL (site settings). With only the
default read-only static-assets cache, pages serve fine until their TTL
expires and then fail to regenerate. The R2 incremental cache stores
regenerated pages, and the Durable Object queue de-duplicates concurrent
revalidations. `WORKER_SELF_REFERENCE` lets the queue invoke the Worker to
regenerate stale entries.

## Verifying the migration

```bash
cd frontend
pnpm install
pnpm typecheck
pnpm build          # plain Next.js build
pnpm pages:build    # OpenNext build -> .open-next/worker.js + assets
pnpm preview        # run the built Worker locally (workerd)
```

In preview, check: homepage renders with clinic photos, a service page
loads, `/admin/settings` loads, and after editing a setting in admin the
public site reflects it within ~5 minutes (ISR path through R2).

## Rollback

Revert the migration commit. The previous adapter (`@cloudflare/next-on-pages`
+ `.vercel/output/static`) returns with it; no data migration is involved.
The R2 bucket can be left in place or deleted
(`wrangler r2 bucket delete peak-kinetics-inc-cache`).
