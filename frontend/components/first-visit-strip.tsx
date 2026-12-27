import Link from "next/link"
import { ShieldCheck, ClipboardCheck, ArrowRight } from "lucide-react"

/**
 * Above-the-fold conversion strip for service/condition pages:
 * check insurance + what the first visit looks like, without
 * inventing prices, durations, or outcomes.
 */
export function FirstVisitStrip() {
  return (
    <div className="grid sm:grid-cols-2 gap-4 mt-10 text-left">
      <Link
        href="/#insurance"
        className="group flex items-start gap-3 rounded-2xl border bg-background/80 p-4 shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ShieldCheck className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <span className="flex items-center gap-1 font-semibold text-foreground">
            Check your insurance
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
          <span className="block text-sm text-muted-foreground mt-1">
            See the plans we work with and search for yours before you book.
            Not sure? Call us and we will verify your benefits.
          </span>
        </span>
      </Link>
      <Link
        href="/prep-guide"
        className="group flex items-start gap-3 rounded-2xl border bg-background/80 p-4 shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ClipboardCheck className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <span className="flex items-center gap-1 font-semibold text-foreground">
            Your first visit
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
          <span className="block text-sm text-muted-foreground mt-1">
            An evaluation first, then a plan explained in plain language.
            Bring your insurance card and photo ID, plus a referral if you have one.
          </span>
        </span>
      </Link>
    </div>
  )
}
