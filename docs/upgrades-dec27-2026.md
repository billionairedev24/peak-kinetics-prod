# Peak Kinetics upgrades — Dec 27, 2026

Code-side upgrades from the Dec 27 recommendation list. Sam merges and
deploys locally; nothing here deploys itself.

## Done in this PR

- Conversion: `FirstVisitStrip` (check insurance → `/#insurance`,
  first-visit expectations → `/prep-guide`) above the fold on all 7
  service pages, the mobile page, and every condition page.
  `MobileActionBar` (sticky Call / Book Online) now renders on those
  pages too, not just the homepage.
- SEO content: condition pages for hip, shoulder, and neck pain
  (data-driven via `lib/conditions.ts`, so sitemap, homepage condition
  cards, structured data, and FAQs pick them up automatically), plus
  `/home-vs-clinic-physical-therapy` comparison page (table + FAQ
  structured data, sitemap entry, footer link). No invented stats,
  ratings, credentials, or outcome promises; red-flag guidance on
  every condition page.
- Trust cleanup: deleted unused mock reviews
  (`frontend/lib/mock-data/reviews.ts`, `messages.ts`) with invented
  patient names/quotes and their 6 stock headshots, plus unreferenced
  stock/placeholder images (see PR file list). Live reviews come from
  the API only.
- Local-test CSP fix: `next.config.mjs` allows
  `http://localhost:8080` / `http://127.0.0.1:8080` in `connect-src`
  and drops `upgrade-insecure-requests` only when
  `NODE_ENV !== "production"`. Production policy is byte-identical.
- Manifest: `site.webmanifest` corrected from Austin/"leading" copy
  to factual Round Rock wording.
- Sitemap `lastmod` bumped to 2026-12-27 (material content change).

## Plain-WebP image swap (run locally — binary push not available)

The Dec 27 clinic photos are WebP embedded in SVG wrappers with
`unoptimized` on those `next/image` usages. To regain Next image
optimization, run from the repo root on your computer:

```bash
cd frontend/public/clinic
python3 - <<'PY'
import base64, pathlib, re
for svg in pathlib.Path('.').glob('*.svg'):
    m = re.search(r'data:image/webp;base64,([A-Za-z0-9+/=]+)', svg.read_text())
    if m:
        out = svg.with_suffix('.webp')
        out.write_bytes(base64.b64decode(m.group(1)))
        print('wrote', out)
PY
cd ../..
# Point code at the .webp files and drop the unoptimized flags:
grep -rl 'clinic/[a-z-]*\.svg' frontend/app frontend/components frontend/lib \
  | xargs sed -i -E 's#(clinic/[a-z-]+)\.svg#\1.webp#g'
grep -rn 'unoptimized' frontend/app frontend/components frontend/lib
# Remove now-unneeded unoptimized props where the src is a .webp,
# verify with pnpm build + a visual pass, then:
git rm frontend/public/clinic/*.svg
```

Check each `unoptimized` hit by hand before removing it — some may
guard other SVG assets. Commit the `.webp` files with the code change
in one commit so no deploy ever references a missing image.

## Dependencies

- Dependabot minor/patch groups: frontend #11 (react/react-dom
  19.2.9 → 19.3.1, @types/react(-dom) bumps, lockfile included) and
  backend #8 (Maven wrapper 3.9.12 → 3.10.3 + 8 backend updates).
  Merge those PRs themselves rather than hand-editing versions, so
  lockfiles/wrapper scripts stay consistent; rebase them on this PR
  if they conflict.
- Majors, deliberately not taken here — review separately:
  @types/node 25 → 26 (#15), @hookform/resolvers 5 → 7 (#14),
  react-day-picker 9 → 10 (#13), typescript 5 → 7 (#12),
  poi-ooxml 5 → 6 (#10), google-http-client-jackson2 1 → 2 (#9),
  actions/setup-java 4 → 6 (#7), actions/setup-node 4 → 7 (#5).
  Stale phase PRs #2/#3 can be closed (superseded by merged main).

## Needs Sam / Dr. Ojetola (not code)

- [ ] Deploy: 5 secrets (GitHub `FLY_API_TOKEN`,
      `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; Fly
      `JWT_SECRET` ≥64 chars, `CLOUDFLARE_TURNSTILE_SECRET`), then
      local deploy commands already provided; verify live site.
- [ ] Plain-WebP swap above, locally, before/with deploy.
- [ ] True Dr. Ojetola headshot + bio sign-off (at-work photo interim).
- [ ] Google Business Profile / review links + Search Console
      verification in Admin → Site Settings.
- [ ] Confirm insurance list currency (10 plans in
      `insurance-section.tsx`) and social profile URLs.
- [ ] Dr. Ojetola confirms service availability framing
      (sports/movement clinic-leaning; vestibular/geriatric
      home-friendly), mobile hours vs clinic hours, and whether the
      external scheduler should receive the visit-type choice.
- [ ] Collect 3–5 named patient reviews with consent for homepage.
- [ ] Post-deploy: R2 uploads migration, Cloudflare cache/WAF/Access,
      2FA on GitHub/Cloudflare/Fly/Aiven, HIPAA BAA hosting posture.
