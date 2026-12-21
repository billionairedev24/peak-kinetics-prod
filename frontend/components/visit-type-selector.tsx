"use client"

import { Building2, Home } from "lucide-react"
import { VISIT_TYPE_LABELS, type VisitType } from "@/lib/site"

/**
 * In-clinic / home-visit toggle used by the booking CTA, callback form,
 * and contact form. Renders as two radio-style buttons so the choice is
 * one tap and screen-reader friendly.
 */
export function VisitTypeSelector({
  value,
  onChange,
  idPrefix = "visit-type",
}: {
  value: VisitType
  onChange: (value: VisitType) => void
  idPrefix?: string
}) {
  const options: { value: VisitType; icon: typeof Building2; hint: string }[] = [
    { value: "in-clinic", icon: Building2, hint: "At our Round Rock clinic" },
    { value: "home-visit", icon: Home, hint: "We come to your home" },
  ]

  return (
    <div role="radiogroup" aria-label="How would you like to be seen?" className="grid grid-cols-2 gap-3">
      {options.map((option) => {
        const selected = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            id={`${idPrefix}-${option.value}`}
            onClick={() => onChange(option.value)}
            className={`flex min-h-11 flex-col items-start gap-1 rounded-xl border-2 p-3 text-left transition-colors ${
              selected
                ? "border-primary bg-primary/5"
                : "border-border bg-background hover:border-primary/40"
            }`}
          >
            <span className="flex items-center gap-2 font-semibold text-foreground">
              <option.icon className="h-4 w-4 text-primary" aria-hidden="true" />
              {VISIT_TYPE_LABELS[option.value]}
            </span>
            <span className="text-sm text-muted-foreground">{option.hint}</span>
          </button>
        )
      })}
    </div>
  )
}
