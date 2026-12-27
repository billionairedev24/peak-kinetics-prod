"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Users, CheckCircle, Calendar } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useScheduling } from "@/components/scheduling-context"
import { BookingCta } from "@/components/booking-cta"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { RelatedCareLinks } from "@/components/related-care-links"
import { VisitAvailability } from "@/components/visit-availability"
import { WhatsAppChat } from "@/components/whatsapp-chat"
import { FirstVisitStrip } from "@/components/first-visit-strip"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { useSiteSettings } from "@/components/site-settings-provider"
import { telHref } from "@/lib/site"

export default function GeriatricCarePage() {
  const settings = useSiteSettings()
  const { open: openScheduling } = useScheduling()

  const features = [
    {
      title: "Fall Prevention & Balance Training",
      description:
        "We assess your risk of falling and create a safe, progressive environment to challenge your stability. We use specific drills to improve your reaction time, foot placement, and steadiness on uneven surfaces.",
      why: "Falls are the leading cause of injury in older adults, but they are preventable. Improving your balance builds confidence, allowing you to walk, garden, or play with grandchildren without the constant fear of falling.",
    },
    {
      title: "Functional Strengthening",
      description:
        "We don't just focus on gym muscles; we focus on life muscles. Our exercises mimic daily activities—like rising from a chair, carrying groceries, or reaching overhead—to ensure you have the strength to handle your daily routine.",
      why: "Muscle mass naturally decreases with age (sarcopenia), making everyday tasks harder. By reversing this loss through targeted strengthening, we help you maintain your independence and stay in your own home comfortably for longer.",
    },
    {
      title: "Osteoporosis & Bone Health",
      description:
        "A specialized program utilizing weight-bearing and resistance exercises designed to stimulate bone growth and improve posture. We also teach you safe movement patterns to protect your spine and hips.",
      why: "Bones need stress (the good kind) to stay strong. This program helps slow down bone density loss, significantly reducing the risk of fractures and keeping your skeletal system robust.",
    },
    {
      title: "Arthritis Management",
      description:
        'We teach you how to manage stiff and achy joints through gentle movement, "joint protection" strategies, and energy conservation techniques.',
      why: '"Motion is lotion." While we can\'t cure arthritis, we can significantly reduce the pain it causes. Regular, correct movement keeps joints lubricated and mobile, reducing the need for pain medication and invasive surgeries.',
    },
  ]

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_20%,rgba(251,146,60,0.1),transparent_50%)]" />
          <div className="container mx-auto px-4 relative z-10">
            <Breadcrumbs
              className="mb-8"
              crumbs={[
                { name: "Home", path: "/" },
                { name: "Services", path: "/#services" },
                { name: "Geriatric Physical Therapy", path: "/services/geriatric-care" },
              ]}
            />
            <FirstVisitStrip />

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
                  <Users className="h-5 w-5" />
                  <span className="font-semibold">Geriatric Care</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 text-balance">
                  Geriatric Physical Therapy in <span className="text-primary">Round Rock, TX</span>
                </h1>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed text-pretty">
                  Aging doesn't mean giving up the activities you love. Our geriatric care program is dedicated to
                  helping you maintain your independence and vitality. We focus on the unique needs of the aging body,
                  helping you build strength, improve balance, and manage age-related changes so you can continue living
                  life on your own terms.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" className="group" onClick={openScheduling}>
                    <Calendar className="mr-2 h-5 w-5" />
                    Schedule Consultation
                  </Button>
                  <Button asChild size="lg" variant="outline">
<a href={telHref(settings)} aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                      Call: {settings.phoneDisplay}
                    </a>
</Button>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent rounded-3xl blur-3xl" />
                <Image
                  src="/clinic/therapy-ball-leg.svg"
                  alt="Guided leg rehabilitation with a therapy ball and support belt"
                  width={600}
                  height={700}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="relative rounded-3xl shadow-2xl object-cover object-center w-full h-[500px]" unoptimized
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Our <span className="text-primary">Care Program</span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Specialized care for the unique needs of older adults
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <Card key={index} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <CheckCircle className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-foreground mb-3">{feature.title}</h3>
                      </div>
                    </div>

                    <div className="space-y-4 ml-16">
                      <div>
                        <h4 className="font-semibold text-primary mb-2">What It Is:</h4>
                        <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-primary mb-2">Why It Matters:</h4>
                        <p className="text-muted-foreground leading-relaxed">{feature.why}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>


        <VisitAvailability serviceSlug="geriatric-care" />

        <RelatedCareLinks serviceSlug="geriatric-care" />

        {/* CTA Section */}
        <BookingCta
          heading="Maintain Your Independence and Vitality"
          subtext="Let's work together to keep you active, confident, and independent for years to come."
          contextLabel="Geriatric Physical Therapy"
        />
      </div>
      <Footer />
      <WhatsAppChat />
      <MobileActionBar />
    </>
  )
}
