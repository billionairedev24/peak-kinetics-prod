import type { Metadata } from "next"
import { OG_IMAGE, SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Leave a Review",
  description:
    "Share your experience with Peak Kinetics Physical Therapy in Round Rock, TX. Your review helps other patients find the care they need.",
  alternates: { canonical: `${SITE_URL}/review` },
  openGraph: {
    title: "Leave a Review | Peak Kinetics Physical Therapy",
    description: "Tell us how your physical therapy experience went at Peak Kinetics in Round Rock, TX.",
    url: `${SITE_URL}/review`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Peak Kinetics Physical Therapy clinic in Round Rock, Texas" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
