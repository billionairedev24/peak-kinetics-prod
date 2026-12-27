import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { BookingCta } from "@/components/booking-cta"
import { Breadcrumbs } from "@/components/breadcrumbs"
import { FirstVisitStrip } from "@/components/first-visit-strip"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { WhatsAppChat } from "@/components/whatsapp-chat"
import { Card, CardContent } from "@/components/ui/card"
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo"
import { jsonLd } from "@/lib/json-ld"

const TITLE = "Home Visit vs Clinic PT in Round Rock | Peak Kinetics"
const DESCRIPTION =
  "Home-visit or in-clinic physical therapy in Round Rock, TX? Compare both Peak Kinetics options — same evaluation-led care, two settings. Call 737-368-2653."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://peakkineticspt.com/home-vs-clinic-physical-therapy" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://peakkineticspt.com/home-vs-clinic-physical-therapy", type: "article", siteName: "Peak Kinetics Physical Therapy", locale: "en_US" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
}

const ROWS: [string, string, string][] = [
  ["Where", "Our Round Rock clinic, 2261 Gattis Rd, Suite 125", "Your home — we bring the treatment table and equipment"],
  ["Best for", "Using clinic equipment, hands-on treatment space, and getting out of the house", "Pain, dizziness, or mobility limits that make travel hard; practicing movements in your real environment"],
  ["Evaluation", "Full evaluation first, then a plan in plain language", "The same evaluation-first approach, adapted to your home setup"],
  ["Exercises", "Clinic equipment plus a home program", "Built around what you have at home — stairs, chairs, counters become the equipment"],
  ["Scheduling", "Clinic hours, Monday–Friday with Saturday by appointment", "Scheduled around your day at home; confirm coverage at your address"],
  ["Insurance", "We verify benefits before your first visit", "Same verification process — ask us how your plan treats home visits"],
]

const FAQS = [
  { question: "Is home-visit physical therapy the same quality as clinic care?", answer: "The evaluation, treatment reasoning, and progression are the same. The setting differs: clinic visits offer more equipment and space, while home visits let your therapist see and train the exact movements your daily life requires — your stairs, your shower, your kitchen." },
  { question: "Who is a home visit best for?", answer: "People for whom travel is painful, unsafe, or impractical — after surgery, with significant dizziness or balance problems, or with limited mobility or transportation. It also suits anyone who wants their exercises built around their actual home." },
  { question: "Who is the clinic best for?", answer: "People who benefit from clinic equipment and treatment space, who prefer separating therapy from home, or whose program involves heavier strengthening and supervised progression." },
  { question: "Can I switch between home and clinic?", answer: "Yes — many patients start at home and move to the clinic as mobility improves, or the reverse. Tell us what is working and we will adjust the setting to your recovery." },
  { question: "How do I choose and book?", answer: "Call 737-368-2653, book online, message us on WhatsApp, or request a callback. Tell us your situation and address, and we will confirm coverage and recommend the setting that fits." },
]

export default function HomeVsClinicPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background pt-28 pb-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Home Visit vs Clinic", path: "/home-vs-clinic-physical-therapy" }]),
          faqJsonLd(FAQS),
        ]) }} />
        <div className="container mx-auto px-4 max-w-4xl">
          <Breadcrumbs className="mb-8" crumbs={[{ name: "Home", path: "/" }, { name: "Home Visit vs Clinic", path: "/home-vs-clinic-physical-therapy" }]} />
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            Home Visit or Clinic: Which Physical Therapy Fits You?
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-5">
            Peak Kinetics offers both in Round Rock: care at our clinic on Gattis Road, and{" "}
            <Link href="/mobile-physical-therapy" className="text-primary font-medium underline-offset-4 hover:underline">mobile physical therapy at your home</Link>.
            Neither is the &ldquo;better&rdquo; option in general — the right one depends on your symptoms, mobility, and goals. Here is an honest comparison.
          </p>
          <FirstVisitStrip />
          <Card className="border-0 shadow-lg mt-10 overflow-hidden">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm sm:text-base">
                <caption className="sr-only">Comparison of in-clinic and home-visit physical therapy at Peak Kinetics</caption>
                <thead>
                  <tr className="bg-muted/60">
                    <th scope="col" className="p-4 font-semibold text-foreground"><span className="sr-only">Aspect</span></th>
                    <th scope="col" className="p-4 font-semibold text-foreground">In clinic</th>
                    <th scope="col" className="p-4 font-semibold text-foreground">At your home</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([aspect, clinic, home]) => (
                    <tr key={aspect} className="border-t align-top">
                      <th scope="row" className="p-4 font-semibold text-foreground whitespace-nowrap">{aspect}</th>
                      <td className="p-4 text-muted-foreground leading-relaxed">{clinic}</td>
                      <td className="p-4 text-muted-foreground leading-relaxed">{home}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
          <h2 className="text-3xl font-bold text-foreground mt-12 mb-6">Common Questions</h2>
          <div className="space-y-6">
            {FAQS.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-lg font-semibold text-foreground mb-2">{faq.question}</h3>
                <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
          <p className="text-muted-foreground leading-relaxed mt-10">
            Still unsure? Read the <Link href="/prep-guide" className="text-primary font-medium underline-offset-4 hover:underline">first visit guide</Link>,
            check <Link href="/#insurance" className="text-primary font-medium underline-offset-4 hover:underline">insurance we work with</Link>,
            or call us — we will recommend a setting based on your situation, not a script.
          </p>
        </div>
      </main>
      <BookingCta heading="Book Your Evaluation" subtext="In clinic or at home — tell us what fits and we will confirm the details." contextLabel="Home Visit vs Clinic" />
      <Footer />
      <WhatsAppChat />
      <MobileActionBar />
    </>
  )
}
