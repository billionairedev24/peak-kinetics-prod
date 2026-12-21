# Google SEO Playbook — Peak Kinetics Physical Therapy

What the website now does on its own, and the one-time Google account
steps Sam needs to complete. Keep the website, Google Business Profile,
and every directory listing identical (name / address / phone / hours) —
Google rewards consistency and penalizes conflicting listings.

## Canonical facts (mirror these everywhere)

| Field | Value |
|---|---|
| Business name | Peak Kinetics Physical Therapy |
| Address | 2261 Gattis Rd, Suite 125, Round Rock, TX 78664 |
| Phone | 737-368-2653 |
| Website | https://peakkineticspt.com |
| Hours | Mon–Fri 9:00 AM–6:00 PM · Sat by appointment · Sun closed |
| Primary category | Physical therapy clinic |
| Additional categories | Rehabilitation center; Sports medicine clinic (add only if accurate) |
| Services | Orthopedic therapy · Vestibular therapy · Sports rehabilitation · Pain management · Geriatric physical therapy · Movement screening · Wellness program |
| Practitioner | Dr. Kayode Ojetola, PT, DPT |

Note: the geocoder calls the street "Gattis School Rd". Use "Gattis Rd"
everywhere patients see it; if Google Maps shows the pin correctly with
the suite number, leave the pin where it is.

## 1. Google Business Profile (GBP) — one-time setup

1. Go to business.google.com and claim/create the profile for
   "Peak Kinetics Physical Therapy" at the address above. Verify by
   postcard, phone, or video as offered.
2. Fill every field from the table above. Add the clinic exterior photo
   as the cover, plus reception, treatment rooms, and therapy gym.
3. Add each service with a one-line description (reuse the website's
   service descriptions).
4. Add attributes that are true (e.g., wheelchair-accessible entrance,
   appointment required/recommended, LGBTQ+ friendly — only if accurate).
5. Copy the "review" link (GBP → Ask for reviews) and the profile link
   into **Admin → Site Settings** on the website (Google Review URL +
   Google Business URL). The site then shows "Review us on Google" /
   "Find us on Google" links and includes the profile in structured data.
6. Post a GBP update monthly (new service, holiday hours, a photo).
   Google favors active profiles.

### Service-area business setup (mobile/home-visit arm)

Peak Kinetics has two arms: the physical Round Rock clinic and a mobile
home-visit service. GBP supports this with **service areas** on the same
profile — do not create a second profile for the mobile arm.

1. In GBP → Edit profile → Location, keep the clinic address as the
   business location (patients can visit it), and under **Service areas**
   add broad metro coverage — the greater Round Rock / Austin area
   (GBP accepts cities, counties, and ZIP areas; a metro-wide set such
   as Round Rock + Austin and surrounding communities fits Sam's
   generic-coverage approach). The website's public copy is generic
   ("contact us to confirm coverage at your address"); the towns in
   **Admin → Site Settings → Search & service-area towns** drive search
   schema and landing pages only. Keep GBP areas and that list roughly
   aligned for search consistency, but neither is a patient-facing
   restriction.
2. In the business description, say plainly that care is offered
   in-clinic and at home, e.g. "Physical therapy at our Round Rock
   clinic and through mobile home visits across the greater Round
   Rock and Austin area — contact us to confirm coverage at your
   address."
3. Add "Mobile Physical Therapy (Home Visits)" as a GBP service with a
   one-line description and link it to
   https://peakkineticspt.com/mobile-physical-therapy if the field
   allows a URL.
4. Answer GBP Q&A / messages that ask "do you come to my home?" with
   the generic coverage line and the mobile page link, and confirm
   coverage by the patient's exact address.
5. Note: Google ranks service-area businesses for "near me" searches
   from the business address/service areas. Broad metro areas are
   fine here; the per-address confirmation happens when the patient
   contacts the clinic.

## 2. Review engine (ongoing, 2 minutes per patient)

1. After a successful visit, send the patient the Google review link by
   text or email: "Thanks for coming in — a quick Google review helps
   other Round Rock patients find us: [link]".
2. Reply to every review within a few days — thank positive reviewers by
   first name; respond to critical ones calmly and invite them to call.
   Never mention diagnosis/treatment details in replies (privacy).
3. Aim for a steady trickle (a few per month) rather than a burst.

## 3. Google Search Console — one-time setup

1. search.google.com/search-console → add property
   `peakkineticspt.com` (Domain property; verify with the DNS TXT record
   in Cloudflare).
2. Sitemaps → submit `https://peakkineticspt.com/sitemap.xml`.
3. URL Inspection → test the homepage, /services/vestibular-therapy,
   and /conditions/back-pain; request indexing for each.
4. Check monthly: Performance (queries like "physical therapy round
   rock", "vestibular therapy near me"), Pages (indexing errors),
   Core Web Vitals (LCP/CLS on mobile).

## 4. What the website already handles

- Unique title + description per page, location + call to action,
  canonical URLs, OpenGraph/Twitter cards.
- Structured data: PhysicalTherapy/LocalBusiness (address, geo, hours,
  services), per-service MedicalTherapy, FAQ schema only where FAQs are
  visible, breadcrumbs matching the on-page trail. No ratings are
  claimed until real Google reviews exist.
- Sitemap with honest last-modified dates; robots.txt blocks /admin
  and /api; admin pages carry noindex.
- Internal linking: services ↔ conditions ↔ service areas ↔ prep
  guide ↔ insurance, all within two clicks.
- Fast mobile pages: real-photo hero with priority loading, WebP/AVIF
  images, 44px+ tap targets, sticky Call/Book bar.

## 5. Quarterly checklist

- [ ] GBP hours correct for holidays; new photos added
- [ ] Search Console: no new indexing errors; top queries reviewed
- [ ] Directory listings (Yelp, Healthgrades, Bing Places, Apple Maps)
      match the canonical facts table
- [ ] Social profile URLs confirmed and added to the website footer +
      structured data (placeholder links are flagged in the repo)
- [ ] One new blog post answering a real patient question
      (e.g., "Do I need a referral for physical therapy in Texas?")
