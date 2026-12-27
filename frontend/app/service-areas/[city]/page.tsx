import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, Clock, MapPin, Phone, HelpCircle, Building2, Home } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { BookingCta } from "@/components/booking-cta"
import { WhatsAppChat } from "@/components/whatsapp-chat"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getSiteSettings } from "@/lib/site-settings-server"
import { SERVICE_AREAS, getServiceArea } from "@/lib/service-areas"
import { SERVICES, SITE, addressLines, mapsSearchUrl, telHref } from "@/lib/site"
import { SERVICE_AREA_DESCRIPTIONS, SERVICE_AREA_TITLES, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo"
import { jsonLd } from "@/lib/json-ld"
import { Breadcrumbs } from "@/components/breadcrumbs"

export function generateStaticParams() {
  return SERVICE_AREAS.map((area) => ({ city: area.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>
}): Promise<Metadata> {
  const { city } = await params
  const area = getServiceArea(city)
  if (!area) return {}
  const title = { absolute: SERVICE_AREA_TITLES[area.slug] ?? `${area.headline} | Peak Kinetics` }
  const description =
    SERVICE_AREA_DESCRIPTIONS[area.slug] ??
    `Physical therapy for ${area.city}, TX patients at Peak Kinetics in Round Rock — orthopedics, vestibular, and sports rehab. Call 737-368-2653.`
  return {
    title,
    description,
    alternates: { canonical: `${SITE.url}/service-areas/${area.slug}` },
    openGraph: {
      title: SERVICE_AREA_TITLES[area.slug] ?? `${area.headline} | Peak Kinetics`,
      description,
      url: `${SITE.url}/service-areas/${area.slug}`,
      type: "website",
      siteName: "Peak Kinetics Physical Therapy",
      images: [
        {
          url: `${SITE.url}/og-image-1200x630.jpg`,
          width: 1200,
          height: 630,
          alt: "Peak Kinetics Physical Therapy clinic exterior in Round Rock, Texas",
        },
      ],
    },
    twitter: { card: "summary_large_image", images: [`${SITE.url}/og-image-1200x630.jpg`] },
  }
}

export default async function ServiceAreaPage({
  params,
}: {
  params: Promise<{ city: string }>
}) {
  const { city } = await params
  const area = getServiceArea(city)
  if (!area) notFound()

  const settings = await getSiteSettings()
  const [addressLine1, addressLine2] = addressLines(settings)
  const mobileEnabled = settings.mobile.enabled
  // Home visits are presented area-wide (generic public copy); coverage
  // is confirmed per address, never gated on the configured town list.
  const homeVisitsHere = mobileEnabled
  const homeVisitFaq = homeVisitsHere
    ? [
        {
          question: `Do you offer home visits in ${area.city}?`,
          answer: `Home visits are offered across the greater Round Rock and Austin area, including ${area.city} — coverage is confirmed by exact address, so call ${settings.phoneDisplay} and we will confirm coverage at your address. We bring the treatment table and equipment; you provide a clear, well-lit space of about 6 by 6 feet. Prefer the clinic? Our Round Rock office is at ${addressLine1}, ${addressLine2}.`,
        },
      ]
    : []
  const allFaqs = [...area.faqs, ...homeVisitFaq]
  const highlighted = area.highlights
    .map((highlight) => ({
      ...highlight,
      service: SERVICES.find((s) => s.slug === highlight.slug),
    }))
    .filter((h) => h.service)

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pt-20">
        {/* FAQ + breadcrumb structured data (matches visible content) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd([
              faqJsonLd(allFaqs),
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: "Service Areas", path: "/#service-areas" },
                { name: area.city, path: `/service-areas/${area.slug}` },
              ]),
            ]),
          }}
        />

        {/* Hero */}
        <section className="py-16 sm:py-20">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <Breadcrumbs
              className="flex justify-center mb-6"
              crumbs={[
                { name: "Home", path: "/" },
                { name: "Service Areas", path: "/#service-areas" },
                { name: area.city, path: `/service-areas/${area.slug}` },
              ]}
            />
            <p className="text-sm font-bold uppercase tracking-widest text-primary mb-4">
              Serving {area.city}
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              {area.headline}
            </h1>
            {area.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="text-lg text-muted-foreground leading-relaxed mb-5 text-pretty">
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* Two ways to be seen */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-3xl font-bold text-foreground text-center mb-10">
              Two Ways {area.city} Patients Can Be Seen
            </h2>
            <div className={`grid gap-6 ${homeVisitsHere ? "md:grid-cols-2" : "max-w-2xl mx-auto"}`}>
              {homeVisitsHere && (
                <Card className="h-full border-0 shadow-lg">
                  <CardContent className="flex h-full flex-col p-6 sm:p-8">
                    <Home className="h-8 w-8 text-primary mb-3" aria-hidden="true" />
                    <h3 className="text-xl font-bold text-foreground mb-2">Home Visits — We Come to You</h3>
                    <p className="flex-1 leading-relaxed text-muted-foreground">
                      Our mobile service brings physical therapy to homes across the greater Round Rock and
                      Austin area, including {area.city} — coverage is confirmed by exact address, so contact
                      us and we will confirm coverage at your address. We bring the treatment table and
                      equipment, and your care happens where you live. A good fit after surgery, with limited
                      mobility, with dizziness that makes travel hard, or when your schedule is tight.
                    </p>
                    <Link
                      href="/mobile-physical-therapy"
                      className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
                    >
                      How home visits work
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>
              )}
              <Card className="h-full border-0 shadow-lg">
                <CardContent className="flex h-full flex-col p-6 sm:p-8">
                  <Building2 className="h-8 w-8 text-primary mb-3" aria-hidden="true" />
                  <h3 className="text-xl font-bold text-foreground mb-2">Visit Our Round Rock Clinic</h3>
                  <p className="flex-1 leading-relaxed text-muted-foreground">
                    Our physical clinic at {addressLine1}, {addressLine2} has the full therapy gym and treatment
                    rooms — the right setting for equipment-based training and return-to-sport testing.
                  </p>
                  <a
                    href={mapsSearchUrl(settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
                  >
                    Get directions
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Highlighted services */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-3xl font-bold text-foreground text-center mb-10">
              Care {area.city} Patients Ask Us About
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {highlighted.map(({ service, angle }) => (
                <Card key={service!.slug} className="h-full border-0 shadow-lg hover:shadow-xl transition-all">
                  <CardContent className="p-6 flex flex-col h-full">
                    <h3 className="text-xl font-bold text-foreground mb-3">{service!.title}</h3>
                    <p className="text-muted-foreground leading-relaxed flex-1">{angle}</p>
                    <Link
                      href={`/services/${service!.slug}`}
                      className="inline-flex items-center gap-1.5 min-h-11 text-primary font-semibold mt-4 hover:underline"
                    >
                      {service!.title} in Round Rock
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-center text-muted-foreground mt-8">
              Also offered:{" "}
              {SERVICES.filter((s) => !area.highlights.some((h) => h.slug === s.slug)).map((s, i, arr) => (
                <span key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="text-primary hover:underline font-medium">
                    {s.title}
                  </Link>
                  {i < arr.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* Visit info */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="h-full border-0 shadow-lg">
                <CardContent className="p-6 text-center">
                  <MapPin className="h-8 w-8 text-primary mx-auto mb-3" aria-hidden="true" />
                  <h3 className="font-bold text-foreground mb-2">Clinic Address</h3>
                  <p className="text-muted-foreground">
                    {addressLine1}
                    <br />
                    {addressLine2}
                  </p>
                  <a href={mapsSearchUrl(settings)} target="_blank" rel="noopener noreferrer">
                    <Button variant="link" className="mt-2">
                      Get Directions →
                    </Button>
                  </a>
                </CardContent>
              </Card>
              <Card className="h-full border-0 shadow-lg">
                <CardContent className="p-6 text-center">
                  <Clock className="h-8 w-8 text-primary mx-auto mb-3" aria-hidden="true" />
                  <h3 className="font-bold text-foreground mb-2">Clinic Hours</h3>
                  <p className="text-muted-foreground">
                    Mon–Fri: {settings.hours.weekday}
                    <br />
                    Sat: {settings.hours.saturday}
                    <br />
                    Sun: {settings.hours.sunday}
                  </p>
                </CardContent>
              </Card>
              <Card className="h-full border-0 shadow-lg">
                <CardContent className="p-6 text-center">
                  <Phone className="h-8 w-8 text-primary mx-auto mb-3" aria-hidden="true" />
                  <h3 className="font-bold text-foreground mb-2">Call or Message</h3>
                  <p className="text-muted-foreground">
                    <a href={telHref(settings)} className="hover:text-primary font-medium">
                      {settings.phoneDisplay}
                    </a>
                    <br />
                    {settings.email}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl font-bold text-foreground text-center mb-10 flex items-center justify-center gap-3">
              <HelpCircle className="h-7 w-7 text-primary" aria-hidden="true" />
              Questions from {area.city} Patients
            </h2>
            <div className="space-y-4">
              {allFaqs.map((faq) => (
                <Card key={faq.question} className="border-0 shadow-md">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-foreground mb-2">{faq.question}</h3>
                    <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <BookingCta
          heading={`Ready to Start Your Recovery, ${area.city}?`}
          subtext={
            homeVisitsHere
              ? `Ask about a home visit at your ${area.city} address — we will confirm coverage at your address — or book an evaluation at our ${settings.city} clinic. Call ${settings.phoneDisplay}, message us on WhatsApp, or request a callback and tell us which setting you prefer.`
              : `Book your evaluation at our ${settings.city} clinic, call ${settings.phoneDisplay}, or message us on WhatsApp — we will help you pick the right first step.`
          }
          contextLabel={`physical therapy for a patient from ${area.city}`}
          whatsappMessage={`Hi Peak Kinetics, I'm in ${area.city} and I'd like to ask about physical therapy.`}
          showAllServicesLink={false}
        />
      </main>
      <Footer />
      <WhatsAppChat />
    </>
  )
}
