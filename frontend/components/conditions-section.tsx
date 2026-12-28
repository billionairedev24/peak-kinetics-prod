import Link from "next/link"
import { ArrowRight, Ear, Footprints, PersonStanding } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { CONDITIONS } from "@/lib/conditions"

const CONDITION_ICONS: Record<string, typeof PersonStanding> = {
  "back-pain": PersonStanding,
  "knee-pain": Footprints,
  "dizziness-and-vertigo": Ear,
}

/**
 * Homepage index of the condition pages — the problems patients search
 * for, each linking to its patient-education page.
 */
export function ConditionsSection() {
  return (
    <section id="conditions" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <p className="text-sm font-bold uppercase tracking-widest text-primary mb-4">
            Conditions We Treat
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            Start With What Hurts
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Not sure which service fits? Read about the condition you are dealing with — what
            commonly causes it, how physical therapy helps, and when to seek urgent care instead.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {CONDITIONS.map((condition) => {
            const Icon = CONDITION_ICONS[condition.slug] ?? PersonStanding
            return (
              <Card key={condition.slug} className="h-full gap-0 border-0 py-0 shadow-lg hover:shadow-xl transition-all">
                <CardContent className="p-6 sm:p-8 flex flex-col h-full">
                  <Icon className="h-9 w-9 text-primary mb-4" aria-hidden="true" />
                  <h3 className="text-2xl font-bold text-foreground mb-3">{condition.name}</h3>
                  <p className="text-muted-foreground leading-relaxed flex-1">{condition.summary}</p>
                  <Link
                    href={`/conditions/${condition.slug}`}
                    className="inline-flex items-center gap-1.5 text-primary font-semibold mt-5 hover:underline"
                  >
                    How we treat {condition.name.toLowerCase()}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
