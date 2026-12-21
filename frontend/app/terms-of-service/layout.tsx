import type { Metadata } from "next"
import { SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of service for Peak Kinetics Physical Therapy in Round Rock, TX — appointments, payments, and use of this website.",
  alternates: { canonical: `${SITE_URL}/terms-of-service` },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
