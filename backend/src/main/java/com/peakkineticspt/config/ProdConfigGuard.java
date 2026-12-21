package com.peakkineticspt.config;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Production startup guardrails: surface security misconfiguration at boot,
 * in the logs, instead of discovering it later as broken forms or a silently
 * disabled protection layer.
 *
 * <p>Fail-fast is used only where running anyway would be unsafe: a missing
 * or short {@code JWT_SECRET} means admin tokens are forgeable, so the app
 * refuses to start. Turnstile and Cloudflare Access degrade safely on their
 * own (Turnstile fails closed per request; admin routes still require the
 * app JWT), so those log loud errors but let the site serve.
 *
 * <p>Active only under the {@code prod} profile; local/dev/test are unaffected.
 */
@Slf4j
@Component
// Belt-and-braces: even if a CI/test environment ever activates prod
// alongside test, the guardrail must never fire inside the test context.
@Profile("prod & !test")
public class ProdConfigGuard {

    /** Minimum JWT_SECRET length accepted in prod (HS256 key material). */
    static final int MIN_JWT_SECRET_LENGTH = 64;

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Value("${cloudflare.turnstile.secret-key:}")
    private String turnstileSecret;

    @Value("${cloudflare.access.team-domain:}")
    private String cfAccessTeamDomain;

    @Value("${cloudflare.access.audience:}")
    private String cfAccessAudience;

    @Value("${cors.allowed-origin-patterns:}")
    private String corsAllowedOriginPatterns;

    @PostConstruct
    void verifyProdConfig() {
        // --- Fail fast: weak JWT secret = forgeable admin tokens. ---
        if (jwtSecret == null || jwtSecret.length() < MIN_JWT_SECRET_LENGTH) {
            throw new IllegalStateException(
                    "JWT_SECRET must be at least " + MIN_JWT_SECRET_LENGTH
                            + " characters in prod; current length: "
                            + (jwtSecret == null ? 0 : jwtSecret.length())
                            + ". Set a strong secret before deploying, e.g.: "
                            + "flyctl secrets set JWT_SECRET=$(openssl rand -base64 48) --app peak-kinetics-api");
        }

        // --- Loud errors: protections that degrade safely but must not be silent. ---
        if (isBlank(turnstileSecret)) {
            log.error("PROD CONFIG: CLOUDFLARE_TURNSTILE_SECRET is not set. "
                    + "Turnstile verification fails closed, so public form submissions "
                    + "(contact, callback, reviews) will be rejected until it is set: "
                    + "flyctl secrets set CLOUDFLARE_TURNSTILE_SECRET=<secret> --app peak-kinetics-api");
        }

        boolean teamDomainSet = !isBlank(cfAccessTeamDomain);
        boolean audienceSet = !isBlank(cfAccessAudience);
        if (!teamDomainSet && !audienceSet) {
            log.error("PROD CONFIG: Cloudflare Access is OFF "
                    + "(CLOUDFLARE_ACCESS_TEAM_DOMAIN / CLOUDFLARE_ACCESS_AUDIENCE unset). "
                    + "/admin and /api/admin/** are protected by the app JWT only. "
                    + "Set both Fly secrets to enable the Access layer.");
        } else if (teamDomainSet != audienceSet) {
            log.error("PROD CONFIG: Cloudflare Access is PARTIALLY configured "
                    + "(exactly one of CLOUDFLARE_ACCESS_TEAM_DOMAIN / CLOUDFLARE_ACCESS_AUDIENCE is set). "
                    + "Access JWT verification will fail; set both or neither.");
        }

        if (corsAllowedOriginPatterns != null
                && (corsAllowedOriginPatterns.contains("://*.pages.dev")
                || corsAllowedOriginPatterns.trim().equals("*"))) {
            log.error("PROD CONFIG: CORS_ALLOWED_ORIGIN_PATTERNS appears re-widened ({}). "
                    + "Credentialed CORS must stay pinned to the clinic's own origins "
                    + "(https://*.peakkineticspt.com, https://*.peakkinetics-frontend.pages.dev).",
                    corsAllowedOriginPatterns);
        }
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
