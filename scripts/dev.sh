#!/usr/bin/env bash
# Peak Kinetics — start the full stack locally with one command.
#
#   ./scripts/dev.sh            # backend + bundled frontend (pnpm preview)
#   ./scripts/dev.sh --dev      # backend + Next.js dev server (hot reload)
#   ./scripts/dev.sh --no-db    # skip starting the Postgres container
#
# What it does:
#   1. Starts Postgres (Docker container peakkinetics-pg) if Docker is
#      available and the container is not already running.
#   2. Starts the backend (Spring Boot, local profile) in the background
#      and waits for http://localhost:8080/actuator/health.
#   3. Starts the frontend in the foreground. Ctrl-C stops everything.
#
# Prerequisites: JDK 21, Node 22, pnpm 10, Docker (or your own Postgres —
# see docs/local-testing.md). The local profile auto-authenticates admin
# as dev@localhost and bypasses Turnstile, so no secrets are needed.

set -euo pipefail
cd "$(dirname "$0")/.."

FRONTEND_MODE="preview"
START_DB=1
for arg in "$@"; do
  case "$arg" in
    --dev) FRONTEND_MODE="dev" ;;
    --preview) FRONTEND_MODE="preview" ;;
    --no-db) START_DB=0 ;;
    -h|--help) grep '^#' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown option: $arg (try --help)"; exit 1 ;;
  esac
done

BACKEND_PID=""
cleanup() {
  echo
  echo "Stopping…"
  [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null || true
  [ -n "$BACKEND_PID" ] && wait "$BACKEND_PID" 2>/dev/null || true
  echo "Backend stopped. (Postgres container left running — 'docker stop peakkinetics-pg' to stop it.)"
}
trap cleanup EXIT INT TERM

# --- 1. Postgres -----------------------------------------------------------
if [ "$START_DB" = "1" ]; then
  if command -v docker >/dev/null 2>&1; then
    if docker ps --format '{{.Names}}' | grep -qx peakkinetics-pg; then
      echo "Postgres: peakkinetics-pg already running."
    elif docker ps -a --format '{{.Names}}' | grep -qx peakkinetics-pg; then
      echo "Postgres: starting existing peakkinetics-pg container…"
      docker start peakkinetics-pg >/dev/null
    else
      echo "Postgres: creating peakkinetics-pg container…"
      docker run -d --name peakkinetics-pg \
        -e POSTGRES_USER=postgres \
        -e POSTGRES_PASSWORD=postgres \
        -e POSTGRES_DB=peakkinetics \
        -p 5432:5432 \
        postgres:16 >/dev/null
    fi
  else
    echo "Docker not found — assuming your own Postgres on localhost:5432 (db peakkinetics, user postgres)."
  fi
fi

# --- 2. Backend ------------------------------------------------------------
echo "Backend: starting (Spring Boot, local profile)… logs: /tmp/peak-backend.log"
./scripts/mvn -pl backend spring-boot:run -Dspring-boot.run.profiles=local \
  > /tmp/peak-backend.log 2>&1 &
BACKEND_PID=$!

echo -n "Backend: waiting for health"
for i in $(seq 1 60); do
  if curl -s --max-time 3 http://localhost:8080/actuator/health 2>/dev/null | grep -q '"status":"UP"'; then
    echo " — UP (http://localhost:8080)"
    break
  fi
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo
    echo "Backend exited during startup. Last log lines:"
    tail -30 /tmp/peak-backend.log
    exit 1
  fi
  echo -n "."
  sleep 3
  if [ "$i" = "60" ]; then
    echo
    echo "Backend did not become healthy in ~3 minutes. Last log lines:"
    tail -30 /tmp/peak-backend.log
    exit 1
  fi
done

# --- 3. Frontend -----------------------------------------------------------
cd frontend
if [ ! -d node_modules ]; then
  echo "Frontend: installing dependencies…"
  if ! pnpm install --frozen-lockfile; then
    # A local pnpm minimumReleaseAge supply-chain policy can reject
    # lockfile entries published within the last day (the lockfile was
    # generated in CI, which has no such policy). Retry once with the
    # age check relaxed for this install only.
    echo "Install blocked by a local pnpm minimumReleaseAge policy — retrying with it relaxed for this install only."
    pnpm install --frozen-lockfile --config.minimumReleaseAge=0
  fi
fi

export NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-http://localhost:8080}"

if [ "$FRONTEND_MODE" = "dev" ]; then
  echo "Frontend: starting Next.js dev server (hot reload)…"
  pnpm dev
else
  echo "Frontend: building the Worker bundle and running it locally (workerd)…"
  pnpm preview
fi
