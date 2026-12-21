"use client"

import { createContext, useContext, type ReactNode } from "react"
import type { ReviewsSummary } from "@/lib/public-data-server"

const ReviewsSummaryContext = createContext<ReviewsSummary>({ count: 0, average: 0 })

/**
 * Provides the server-computed rating summary to client components
 * (hero/footer badges). The root layout fetches it with ISR caching, so
 * the browser never calls the reviews API (Phase 5).
 */
export function ReviewsSummaryProvider({
    summary,
    children,
}: {
    summary: ReviewsSummary
    children: ReactNode
}) {
    return <ReviewsSummaryContext.Provider value={summary}>{children}</ReviewsSummaryContext.Provider>
}

export function useReviewsSummary(): ReviewsSummary {
    return useContext(ReviewsSummaryContext)
}
