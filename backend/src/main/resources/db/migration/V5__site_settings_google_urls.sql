-- V5: optional Google links on the site_settings singleton.
--
-- google_review_url: the Google Business Profile "write a review" link.
-- google_business_url: the Google Business Profile / Maps listing link.
-- Both stay NULL until Sam pastes the real URLs in Admin → Site Settings;
-- the frontend renders no Google links while they are unset.
-- Column names/types mirror com.peakkineticspt.entity.SiteSettings exactly
-- (ddl-auto: validate).

ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS google_review_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS google_business_url VARCHAR(500);
