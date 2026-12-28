"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Building2, Calendar, CheckCircle2, Home, MessageCircle, PhoneCall } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useScheduling } from "./scheduling-context"
import { useSiteSettings } from "./site-settings-provider"
import { CallbackForm } from "./callback-form"
import {
  MOBILE_COVERAGE_SHORT,
  VISIT_TYPE_LABELS,
  addressLines,
  telHref,
  whatsappUrl,
  type VisitType,
} from "@/lib/site"

/**
 * Homepage dual-path section: the clinic has two arms — the physical
 * Round Rock office and a mobile home-visit service. Patients pick a
 * path here, and the choice carries into the WhatsApp message and the
 * callback form below. When the mobile arm is disabled in settings,
 * only the clinic path renders.
 */
export function VisitPathsSection() {
  const settings = useSiteSettings()
  const { open: openScheduling } = useScheduling()
  const [visitType, setVisitType] = useState<VisitType>("in-clinic")
  const [callbackOpen, setCallbackOpen] = useState(false)
  const [line1, line2] = addressLines(settings)
  const mobileEnabled = settings.mobile.enabled

  const paths: {
    type: VisitType
    icon: typeof Building2
    title: string
    summary: string
    suits: string[]
    image: string
    imageAlt: string
  }[] = [
    {
      type: "in-clinic",
      icon: Building2,
      title: "Visit Our Round Rock Clinic",
      summary: `${line1}, ${line2}. Full therapy gym and treatment rooms, Mon–Fri ${settings.hours.weekday}.`,
      image: "/clinic/manual-therapy-belt.svg",
      imageAlt: "Hands-on physical therapy inside the Round Rock clinic",
      suits: [
        "You want the full clinic setup — therapy gym, treatment tables, and equipment",
        "Your care involves return-to-sport testing or hands-on techniques best done in clinic",
        "You prefer to keep treatment separate from home",
      ],
    },
    ...(mobileEnabled
      ? [
          {
            type: "home-visit" as VisitType,
            icon: Home,
            title: "We Come to You",
            summary: `Mobile physical therapy at your home across ${MOBILE_COVERAGE_SHORT}. We bring the treatment table and equipment — contact us to confirm coverage at your address.`,
            image: "/clinic/treatment-table.webp",
            imageAlt: "Professional treatment table of the kind we bring to your home for hands-on care",
            suits: [
              "Driving or traveling is hard right now — after surgery, with limited mobility, or with dizziness",
              "You want to practice mobility and balance in your own home, where it matters most",
              "Your schedule makes getting to the clinic difficult",
            ],
          },
        ]
      : []),
  ]

  const whatsappMessage =
    visitType === "home-visit"
      ? "Hi Peak Kinetics, I'd like to ask about a home visit for physical therapy."
      : "Hi Peak Kinetics, I'd like to ask about an in-clinic physical therapy visit."

  return (
    <section id="visit-options" className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h2 className="mb-4 text-4xl font-bold text-foreground md:text-5xl">
            Two Ways to <span className="text-primary">Get Care</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            {mobileEnabled
              ? "Come to our Round Rock clinic, or have physical therapy come to your home. Pick the path that fits your life — we will help you confirm what is right for your condition."
              : `Visit us at our Round Rock clinic at ${line1}, ${line2}.`}
          </p>
        </div>

        <div className={`mx-auto grid max-w-4xl gap-6 ${mobileEnabled ? "md:grid-cols-2" : "max-w-2xl"}`}>
          {paths.map((path) => {
            const selected = visitType === path.type
            return (
              <Card
                key={path.type}
                className={`flex h-full flex-col gap-0 overflow-hidden border-2 py-0 shadow-lg transition-all ${selected ? "border-primary" : "border-transparent"}`}
              >
                <div className="relative aspect-[5/4] lg:aspect-[1/1] w-full shrink-0 overflow-hidden rounded-t-[inherit] bg-muted">
                  <Image src={path.image} alt={path.imageAlt} fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover object-center" unoptimized />
                  <span className="absolute left-4 top-4 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">{path.type === "home-visit" ? "At your home" : "In clinic"}</span>
                </div>
                <CardContent className="flex flex-1 flex-col p-6 sm:p-8">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <path.icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-3 text-2xl font-bold text-foreground">{path.title}</h3>
                  <p className="mb-5 leading-relaxed text-muted-foreground">{path.summary}</p>
                  <ul className="space-y-3">
                    {path.suits.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {/* Identical two-row action area on both cards so button
                      and link baselines align at every width (the home
                      card previously wrapped button+link, clinic did not) */}
                  <div className="mt-auto pt-8">
                    <div className="flex h-11 items-center">
                      <Button
                        variant={selected ? "default" : "outline"}
                        aria-pressed={selected}
                        onClick={() => setVisitType(path.type)}
                        className="h-11 shrink-0"
                      >
                        {selected ? "Selected" : `Choose ${VISIT_TYPE_LABELS[path.type].toLowerCase()}`}
                      </Button>
                    </div>
                    <div className="flex h-11 items-center">
                      <Link
                        href={path.type === "home-visit" ? "/mobile-physical-therapy" : "/prep-guide"}
                        className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap font-semibold text-primary hover:underline"
                      >
                        {path.type === "home-visit" ? "How home visits work" : "How clinic visits work"}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mx-auto mt-10 max-w-3xl text-center">
          <p className="mb-5 text-muted-foreground">
            You chose: <strong className="text-foreground">{VISIT_TYPE_LABELS[visitType]}</strong>. Book now, or
            message us and we will confirm the details with you.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" onClick={openScheduling}>
              <Calendar className="mr-2 h-5 w-5" aria-hidden="true" />
              Book Online
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={whatsappUrl(settings, whatsappMessage)} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-5 w-5" aria-hidden="true" />
                WhatsApp Us
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                Call {settings.phoneDisplay}
              </a>
            </Button>
          </div>

          <div className="mt-8 border-t border-border/60 pt-6">
            {!callbackOpen ? (
              <button
                type="button"
                onClick={() => setCallbackOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 px-2 font-semibold text-primary hover:underline"
                aria-expanded={false}
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                Prefer we call you? Request a callback
              </button>
            ) : (
              <div className="mx-auto max-w-xl text-left">
                <h3 className="mb-4 text-lg font-semibold text-foreground">Request a Callback</h3>
                <CallbackForm contextLabel="homepage visit options" defaultVisitType={visitType} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
