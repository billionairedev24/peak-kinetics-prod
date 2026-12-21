import type { Metadata } from "next"
import { OG_IMAGE, SITE_URL } from "@/lib/seo"

export const metadata: Metadata = {
  title: "First Visit Prep Guide",
  description:
    "Prepare for your first physical therapy visit at Peak Kinetics in Round Rock, TX — what to bring, what to wear, and what happens at your evaluation.",
  alternates: { canonical: `${SITE_URL}/prep-guide` },
  openGraph: {
    title: "First Visit Prep Guide | Peak Kinetics Physical Therapy",
    description:
      "What to bring, what to wear, and what to expect at your first physical therapy evaluation in Round Rock, TX.",
    url: `${SITE_URL}/prep-guide`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Peak Kinetics Physical Therapy clinic in Round Rock, Texas" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
