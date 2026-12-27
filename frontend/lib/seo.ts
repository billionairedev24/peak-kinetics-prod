import type { Metadata } from "next"
import { SERVICES, SITE, type ServiceSlug } from "@/lib/site"

/**
 * Central SEO copy + structured-data helpers.
 *
 * Title pattern: "{Service} in Round Rock, TX | Peak Kinetics"
 * Descriptions stay ≤155 characters and always pair a patient benefit
 * with the location and a soft call to action. No ratings, review
 * counts, or outcome claims appear here — schema only states facts the
 * site itself publishes.
 */

export const SITE_URL = SITE.url
export const OG_IMAGE = `${SITE_URL}/og-image-1200x630.jpg`

interface ServiceSeo {
  /** Page <title> (without template suffix; layouts set it directly). */
  title: string
  description: string
  /** Plain-language H1 used on the service page. */
  h1: string
  /** Condition slugs patients with this service commonly search for. */
  conditionLinks: { slug: string; label: string }[]
}

export const SERVICE_SEO: Record<ServiceSlug, ServiceSeo> = {
  "orthopedic-therapy": {
    title: "Orthopedic Therapy in Round Rock, TX | Peak Kinetics",
    description:
      "Orthopedic physical therapy in Round Rock, TX — in-clinic and home visits for joint pain and post-surgical recovery. Call Peak Kinetics: 737-368-2653.",
    h1: "Orthopedic Therapy in Round Rock, TX",
    conditionLinks: [
      { slug: "back-pain", label: "Back pain" },
      { slug: "knee-pain", label: "Knee pain" },
    ],
  },
  "vestibular-therapy": {
    title: "Vestibular Therapy in Round Rock, TX | Peak Kinetics",
    description:
      "Vestibular therapy in Round Rock, TX for dizziness, vertigo, and BPPV — in-clinic and home visits. Call Peak Kinetics at 737-368-2653 to book.",
    h1: "Vestibular Therapy for Dizziness & Vertigo in Round Rock, TX",
    conditionLinks: [{ slug: "dizziness-and-vertigo", label: "Dizziness & vertigo" }],
  },
  "pain-management": {
    title: "Pain Management PT in Round Rock, TX | Peak Kinetics",
    description:
      "Physical therapy for chronic pain in Round Rock, TX — back, neck, headache, and tendon pain care at Peak Kinetics. Book online or call 737-368-2653.",
    h1: "Pain Management Physical Therapy in Round Rock, TX",
    conditionLinks: [
      { slug: "back-pain", label: "Back pain" },
      { slug: "knee-pain", label: "Knee pain" },
    ],
  },
  "sports-rehabilitation": {
    title: "Sports Rehab in Round Rock, TX | Peak Kinetics",
    description:
      "Sports rehabilitation in Round Rock, TX — ACL recovery, return-to-sport training, and injury rehab at Peak Kinetics. Book an evaluation: 737-368-2653.",
    h1: "Sports Rehabilitation in Round Rock, TX",
    conditionLinks: [{ slug: "knee-pain", label: "Knee pain" }],
  },
  "geriatric-care": {
    title: "Geriatric Physical Therapy, Round Rock | Peak Kinetics",
    description:
      "Geriatric physical therapy in Round Rock, TX — balance and fall prevention at home or in clinic. Call Peak Kinetics at 737-368-2653 to book.",
    h1: "Geriatric Physical Therapy in Round Rock, TX",
    conditionLinks: [{ slug: "dizziness-and-vertigo", label: "Dizziness & balance problems" }],
  },
  "wellness-program": {
    title: "Wellness & Injury Prevention, Round Rock | Peak Kinetics",
    description:
      "Wellness physical therapy in Round Rock, TX — movement screening, mobility work, and injury-prevention coaching at Peak Kinetics. Call 737-368-2653.",
    h1: "Wellness Program in Round Rock, TX",
    conditionLinks: [],
  },
  "movement-screening": {
    title: "Movement Screening in Round Rock, TX | Peak Kinetics",
    description:
      "Movement screening in Round Rock, TX — find dysfunction before it becomes injury with a full functional assessment at Peak Kinetics. Call 737-368-2653.",
    h1: "Movement Screening in Round Rock, TX",
    conditionLinks: [],
  },
}

export function serviceMetadata(slug: ServiceSlug): Metadata {
  const seo = SERVICE_SEO[slug]
  const url = `${SITE_URL}/services/${slug}`
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: url },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url,
      type: "website",
      siteName: "Peak Kinetics Physical Therapy",
      locale: "en_US",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "Peak Kinetics Physical Therapy clinic exterior in Round Rock, Texas",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [OG_IMAGE],
    },
  }
}

export interface Crumb {
  name: string
  path: string
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  }
}

/**
 * Per-service MedicalTherapy schema. `towns` comes from Admin-configured
 * settings (mobile.serviceAreas) and feeds search schema only — public
 * copy stays generic. Pass an empty list to omit areaServed entirely.
 */
export function serviceJsonLd(slug: ServiceSlug, towns: string[] = []) {
  const service = SERVICES.find((s) => s.slug === slug)!
  const seo = SERVICE_SEO[slug]
  return {
    "@context": "https://schema.org",
    "@type": "MedicalTherapy",
    name: service.title,
    description: seo.description,
    url: `${SITE_URL}/services/${slug}`,
    provider: { "@id": `${SITE_URL}/#clinic` },
    ...(towns.length > 0
      ? { areaServed: towns.map((name) => ({ "@type": "City", name })) }
      : {}),
  }
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  }
}

interface ConditionSeo {
  /** Page <title> (≤60 chars; set via title.absolute, no template suffix). */
  title: string
  /** Meta description (≤155 chars): benefit + location + call to action. */
  description: string
}

export const CONDITION_SEO: Record<string, ConditionSeo> = {
  "back-pain": {
    title: "Back Pain PT in Round Rock, TX | Peak Kinetics",
    description:
      "Physical therapy for back pain in Round Rock, TX — evaluation-led care for acute, persistent, and sciatica-type pain. Book at Peak Kinetics: 737-368-2653.",
  },
  "knee-pain": {
    title: "Knee Pain PT in Round Rock, TX | Peak Kinetics",
    description:
      "Physical therapy for knee pain in Round Rock, TX — arthritis, meniscus and ligament injuries, runner's knee, and post-surgical rehab. Call 737-368-2653.",
  },
  "hip-pain": {
    title: "Hip Pain PT in Round Rock, TX | Peak Kinetics",
    description:
      "Physical therapy for hip pain in Round Rock, TX — groin, outer-hip, and buttock pain, plus post-surgical rehab. Book at Peak Kinetics: 737-368-2653.",
  },
  "shoulder-pain": {
    title: "Shoulder Pain PT in Round Rock, TX | Peak Kinetics",
    description:
      "Physical therapy for shoulder pain in Round Rock, TX — rotator cuff, frozen shoulder, and post-surgical rehab. Call Peak Kinetics: 737-368-2653.",
  },
  "neck-pain": {
    title: "Neck Pain PT in Round Rock, TX | Peak Kinetics",
    description:
      "Physical therapy for neck pain in Round Rock, TX — stiffness, neck headaches, and arm tingling. Book at Peak Kinetics: 737-368-2653.",
  },
  "dizziness-and-vertigo": {
    title: "Dizziness & Vertigo PT, Round Rock | Peak Kinetics",
    description:
      "Vestibular therapy for dizziness and vertigo in Round Rock, TX — BPPV repositioning, gaze stabilization, and balance rehab. Call 737-368-2653 to book.",
  },
}

export function conditionMetadata(slug: string, fallbackName: string): Metadata {
  const seo = CONDITION_SEO[slug]
  const url = `${SITE_URL}/conditions/${slug}`
  const title = seo?.title ?? `${fallbackName} PT in Round Rock, TX | Peak Kinetics`
  const description =
    seo?.description ??
    `Physical therapy for ${fallbackName.toLowerCase()} in Round Rock, TX at Peak Kinetics. Book an evaluation — call 737-368-2653.`
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      siteName: "Peak Kinetics Physical Therapy",
      locale: "en_US",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "Peak Kinetics Physical Therapy clinic exterior in Round Rock, Texas",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  }
}

export function conditionJsonLd(slug: string, name: string) {
  const seo = CONDITION_SEO[slug]
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: seo?.title ?? `${name} Physical Therapy in Round Rock, TX`,
    description: seo?.description,
    url: `${SITE_URL}/conditions/${slug}`,
    about: { "@type": "MedicalCondition", name },
    provider: { "@id": `${SITE_URL}/#clinic` },
    areaServed: { "@type": "City", name: "Round Rock" },
  }
}

/** Title overrides where the default headline title would collide. */
export const SERVICE_AREA_TITLES: Record<string, string> = {
  "round-rock": "Round Rock Physical Therapy Clinic | Peak Kinetics",
}

/** Per-city meta descriptions (≤155 chars) for service-area pages. */
export const SERVICE_AREA_DESCRIPTIONS: Record<string, string> = {
  "round-rock":
    "Physical therapy in Round Rock, TX at 2261 Gattis Rd — clinic and home visits for orthopedics, vestibular, and sports rehab. Call 737-368-2653.",
  georgetown:
    "Physical therapy in Georgetown, TX — home visits and our Round Rock clinic for vestibular, orthopedic, and geriatric care. Book: 737-368-2653.",
  pflugerville:
    "Physical therapy in Pflugerville, TX — home visits and our Round Rock clinic for sports rehab and pain care. Call 737-368-2653 to book.",
  "cedar-park":
    "Physical therapy in Cedar Park, TX — home visits and our Round Rock clinic for back, knee, sports, and vertigo care. Call 737-368-2653.",
  austin:
    "Physical therapy in Austin, TX — home visits and our Round Rock clinic for orthopedics, vestibular, and sports rehab. Call 737-368-2653.",
}
