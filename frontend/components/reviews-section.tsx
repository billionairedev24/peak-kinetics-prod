import { getReviews } from "@/lib/public-data-server"
import { ReviewsCarousel } from "./reviews-carousel"

export type { Review } from "@/lib/public-data-server"

/**
 * Server component: fetches reviews with ISR caching (see
 * lib/public-data-server.ts) so page views never call the API from the
 * browser. Interactivity lives in ReviewsCarousel.
 */
export async function ReviewsSection() {
    const reviews = await getReviews()
    return <ReviewsCarousel initialReviews={reviews} />
}
