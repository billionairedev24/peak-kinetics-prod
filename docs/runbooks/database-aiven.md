# Runbook — Aiven Postgres

**Purpose:** operate the production database: connection config,
migrations, backups, restore.

**Service:** Aiven for PostgreSQL (region: US East, same as Fly
`iad`). App schema: **`peakkinetics`** (Aiven restricts the `public`
schema, so Hibernate and Flyway are pinned to `peakkinetics` in
`application-prod.yml`). Only the backend connects — the frontend
never touches the DB.

## Connection configuration

The backend reads three Fly secrets (see
[fly-backend.md](fly-backend.md#secrets)):

| Variable | Value |
|---|---|
| `DATABASE_URL` | `jdbc:postgresql://<host>:<port>/<database>?sslmode=require` — from Aiven console → service → **Connection information** (use the JDBC URI Aiven shows, or build it from host/port/db) |
| `DATABASE_USERNAME` | Aiven service user (e.g. `avnadmin`) |
| `DATABASE_PASSWORD` | That user's password |

Connection pool (prod profile): Hikari max 10, min idle 2,
connection timeout 10 s. With Fly scale-to-zero, the pool is created
on cold start — the first request pays DB connect time too; that's
inside the ~5–8 s cold-start budget.

**IP allowlist:** Aiven services accept connections per the
service's IP filter. Fly egress IPs are not static per machine; if
connections start failing after a Fly change, check Aiven →
service → **IP filter** (the Week-1 setup allowed Fly's egress;
keep the filter as tight as your plan allows — Aiven's
"allow all" is the pragmatic option for Fly, with TLS + strong
password as the controls).

## One-time schema setup

The `peakkinetics` schema must exist before first deploy (Flyway is
configured `create-schemas: false` because Aiven blocks
`CREATE SCHEMA` from the app role in some configurations). Run once
in the Aiven Query Editor:

```sql
CREATE SCHEMA peakkinetics AUTHORIZATION avnadmin;
```

(Substitute the actual service user if not `avnadmin`.)

## Migrations (Flyway)

- Migrations live in `backend/src/main/resources/db/migration/`
  (`V1__baseline.sql` … `V6__password_changed_at.sql` at time of
  writing) and run **automatically on app startup** in every
  environment. Hibernate is `ddl-auto: validate` — it never alters
  the schema; Flyway is the only writer.
- Prod: `baseline-on-migrate: false` (greenfield). If you ever
  restore a `pg_dump` into a fresh Aiven service, set
  `baseline-on-migrate: true` + `baseline-version: 1` for that first
  boot so Flyway stamps V1 as applied instead of recreating tables
  (comment in `application-prod.yml`).
- CI runs `./mvnw -B verify`, which exercises all migrations
  against the test DB before merge — a migration that fails in CI
  must never reach prod.

### Adding a migration

1. New file `V<n+1>__<snake_case_name>.sql` in the migration dir.
   Plain SQL, additive where possible (new tables/columns over
   renames — additive changes make code rollback safe).
2. Never edit an applied migration (Flyway checksum validation
   will fail the boot).
3. Push → CI verifies → deploy ([fly-backend.md](fly-backend.md#deploy))
   → confirm in logs: `Successfully validated N migrations` and
   `Migrating schema "peakkinetics" to version …`.

### Running a migration manually (rare)

Only for recovery (e.g. a failed migration left the schema
half-applied):

```bash
# Inspect state
psql "$DATABASE_URL_PSQL" -c "SELECT installed_rank, version, description, success FROM peakkinetics.flyway_schema_history ORDER BY installed_rank;"
```

Fix the SQL, then `flyway repair` via a one-off run (or delete the
failed history row after manually completing/undoing its DDL), then
redeploy. Prefer fixing forward with a new migration over repair.

## Backups

Aiven takes automatic backups by default. Confirm the policy once
(and after any plan change): Aiven console → service → **Backups**:

- Daily backup window in a low-traffic hour.
- Retention meets your comfort (plan-dependent).

**Verification drill** (quarterly, from
[../week3-manual-steps.md](../week3-manual-steps.md)): pick the
latest backup → **Fork service** → restores into a *new* Aiven
instance → connect with `psql` and sanity-check row counts
(`SELECT count(*) FROM peakkinetics.blog_posts;` etc.) → delete the
fork. A backup you haven't restored is a hope, not a backup.

Manual snapshot before risky changes:

```bash
pg_dump "$DATABASE_URL_PSQL" -n peakkinetics -Fc -f peakkinetics-$(date +%F).dump
```

(`DATABASE_URL_PSQL` = the `postgres://…` URI from Aiven; the app
uses the `jdbc:` form.)

## Restore from backup

1. Aiven console → service → **Backups** → choose restore point →
   **Fork service** (restores to a new instance; the original is
   untouched).
2. Verify the fork (row counts, latest `flyway_schema_history`
   version).
3. Point the app at it: `flyctl secrets set DATABASE_URL=…
   DATABASE_USERNAME=… DATABASE_PASSWORD=…` (new service's
   credentials), watch boot logs, run the
   [smoke tests](go-live-checklist.md#phase-c--smoke-tests).
4. Keep the old service until you're confident, then delete it.
   Data written between the restore point and the incident is lost
   — that's the tradeoff of any point-in-time restore; communicate
   it before choosing this path.

## Rollback

- **Bad migration, app won't boot:** fix forward (new migration) if
  the schema is consistent; use the manual-repair path above if
  Flyway history is wedged. Rolling back *code* does not roll back
  schema — see [fly-backend.md](fly-backend.md#rollback).
- **Bad data (accidental delete):** fork-restore to a point before
  the delete, copy the affected rows back with `pg_dump`/`psql`
  table-level restore rather than repointing the whole app.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Boot fails: "Schema peakkinetics does not exist" / permission denied | One-time schema setup skipped, or wrong DB user | Run the `CREATE SCHEMA` statement above as the service admin |
| Boot fails: Flyway checksum mismatch | An applied migration file was edited | Restore the original file content from git history; make changes in a new migration |
| Intermittent "connection timed out" after idle | Scale-to-zero cold start + pool warm-up, or Aiven idle connection handling | Expected on first request; if persistent, check Aiven IP filter and service health |
| `FATAL: remaining connection slots are reserved` | Pool exhaustion (max 10) under a traffic spike or leaked connections | Check `flyctl logs` for connection errors; Aiven console → metrics → active connections; raise pool only with Aiven plan headroom |
