import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  ClipboardList,
  Clock,
  HelpCircle,
  Home,
  MapPin,
  PackageCheck,
  Ruler,
  Stethoscope,
} from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { BookingCta } from "@/components/booking-cta"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { WhatsAppChat } from "@/components/whatsapp-chat"
import { FirstVisitStrip } from "@/components/first-visit-strip"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getSiteSettings } from "@/lib/site-settings-server"
import { MOBILE_COVERAGE_SHORT, MOBILE_COVERAGE_TEXT, SERVICES, addressLines, telHref } from "@/lib/site"
import { OG_IMAGE, SITE_URL, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo"
import { jsonLd } from "@/lib/json-ld"

export const metadata: Metadata = {
  title: { absolute: "Mobile Physical Therapy & Home Visits | Peak Kinetics" },
  description:
    "Mobile physical therapy at home across the greater Round Rock and Austin area. We bring the table and equipment — call 737-368-2653.",
  alternates: { canonical: `${SITE_URL}/mobile-physical-therapy` },
  openGraph: {
    title: "Mobile Physical Therapy & Home Visits | Peak Kinetics",
    description:
      "Physical therapy at your home — evaluation-led care for post-surgical recovery, mobility, balance, and dizziness. We bring the equipment to you.",
    url: `${SITE_URL}/mobile-physical-therapy`,
    type: "website",
    siteName: "Peak Kinetics Physical Therapy",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Peak Kinetics Physical Therapy clinic exterior in Round Rock, Texas",
      },
    ],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
}

const FAQS = [
  {
    question: "How does a home visit work?",
    answer:
      "You book a visit, and your therapist comes to your home at the scheduled time with a portable treatment table and the equipment needed for your session. The first visit is a full evaluation — history, movement assessment, and a clear plan — just like in the clinic, followed by treatment and home exercises.",
  },
  {
    question: "How much space do I need at home?",
    answer:
      "A clear, well-lit area of about 6 by 6 feet is enough for the treatment table and movement assessment, plus a sturdy chair without wheels if you have one. Our Prep Guide walks through everything step by step.",
  },
  {
    question: "Who are home visits a good fit for?",
    answer:
      "Home visits often suit people recovering from surgery, people with limited mobility or balance problems, anyone whose dizziness makes traveling difficult, and busy patients who cannot easily get to the clinic. If you are unsure, call us — we will help you decide whether home or clinic care fits your condition.",
  },
  {
    question: "Where do you offer home visits?",
    answer:
      "We offer home visits across the greater Round Rock and Austin area. Coverage is confirmed by exact address, so call us at 737-368-2653 — or include your address in a callback request — and we will confirm coverage at your address.",
  },
  {
    question: "Is home physical therapy covered by insurance?",
    answer:
      "Coverage depends on your plan and your situation. We publish our accepted insurance list on the site and offer cash-pay options; call us before your first visit and we will verify your benefits for home-based care.",
  },
  {
    question: "Can I switch between home visits and the clinic?",
    answer:
      "Yes. Many patients start at home while mobility is limited, then move to the clinic as they progress and need more equipment — or the reverse. Your plan can adjust as your recovery does; just let us know what works for you.",
  },
]

const STEPS = [
  {
    icon: CalendarCheck,
    title: "1. Book & Confirm",
    text: "Book online, call, WhatsApp, or request a callback and choose “Home visit.” We confirm your address, coverage area, and a time that suits you.",
  },
  {
    icon: Car,
    title: "2. We Come to You",
    text: "Your therapist arrives with a portable treatment table and the equipment for your session. All you need is a clear, well-lit space and comfortable clothing.",
  },
  {
    icon: Stethoscope,
    title: "3. Evaluate & Treat",
    text: "Your first visit is a thorough evaluation led by Dr. Kayode Ojetola, PT, DPT, followed by treatment and a home exercise plan you can actually follow.",
  },
  {
    icon: ClipboardList,
    title: "4. Progress & Adjust",
    text: "Follow-up visits build on your progress at home. As you improve, we can add clinic sessions for equipment-based work whenever that helps.",
  },
]

const WHO_FOR = [
  {
    title: "After Surgery",
    text: "Early post-surgical rehab — joint replacement, fracture repair, and more — without the trip to the clinic while you are still healing.",
  },
  {
    title: "Mobility & Fall Prevention",
    text: "Strength, balance, and gait training practiced in your real home: your stairs, your bathroom, your hallway.",
  },
  {
    title: "Dizziness & Balance Problems",
    text: "Vestibular care at home when vertigo or unsteadiness makes driving or traveling difficult or unsafe.",
  },
  {
    title: "Busy Schedules",
    text: "Care that fits around work and family — no commute, no waiting room, just your session at your door.",
  },
]

export default async function MobilePhysicalTherapyPage() {
  const settings = await getSiteSettings()
  const mobileEnabled = settings.mobile.enabled
  const [line1, line2] = addressLines(settings)
  const homeServices = SERVICES.filter((s) => s.visitAvailability !== "clinic-leaning")
  const clinicLeaningServices = SERVICES.filter((s) => s.visitAvailability === "clinic-leaning")

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pt-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd([
              {
                "@context": "https://schema.org",
                "@type": "MedicalTherapy",
                name: "Mobile Physical Therapy (Home Visits)",
                description:
                  "Physical therapy delivered at the patient's home, including evaluation, post-surgical rehabilitation, mobility and balance training, and vestibular care.",
                url: `${SITE_URL}/mobile-physical-therapy`,
                provider: { "@id": `${SITE_URL}/#clinic` },
                // Towns come from Admin settings and feed search schema
                // only; omitted entirely when the list is emptied.
                ...(settings.mobile.serviceAreas.length > 0
                  ? {
                      areaServed: settings.mobile.serviceAreas.map((city) => ({
                        "@type": "City",
                        name: city,
                      })),
                    }
                  : {}),
              },
              faqJsonLd(FAQS),
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: "Mobile Physical Therapy", path: "/mobile-physical-therapy" },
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
                { name: "Mobile Physical Therapy", path: "/mobile-physical-therapy" },
              ]}
            />
            <FirstVisitStrip />
            <p className="text-sm font-bold uppercase tracking-widest text-primary mb-4">We Come to You</p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
              Mobile Physical Therapy &amp; Home Visits
            </h1>
            {mobileEnabled ? (
              <>
                <p className="text-lg text-muted-foreground leading-relaxed mb-5 text-pretty">
                  Peak Kinetics has two arms: our physical clinic in Round Rock and a mobile service that brings
                  physical therapy to your home across {MOBILE_COVERAGE_SHORT}. Same evaluation-led care, same
                  therapist — in the place where you live and recover.
                </p>
                {settings.mobile.homeVisitNote && (
                  <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-pretty">
                    {settings.mobile.homeVisitNote}
                  </p>
                )}
              </>
            ) : (
              <p className="text-lg text-muted-foreground leading-relaxed mb-8 text-pretty">
                Home visits are not currently available. We would be glad to see you at our Round Rock clinic,{" "}
                {line1}, {line2} — call {settings.phoneDisplay} to book your evaluation.
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                  Call {settings.phoneDisplay}
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/prep-guide">Home Visit Prep Guide</Link>
              </Button>
            </div>
          </div>
        </section>

        {mobileEnabled && (
          <>
            {/* How it works */}
            <section className="py-12">
              <div className="container mx-auto px-4 max-w-6xl">
                <h2 className="text-3xl font-bold text-foreground text-center mb-10">How Home Visits Work</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {STEPS.map((step) => (
                    <Card key={step.title} className="border-0 shadow-lg">
                      <CardContent className="p-6">
                        <step.icon className="h-8 w-8 text-primary mb-3" aria-hidden="true" />
                        <h3 className="font-bold text-foreground mb-2">{step.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{step.text}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </section>

            {/* What we bring / space */}
            <section className="py-12">
              <div className="container mx-auto px-4 max-w-6xl">
                <figure className="relative mb-6 h-56 sm:h-72 overflow-hidden rounded-3xl shadow-xl">
                  <Image
                    src="/clinic/treatment-table.webp"
                    alt="Professional treatment table of the kind we bring to your home for hands-on care and assessment"
                    fill
                    sizes="(max-width: 1152px) 100vw, 1152px"
                    className="object-cover"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-3 pt-10 text-sm font-semibold text-white">
                    We bring the treatment table and equipment — your home becomes the treatment room.
                  </figcaption>
                </figure>
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6 sm:p-8">
                      <h2 className="flex items-center gap-2 text-2xl font-bold text-foreground mb-4">
                        <PackageCheck className="h-6 w-6 text-primary" aria-hidden="true" />
                        What We Bring
                      </h2>
                      <ul className="space-y-3 text-muted-foreground">
                        {[
                          "A portable treatment table for hands-on care and assessment",
                          "The exercise and balance equipment your session needs",
                          "Your evaluation findings and home exercise plan, explained in plain language",
                        ].map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6 sm:p-8">
                      <h2 className="flex items-center gap-2 text-2xl font-bold text-foreground mb-4">
                        <Ruler className="h-6 w-6 text-primary" aria-hidden="true" />
                        What You Provide
                      </h2>
                      <ul className="space-y-3 text-muted-foreground">
                        {[
                          "A clear, well-lit space of about 6 × 6 feet",
                          "A sturdy chair without wheels, if you have one",
                          "Loose or athletic clothing, plus any surgical instructions or imaging you have",
                        ].map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href="/prep-guide"
                        className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
                      >
                        See the full prep checklist
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </section>

            {/* Who it's for */}
            <section className="py-12">
              <div className="container mx-auto px-4 max-w-6xl">
                <h2 className="text-3xl font-bold text-foreground text-center mb-10">Who Home Visits Help</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {WHO_FOR.map((item) => (
                    <Card key={item.title} className="border-0 shadow-lg">
                      <CardContent className="p-6">
                        <h3 className="text-xl font-bold text-foreground mb-2">{item.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{item.text}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <p className="mx-auto mt-8 max-w-3xl text-center text-muted-foreground">
                  Not sure whether home or clinic care fits your condition? Call {settings.phoneDisplay} — we will
                  talk it through and recommend the right setting for your stage of recovery.
                </p>
              </div>
            </section>

            {/* Services at home */}
            <section className="py-12">
              <div className="container mx-auto px-4 max-w-6xl">
                <h2 className="text-3xl font-bold text-foreground text-center mb-10">
                  Care Available at Home
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {homeServices.map((service) => (
                    <Card key={service.slug} className="border-0 shadow-lg">
                      <CardContent className="flex h-full flex-col p-6">
                        <h3 className="text-xl font-bold text-foreground mb-3">{service.title}</h3>
                        <p className="flex-1 leading-relaxed text-muted-foreground">{service.visitAvailabilityNote}</p>
                        <Link
                          href={`/services/${service.slug}`}
                          className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline"
                        >
                          {service.title}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                {clinicLeaningServices.length > 0 && (
                  <p className="mx-auto mt-8 max-w-3xl text-center text-muted-foreground">
                    {clinicLeaningServices.map((s) => s.title).join(" and ")} usually happen at our Round Rock
                    clinic, where the full equipment is — though early-stage work can often start at home. Ask us
                    what fits your stage.
                  </p>
                )}
              </div>
            </section>

            {/* Service area */}
            <section className="py-12">
              <div className="container mx-auto px-4 max-w-6xl">
                <div className="grid md:grid-cols-3 gap-6">
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6 text-center">
                      <Home className="h-8 w-8 text-primary mx-auto mb-3" aria-hidden="true" />
                      <h3 className="font-bold text-foreground mb-2">Home Visit Coverage</h3>
                      <p className="text-muted-foreground">{MOBILE_COVERAGE_TEXT}</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Not sure if we reach your address? Call us and we will confirm.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6 text-center">
                      <MapPin className="h-8 w-8 text-primary mx-auto mb-3" aria-hidden="true" />
                      <h3 className="font-bold text-foreground mb-2">Prefer the Clinic?</h3>
                      <p className="text-muted-foreground">
                        {line1}
                        <br />
                        {line2}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6 text-center">
                      <Clock className="h-8 w-8 text-primary mx-auto mb-3" aria-hidden="true" />
                      <h3 className="font-bold text-foreground mb-2">Hours</h3>
                      <p className="text-muted-foreground">
                        Mon–Fri: {settings.hours.weekday}
                        <br />
                        Sat: {settings.hours.saturday}
                        <br />
                        Sun: {settings.hours.sunday}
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
                  Home Visit Questions
                </h2>
                <div className="space-y-4">
                  {FAQS.map((faq) => (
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
          </>
        )}

        <BookingCta
          heading={mobileEnabled ? "Book a Home Visit" : "Book Your Clinic Evaluation"}
          subtext={
            mobileEnabled
              ? "Tell us where you are and what you need — we will confirm coverage at your address and your home visit, or help you book at the clinic if that fits better."
              : `Book your evaluation at our ${settings.city} clinic, call ${settings.phoneDisplay}, or message us on WhatsApp.`
          }
          contextLabel="a home visit"
          whatsappMessage="Hi Peak Kinetics, I'd like to ask about a home visit for physical therapy."
          defaultVisitType="home-visit"
          showAllServicesLink={false}
        />
      </main>
      <Footer />
      <WhatsAppChat />
      <MobileActionBar />
    </>
  )
}
