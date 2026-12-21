import { API_ENDPOINTS } from "@/lib/api-config"

/**
 * Shared client-side reviews fetch.
 *
 * The rating summary is always computed from the review records the API
 * actually returns — never hardcoded. Only records carrying a numeric
 * 1–5 rating count toward the average; if none come back, callers render
 * nothing.
 */

export interface ReviewsSummary {
  /** Number of fetched reviews with a valid numeric rating. */
  count: number
  /** Mean rating across those reviews, 0 when count is 0. */
  average: number
}

let summaryPromise: Promise<ReviewsSummary> | null = null

export function fetchReviewsSummary(): Promise<ReviewsSummary> {
  if (!summaryPromise) {
    summaryPromise = (async () => {
      try {
        const response = await fetch(`${API_ENDPOINTS.reviews.list}?page=0&pageSize=20`)
        if (!response.ok) return { count: 0, average: 0 }
        const result = await response.json()
        const rows: unknown[] = result?.success && Array.isArray(result.data) ? result.data : []
        const ratings = rows
          .map((row) => (row as { rating?: unknown })?.rating)
          .filter((rating): rating is number => typeof rating === "number" && rating >= 1 && rating <= 5)
        if (ratings.length === 0) return { count: 0, average: 0 }
        const average = ratings.reduce((acc, rating) => acc + rating, 0) / ratings.length
        return { count: ratings.length, average }
      } catch {
        return { count: 0, average: 0 }
      }
    })()
  }
  return summaryPromise
}
