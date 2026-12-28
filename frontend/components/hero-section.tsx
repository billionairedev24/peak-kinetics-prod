"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight, Calendar, Phone, MapPin, Clock, Stethoscope, ShieldCheck } from "lucide-react"
import { useScheduling } from "./scheduling-context"
import { useSiteSettings } from "./site-settings-provider"
import { RatingSummary } from "./rating-summary"
import { telHref } from "@/lib/site"

export function HeroSection() {
  const { open: openScheduling } = useScheduling()
  const settings = useSiteSettings()

  const trustItems = [
    {
      icon: Stethoscope,
      title: settings.specialties.join(" · "),
      detail: "Specialty physical therapy care",
    },
    {
      icon: Clock,
      title: "Mon–Fri",
      detail: settings.hours.weekday,
    },
    {
      icon: MapPin,
      title: `${settings.city}, ${settings.region}`,
      detail: settings.streetAddress,
    },
    {
      icon: ShieldCheck,
      title: "Insurance Accepted",
      detail: "Major plans & cash-pay options",
    },
  ]

  return (
    <section id="home" className="relative flex items-center justify-center overflow-hidden">
      {/* Therapy gym — care in action, not the building */}
      <Image
        src="/clinic/therapy-gym.webp"
        alt={`Therapy gym at ${settings.name} in ${settings.city} — exercise and balance equipment used in rehabilitation`}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/75 to-black/65" aria-hidden="true" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-24 sm:py-32 lg:py-36">
        <div className="max-w-7xl mx-auto">
          <div className="grid min-w-0 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            <div className="min-w-0 lg:col-span-7 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 bg-slate-900/90 border border-white/40 rounded-full px-4 sm:px-6 py-2 sm:py-3 mb-6 sm:mb-8">
                <MapPin className="h-4 w-4 text-accent-on-dark" aria-hidden="true" />
                <span className="text-accent-on-dark font-bold tracking-wide text-sm sm:text-base">
                  Physical Therapy in {settings.city}, {settings.region} · {settings.tagline}
                </span>
              </p>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 sm:mb-8 leading-tight font-serif">
                {settings.heroHeadline ? (
                  <span className="block mb-2">{settings.heroHeadline}</span>
                ) : (
                  <>
                    <span className="block mb-2">Move Better.</span>
                    <span className="block text-accent-on-dark mb-2">Recover Stronger.</span>
                    <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl">Thrive Longer.</span>
                  </>
                )}
              </h1>

              <p className="text-lg sm:text-xl md:text-2xl text-white mb-8 sm:mb-10 leading-relaxed max-w-2xl mx-auto lg:mx-0 text-balance">
                {settings.heroSubheadline || <>Personalized physical therapy in {settings.city} — orthopedics, vestibular, and sports rehabilitation
                led by {settings.practitionerName}. Your recovery plan starts with a thorough evaluation, not a
                one-size-fits-all protocol.</>}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-10 sm:mb-12 justify-center lg:justify-start">
                <Button
                  className="cta-button w-full sm:w-auto text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-6"
                  onClick={openScheduling}
                >
                  <Calendar className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                  Book Online
                  <ArrowRight className="ml-2 sm:ml-3 h-5 w-5 sm:h-6 sm:w-6" />
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full sm:w-auto text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-6 bg-white text-slate-900 border-white hover:bg-slate-200 hover:text-slate-900"
                >
                  <a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                    <Phone className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                    Call {settings.phoneDisplay}
                  </a>
                </Button>
              </div>

              <div className="mb-6 flex justify-center lg:justify-start">
                <RatingSummary variant="hero" />
              </div>

              <p className="text-white text-sm sm:text-base">
                Now open at {settings.streetAddress}, {settings.city}, {settings.region} {settings.postalCode} ·
                Mon–Fri {settings.hours.weekday} · Saturday {settings.hours.saturday.toLowerCase()}
              </p>
              {settings.mobile.enabled && (
                <p className="text-white text-sm sm:text-base mt-2">
                  Prefer care at home?{" "}
                  <a href="/mobile-physical-therapy" className="font-semibold underline underline-offset-4">
                    We also offer mobile home visits
                  </a>
                  .
                </p>
              )}
            </div>

            <div className="min-w-0 lg:col-span-5 mt-4 lg:mt-0">
              <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
                {trustItems.map((item) => (
                  <div
                    key={item.title}
                    className="glass-card min-w-0 rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 text-center transition-all duration-300 hover:bg-slate-800"
                  >
                    <item.icon className="h-7 w-7 sm:h-8 sm:w-8 text-accent-on-dark mx-auto mb-3" aria-hidden="true" />
                    <div className="text-base lg:text-lg font-bold text-white mb-1 leading-snug break-words">{item.title}</div>
                    <div className="text-slate-100 text-xs sm:text-sm leading-snug break-words">{item.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
