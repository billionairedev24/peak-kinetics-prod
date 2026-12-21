import type { Metadata } from "next"
import { OG_IMAGE, SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Physical Therapy Blog",
  description:
    "Physical therapy tips from Peak Kinetics in Round Rock, TX — recovery guidance, exercise advice, and clinic news. Read the latest articles.",
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: "Physical Therapy Blog & Patient Education | Peak Kinetics",
    description:
      "Recovery guidance, exercise advice, and clinic news from Peak Kinetics Physical Therapy in Round Rock, TX.",
    url: `${SITE_URL}/blog`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Peak Kinetics Physical Therapy clinic in Round Rock, Texas" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
