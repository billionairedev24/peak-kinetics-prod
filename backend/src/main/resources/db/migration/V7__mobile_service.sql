-- V7: mobile (home-visit) arm settings + message visit type.
--
-- site_settings.mobile_enabled: master toggle for home-visit content.
-- site_settings.mobile_service_areas: comma-separated home-visit towns.
-- site_settings.mobile_home_visit_note: short patient-facing note.
-- messages.visit_type: IN_CLINIC or HOME_VISIT, set by the website
-- callback/contact forms; NULL for messages that never stated one.
-- Column names/types mirror the JPA entities exactly (ddl-auto: validate).

ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS mobile_enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS mobile_service_areas TEXT NOT NULL DEFAULT 'Round Rock,Georgetown,Pflugerville,Cedar Park,Austin';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS mobile_home_visit_note VARCHAR(500);

UPDATE site_settings
SET mobile_home_visit_note = 'Home visits bring the same evaluation-led care to your door — we bring the treatment table and equipment, you provide a clear, well-lit space.'
WHERE id = 1 AND mobile_home_visit_note IS NULL;

ALTER TABLE messages ADD COLUMN IF NOT EXISTS visit_type VARCHAR(20);
