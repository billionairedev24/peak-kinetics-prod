"use client"

import Link from "next/link"
import { ArrowRight, Building2, Home } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { useSiteSettings } from "./site-settings-provider"
import { SERVICES, type ServiceSlug } from "@/lib/site"

/**
 * Honest per-service availability line: where this care can happen —
 * our Round Rock clinic, your home, or both. Copy lives with the
 * service definition in lib/site.ts and stays conservative ("ask us")
 * wherever the right setting depends on the patient's stage.
 * Renders a clinic-only line when the mobile arm is disabled.
 */
export function VisitAvailability({ serviceSlug }: { serviceSlug: ServiceSlug }) {
  const settings = useSiteSettings()
  const service = SERVICES.find((s) => s.slug === serviceSlug)
  if (!service) return null

  const mobileEnabled = settings.mobile.enabled
  const homeFriendly = service.visitAvailability !== "clinic-leaning"

  return (
    <section className="py-4">
      <div className="container mx-auto px-4">
        <Card className="mx-auto max-w-4xl border-0 shadow-lg">
          <CardContent className="p-6 sm:p-8">
            <h2 className="mb-3 flex items-center gap-2 text-xl font-bold text-foreground">
              {mobileEnabled && homeFriendly ? (
                <Home className="h-5 w-5 text-primary" aria-hidden="true" />
              ) : (
                <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
              )}
              Where {service.title} Happens
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              {mobileEnabled
                ? service.visitAvailabilityNote
                : `Available at our Round Rock clinic, ${settings.streetAddress}, ${settings.city}, ${settings.region} ${settings.postalCode}.`}
            </p>
            {mobileEnabled && homeFriendly && (
              <p className="mt-3 leading-relaxed text-muted-foreground">
                Home visits run across the greater Round Rock and Austin area — contact us to confirm
                coverage at your address.
              </p>
            )}
            {mobileEnabled && (
              <Link
                href="/mobile-physical-therapy"
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
              >
                How home visits work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
