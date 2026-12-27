import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, CheckCircle, HelpCircle, AlertTriangle, Stethoscope } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { BookingCta } from "@/components/booking-cta"
import { FirstVisitStrip } from "@/components/first-visit-strip"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { WhatsAppChat } from "@/components/whatsapp-chat"
import { Card, CardContent } from "@/components/ui/card"
import { getSiteSettings } from "@/lib/site-settings-server"
import { CONDITIONS, getCondition } from "@/lib/conditions"
import { SERVICES } from "@/lib/site"
import { breadcrumbJsonLd, conditionJsonLd, conditionMetadata, faqJsonLd } from "@/lib/seo"
import { jsonLd } from "@/lib/json-ld"

export function generateStaticParams() {
  return CONDITIONS.map((condition) => ({ slug: condition.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const condition = getCondition(slug)
  if (!condition) return {}
  return conditionMetadata(condition.slug, condition.name)
}

export default async function ConditionPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const condition = getCondition(slug)
  if (!condition) notFound()

  const settings = await getSiteSettings()
  const related = condition.relatedServices
    .map((serviceSlug) => SERVICES.find((s) => s.slug === serviceSlug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
  const otherConditions = CONDITIONS.filter((c) => c.slug !== condition.slug)

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pt-20">
        {/* Structured data: condition, breadcrumbs, FAQs (script-safe) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd([
              conditionJsonLd(condition.slug, condition.name),
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: "Conditions We Treat", path: "/#conditions" },
                { name: condition.name, path: `/conditions/${condition.slug}` },
              ]),
              faqJsonLd(condition.faqs),
            ]),
          }}
        />

        {/* Hero */}
        <section className="py-16 sm:py-20">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-primary mb-4">
              Conditions We Treat
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              {condition.headline}
            </h1>
            {condition.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="text-lg text-muted-foreground leading-relaxed mb-5 text-pretty">
                {paragraph}
              </p>
            ))}
            <div className="relative mt-10 h-64 sm:h-80 overflow-hidden rounded-3xl shadow-xl">
              <Image
                src={condition.image}
                alt={condition.imageAlt}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover" unoptimized={condition.image.endsWith(".svg")}
              />
            </div>
            <FirstVisitStrip />
          </div>
        </section>

        {/* Signs + causes */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6 sm:p-8">
                  <h2 className="text-2xl font-bold text-foreground mb-5">
                    Signs Patients Commonly Report
                  </h2>
                  <ul className="space-y-3">
                    {condition.signs.map((sign) => (
                      <li key={sign} className="flex items-start gap-3 text-muted-foreground leading-relaxed">
                        <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" aria-hidden="true" />
                        {sign}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6 sm:p-8">
                  <h2 className="text-2xl font-bold text-foreground mb-5">Common Causes</h2>
                  <ul className="space-y-3">
                    {condition.causes.map((cause) => (
                      <li key={cause} className="flex items-start gap-3 text-muted-foreground leading-relaxed">
                        <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" aria-hidden="true" />
                        {cause}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How PT helps */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-3xl font-bold text-foreground text-center mb-10 flex items-center justify-center gap-3">
              <Stethoscope className="h-7 w-7 text-primary" aria-hidden="true" />
              How Physical Therapy Helps
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {condition.treatments.map((treatment) => (
                <Card key={treatment.title} className="border-0 shadow-lg">
                  <CardContent className="p-6 sm:p-8">
                    <h3 className="text-xl font-bold text-foreground mb-3">{treatment.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{treatment.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Red flags */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <Card className="border border-amber-300 bg-amber-50 dark:bg-amber-950/30 shadow-md">
              <CardContent className="p-6 sm:p-8">
                <h2 className="text-xl font-bold text-foreground mb-3 flex items-center gap-3">
                  <AlertTriangle className="h-6 w-6 text-amber-700" aria-hidden="true" />
                  When to Seek Urgent Care First
                </h2>
                <p className="text-muted-foreground leading-relaxed">{condition.redFlags}</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Related services */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            <h2 className="text-3xl font-bold text-foreground text-center mb-10">
              Related Care at Peak Kinetics
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((service) => (
                <Card key={service.slug} className="border-0 shadow-lg hover:shadow-xl transition-all">
                  <CardContent className="p-6 flex flex-col h-full">
                    <h3 className="text-xl font-bold text-foreground mb-3">{service.title}</h3>
                    <p className="text-muted-foreground leading-relaxed flex-1">{service.description}</p>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 text-primary font-semibold mt-4 hover:underline"
                    >
                      Learn more
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-center text-muted-foreground mt-8">
              Also read:{" "}
              {otherConditions.map((other, i) => (
                <span key={other.slug}>
                  <Link href={`/conditions/${other.slug}`} className="text-primary hover:underline font-medium">
                    {other.name}
                  </Link>
                  {i < otherConditions.length - 1 ? " · " : ""}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl font-bold text-foreground text-center mb-10 flex items-center justify-center gap-3">
              <HelpCircle className="h-7 w-7 text-primary" aria-hidden="true" />
              {condition.name} Questions, Answered
            </h2>
            <div className="space-y-4">
              {condition.faqs.map((faq) => (
                <Card key={faq.question} className="border-0 shadow-md">
                  <CardContent className="p-6">
                    <h3 className="font-bold text-foreground mb-2">{faq.question}</h3>
                    <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mt-8 text-center">
              This page is general information about {condition.name.toLowerCase()} and physical
              therapy. It is not medical advice and does not replace an evaluation. If you are
              unsure whether physical therapy is right for your symptoms, call us at{" "}
              {settings.phoneDisplay} and we will help you decide on the right first step.
            </p>
          </div>
        </section>

        <BookingCta
          heading={`Ready to Address Your ${condition.name}?`}
          subtext={`Book your evaluation at our ${settings.city} clinic, call ${settings.phoneDisplay}, or message us on WhatsApp — we will help you pick the right first step.`}
          contextLabel={`care for ${condition.name.toLowerCase()}`}
          whatsappMessage={`Hi Peak Kinetics, I'd like to ask about care for ${condition.name.toLowerCase()}.`}
          showAllServicesLink={false}
        />
      </main>
      <Footer />
      <WhatsAppChat />
      <MobileActionBar />
    </>
  )
}
