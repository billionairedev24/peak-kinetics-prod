import dynamic from "next/dynamic"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { VisitPathsSection } from "@/components/visit-paths-section"
import { ServicesSection } from "@/components/services-section"
import { ConditionsSection } from "@/components/conditions-section"
import { ServiceAreaSection } from "@/components/service-area-section"
import { AboutSection } from "@/components/about-section"
import { TherapistSection } from "@/components/therapist-section"
import { ClinicGallerySection } from "@/components/clinic-gallery-section"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { Footer } from "@/components/footer"

// Below-the-fold sections — defer their JS off the initial paint.
// Each reserves vertical space while loading so late sections don't
// shift content the patient is already reading (CLS).
function SectionSkeleton({ className = "py-20" }: { className?: string }) {
  return (
    <section className={className} aria-hidden="true">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="mx-auto max-w-3xl animate-pulse space-y-4">
          <div className="mx-auto h-8 w-2/3 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-5/6 rounded bg-muted" />
          <div className="h-40 w-full rounded-xl bg-muted" />
        </div>
      </div>
    </section>
  )
}

const VideoSection = dynamic(() => import("@/components/video-section").then((m) => m.VideoSection), {
  loading: () => <SectionSkeleton />,
})
const InsuranceSection = dynamic(
  () => import("@/components/insurance-section").then((m) => m.InsuranceSection),
  { loading: () => <SectionSkeleton /> },
)
const PatientCareSection = dynamic(
  () => import("@/components/patient-care-section").then((m) => m.PatientCareSection),
  { loading: () => <SectionSkeleton /> },
)
const ReviewsSection = dynamic(
  () => import("@/components/reviews-section").then((m) => m.ReviewsSection),
  { loading: () => <SectionSkeleton /> },
)
const ContactSection = dynamic(
  () => import("@/components/contact-section").then((m) => m.ContactSection),
  { loading: () => <SectionSkeleton /> },
)
const WhatsAppChat = dynamic(() =>
  import("@/components/whatsapp-chat").then((m) => m.WhatsAppChat),
)

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <VisitPathsSection />
        <ServicesSection />
        <ConditionsSection />
        <VideoSection />
        <AboutSection />
        <TherapistSection />
        <ClinicGallerySection />
        <InsuranceSection />
        <PatientCareSection />
        <ReviewsSection />
        <ServiceAreaSection />
        <ContactSection />
      </main>
      <Footer />
      <MobileActionBar />
      <WhatsAppChat />
    </div>
  )
}
