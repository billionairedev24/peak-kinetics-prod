# Runbook — Google (Business Profile, Search Console, review links)

**Purpose:** the clinic's Google presence — Business Profile,
Search Console, and wiring Google's URLs into the website.

**The full playbook is [../google-seo.md](../google-seo.md)** —
canonical facts to mirror, GBP setup, the review engine, Search
Console setup, and the quarterly checklist. This runbook covers the
operational wiring between Google and the platform; follow
google-seo.md for the marketing steps.

## Canonical facts (keep identical everywhere)

Name, address, phone, and hours must match byte-for-byte across the
website (Admin → Site Settings), Google Business Profile, and any
directory listing:

- **Peak Kinetics Physical Therapy**
- **2261 Gattis Rd, Suite 125, Round Rock, TX 78664**
- **737-368-2653**
- **Mon–Fri 9:00 AM–6:00 PM; Sat by appointment; Sun closed**

The website's single source of truth is Admin → Site Settings;
mirror *from* there *to* Google, never the reverse.

## Wire Google URLs into the website

The site shows Google review/profile links only when they're set —
no placeholder links are rendered.

1. **Review link:** GBP dashboard → **Ask for reviews** → copy the
   short review URL.
2. **Profile link:** your Google Maps listing URL (search the
   clinic on Maps → Share → copy link).
3. **Admin → Site Settings** → paste into **Google review URL** and
   **Google business URL** → Save. The public site picks them up
   within the 5-minute settings revalidation window.
4. Verify: homepage/footer review prompts link to Google; clicking
   lands on the correct listing.

## Search Console

1. Search Console → Add property → **Domain** property
   `peakkineticspt.com` → verify via the DNS TXT record Cloudflare
   prompts you to add (zone → DNS → Add record).
2. **Sitemaps** → submit `https://peakkineticspt.com/sitemap.xml`.
3. After go-live, check **Pages** (indexing) and **Core Web
   Vitals** weekly for the first month; the quarterly checklist in
   google-seo.md covers the steady state.

## Business Profile API sync (backend, optional)

The backend can sync with the Google Business Profile API
(`GOOGLE_BUSINESS_ENABLED`, default `false`). Enable only if you
want programmatic profile/review operations:

1. Google Cloud console → create/select a project → enable the
   **Business Profile APIs** → create an OAuth client (Web) →
   complete the OAuth consent + refresh-token flow for the account
   that owns the listing. (Business Profile API access requires
   Google approval for the project — apply early; approval is not
   instant.)
2. Get the account and location resource names
   (`accounts/<id>`, `locations/<id>`) from the API or GBP
   dashboard.
3. Set Fly secrets:

```bash
flyctl secrets set --app peak-kinetics-api \
  GOOGLE_BUSINESS_ENABLED=true \
  GOOGLE_OAUTH_CLIENT_ID='<client-id>' \
  GOOGLE_OAUTH_CLIENT_SECRET='<client-secret>' \
  GOOGLE_OAUTH_REFRESH_TOKEN='<refresh-token>' \
  GOOGLE_BUSINESS_ACCOUNT='accounts/<id>' \
  GOOGLE_BUSINESS_LOCATION='locations/<id>'
```

4. Verify: boot log shows no Google auth errors; trigger the sync
   path you enabled and confirm the profile reflects it. To
   disable: `GOOGLE_BUSINESS_ENABLED=false` (the site works fully
   without this integration — review links above are manual).

## Rollback

- Website links: clear the two URL fields in Admin → Site Settings;
  prompts disappear within 5 minutes.
- GBP/Search Console changes are dashboard-side and reversible
  there; DNS verification records can be removed after verification
  (property stays verified while the record exists — removing it
  eventually unverifies).

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Review prompts don't appear on the site | Google URLs empty in Site Settings, or <5 min since save | Paste URLs (above); wait out the revalidation window; hard-refresh |
| Search Console shows pages "Discovered – currently not indexed" | Normal for a new/changed site; sitemap not submitted | Submit sitemap; request indexing for key pages; re-check in 1–2 weeks |
| GBP shows old address | Profile edited but Google re-verification pending, or edits made on a duplicate listing | GBP → check for duplicate listings; address changes may trigger postcard/video re-verification |
| Backend Google sync auth errors | Refresh token revoked or API not approved for the project | Re-run the OAuth flow; confirm Business Profile API approval status in Google Cloud console |
