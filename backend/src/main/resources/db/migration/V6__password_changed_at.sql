-- V6: password_changed_at on admin_user.
--
-- JwtAuthenticationFilter rejects JWTs issued before this timestamp, so a
-- password reset immediately invalidates every existing session token
-- instead of leaving stolen tokens valid until their 24h expiry.
-- Column name/type mirror com.peakkineticspt.entity.User (ddl-auto: validate).
-- NULL for existing rows = no recorded change; tokens issued before this
-- migration stay valid until expiry or the next password change.

ALTER TABLE admin_user ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMP;
