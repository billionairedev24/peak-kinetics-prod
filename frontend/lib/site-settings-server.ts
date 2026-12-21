import { API_ENDPOINTS } from "./api-config"
import { mergeSiteSettings, type SiteSettings } from "./site"

/**
 * Server-side site-settings fetch.
 *
 * Reads live settings from the backend (GET /api/site-settings) and merges
 * them over DEFAULT_SITE_SETTINGS. Any failure — API down, malformed
 * payload, build-time prerender without network — falls back to the static
 * defaults, so the site always renders correct clinic facts.
 *
 * Responses are revalidated every 5 minutes; the backend also sends
 * Cache-Control headers so the edge can cache the payload.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
    try {
        const response = await fetch(API_ENDPOINTS.siteSettings.get, {
            next: { revalidate: 300 },
            // Never let a slow/unreachable API stall rendering: fall back
            // to the static defaults after 3 seconds.
            signal: AbortSignal.timeout(3000),
            // Cloudflare edge cache for the API response (Phase 5).
            cf: { cacheTtl: 300, cacheEverything: true },
        } as RequestInit)
        if (!response.ok) return mergeSiteSettings(null)

        const payload = await response.json()
        const data = (payload?.data ?? payload) as Partial<SiteSettings> | null
        return mergeSiteSettings(data)
    } catch {
        return mergeSiteSettings(null)
    }
}
