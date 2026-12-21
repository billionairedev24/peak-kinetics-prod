import type { Metadata } from "next"
import { OG_IMAGE, SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Visit Prep Guide — Home & Clinic",
  description:
    "Prepare for physical therapy at home or at our Round Rock clinic — space and chair setup for home visits, what to bring, and what happens at your evaluation.",
  alternates: { canonical: `${SITE_URL}/prep-guide` },
  openGraph: {
    title: "Visit Prep Guide | Peak Kinetics Physical Therapy",
    description:
      "What to prepare for a home visit or clinic appointment — space, clothing, paperwork, and what to expect at your first evaluation.",
    url: `${SITE_URL}/prep-guide`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Peak Kinetics Physical Therapy clinic in Round Rock, Texas" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
