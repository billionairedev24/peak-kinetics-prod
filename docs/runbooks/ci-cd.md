# Runbook — CI/CD and branch flow

**Purpose:** how code gets from a commit to production safely:
GitHub Actions CI, Dependabot, and the `release-2` → `main` flow.

## Branch flow

1. Work lands on **`release-2`** (features, fixes, dependency
   bumps). CI runs on every push.
2. Test on release-2: Cloudflare preview deployment + backend
   deployed to Fly from the branch if needed
   ([fly-backend.md](fly-backend.md#deploy)).
3. When release-2 is verified, merge to **`main`** (PR from
   release-2). Merging to main is the production release:
   Cloudflare builds/deploys the frontend from main; deploy the
   backend with `flyctl deploy` from main.
4. Follow [go-live-checklist.md](go-live-checklist.md) for the
   release itself.

Rules that keep this safe:

- **Never push directly to `main`** except through the release PR.
- A red CI run on release-2 blocks the merge — fix on release-2,
  not on main.
- Database migrations ride with the backend deploy; additive
  migrations only (see [database-aiven.md](database-aiven.md#migrations-flyway)).

## CI (`.github/workflows/ci.yml`)

Triggers: pushes to `main`, `master`, `release-2`, and all PRs.
Permissions are least-privilege (`contents: read`); runs cancel
superseded runs on the same ref.

| Job | What it proves |
|---|---|
| `backend` | `./mvnw -B verify` on JDK 21 (Temurin): compiles, runs tests, packages, and **exercises Flyway migrations** against the test DB |
| `frontend-build` | `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm pages:build` — the OpenNext build, i.e. the deployable Worker artifact end to end |
| `e2e` | Playwright (Chromium) against the built frontend; report uploaded as an artifact on failure (7-day retention) |

### Reading a failure

GitHub → **Actions** → the failed run → the red job:

- **backend / Flyway errors:** migration SQL issue — reproduce
  locally with `./mvnw -B verify` in `backend/` (needs JDK 21).
- **frontend typecheck:** run `pnpm typecheck` in `frontend/`.
- **pages:build:** OpenNext bundling — reproduce with
  `pnpm pages:build`; check `frontend/open-next.config.ts` /
  `wrangler.toml` bindings if it complains about them.
- **e2e:** download the `playwright-report` artifact from the run;
  reproduce with `pnpm e2e --project=chromium`.

### Required checks before merging to main

All three jobs green on the release-2 head commit. Configure branch
protection on `main` (Settings → Branches): require PR, require
status checks `backend`, `frontend-build`, `e2e`, require branches
up to date. (One-time setup if not already done.)

## Dependabot (`.github/dependabot.yml`)

Weekly (Mondays), minor+patch updates grouped per ecosystem;
majors arrive as individual PRs for deliberate review:

| Ecosystem | Directory | Limit |
|---|---|---|
| npm | `/frontend` | 5 open PRs |
| Maven | `/backend` | 5 open PRs |
| GitHub Actions | `/` | 3 open PRs |

Handling a Dependabot PR: let CI run → skim the changelog for
breaking changes (majors especially) → merge to release-2 → it
ships with the next release. Security updates may arrive
out-of-band; treat those as urgent and merge to release-2 promptly
after CI passes.

## Legacy workflow (do not use)

`.github/workflows/deploy.yml` ("Build and Deploy to GCP") is the
superseded GCP VM deploy. Auto-triggers are disabled; it runs only
via manual `workflow_dispatch` and references retired GCP secrets
(`GCP_VM_SSH_KEY`, `INSTANCE_IP`, `VONAGE_*`, …). **Do not dispatch
it.** It is kept for history; deleting it (and the GCP/Vonage
GitHub secrets) is safe cleanup once Sam confirms the GCP VM is
gone.

## Rollback

CI/CD rollback = revert the merge commit on main (PR revert), let
Cloudflare redeploy the frontend, and roll the backend back per
[fly-backend.md](fly-backend.md#rollback). For a bad Dependabot
merge, revert that PR the same way.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| CI didn't run on a push | Branch not in trigger list, or run cancelled by a newer push (concurrency) | Check Actions tab; pushes to `main`/`master`/`release-2` and PRs trigger |
| `pnpm install --frozen-lockfile` fails | `pnpm-lock.yaml` out of sync with `package.json` | Run `pnpm install` locally and commit the lockfile |
| Backend CI fails only on Flyway | Migration edited after being applied, or SQL valid on Postgres but not the test DB | Never edit applied migrations; check the failing migration against the test profile |
| e2e flaky | Timing-sensitive test or preview env | Re-run once; if it persists, open the Playwright report artifact and fix the test — don't merge on a flaky red |
