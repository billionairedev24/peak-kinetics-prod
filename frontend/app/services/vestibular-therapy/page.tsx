"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Ear, ArrowLeft, CheckCircle, Calendar, HelpCircle } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useScheduling } from "@/components/scheduling-context"
import { useSiteSettings } from "@/components/site-settings-provider"
import { telHref } from "@/lib/site"

const faqs = [
  {
    question: "What is vestibular rehabilitation?",
    answer:
      "Vestibular rehabilitation is a specialized form of physical therapy for dizziness, vertigo, and balance problems that stem from the inner ear (the vestibular system). It uses specific head, eye, and body exercises to help your brain adapt and compensate, so symptoms ease and balance improves.",
  },
  {
    question: "What conditions can vestibular therapy help with?",
    answer:
      "Common conditions include benign paroxysmal positional vertigo (BPPV), vestibular neuritis, labyrinthitis, persistent dizziness after a concussion, and general balance or gait instability. A thorough evaluation helps determine whether vestibular therapy is appropriate for your symptoms.",
  },
  {
    question: "What is BPPV and how is it treated?",
    answer:
      "BPPV is one of the most common causes of vertigo. It happens when tiny calcium crystals in the inner ear move into a canal where they don't belong, triggering brief spinning sensations with head movement. It is typically treated with canalith repositioning maneuvers — gentle, guided head movements that move the crystals back into place.",
  },
  {
    question: "Will the exercises make me dizzy?",
    answer:
      "Some exercises may briefly provoke mild dizziness at first — that is often part of how the brain adapts. Your therapist will progress your program gradually and teach you how to manage symptoms safely at home.",
  },
  {
    question: "Do I need a referral to start vestibular therapy?",
    answer:
      "Call our clinic and we will walk you through your options, including insurance requirements for your plan. If your symptoms include sudden hearing loss, double vision, slurred speech, weakness, or severe headache, seek urgent medical care first.",
  },
]

export default function VestibularTherapyPage() {
  const settings = useSiteSettings()
  const { open: openScheduling } = useScheduling()

  const features = [
    {
      title: "BPPV Treatment (Canalith Repositioning)",
      description:
        "For benign paroxysmal positional vertigo (BPPV), we use guided repositioning maneuvers that move displaced inner-ear crystals back where they belong. These are gentle, specific head movements performed in the clinic, followed by simple guidance for home.",
      why: "BPPV vertigo is triggered by crystal displacement, so repositioning addresses the cause rather than just the symptoms. Many people notice a meaningful reduction in spinning episodes once the crystals are back in place.",
    },
    {
      title: "Gaze Stabilization Training",
      description:
        "These exercises train your eyes to stay focused while your head moves — for example, keeping your gaze on a target while turning your head side to side or up and down, at progressively faster speeds.",
      why: "When the vestibular system is impaired, the world can look blurry or jumpy during head movement (a problem called oscillopsia). Gaze stabilization helps your brain recalibrate the reflex that keeps vision steady, making walking, driving, and reading more comfortable.",
    },
    {
      title: "Habituation Exercises",
      description:
        "If certain movements or busy visual environments (like grocery store aisles or scrolling screens) provoke your dizziness, habituation exercises expose you to those triggers in a controlled, graded way.",
      why: "Repeated, controlled exposure teaches your brain that these movements are safe, gradually reducing the dizziness they provoke. This is a core approach for persistent dizziness and motion sensitivity.",
    },
    {
      title: "Balance & Gait Training",
      description:
        "Balance training progresses from stable surfaces to more challenging conditions — varied stances, head turns while walking, and real-world tasks — matched to your current ability and safety.",
      why: "Dizziness and vestibular loss often come with unsteadiness and a higher fall risk. Systematic balance and gait training rebuilds confidence and stability for everyday activities.",
    },
  ]

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
        {/* FAQ structured data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: faq.answer },
            })),
          })}
        </script>

        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(59,130,246,0.12),transparent_50%)]" />
          <div className="container mx-auto px-4 relative z-10">
            <Link href="/#services">
              <Button variant="ghost" className="mb-8 group">
                <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Back to Services
              </Button>
            </Link>

            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
                  <Ear className="h-5 w-5" />
                  <span className="font-semibold">Vestibular Therapy</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 text-balance">
                  Dizziness & <span className="text-primary">Balance Rehabilitation</span>
                </h1>
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed text-pretty">
                  If the room spins when you roll over in bed, busy environments make you dizzy, or you feel unsteady
                  on your feet, your vestibular (inner-ear) system may be involved. Our vestibular rehabilitation
                  program in {settings.city} is designed to reduce dizziness, restore balance, and help you move
                  through your day with confidence.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button size="lg" className="group" onClick={openScheduling}>
                    <Calendar className="mr-2 h-5 w-5" />
                    Schedule Evaluation
                  </Button>
                  <a href={telHref(settings)}>
                    <Button size="lg" variant="outline">
                      Call: {settings.phoneDisplay}
                    </Button>
                  </a>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent rounded-3xl blur-3xl" />
                <Image
                  src="/clinic/therapy-gym.webp"
                  alt="Therapy gym at Peak Kinetics Physical Therapy with balance and exercise equipment"
                  width={600}
                  height={700}
                  className="relative rounded-3xl shadow-2xl object-cover w-full h-[500px]"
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
                Our Treatment <span className="text-primary">Methods</span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Evidence-based vestibular rehabilitation techniques, tailored to your diagnosis and symptoms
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

        {/* FAQ Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                Frequently Asked <span className="text-primary">Questions</span>
              </h2>
            </div>

            <div className="max-w-4xl mx-auto space-y-4">
              {faqs.map((faq) => (
                <Card key={faq.question} className="border-0 shadow-lg">
                  <CardContent className="p-6 sm:p-8">
                    <h3 className="flex items-start gap-3 text-xl font-bold text-foreground mb-3">
                      <HelpCircle className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                      {faq.question}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed ml-9">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <Card className="max-w-4xl mx-auto border-0 shadow-xl bg-gradient-to-br from-primary/10 via-background to-background">
              <CardContent className="p-12 text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">Ready to Feel Steady Again?</h2>
                <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Schedule a vestibular evaluation at our {settings.city} clinic and get a clear plan for your
                  dizziness or balance concerns.
                </p>
                <div className="flex flex-wrap gap-4 justify-center">
                  <Button size="lg" className="group" onClick={openScheduling}>
                    <Calendar className="mr-2 h-5 w-5" />
                    Schedule Your Evaluation
                  </Button>
                  <Link href="/#services">
                    <Button size="lg" variant="outline">
                      View All Services
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
