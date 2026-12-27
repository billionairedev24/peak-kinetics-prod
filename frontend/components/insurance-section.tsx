"use client"

import { Shield, CheckCircle, Clock, Users, DollarSign, Search, X, SearchX } from "lucide-react"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useSiteSettings } from "./site-settings-provider"
import { telHref } from "@/lib/site"

/**
 * Accepted-insurance list shown on the site. Kept exactly as the clinic
 * published it — confirm with the clinic before adding or removing a plan.
 */
const INSURANCE_PROVIDERS = [
  "Blue Cross Blue Shield",
  "Aetna",
  "Cigna",
  "UnitedHealthcare",
  "Medicare",
  "Medicaid",
  "Anthem",
  "Tricare",
  "Workers' Compensation",
  "WellCare",
] as const

export function InsuranceSection() {
  const settings = useSiteSettings()
  const [query, setQuery] = useState("")

  const filteredProviders = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const plans = settings.insurancePlans?.length ? settings.insurancePlans : [...INSURANCE_PROVIDERS]
    if (!needle) return plans
    return plans.filter((name) => name.toLowerCase().includes(needle))
  }, [query, settings.insurancePlans])

  const keyFeatures = [
    {
      icon: Shield,
      title: "Insurance Verification",
      description: "We verify your insurance benefits before your first visit",
    },
    {
      icon: Clock,
      title: "Same-Day Appointments",
      description: "Often available for urgent physical therapy needs",
    },
    {
      icon: Users,
      title: "Direct Billing",
      description: "We handle all insurance paperwork and billing for you",
    },
    {
      icon: DollarSign,
      title: "Cash Pay Options",
      description: "Flexible payment plans available for uninsured patients",
    },
  ]

  return (
    <section id="insurance" className="py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            Insurance & <span className="text-primary">Coverage</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            We accept most major insurance plans and work directly with your provider to ensure you get the care you
            need without the hassle. Don't have insurance? No problem—we offer affordable cash pay options too.
          </p>
        </div>

        {/* Key Features */}
        <div className="grid md:grid-cols-4 gap-6 md:gap-8 mb-16">
          {keyFeatures.map((feature, index) => (
            <div
              key={index}
              className="service-card text-center animate-slide-in-bottom"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 modern-gradient rounded-2xl flex items-center justify-center mx-auto mb-6">
                <feature.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">{feature.title}</h3>
              <p className="text-muted-foreground text-pretty">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Insurance Checker */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl border border-border/50 mb-8">
          <h3 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-4">Accepted Insurance Plans</h3>
          <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8">
            Search the list below for your insurer. Coverage varies by plan, so call the clinic to verify your
            benefits before your first visit.
          </p>

          <div className="max-w-xl mx-auto mb-8">
            <label htmlFor="insurance-search" className="sr-only">
              Search accepted insurance plans
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <Input
                id="insurance-search"
                type="search"
                placeholder="Type your insurance — e.g. Aetna, Medicare, Tricare…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-12 pl-12 pr-12 text-base rounded-full"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="Clear insurance search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground text-center mt-3" role="status">
              {query.trim()
                ? filteredProviders.length === 1
                  ? "1 matching plan"
                  : `${filteredProviders.length} matching plans`
                : `Showing all ${(settings.insurancePlans?.length || INSURANCE_PROVIDERS.length)} plans`}
            </p>
          </div>

          {filteredProviders.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProviders.map((name, index) => (
                <div
                  key={name}
                  className="flex items-center space-x-3 p-4 rounded-xl hover:bg-muted/50 transition-all duration-300 animate-slide-in-left"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="text-foreground font-medium text-sm">{name}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 max-w-md mx-auto">
              <SearchX className="h-10 w-10 text-muted-foreground mx-auto mb-4" aria-hidden="true" />
              <p className="text-lg font-semibold text-foreground mb-2">No match for “{query.trim()}”</p>
              <p className="text-muted-foreground mb-6">
                That plan is not on our published list, but coverage varies by plan — call us and we will check
                your benefits directly.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button asChild>
<a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>Call {settings.phoneDisplay}</a>
</Button>
                <Button variant="outline" onClick={() => setQuery("")}>
                  Show All Plans
                </Button>
              </div>
            </div>
          )}

          <div className="mt-8 p-6 bg-primary/5 rounded-2xl border border-primary/20">
            <p className="text-center text-muted-foreground">
              <strong className="text-foreground">Don't see your insurance?</strong> Contact us at{" "}
              <a href={telHref(settings)} className="text-primary hover:underline font-semibold">
                ({settings.phoneDisplay.slice(0, 3)}) {settings.phoneDisplay.slice(4)}
              </a>{" "}
              and we'll verify your coverage and benefits.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl p-8 md:p-12 border-2 border-primary/30">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-center mb-6">
              <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center">
                <DollarSign className="h-7 w-7 text-white" />
              </div>
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-4">
              Affordable Cash Pay Options
            </h3>
            <p className="text-center text-muted-foreground mb-6 text-lg">
              Not insured or prefer to pay out-of-pocket? Peak Kinetics offers flexible, transparent pricing with no
              hidden fees. Our cash pay patients enjoy the same world-class physical therapy at competitive rates.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-xl">
                <p className="font-semibold text-foreground mb-2">Discounted Rates</p>
                <p className="text-sm text-muted-foreground">Special pricing for cash pay patients</p>
              </div>
              <div className="text-center p-4 bg-white rounded-xl">
                <p className="font-semibold text-foreground mb-2">Flexible Plans</p>
                <p className="text-sm text-muted-foreground">Payment plans available to fit your budget</p>
              </div>
              <div className="text-center p-4 bg-white rounded-xl">
                <p className="font-semibold text-foreground mb-2">No Insurance Hassle</p>
                <p className="text-sm text-muted-foreground">Skip the paperwork, get straight to healing</p>
              </div>
            </div>
            <div className="mt-8 text-center">
              <p className="text-muted-foreground mb-4">Questions about cash pay pricing?</p>
              <a
                href={telHref(settings)}
                className="inline-block bg-primary hover:bg-accent text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-300"
              >
                Call us at ({settings.phoneDisplay.slice(0, 3)}) {settings.phoneDisplay.slice(4)}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
