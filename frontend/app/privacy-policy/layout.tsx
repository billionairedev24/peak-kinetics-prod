import type { Metadata } from "next"
import { SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Peak Kinetics Physical Therapy in Round Rock, TX collects, uses, and protects your personal and health information.",
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
