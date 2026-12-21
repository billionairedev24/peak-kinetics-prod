"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, GraduationCap, MapPin, Phone } from "lucide-react"
import { useScheduling } from "./scheduling-context"
import { useSiteSettings } from "./site-settings-provider"
import { telHref } from "@/lib/site"

export function TherapistSection() {
  const settings = useSiteSettings()
  const { open: openScheduling } = useScheduling()

  // Initials monogram placeholder until a real headshot is provided.
  const initials = settings.practitionerName
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter((part) => /^[A-Za-z]/.test(part) && !/^(PT|DPT),?$/i.test(part))
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

  return (
    <section id="therapist" className="py-20 sm:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Meet Your <span className="text-primary">Physical Therapist</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Doctorate-level care, one patient at a time.
          </p>
        </div>

        <Card className="max-w-4xl mx-auto border-0 shadow-xl overflow-hidden">
          <CardContent className="p-0">
            <div className="grid sm:grid-cols-3">
              <div
                className="flex items-center justify-center bg-gradient-to-br from-primary to-primary/70 min-h-[220px] sm:min-h-full"
                role="img"
                aria-label={`Portrait placeholder for ${settings.practitionerName}`}
              >
                <span className="text-6xl sm:text-7xl font-bold text-white/95 font-serif tracking-wide">
                  {initials}
                </span>
              </div>

              <div className="sm:col-span-2 p-8 sm:p-10">
                <h3 className="text-3xl font-bold text-foreground mb-2">{settings.practitionerName}</h3>
                <p className="text-primary font-semibold mb-4">
                  Physical Therapist · Doctor of Physical Therapy (DPT)
                </p>

                <p className="text-muted-foreground leading-relaxed mb-6">
                  {settings.practitionerName} leads {settings.name} in {settings.city}, {settings.region}, with a
                  focus on {settings.specialties.join(", ").toLowerCase()} physical therapy. Every plan of care
                  starts with a thorough evaluation and is built around your goals — whether that is getting back to
                  work, back to sport, or back to steady, confident movement.
                </p>

                <div className="flex flex-wrap gap-2 mb-8">
                  {settings.specialties.map((specialty) => (
                    <Badge key={specialty} variant="secondary" className="text-sm py-1 px-3">
                      {specialty}
                    </Badge>
                  ))}
                </div>

                <div className="space-y-2 text-sm text-muted-foreground mb-8">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
                    Doctor of Physical Therapy (DPT)
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                    {settings.streetAddress}, {settings.city}, {settings.region} {settings.postalCode}
                  </p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <Button size="lg" onClick={openScheduling}>
                    <Calendar className="mr-2 h-5 w-5" aria-hidden="true" />
                    Book an Evaluation
                  </Button>
                  <a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                    <Button size="lg" variant="outline">
                      <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
                      {settings.phoneDisplay}
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
