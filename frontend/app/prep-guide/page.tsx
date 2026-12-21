import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { HomeVisitPrep } from "@/components/home-visit-prep"
import { BookingCta } from "@/components/booking-cta"
import { WhatsAppChat } from "@/components/whatsapp-chat"

export default function PrepPage() {
    return (
        <main className="min-h-screen bg-background">
            <Header />
            <div className="pt-20">
                <HomeVisitPrep />
            </div>
            <BookingCta
                heading="Ready to Book Your Visit?"
                subtext="Choose a home visit or an appointment at our Round Rock clinic — book online, call, WhatsApp, or request a callback and tell us which setting you prefer."
                contextLabel="visit preparation"
                defaultVisitType="home-visit"
                showAllServicesLink={false}
            />
            <Footer />
            <WhatsAppChat />
        </main>
    )
}
