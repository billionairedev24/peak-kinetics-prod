"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { MapPin, Navigation } from "lucide-react"
import { useSiteSettings } from "./site-settings-provider"
import { fullAddress, mapsSearchUrl } from "@/lib/site"

export function ClinicGallerySection() {
  const settings = useSiteSettings()

  const photos = [
    {
      src: "/clinic/clinic-exterior.webp",
      alt: `${settings.name} storefront and entrance, Suite 125`,
      caption: "Our storefront — Suite 125",
      className: "sm:col-span-2",
    },
    {
      src: "/clinic/reception.webp",
      alt: "Reception desk and waiting area inside the clinic",
      caption: "Reception & waiting area",
      className: "",
    },
    {
      src: "/clinic/therapy-gym.webp",
      alt: "Therapy gym with exercise bike and balance equipment seen from the hallway",
      caption: "Therapy gym",
      className: "",
    },
    {
      src: "/clinic/treatment-table.webp",
      alt: "Adjustable treatment table in a private treatment room",
      caption: "Private treatment rooms",
      className: "",
    },
    {
      src: "/clinic/treatment-room.webp",
      alt: "Treatment room with two therapy tables",
      caption: "Treatment space",
      className: "",
    },
    {
      src: "/clinic/entrance-door.webp",
      alt: "Clinic entrance door with hours and contact information",
      caption: "Find us at Suite 125",
      className: "",
    },
  ]

  return (
    <section id="clinic" className="py-20 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
            Visit <span className="text-primary">Our Clinic</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            A modern, welcoming space built for recovery — private treatment rooms, a dedicated therapy gym, and
            room to move.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
          {photos.map((photo) => (
            <figure
              key={photo.src}
              className={`group relative overflow-hidden rounded-2xl shadow-lg ${photo.className}`}
            >
              <div className="relative h-64 sm:h-72">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-3 pt-10 text-sm font-semibold text-white">
                {photo.caption}
              </figcaption>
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
