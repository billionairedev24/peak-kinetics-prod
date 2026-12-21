package com.peakkineticspt.config;

import org.springframework.http.CacheControl;

import java.util.concurrent.TimeUnit;

/**
 * Cache policy for public, unauthenticated GET endpoints (Phase 5).
 *
 * Public content (reviews, videos, published blog posts, site settings)
 * changes rarely, so responses are publicly cacheable for 5 minutes and
 * may be served stale for up to a day while revalidating. Combined with
 * the frontend's ISR caching and Cloudflare edge caching, page views no
 * longer translate into API requests.
 *
 * Never apply this to authenticated or per-user responses.
 */
public final class PublicCacheControl {

    private PublicCacheControl() {
    }

    public static CacheControl publicContent() {
        return CacheControl.maxAge(300, TimeUnit.SECONDS)
                .cachePublic()
                .staleWhileRevalidate(86400, TimeUnit.SECONDS);
    }
}
