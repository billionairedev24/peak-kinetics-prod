#!/usr/bin/env bash
# Interactive setup for Cloudflare R2 uploads (replaces the Fly volume).
#
#   1. Creates the R2 bucket          (default: peak-kinetics-uploads)
#   2. Attaches a public custom domain (default: uploads.peakkineticspt.com)
#   3. Sets a CORS rule so browsers can PUT via presigned URLs
#   4. Stages the five R2_* secrets on the Fly app
#   5. Smoke-tests the bucket + public URL
#
# Secrets are read silently and piped to `fly secrets import` over stdin;
# they are never echoed, logged, put in argv, or written to disk.
# Safe to re-run: each step detects existing state and lets you skip it.
#
# Secrets are STAGED (not deployed). They take effect on the next backend
# deploy: Actions -> Deploy -> Run workflow -> backend.
#
# This script does NOT touch fly.toml or destroy the Fly volume. See the
# "Uploads -> Cloudflare R2" section of docs/api-cost.md for the order.

set -uo pipefail

FLY_APP="peak-kinetics-api"
DEFAULT_BUCKET="peak-kinetics-uploads"
DEFAULT_DOMAIN="uploads.peakkineticspt.com"
CORS_ORIGINS=("https://peakkineticspt.com" "https://www.peakkineticspt.com")

bold()  { printf '\033[1m%s\033[0m\n' "$*"; }
info()  { printf '  %s\n' "$*"; }
ok()    { printf '\033[32m✔ %s\033[0m\n' "$*"; }
warn()  { printf '\033[33m! %s\033[0m\n' "$*"; }
fail()  { printf '\033[31m✘ %s\033[0m\n' "$*"; }

ask_yes() { local a; read -r -p "$1 [Y/n] " a; [[ -z "$a" || "$a" =~ ^[Yy] ]]; }
ask_no()  { local a; read -r -p "$1 [y/N] " a; [[ "$a" =~ ^[Yy] ]]; }
ask() { # ask "prompt" "default" -> sets REPLY_VAL
  local a; read -r -p "$1${2:+ [$2]}: " a; REPLY_VAL="${a:-$2}"
}
read_secret() { read -r -s -p "$1: " REPLY_SECRET; echo; }
need() { command -v "$1" >/dev/null 2>&1 || { fail "'$1' not found. Install: $2"; exit 1; }; }

bold "Peak Kinetics — Cloudflare R2 uploads setup"
need fly  "brew install flyctl"
need npx  "install Node 22 (brew install node@22)"
need curl "(ships with macOS)"

# Wrangler from npx so no global install is needed. Pinned to major 4
# (matches frontend/package.json).
WR=(npx --yes wrangler@4)

# ---------------------------------------------------------------- logins
bold $'\n[1/6] Logins'
if fly auth whoami >/dev/null 2>&1; then ok "Fly logged in"; else
  warn "Fly not logged in — opening browser"; fly auth login || exit 1
fi
if fly status -a "$FLY_APP" >/dev/null 2>&1; then ok "Fly app '$FLY_APP' exists"; else
  fail "Fly app '$FLY_APP' not found in your account."; exit 1
fi
if "${WR[@]}" whoami >/dev/null 2>&1; then ok "Cloudflare (wrangler) logged in"; else
  warn "Wrangler not logged in — opening browser"; "${WR[@]}" login || exit 1
fi

ask "Cloudflare account ID (dashboard → right sidebar of any zone/R2 page)" "${CLOUDFLARE_ACCOUNT_ID:-}"
ACCOUNT_ID="$REPLY_VAL"
[[ "$ACCOUNT_ID" =~ ^[0-9a-f]{32}$ ]] || { fail "Account ID should be 32 hex characters."; exit 1; }
export CLOUDFLARE_ACCOUNT_ID="$ACCOUNT_ID"
ENDPOINT="https://${ACCOUNT_ID}.r2.cloudflarestorage.com"

# ---------------------------------------------------------------- bucket
bold $'\n[2/6] Bucket'
ask "Bucket name" "$DEFAULT_BUCKET"
BUCKET="$REPLY_VAL"
if "${WR[@]}" r2 bucket list 2>/dev/null | grep -qE "^name:[[:space:]]+${BUCKET}\$"; then
  ok "Bucket '$BUCKET' already exists"
else
  if ask_yes "Create bucket '$BUCKET'?"; then
    "${WR[@]}" r2 bucket create "$BUCKET" && ok "Created '$BUCKET'" || { fail "Bucket creation failed."; exit 1; }
  else
    warn "Skipped. The remaining steps assume the bucket exists."
  fi
fi

# ---------------------------------------------------------------- domain
bold $'\n[3/6] Public custom domain'
info "Files must be publicly readable at R2_PUBLIC_BASE_URL. The domain's zone"
info "must be on this Cloudflare account (peakkineticspt.com is)."
ask "Custom domain" "$DEFAULT_DOMAIN"
DOMAIN="$REPLY_VAL"
PUBLIC_BASE_URL="https://${DOMAIN}"
if "${WR[@]}" r2 bucket domain list "$BUCKET" 2>/dev/null | grep -q "$DOMAIN"; then
  ok "Domain '$DOMAIN' already attached"
else
  if ask_yes "Attach '$DOMAIN' to '$BUCKET'?"; then
    info "Zone ID: dashboard → peakkineticspt.com → Overview → right sidebar."
    ask "Zone ID" ""
    ZONE_ID="$REPLY_VAL"
    if [[ -n "$ZONE_ID" ]] && "${WR[@]}" r2 bucket domain add "$BUCKET" --domain "$DOMAIN" --zone-id "$ZONE_ID"; then
      ok "Attached '$DOMAIN'"
    else
      warn "Could not attach via CLI. Do it in the dashboard instead:"
      info "R2 → $BUCKET → Settings → Custom Domains → Connect Domain → $DOMAIN"
      ask_yes "Continue once that is done?" || exit 1
    fi
  fi
fi

# ---------------------------------------------------------------- CORS
bold $'\n[4/6] CORS (browser presigned PUT uploads)'
if "${WR[@]}" r2 bucket cors list "$BUCKET" 2>/dev/null | grep -q "AllowedOrigins\|origins"; then
  ok "A CORS configuration already exists on '$BUCKET' (not overwriting)."
  info "Inspect it: npx wrangler@4 r2 bucket cors list $BUCKET"
elif ask_yes "Set CORS to allow PUT/GET from ${CORS_ORIGINS[*]}?"; then
  CORS_FILE="$(mktemp)"
  origins_json="$(printf '"%s",' "${CORS_ORIGINS[@]}")"; origins_json="[${origins_json%,}]"
  cat > "$CORS_FILE" <<EOF
{
  "rules": [
    {
      "allowed": {
        "origins": ${origins_json},
        "methods": ["PUT", "GET", "HEAD"],
        "headers": ["Content-Type", "Content-Length"]
      },
      "exposeHeaders": ["ETag"],
      "maxAgeSeconds": 3600
    }
  ]
}
EOF
  if "${WR[@]}" r2 bucket cors set "$BUCKET" --file "$CORS_FILE" --force; then ok "CORS set"; else
    warn "CLI CORS set failed. Set it in the dashboard: R2 → $BUCKET → Settings → CORS Policy."
  fi
  rm -f "$CORS_FILE"
fi

# ---------------------------------------------------------------- creds
bold $'\n[5/6] R2 API credentials + Fly secrets'
info "S3-compatible keys can only be created in the dashboard (not via CLI):"
info "  R2 → Manage API Tokens → Create API Token"
info "  Permission: Object Read & Write, scoped to bucket '$BUCKET' only."
info "  Copy the Access Key ID and Secret Access Key (shown once)."
ask_yes "Open the page in your browser?" && open "https://dash.cloudflare.com/${ACCOUNT_ID}/r2/api-tokens" 2>/dev/null

EXISTING="$(fly secrets list -a "$FLY_APP" 2>/dev/null | awk 'NR>1{print $1}')"
for k in R2_ENDPOINT R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET R2_PUBLIC_BASE_URL; do
  grep -qx "$k" <<<"$EXISTING" && info "Fly already has $k"
done

if ask_yes "Enter keys and stage the five R2_* secrets on '$FLY_APP'?"; then
  ask "Access Key ID" ""; AK="$REPLY_VAL"
  read_secret "Secret Access Key (hidden)"; SK="$REPLY_SECRET"
  if [[ -z "$AK" || -z "$SK" ]]; then fail "Both keys are required."; exit 1; fi
  # stdin import keeps the values out of argv / process listings.
  if printf 'R2_ENDPOINT=%s\nR2_ACCESS_KEY_ID=%s\nR2_SECRET_ACCESS_KEY=%s\nR2_BUCKET=%s\nR2_PUBLIC_BASE_URL=%s\n' \
       "$ENDPOINT" "$AK" "$SK" "$BUCKET" "$PUBLIC_BASE_URL" \
     | fly secrets import --stage -a "$FLY_APP"; then
    ok "Staged 5 secrets (live after the next backend deploy)."
  else
    fail "fly secrets import failed."; exit 1
  fi
  unset SK AK
fi

# ---------------------------------------------------------------- smoke test
bold $'\n[6/6] Smoke test (bucket write + public read)'
if ask_yes "Upload a tiny test object and fetch it from https://${DOMAIN}?"; then
  KEY="setup-check-$(date +%s).txt"
  TMP="$(mktemp)"; echo "r2 setup check" > "$TMP"
  if "${WR[@]}" r2 object put "${BUCKET}/${KEY}" --file "$TMP" --content-type text/plain --remote >/dev/null 2>&1; then
    ok "Wrote ${KEY}"
    code="$(curl -s -o /dev/null -w '%{http_code}' "${PUBLIC_BASE_URL}/${KEY}")"
    if [[ "$code" == "200" ]]; then ok "Public read OK (${PUBLIC_BASE_URL}/${KEY})"; else
      warn "Public read returned HTTP $code. DNS/custom-domain can take a few minutes; re-run to retry."
    fi
    "${WR[@]}" r2 object delete "${BUCKET}/${KEY}" --remote >/dev/null 2>&1 && info "Removed test object."
  else
    warn "Could not write a test object with wrangler."
  fi
  rm -f "$TMP"
fi

bold $'\nNext steps'
info "1. GitHub → Actions → Deploy → Run workflow → target: backend"
info "   (activates the staged secrets and the blog-image-to-R2 change)."
info "2. fly logs -a $FLY_APP   → expect: R2 storage configured for bucket=$BUCKET"
info "3. In Admin, upload a blog image + another file; both URLs must be on https://${DOMAIN}"
info "4. Migrate any still-referenced files off the volume, THEN remove [[mounts]]"
info "   from fly.toml, redeploy, and destroy the volume (docs/api-cost.md)."
