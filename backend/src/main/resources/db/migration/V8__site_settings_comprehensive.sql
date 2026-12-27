-- Comprehensive admin-configurable site content (social, booking, announcement,
-- hero, therapist bio/photo, SEO, insurance). Empty URL = hidden on public site.
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS facebook_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS instagram_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS linkedin_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS x_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS youtube_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS tiktok_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS booking_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS therapist_photo_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS announcement_enabled BOOLEAN DEFAULT FALSE;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS announcement_text VARCHAR(300);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_headline VARCHAR(150);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS hero_subheadline VARCHAR(300);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS therapist_bio VARCHAR(2000);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo_title VARCHAR(150);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo_description VARCHAR(300);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS insurance_plans TEXT;
UPDATE site_settings SET insurance_plans='Blue Cross Blue Shield,Aetna,Cigna,UnitedHealthcare,Medicare,Medicaid,Anthem,Tricare,Workers'' Compensation,WellCare' WHERE id=1 AND insurance_plans IS NULL;
