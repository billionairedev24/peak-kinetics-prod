#!/usr/bin/env bash
# Interactive setup for everything .github/workflows/deploy.yml needs.
#
#   GitHub repo secrets:  FLY_API_TOKEN, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID
#   Fly app secrets:      JWT_SECRET, CLOUDFLARE_TURNSTILE_SECRET
#
# Tokens are read silently and piped straight into `gh` / `fly`;
# they are never echoed, logged, or written to disk.
# Safe to re-run: each step shows what already exists and lets you skip it.

set -uo pipefail

FLY_APP="peak-kinetics-api"

bold()  { printf '\033[1m%s\033[0m\n' "$*"; }
info()  { printf '  %s\n' "$*"; }
ok()    { printf '\033[32m✔ %s\033[0m\n' "$*"; }
warn()  { printf '\033[33m! %s\033[0m\n' "$*"; }
fail()  { printf '\033[31m✘ %s\033[0m\n' "$*"; }

ask_yes() { # ask_yes "question" -> 0 if yes (default yes)
  local a; read -r -p "$1 [Y/n] " a; [[ -z "$a" || "$a" =~ ^[Yy] ]]
}

read_secret() { # read_secret "prompt" -> sets REPLY_SECRET
  read -r -s -p "$1: " REPLY_SECRET; echo
}

need() {
  command -v "$1" >/dev/null 2>&1 || { fail "'$1' not found. Install: $2"; exit 1; }
}

bold "Peak Kinetics — deploy secrets setup"
need gh   "brew install gh"
need fly  "brew install flyctl"
need openssl "(ships with macOS)"

# ---------------------------------------------------------------- logins
bold $'\n[1/8] Logins'
if gh auth status >/dev/null 2>&1; then ok "GitHub CLI logged in"; else
  warn "GitHub CLI not logged in"; gh auth login || exit 1
fi
if fly auth whoami >/dev/null 2>&1; then ok "Fly logged in as $(fly auth whoami)"; else
  warn "Fly not logged in — opening browser"; fly auth login || exit 1
fi

REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner 2>/dev/null) \
  || { fail "Run this from inside the git repo."; exit 1; }
ok "Target repo: $REPO"

have_gh_secret() { gh secret list --repo "$REPO" | cut -f1 | grep -qx "$1"; }

# ---------------------------------------------------------------- Fly app
bold $'\n[2/8] Fly app'
if fly status -a "$FLY_APP" >/dev/null 2>&1; then
  ok "Fly app '$FLY_APP' exists"
else
  fail "Fly app '$FLY_APP' not found (or not in your account)."
  info "Create it first by following docs/runbooks/fly-backend.md, then re-run this script."
  exit 1
fi

# ---------------------------------------------------------------- FLY_API_TOKEN
bold $'\n[3/8] GitHub secret: FLY_API_TOKEN'
info "What it is: a Fly deploy token so GitHub Actions can run 'flyctl deploy'."
info "How it's made: 'fly tokens create deploy -a $FLY_APP' (this script can run it for you)."
if have_gh_secret FLY_API_TOKEN; then ok "Already set in GitHub."; fi
if ask_yes "Create a fresh Fly deploy token and store it in GitHub now?"; then
  # Token goes from fly's stdout directly into gh's stdin; never shown.
  token=$(fly tokens create deploy -a "$FLY_APP" -x 8760h 2>/dev/null) || token=""
  if [[ -z "$token" ]]; then
    fail "Could not create token automatically. Run it yourself and paste below:"
    info "  fly tokens create deploy -a $FLY_APP"
    read_secret "Paste Fly token"; token="$REPLY_SECRET"
  fi
  if [[ -n "$token" ]] && printf '%s' "$token" | gh secret set FLY_API_TOKEN --repo "$REPO"; then
    ok "FLY_API_TOKEN saved to GitHub"
  else
    fail "FLY_API_TOKEN NOT saved"
  fi
  unset token
fi

# ---------------------------------------------------------------- Cloudflare
bold $'\n[4/8] GitHub secret: CLOUDFLARE_API_TOKEN'
info "What it is: lets GitHub Actions deploy the Worker and create the R2 cache bucket."
info "This one CANNOT be created from the CLI. Do it in the browser:"
info "  1. Open https://dash.cloudflare.com/profile/api-tokens"
info "  2. Create Token -> 'Edit Cloudflare Workers' template (or Create Custom Token)"
info "  3. Make sure permissions include:"
info "       Account -> Workers Scripts -> Edit"
info "       Account -> Workers R2 Storage -> Edit"
info "  4. Account Resources: your account. Continue -> Create Token -> copy it."
if have_gh_secret CLOUDFLARE_API_TOKEN; then ok "Already set in GitHub."; fi
if ask_yes "Paste the Cloudflare API token now?"; then
  read_secret "Cloudflare API token (hidden)"
  if [[ -n "$REPLY_SECRET" ]] && printf '%s' "$REPLY_SECRET" | gh secret set CLOUDFLARE_API_TOKEN --repo "$REPO"; then
    ok "CLOUDFLARE_API_TOKEN saved to GitHub"
  else
    fail "CLOUDFLARE_API_TOKEN NOT saved (empty input or gh error)"
  fi
  REPLY_SECRET=""
fi

bold $'\n[5/8] GitHub secret: CLOUDFLARE_ACCOUNT_ID'
info "What it is: your Cloudflare account ID (not secret-secret, but the workflow reads it as one)."
info "Where to find it: https://dash.cloudflare.com -> any domain's Overview page ->"
info "  right sidebar 'Account ID' (or Workers & Pages -> Overview). 32 hex characters."
if have_gh_secret CLOUDFLARE_ACCOUNT_ID; then ok "Already set in GitHub."; fi
if ask_yes "Enter the Cloudflare account ID now?"; then
  read -r -p "Account ID: " acct
  CF_ACCT="$acct"
  if [[ "$acct" =~ ^[0-9a-f]{32}$ ]]; then
    printf '%s' "$acct" | gh secret set CLOUDFLARE_ACCOUNT_ID --repo "$REPO" \
      && ok "CLOUDFLARE_ACCOUNT_ID saved to GitHub"
  else
    fail "That doesn't look like a 32-char hex account ID — not saved."
  fi
fi

# ---------------------------------------------------------------- Fly app secrets
bold $'\n[6/8] Fly app secrets (checked by the deploy preflight)'
fly_names=$(fly secrets list -a "$FLY_APP" --json 2>/dev/null | grep -o '"[Nn]ame": *"[^"]*"' | sed 's/.*: *"//;s/"$//')
has_fly_secret() { printf '%s\n' "$fly_names" | grep -qx "$1"; }

# JWT_SECRET
info "JWT_SECRET: signs login tokens; must be >= 64 chars."
if has_fly_secret JWT_SECRET; then
  ok "JWT_SECRET already set on Fly — leaving it alone."
elif ask_yes "JWT_SECRET missing on Fly. Generate a random 88-char one and set it?"; then
  fly secrets set -a "$FLY_APP" --stage "JWT_SECRET=$(openssl rand -base64 64 | tr -d '\n')" >/dev/null \
    && ok "JWT_SECRET staged on Fly (applies on next deploy)" \
    || fail "Failed to set JWT_SECRET"
fi

# Turnstile
info "CLOUDFLARE_TURNSTILE_SECRET: server-side key for the contact-form captcha."
info "Where to find it: https://dash.cloudflare.com -> Turnstile -> your widget -> Settings -> Secret key."
info "(It must belong to the same widget as NEXT_PUBLIC_TURNSTILE_SITE_KEY.)"
if has_fly_secret CLOUDFLARE_TURNSTILE_SECRET; then
  ok "CLOUDFLARE_TURNSTILE_SECRET already set on Fly."
elif ask_yes "Paste the Turnstile secret key now?"; then
  read_secret "Turnstile secret (hidden)"
  if [[ -n "$REPLY_SECRET" ]] && fly secrets set -a "$FLY_APP" --stage "CLOUDFLARE_TURNSTILE_SECRET=$REPLY_SECRET" >/dev/null; then
    ok "CLOUDFLARE_TURNSTILE_SECRET staged on Fly"
  else
    fail "CLOUDFLARE_TURNSTILE_SECRET NOT set"
  fi
  REPLY_SECRET=""
fi


# ---------------------------------------------------------------- GitHub variables
bold $'\n[7/8] GitHub variables (public build-time values for the frontend)'
info "These are baked into the site at build time. Empty values BREAK the build output,"
info "so they must exist as GitHub *variables* (not secrets)."

set_var() { gh variable set "$1" --repo "$REPO" --body "$2" >/dev/null && ok "Variable $1 set"; }
have_var() { gh variable list --repo "$REPO" | cut -f1 | grep -qx "$1"; }

# --- NEXT_PUBLIC_API_URL
if have_var NEXT_PUBLIC_API_URL; then ok "NEXT_PUBLIC_API_URL already set."; else
  ask_yes "Set NEXT_PUBLIC_API_URL=https://api.peakkineticspt.com ?" \
    && set_var NEXT_PUBLIC_API_URL "https://api.peakkineticspt.com"
fi

# Cloudflare API helper: token goes via stdin config, never on the command line.
cf_api() { # cf_api METHOD PATH [json-body]
  local m="$1" path="$2" body="${3:-}"
  if [[ -n "$body" ]]; then
    printf 'header = "Authorization: Bearer %s"\n' "$CF_MGMT_TOKEN" | \
      curl -fsS -K - -X "$m" -H "Content-Type: application/json" --data "$body" "https://api.cloudflare.com/client/v4$path"
  else
    printf 'header = "Authorization: Bearer %s"\n' "$CF_MGMT_TOKEN" | \
      curl -fsS -K - -X "$m" "https://api.cloudflare.com/client/v4$path"
  fi
}

# --- NEXT_PUBLIC_TURNSTILE_SITE_KEY
echo
bold "NEXT_PUBLIC_TURNSTILE_SITE_KEY"
info "The PUBLIC site key of your Turnstile widget (the secret key lives on Fly)."
info "It must be from the SAME widget as the Fly secret CLOUDFLARE_TURNSTILE_SECRET."
info "Manual: https://dash.cloudflare.com -> Turnstile -> your widget -> copy 'Site Key'."
if have_var NEXT_PUBLIC_TURNSTILE_SITE_KEY; then
  ok "NEXT_PUBLIC_TURNSTILE_SITE_KEY already set."
elif ask_yes "Set it now?"; then
  sitekey=""
  if command -v jq >/dev/null 2>&1; then
    info "Automatic lookup needs a Cloudflare token with Account -> Turnstile -> Read"
    info "(create at https://dash.cloudflare.com/profile/api-tokens; it can be a throwaway)."
    info "Leave blank to paste the site key manually instead."
    read_secret "Cloudflare token for lookup (hidden, optional)"; CF_MGMT_TOKEN="$REPLY_SECRET"; REPLY_SECRET=""
    if [[ -n "$CF_MGMT_TOKEN" ]]; then
      [[ -n "${CF_ACCT:-}" ]] || read -r -p "Cloudflare account ID: " CF_ACCT
      resp=$(cf_api GET "/accounts/$CF_ACCT/challenges/widgets?per_page=50") || resp=""
      if [[ -z "$resp" ]] || [[ "$(printf '%s' "$resp" | jq -r '.success')" != "true" ]]; then
        warn "Lookup failed (token missing Turnstile permission, or wrong account ID)."
      else
        rows=()
        while IFS= read -r line; do rows+=("$line"); done < <(printf '%s' "$resp" | jq -r '.result[] | [.sitekey, .name, (.domains|join(","))] | @tsv')
        if [[ ${#rows[@]} -eq 0 ]]; then
          warn "No Turnstile widgets exist on this account."
          info "Creating one needs Turnstile -> Edit, and REPLACES the Fly secret (a new widget has a new secret)."
          if ask_yes "Create widget 'peak-kinetics' and update the Fly secret?"; then
            created=$(cf_api POST "/accounts/$CF_ACCT/challenges/widgets" \
              '{"name":"peak-kinetics","domains":["peakkineticspt.com","www.peakkineticspt.com","localhost"],"mode":"managed"}') || created=""
            sitekey=$(printf '%s' "$created" | jq -r '.result.sitekey // empty')
            tsecret=$(printf '%s' "$created" | jq -r '.result.secret // empty')
            if [[ -n "$sitekey" && -n "$tsecret" ]]; then
              fly secrets set -a "$FLY_APP" --stage "CLOUDFLARE_TURNSTILE_SECRET=$tsecret" >/dev/null \
                && ok "Fly CLOUDFLARE_TURNSTILE_SECRET updated to match the new widget"
            else warn "Create failed."; sitekey=""; fi
            tsecret=""
          fi
        else
          echo "Widgets on this account:"
          i=1; for r in "${rows[@]}"; do IFS=$'\t' read -r k n d <<<"$r"; echo "  $i) $n  [$d]"; i=$((i+1)); done
          read -r -p "Which one is used by peakkineticspt.com (number)? " pick
          if [[ "$pick" =~ ^[0-9]+$ ]] && (( pick>=1 && pick<=${#rows[@]} )); then
            sitekey=$(cut -f1 <<<"${rows[pick-1]}")
          fi
        fi
      fi
    fi
    CF_MGMT_TOKEN=""
  else
    warn "jq not installed (brew install jq) — falling back to manual entry."
  fi
  if [[ -z "$sitekey" ]]; then read -r -p "Paste the Turnstile SITE key: " sitekey; fi
  if [[ "$sitekey" =~ ^[0-9A-Za-z_-]{10,}$ ]]; then set_var NEXT_PUBLIC_TURNSTILE_SITE_KEY "$sitekey"
  else fail "That doesn't look like a site key — not saved."; fi
fi

# --- NEXT_PUBLIC_CF_ANALYTICS_TOKEN
echo
bold "NEXT_PUBLIC_CF_ANALYTICS_TOKEN  (optional)"
info "Cloudflare Web Analytics (cookieless). Dashboard: Analytics & Logs -> Web Analytics."
info "  1. Open https://dash.cloudflare.com -> Analytics & Logs -> Web Analytics"
info "  2. 'Add a site' (hostname peakkineticspt.com) if not listed; choose manual JS snippet."
info "  3. Copy the token from the snippet:  data-cf-beacon='{\"token\": \"<THIS>\"}'"
info "Skipping is fine: the site works and analytics simply stays off."
if have_var NEXT_PUBLIC_CF_ANALYTICS_TOKEN; then
  ok "NEXT_PUBLIC_CF_ANALYTICS_TOKEN already set."
elif ask_yes "Enter the analytics token now?"; then
  read -r -p "Analytics token: " atok
  if [[ "$atok" =~ ^[0-9a-f]{32}$ ]]; then set_var NEXT_PUBLIC_CF_ANALYTICS_TOKEN "$atok"
  else fail "Expected 32 hex characters — not saved."; fi
fi


# ---------------------------------------------------------------- R2 uploads
bold $'\n[8/8] File uploads on Cloudflare R2 (replaces the paid Fly volume)'
info "Without ALL FIVE R2_* secrets the backend silently falls back to the local disk."
info "That disk is the paid 'peak_uploads' volume — and once the volume is removed it would"
info "be throwaway container storage, so uploads would vanish on every restart."
info "(Not the same as the 'peak-kinetics-inc-cache' bucket: that one is the website's page"
info " cache, is created automatically by the deploy workflow, and needs no secrets.)"

R2_BUCKET_NAME="peak-kinetics-uploads"
R2_PUBLIC_HOST="uploads.peakkineticspt.com"

setup_r2() {
  [[ -n "${CF_ACCT:-}" ]] || read -r -p "Cloudflare account ID: " CF_ACCT
  [[ "$CF_ACCT" =~ ^[0-9a-f]{32}$ ]] || { fail "Account ID must be 32 hex chars — skipping R2."; return 1; }

  echo; bold "a) Bucket '$R2_BUCKET_NAME'"
  info "Needs a Cloudflare token with Account -> Workers R2 Storage -> Edit"
  info "(your CLOUDFLARE_API_TOKEN works; the script can't read it back from GitHub, so paste it again)."
  info "Leave blank to create the bucket yourself: dash.cloudflare.com -> R2 -> Create bucket."
  read_secret "Cloudflare token (hidden, optional)"; CF_MGMT_TOKEN="$REPLY_SECRET"; REPLY_SECRET=""
  if [[ -n "$CF_MGMT_TOKEN" ]] && command -v jq >/dev/null 2>&1; then
    if cf_api GET "/accounts/$CF_ACCT/r2/buckets/$R2_BUCKET_NAME" 2>/dev/null | jq -e '.success' >/dev/null 2>&1; then
      ok "Bucket already exists"
    elif cf_api POST "/accounts/$CF_ACCT/r2/buckets" "{\"name\":\"$R2_BUCKET_NAME\"}" 2>/dev/null | jq -e '.success' >/dev/null 2>&1; then
      ok "Bucket created"
    else
      warn "Could not create the bucket via API (is R2 enabled? token has R2 Edit?). Create it by hand."
    fi
  fi
  CF_MGMT_TOKEN=""
  ask_yes "Bucket '$R2_BUCKET_NAME' exists now?" || { warn "Create it first, then re-run."; return 1; }

  echo; bold "b) Public domain (manual, ~1 min)"
  info "R2 -> $R2_BUCKET_NAME -> Settings -> Custom Domains -> Connect domain -> $R2_PUBLIC_HOST"
  info "Wait until status is 'Active'. Keep the public r2.dev URL DISABLED."
  info "Also: Settings -> CORS policy -> allow PUT from https://peakkineticspt.com and"
  info "https://www.peakkineticspt.com (needed for large presigned uploads)."
  ask_yes "Custom domain is Active?" || { warn "Do that first, then re-run."; return 1; }

  echo; bold "c) S3 access key (manual — Cloudflare shows the secret only once)"
  info "R2 -> Manage R2 API Tokens -> Create API token"
  info "  Permissions: Object Read & Write"
  info "  Scope: 'Apply to specific buckets only' -> $R2_BUCKET_NAME  (NOT account-wide)"
  info "Copy the 'Access Key ID' and 'Secret Access Key' (NOT the 'Token value')."
  read -r -p "Access Key ID: " r2_id
  read_secret "Secret Access Key (hidden)"; r2_secret="$REPLY_SECRET"; REPLY_SECRET=""
  if [[ -z "$r2_id" || -z "$r2_secret" ]]; then fail "Both values are required — nothing set."; return 1; fi

  echo; bold "d) Setting the five Fly secrets (restarts the API once)"
  printf '%s\n' \
    "R2_ENDPOINT=https://${CF_ACCT}.r2.cloudflarestorage.com" \
    "R2_ACCESS_KEY_ID=${r2_id}" \
    "R2_SECRET_ACCESS_KEY=${r2_secret}" \
    "R2_BUCKET=${R2_BUCKET_NAME}" \
    "R2_PUBLIC_BASE_URL=https://${R2_PUBLIC_HOST}" \
    | fly secrets import -a "$FLY_APP" >/dev/null \
    && ok "R2_* secrets set on Fly" || { fail "Failed to set R2 secrets"; r2_secret=""; return 1; }
  r2_secret=""

  info "Checking the boot log for confirmation (up to ~60s)..."
  for _ in 1 2 3 4 5 6; do
    sleep 10
    if fly logs -a "$FLY_APP" --no-tail 2>/dev/null | grep -q "R2 storage configured"; then
      ok "Backend reports: R2 storage configured"; return 0
    fi
  done
  warn "Did not see 'R2 storage configured' yet. Check: fly logs -a $FLY_APP | grep -i r2"
}

fly_names=$(fly secrets list -a "$FLY_APP" --json 2>/dev/null | grep -o '"[Nn]ame": *"[^"]*"' | sed 's/.*: *"//;s/"$//')
r2_missing=0
for n in R2_ENDPOINT R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET R2_PUBLIC_BASE_URL; do
  has_fly_secret "$n" || r2_missing=1
done
if [[ $r2_missing -eq 0 ]]; then
  ok "All five R2_* secrets already set on Fly."
elif ask_yes "Set up R2 uploads now?"; then
  setup_r2
fi
info "Next (manual, once uploads are verified in Admin -> Blog): remove the [[mounts]] block"
info "from fly.toml, deploy, then 'fly volumes destroy peak_uploads -a $FLY_APP'."

# ---------------------------------------------------------------- summary
bold $'\nSummary'
for s in FLY_API_TOKEN CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID; do
  have_gh_secret "$s" && ok "GitHub: $s" || fail "GitHub: $s MISSING"
done
fly_names=$(fly secrets list -a "$FLY_APP" --json 2>/dev/null | grep -o '"[Nn]ame": *"[^"]*"' | sed 's/.*: *"//;s/"$//')
for v in NEXT_PUBLIC_API_URL NEXT_PUBLIC_TURNSTILE_SITE_KEY NEXT_PUBLIC_CF_ANALYTICS_TOKEN; do
  have_var "$v" && ok "GitHub var: $v" || { [[ "$v" == *ANALYTICS* ]] && warn "GitHub var: $v not set (optional)" || fail "GitHub var: $v MISSING"; }
done
for s in JWT_SECRET CLOUDFLARE_TURNSTILE_SECRET R2_ENDPOINT R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET R2_PUBLIC_BASE_URL; do
  has_fly_secret "$s" && ok "Fly: $s" || fail "Fly: $s MISSING"
done

echo
if ask_yes "Trigger the Deploy workflow now (both backend + frontend)?"; then
  gh workflow run Deploy --repo "$REPO" -f target=both \
    && info "Started. Watch: gh run watch --repo $REPO"
fi
