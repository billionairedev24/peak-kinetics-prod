import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { getSiteSettings } from "@/lib/site-settings-server"
import { SERVICE_AREAS } from "@/lib/service-areas"
import { addressLines } from "@/lib/site"

/**
 * Homepage service-area block: the communities the clinic invites
 * patients from, each linking to its service-area page.
 */
export async function ServiceAreaSection() {
  const settings = await getSiteSettings()
  const [addressLine1, addressLine2] = addressLines(settings)

  return (
    <section id="service-areas" className="py-20">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <p className="text-sm font-bold uppercase tracking-widest text-primary mb-4">
            Where We Serve
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            Physical Therapy Near You
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Our clinic is at {addressLine1}, {addressLine2}
            {settings.mobile.enabled
              ? ", and our mobile service brings physical therapy to homes across the greater Round Rock and Austin area — contact us to confirm coverage at your address. Find your community below to see both options."
              : ". We welcome patients from across the Round Rock and greater Austin area — find your community below."}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
          {SERVICE_AREAS.map((area) => (
            <Link
              key={area.slug}
              href={`/service-areas/${area.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-3 font-semibold text-foreground shadow-sm hover:border-primary hover:text-primary transition-colors"
            >
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              {area.city}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
