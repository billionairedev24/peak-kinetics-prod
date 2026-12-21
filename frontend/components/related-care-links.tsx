import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SERVICES, type ServiceSlug } from "@/lib/site"
import { SERVICE_SEO } from "@/lib/seo"

/**
 * Internal-linking block for service pages: the conditions patients
 * commonly search for alongside this service, the other services, and
 * the first-visit prep guide. Keeps every service page within two
 * clicks of the rest of the site's care content.
 */
export function RelatedCareLinks({ serviceSlug }: { serviceSlug: ServiceSlug }) {
  const conditions = SERVICE_SEO[serviceSlug].conditionLinks
  const otherServices = SERVICES.filter((s) => s.slug !== serviceSlug)

  return (
    <section className="py-16 bg-muted/20" aria-labelledby="related-care-heading">
      <div className="container mx-auto px-4 max-w-6xl">
        <h2 id="related-care-heading" className="text-3xl md:text-4xl font-bold text-foreground mb-8">
          Related <span className="text-primary">Care</span>
        </h2>
        <div className="grid md:grid-cols-2 gap-10">
          {conditions.length > 0 && (
            <div>
              <h3 className="text-xl font-bold text-foreground mb-4">Conditions we treat</h3>
              <ul className="space-y-2">
                {conditions.map((condition) => (
                  <li key={condition.slug}>
                    <Link
                      href={`/conditions/${condition.slug}`}
                      className="flex items-center gap-2 min-h-11 text-muted-foreground hover:text-primary transition-colors font-medium"
                    >
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {condition.label} physical therapy in Round Rock
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h3 className="text-xl font-bold text-foreground mb-4">More services</h3>
            <ul className="space-y-2">
              {otherServices.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="flex items-center gap-2 min-h-11 text-muted-foreground hover:text-primary transition-colors font-medium"
                  >
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/prep-guide"
                  className="flex items-center gap-2 min-h-11 text-muted-foreground hover:text-primary transition-colors font-medium"
                >
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  First visit prep guide
                </Link>
              </li>
              <li>
                <Link
                  href="/#insurance"
                  className="flex items-center gap-2 min-h-11 text-muted-foreground hover:text-primary transition-colors font-medium"
                >
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Insurance we accept
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
