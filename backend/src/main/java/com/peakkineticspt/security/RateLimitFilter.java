package com.peakkineticspt.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Fixed-window, per-IP rate limiting for abuse-prone endpoints.
 *
 * <p>Two buckets:
 * <ul>
 *   <li><b>auth</b> — login / register / forgot-password / reset-password:
 *       10 requests per 5 minutes per IP. Slows credential stuffing and
 *       password-reset email bombing.</li>
 *   <li><b>public-post</b> — contact/callback messages and review
 *       submissions: 20 requests per 5 minutes per IP. Complements
 *       Turnstile (which stops bots, not a human flooding the form).</li>
 * </ul>
 *
 * <p>In-memory by design: the backend runs as a single Fly machine, and
 * Cloudflare rate-limiting rules (see docs/security-review.md) are the
 * durable outer layer. Client IP prefers Fly's {@code Fly-Client-IP}
 * header (set by Fly's proxy, not spoofable through it) and falls back to
 * the servlet remote address.
 */
@Slf4j
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 5 * 60 * 1000L;
    private static final int AUTH_LIMIT = 10;
    private static final int PUBLIC_POST_LIMIT = 20;
    private static final int MAX_BUCKETS = 10_000;

    private record Bucket(AtomicInteger count, long windowStartMs) {}

    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String group = groupFor(request);
        if (group == null) {
            chain.doFilter(request, response);
            return;
        }

        int limit = "auth".equals(group) ? AUTH_LIMIT : PUBLIC_POST_LIMIT;
        String key = group + '|' + clientIp(request);
        long now = System.currentTimeMillis();

        Bucket bucket = buckets.compute(key, (k, existing) -> {
            if (existing == null || now - existing.windowStartMs() >= WINDOW_MS) {
                return new Bucket(new AtomicInteger(1), now);
            }
            existing.count().incrementAndGet();
            return existing;
        });

        if (bucket.count().get() > limit) {
            long retryAfterSec = Math.max(1, (bucket.windowStartMs() + WINDOW_MS - now) / 1000);
            log.warn("Rate limit exceeded: group={} ip={} path={}", group, clientIp(request), request.getRequestURI());
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", Long.toString(retryAfterSec));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(
                    "{\"success\":false,\"error\":\"Too many requests. Please wait a few minutes and try again.\"}");
            return;
        }

        if (buckets.size() > MAX_BUCKETS) {
            buckets.entrySet().removeIf(e -> now - e.getValue().windowStartMs() >= WINDOW_MS);
        }

        chain.doFilter(request, response);
    }

    private String groupFor(HttpServletRequest request) {
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            return null;
        }
        String path = request.getRequestURI();
        if (path.startsWith("/api/admin/auth/")) {
            return "auth";
        }
        if (path.equals("/api/messages") || path.equals("/api/reviews")) {
            return "public-post";
        }
        return null;
    }

    private String clientIp(HttpServletRequest request) {
        String flyIp = request.getHeader("Fly-Client-IP");
        if (flyIp != null && !flyIp.isBlank()) {
            return flyIp.trim();
        }
        return request.getRemoteAddr();
    }
}
