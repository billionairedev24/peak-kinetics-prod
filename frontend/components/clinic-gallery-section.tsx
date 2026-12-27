"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { MapPin, Navigation } from "lucide-react"
import { useSiteSettings } from "./site-settings-provider"
import { fullAddress, mapsSearchUrl } from "@/lib/site"

/**
 * "Where Your Care Happens" — treatment spaces tied to the care delivered
 * in them. Facility shots (storefront, reception, entrance) deliberately
 * do not appear here; the storefront photo lives once, small, in the
 * contact/location section where it helps patients recognize the building.
 */
export function ClinicGallerySection() {
  const settings = useSiteSettings()

  const spaces = [
    {
      src: "/clinic/therapy-gym.webp",
      alt: "Therapy gym with exercise bike and balance equipment used for strength, balance, and return-to-sport training",
      caption: "Therapy gym — strength, balance & return-to-sport training",
      href: "/services/sports-rehabilitation",
    },
    {
      src: "/clinic/hands-on-care.svg",
      alt: "Physical therapist providing belt-assisted hands-on manual therapy in a private treatment room",
      caption: "Private treatment rooms — hands-on, one-on-one care",
      href: "/services/orthopedic-therapy",
    },
    {
      src: "/clinic/treatment-room.webp",
      alt: "Treatment room used for vestibular evaluation, repositioning maneuvers, and guided exercise",
      caption: "Treatment space — vestibular & guided-exercise care",
      href: "/services/vestibular-therapy",
    },
  ]

  return (
    <section id="clinic" className="py-20 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Where Your <span className="text-primary">Care Happens</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Private treatment rooms for hands-on care and a dedicated therapy gym for rebuilding strength, balance,
            and confidence — the spaces your recovery plan is built in.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
          {spaces.map((space) => (
            <figure key={space.src} className="group relative overflow-hidden rounded-2xl shadow-lg">
              <a href={space.href} aria-label={`${space.caption} — learn more`}>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <Image
                    src={space.src}
                    alt={space.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-105" unoptimized
                  />
                </div>
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-3 pt-10 text-sm font-semibold text-white">
                  {space.caption}
                </figcaption>
              </a>
            </figure>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <p className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
            {fullAddress(settings)}
          </p>
          <a
            href={mapsSearchUrl(settings)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Get directions to ${settings.name}`}
          >
            <Button variant="outline">
              <Navigation className="mr-2 h-4 w-4" aria-hidden="true" />
              Get Directions
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
