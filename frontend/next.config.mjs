/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,
  reactStrictMode: true,

  images: {
    formats: ["image/avif", "image/webp"],
  },

  async redirects() {
    // The old /journey demo page was removed (Dec 20, 2026): there is no
    // patient portal. Send any stale links/bookmarks to the first-visit
    // guide, which covers what to expect instead.
    return [
      { source: "/journey", destination: "/prep-guide", permanent: true },
    ]
  },

  async headers() {
    // Content-Security-Policy. Allowlisted third parties, each verified in
    // the codebase: Cloudflare Turnstile (challenges.cloudflare.com),
    // Prompt EMR scheduling iframe (scheduling.go.promptemr.com), Google
    // Maps embed (www.google.com), Cloudflare Web Analytics
    // (static.cloudflareinsights.com). Fonts are self-hosted via next/font.
    // script-src keeps 'unsafe-inline' because Next.js emits inline RSC
    // bootstrap scripts; a nonce-based policy would force dynamic rendering
    // and defeat the ISR/edge caching the cost work relies on. The residual
    // risk is documented in docs/security-review.md.
    // Local development only: dev.sh serves the frontend against a
    // loopback backend (http://localhost:8080). Allow that origin in
    // connect-src and drop upgrade-insecure-requests so local forms and
    // admin calls are not silently blocked. Production policy unchanged.
    const isDev = process.env.NODE_ENV !== "production"
    const contentSecurityPolicy = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      `connect-src 'self' https://api.peakkineticspt.com https://cloudflareinsights.com https://challenges.cloudflare.com${isDev ? " http://localhost:8080 http://127.0.0.1:8080" : ""}`,
      "frame-src https://scheduling.go.promptemr.com https://www.google.com https://challenges.cloudflare.com",
      "media-src 'self' https:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      ...(isDev ? [] : ["upgrade-insecure-requests"]),
    ].join("; ")

    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          // HSTS is also enforceable at the Cloudflare edge; sending it from
          // the app keeps protection if the origin is ever reached directly.
          // Preload is a separate, deliberate opt-in (docs/security-review.md).
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ]
  },
}

export default nextConfig

// Makes Cloudflare bindings available during `next dev` (no-op in
// production builds). See docs/opennext-migration.md.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"

initOpenNextCloudflareForDev()
