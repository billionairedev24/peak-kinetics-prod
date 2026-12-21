import type { Metadata } from "next"
import { OG_IMAGE, SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Your Patient Journey",
  description:
    "See how care works at Peak Kinetics in Round Rock, TX — from your first evaluation to your personalized recovery plan. Start your journey today.",
  alternates: { canonical: `${SITE_URL}/journey` },
  openGraph: {
    title: "Your Patient Journey | Peak Kinetics Physical Therapy",
    description:
      "From first evaluation to full recovery — how personalized physical therapy works at Peak Kinetics in Round Rock, TX.",
    url: `${SITE_URL}/journey`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Peak Kinetics Physical Therapy clinic in Round Rock, Texas" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
