"use client"

import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Award, MapPin, Clock, Stethoscope } from "lucide-react"
import { useSiteSettings } from "./site-settings-provider"

export function AboutSection() {
  const settings = useSiteSettings()

  const facts = [
    { icon: Stethoscope, value: settings.specialties.join(" · "), label: "Specialty Care" },
    { icon: Award, value: "DPT-Led", label: "Doctor of Physical Therapy" },
    { icon: Clock, value: "Mon–Fri", label: settings.hours.weekday },
    { icon: MapPin, value: settings.city, label: settings.streetAddress },
  ]

  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              Meet Your <span className="text-primary">Recovery Partner</span>
            </h2>

            <p className="text-lg text-muted-foreground mb-6 leading-relaxed text-pretty">
              At {settings.shortName}, we believe that movement is medicine. Our physical therapy combines hands-on
              care with targeted exercise and patient education to help you reach your goals safely and effectively.
            </p>

            <p className="text-lg text-muted-foreground mb-8 leading-relaxed text-pretty">
              Whether you're recovering from an injury, managing dizziness or balance problems, or looking to return
              to sport, we're here to guide you every step of the way — right here in {settings.city}.
            </p>

            {/* Specialties */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-4">Areas of Specialty</h3>
              <div className="flex flex-wrap gap-2">
                {settings.specialties.map((specialty) => (
                  <Badge key={specialty} variant="secondary" className="text-sm py-1 px-3">
                    {specialty}
                  </Badge>
                ))}
                <Badge variant="secondary" className="text-sm py-1 px-3">
                  Doctor of Physical Therapy (DPT)
                </Badge>
              </div>
            </div>

            {/* Facts */}
            <div className="grid grid-cols-2 gap-6">
              {facts.map((fact) => (
                <div key={fact.label} className="text-center sm:text-left">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto sm:mx-0 mb-2">
                    <fact.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <div className="text-lg font-bold text-foreground leading-snug">{fact.value}</div>
                  <div className="text-sm text-muted-foreground">{fact.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Treatment space — where care happens */}
          <div className="relative">
            <Card className="overflow-hidden border-0 shadow-2xl">
              <CardContent className="p-0">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted lg:aspect-auto lg:h-[520px]">
                  <Image
                    src="/clinic/manual-therapy-belt.svg"
                    alt={`${settings.practitionerName} providing hands-on manual therapy at ${settings.name} in ${settings.city}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center" unoptimized
                  />
                </div>
              </CardContent>
            </Card>
            <p className="mt-3 text-sm text-muted-foreground text-center lg:text-left">
              One-on-one care in private treatment rooms, plus a dedicated therapy gym for strength, balance, and
              return-to-sport training.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
