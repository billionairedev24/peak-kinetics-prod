"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar, MessageCircle, Phone, PhoneCall } from "lucide-react"
import { useScheduling } from "./scheduling-context"
import { useSiteSettings } from "./site-settings-provider"
import { telHref, whatsappUrl, VISIT_TYPE_LABELS, type VisitType } from "@/lib/site"
import { CallbackForm } from "./callback-form"
import { VisitTypeSelector } from "./visit-type-selector"

/**
 * The consistent booking block used on every service and service-area
 * page: Book Online (opens the existing scheduling modal), Call,
 * WhatsApp with a context-named prefilled message, and a
 * "Request a callback" fallback form.
 */

interface BookingCtaProps {
  heading: string
  subtext: string
  /** Names the page context, e.g. "Vestibular Therapy" or "Georgetown". */
  contextLabel?: string
  /** Prefilled WhatsApp message; defaults to a context-named greeting. */
  whatsappMessage?: string
  /** Show the "View All Services" link (service pages). */
  showAllServicesLink?: boolean
  /** Preselected visit type (home-visit pages pass "home-visit"). */
  defaultVisitType?: VisitType
}

export function BookingCta({
  heading,
  subtext,
  contextLabel,
  whatsappMessage,
  showAllServicesLink = true,
  defaultVisitType = "in-clinic",
}: BookingCtaProps) {
  const settings = useSiteSettings()
  const { open: openScheduling } = useScheduling()
  const [callbackOpen, setCallbackOpen] = useState(false)
  const mobileEnabled = settings.mobile.enabled
  const [visitType, setVisitType] = useState<VisitType>(mobileEnabled ? defaultVisitType : "in-clinic")

  const baseMessage =
    whatsappMessage ??
    (contextLabel
      ? `Hi Peak Kinetics, I'd like to ask about ${contextLabel}.`
      : "Hi Peak Kinetics, I'd like to ask about physical therapy.")
  const message = mobileEnabled
    ? `${baseMessage} I'd prefer a ${visitType === "home-visit" ? "home visit" : "in-clinic visit"}.`
    : baseMessage

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <Card className="max-w-4xl mx-auto border-0 shadow-xl bg-gradient-to-br from-primary/10 via-background to-background">
          <CardContent className="p-8 sm:p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{heading}</h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">{subtext}</p>

            {mobileEnabled && (
              <div className="mx-auto mb-8 max-w-md text-left">
                <p className="mb-2 text-center font-semibold text-foreground">
                  {VISIT_TYPE_LABELS[visitType]} selected — switch anytime:
                </p>
                <VisitTypeSelector value={visitType} onChange={setVisitType} idPrefix="booking-visit" />
              </div>
            )}

            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="group" onClick={openScheduling}>
                <Calendar className="mr-2 h-5 w-5" aria-hidden="true" />
                Book Online
              </Button>
              <Button asChild size="lg" variant="outline">
<a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                  <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
                  Call {settings.phoneDisplay}
                </a>
</Button>
              <Button asChild size="lg" variant="outline">
                <a
                  href={whatsappUrl(settings, message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Message ${settings.name} on WhatsApp`}
                >
                  <MessageCircle className="mr-2 h-5 w-5" aria-hidden="true" />
                  WhatsApp Us
                </a>
              </Button>
              {showAllServicesLink && (
                <Button asChild size="lg" variant="ghost">
                  <Link href="/#services">
                    View All Services
                  </Link>
                </Button>
              )}
            </div>

            <div className="mt-8 border-t border-border/60 pt-6">
              {!callbackOpen ? (
                <button
                  type="button"
                  onClick={() => setCallbackOpen(true)}
                  className="inline-flex items-center gap-2 min-h-11 px-2 text-primary font-semibold hover:underline"
                  aria-expanded={false}
                >
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Prefer we call you? Request a callback
                </button>
              ) : (
                <div className="max-w-xl mx-auto">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Request a Callback</h3>
                  <CallbackForm contextLabel={contextLabel} defaultVisitType={visitType} />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
