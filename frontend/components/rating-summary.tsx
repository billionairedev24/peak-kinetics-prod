"use client"

import { Star } from "lucide-react"
import { useReviewsSummary } from "./reviews-summary-provider"

/**
 * Rating badge computed server-side from real reviews (ISR-cached; see
 * lib/public-data-server.ts). Renders nothing until at least one rated
 * review exists, so the site never displays a rating it cannot back
 * with its own review records.
 */

interface RatingSummaryProps {
  variant?: "hero" | "footer"
}

export function RatingSummary({ variant = "hero" }: RatingSummaryProps) {
  const summary = useReviewsSummary()

  if (summary.count === 0) return null

  const average = summary.average.toFixed(1)
  const label = `Rated ${average} out of 5 from ${summary.count} patient review${summary.count === 1 ? "" : "s"}`

  if (variant === "footer") {
    return (
      <a
        href="/#reviews"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
        aria-label={`${label} — read patient reviews`}
      >
        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
        <span>
          <strong className="text-foreground">{average}/5</strong> from {summary.count} patient review
          {summary.count === 1 ? "" : "s"}
        </span>
      </a>
    )
  }

  return (
    <a
      href="#reviews"
      className="inline-flex items-center gap-2 rounded-full bg-slate-900/90 border border-white/40 px-4 py-2 text-sm sm:text-base text-white hover:bg-slate-900 transition-colors"
      aria-label={`${label} — read patient reviews`}
    >
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= Math.round(summary.average) ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
          />
        ))}
      </span>
      <span>
        <strong>{average}/5</strong> from {summary.count} patient review{summary.count === 1 ? "" : "s"}
      </span>
    </a>
  )
}
