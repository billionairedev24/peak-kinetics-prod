package com.peakkineticspt.security;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

import java.util.Arrays;
import java.util.Map;

/**
 * Server-side verification of Cloudflare Turnstile tokens.
 *
 * <p>Fail-closed in production: if the secret key is missing under the
 * {@code prod} profile, verification fails (forms reject submissions)
 * rather than silently accepting bots. In dev/test profiles a missing
 * secret disables verification so local work needs no Cloudflare setup.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class TurnstileService {

    private static final String SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

    @Value("${cloudflare.turnstile.secret-key:}")
    private String secretKey;

    private final RestClient restClient;
    private final Environment environment;

    private boolean prodProfile;

    @PostConstruct
    void init() {
        prodProfile = Arrays.asList(environment.getActiveProfiles()).contains("prod");
        if (prodProfile && (secretKey == null || secretKey.isBlank())) {
            log.error("CLOUDFLARE_TURNSTILE_SECRET is not set in prod — "
                    + "public form submissions will be rejected until it is configured.");
        }
    }

    public boolean verify(String token, String remoteIp) {
        if (secretKey == null || secretKey.isBlank()) {
            return !prodProfile;
        }
        if (token == null || token.isBlank()) {
            return false;
        }
        try {
            MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
            form.add("secret", secretKey);
            form.add("response", token);
            if (remoteIp != null && !remoteIp.isBlank()) form.add("remoteip", remoteIp);

            @SuppressWarnings("unchecked")
            Map<String, Object> result = restClient.post()
                    .uri(SITEVERIFY)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(Map.class);

            boolean ok = result != null && Boolean.TRUE.equals(result.get("success"));
            if (!ok) {
                log.warn("Turnstile verification failed: {}", result);
            }
            return ok;
        } catch (Exception e) {
            log.error("Turnstile verification error", e);
            return false;
        }
    }
}
