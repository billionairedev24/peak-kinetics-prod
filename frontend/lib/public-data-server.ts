import { API_ENDPOINTS } from "./api-config"

/**
 * Server-side fetchers for public content (Phase 5: API cost reduction).
 *
 * Public pages must not hit the Spring Boot API per page view. These
 * fetchers run on the server with Next's data cache: each payload is
 * fetched at most once per revalidation window across all visitors, and
 * the Cloudflare edge cache (cf options + backend Cache-Control headers)
 * absorbs repeat server fetches. The Fly.io API therefore serves admin
 * traffic and form submissions only.
 *
 * Every fetcher fails soft: API down or malformed payload → empty data,
 * and the page renders its existing empty state. A 3s timeout keeps a
 * cold-starting backend from stalling page renders.
 */

const REVALIDATE_SECONDS = 3600

async function fetchPublic<T>(url: string): Promise<T | null> {
    try {
        const response = await fetch(url, {
            next: { revalidate: REVALIDATE_SECONDS },
            signal: AbortSignal.timeout(3000),
            // Cloudflare edge cache for the API response (workerd/OpenNext).
            // Ignored outside Cloudflare; harmless in local dev.
            cf: { cacheTtl: REVALIDATE_SECONDS, cacheEverything: true },
        } as RequestInit)
        if (!response.ok) return null
        return (await response.json()) as T
    } catch {
        return null
    }
}

export interface Review {
    id: string
    name: string
    role: string
    image: string
    rating: number
    text: string
    date: string
    fullText?: string
    treatment?: string
    source?: "LOCAL" | "GOOGLE"
    authorUrl?: string
    authorPhotoUrl?: string
}

interface ReviewPayload {
    data?: Array<Record<string, unknown>>
}

function mapReview(review: Record<string, unknown>): Review {
    const text = typeof review.text === "string" ? review.text : ""
    const rating =
        typeof review.rating === "number" && review.rating >= 1 && review.rating <= 5
            ? review.rating
            : 0
    return {
        id: review.id?.toString() || Math.random().toString(),
        name: (typeof review.name === "string" ? review.name.split(" ")[0] : "") || "Patient",
        role: "Patient",
        image:
            (typeof review.authorPhotoUrl === "string" && review.authorPhotoUrl) ||
            "/patient-consultation.png",
        rating,
        text: text.length > 120 ? text.substring(0, 120) + "..." : text,
        date:
            (typeof review.date === "string" && review.date) ||
            (typeof review.createdAt === "string"
                ? new Date(review.createdAt).toLocaleDateString()
                : "Recently"),
        fullText: text,
        treatment: review.source === "GOOGLE" ? "Verified on Google" : "Local Review",
        source: review.source === "GOOGLE" ? "GOOGLE" : "LOCAL",
        authorUrl: typeof review.authorUrl === "string" ? review.authorUrl : undefined,
    }
}

export async function getReviews(): Promise<Review[]> {
    const payload = await fetchPublic<ReviewPayload>(
        `${API_ENDPOINTS.reviews.list}?page=0&pageSize=20`,
    )
    if (!payload?.data) return []
    return payload.data.map(mapReview)
}

export interface ReviewsSummary {
    /** Number of fetched reviews with a valid numeric rating. */
    count: number
    /** Mean rating across those reviews, 0 when count is 0. */
    average: number
}

/**
 * Rating summary computed from the same ISR-cached reviews payload the
 * homepage carousel uses (fetch cache dedupes the two). Never hardcoded:
 * with no rated reviews, count is 0 and callers render nothing.
 */
export async function getReviewsSummary(): Promise<ReviewsSummary> {
    const reviews = await getReviews()
    const ratings = reviews.map((r) => r.rating).filter((r) => r >= 1)
    if (ratings.length === 0) return { count: 0, average: 0 }
    return {
        count: ratings.length,
        average: ratings.reduce((acc, r) => acc + r, 0) / ratings.length,
    }
}

export interface ClinicVideo {
    id: number
    title: string
    thumbnailUrl?: string
    videoUrl: string
    [key: string]: unknown
}

interface VideoPayload {
    data?: ClinicVideo[]
}

export async function getVideos(): Promise<ClinicVideo[]> {
    const payload = await fetchPublic<VideoPayload>(
        `${API_ENDPOINTS.videos.list}?page=0&size=10`,
    )
    return payload?.data ?? []
}

export interface BlogPost {
    id: string
    title: string
    slug: string
    excerpt: string
    featuredImage?: string
    author: {
        id: number
        name: string
    }
    publishedAt: string
    tags: string[]
    content: string
}

interface BlogListPayload {
    data?: BlogPost[]
}

interface BlogPostPayload {
    data?: BlogPost
}

export async function getBlogPosts(): Promise<BlogPost[]> {
    const payload = await fetchPublic<BlogListPayload>(
        `${API_ENDPOINTS.blog.list}?status=published&limit=100`,
    )
    return payload?.data ?? []
}

export async function getBlogPost(postId: string): Promise<BlogPost | null> {
    const payload = await fetchPublic<BlogPostPayload>(
        `${API_ENDPOINTS.blog.list}/${postId}`,
    )
    return payload?.data ?? null
}
