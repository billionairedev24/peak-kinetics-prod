-- V4: site_settings singleton table (clinic facts edited from Admin → Site Settings).
--
-- Column names/types mirror com.peakkineticspt.entity.SiteSettings exactly
-- (ddl-auto: validate). The seed row carries the current clinic facts so a
-- fresh environment serves correct values immediately; the service also
-- self-seeds if the row is missing.

CREATE TABLE IF NOT EXISTS site_settings (
    id                    BIGINT       PRIMARY KEY,
    name                  VARCHAR(150) NOT NULL,
    short_name            VARCHAR(100) NOT NULL,
    tagline               VARCHAR(150) NOT NULL,
    practitioner_name     VARCHAR(150) NOT NULL,
    specialties           TEXT         NOT NULL,
    street_address        VARCHAR(200) NOT NULL,
    city                  VARCHAR(100) NOT NULL,
    region                VARCHAR(50)  NOT NULL,
    postal_code           VARCHAR(20)  NOT NULL,
    country               VARCHAR(10)  NOT NULL,
    phone_display         VARCHAR(30)  NOT NULL,
    phone_e164            VARCHAR(20)  NOT NULL,
    whatsapp_number       VARCHAR(20)  NOT NULL,
    email                 VARCHAR(150) NOT NULL,
    hours_weekday         VARCHAR(100) NOT NULL,
    hours_saturday        VARCHAR(100) NOT NULL,
    hours_sunday          VARCHAR(100) NOT NULL,
    hours_weekday_opens   VARCHAR(5)   NOT NULL,
    hours_weekday_closes  VARCHAR(5)   NOT NULL,
    updated_at            TIMESTAMP
);

INSERT INTO site_settings (
    id, name, short_name, tagline, practitioner_name, specialties,
    street_address, city, region, postal_code, country,
    phone_display, phone_e164, whatsapp_number, email,
    hours_weekday, hours_saturday, hours_sunday,
    hours_weekday_opens, hours_weekday_closes
) VALUES (
    1, 'Peak Kinetics Physical Therapy', 'Peak Kinetics', 'Move | Recover | Thrive',
    'Dr. Kayode Ojetola PT, DPT', 'Orthopedics,Vestibular,Sports',
    '2261 Gattis Rd, Suite 125', 'Round Rock', 'TX', '78664', 'US',
    '737-368-2653', '+17373682653', '17373682653', 'info@peakkineticspt.com',
    '9:00 AM - 6:00 PM', 'By Appointment Only', 'Closed',
    '09:00', '18:00'
) ON CONFLICT (id) DO NOTHING;
