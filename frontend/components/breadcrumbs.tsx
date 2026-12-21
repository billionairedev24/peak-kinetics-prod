"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type { Crumb } from "@/lib/seo"

/**
 * Visible breadcrumb trail. Pair with breadcrumbJsonLd() from lib/seo so
 * the structured data always matches what patients see.
 */
export function Breadcrumbs({ crumbs, className = "" }: { crumbs: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={crumb.path} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
              {isLast ? (
                <span aria-current="page" className="font-semibold text-foreground px-1 py-2">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="text-muted-foreground hover:text-primary transition-colors px-1 py-2 rounded-md"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
