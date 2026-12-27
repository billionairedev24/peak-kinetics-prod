/**
 * Single source of truth for clinic facts (name, address, phone, WhatsApp,
 * email, hours). Every component and page reads from here — never hardcode
 * these values elsewhere.
 *
 * DEFAULT_SITE_SETTINGS is the static fallback used whenever the backend
 * settings API is unreachable. At runtime the root layout fetches live
 * settings from GET /api/site-settings (see lib/site-settings-server.ts)
 * and merges them over these defaults, so edits made in Admin → Site
 * Settings appear on the site without a code deploy.
 */

export interface SiteSettings {
    /** Full clinic name, e.g. "Peak Kinetics Physical Therapy" */
    name: string
    /** Short brand name used in titles, e.g. "Peak Kinetics" */
    shortName: string
    tagline: string
    practitionerName: string
    specialties: string[]
    streetAddress: string
    city: string
    region: string
    postalCode: string
    country: string
    /** Human-readable phone, e.g. "737-368-2653" */
    phoneDisplay: string
    /** E.164 phone for tel: links, e.g. "+17373682653" */
    phoneE164: string
    /** WhatsApp number, digits only with country code, e.g. "17373682653" */
    whatsappNumber: string
    email: string
    /**
     * Google "write a review" link (from the Google Business Profile).
     * Empty string until Sam pastes the real URL in Admin → Site Settings;
     * review prompts render nothing while it is empty.
     */
    googleReviewUrl: string
    /** Google Business Profile / Maps listing link. Empty until set in admin. */
    googleBusinessUrl: string
    facebookUrl: string
    instagramUrl: string
    linkedinUrl: string
    xUrl: string
    youtubeUrl: string
    tiktokUrl: string
    bookingUrl: string
    therapistPhotoUrl: string
    announcementEnabled: boolean
    announcementText: string
    heroHeadline: string
    heroSubheadline: string
    therapistBio: string
    seoTitle: string
    seoDescription: string
    insurancePlans: string[]
    hours: {
        /** Display text, e.g. "9:00 AM - 6:00 PM" */
        weekday: string
        saturday: string
        sunday: string
        /** 24h times for schema.org openingHoursSpecification (Mon–Fri) */
        weekdayOpens: string
        weekdayCloses: string
    }
    /**
     * Mobile (home-visit) arm of the clinic. When `enabled` is false the
     * site hides every home-visit section, link, and form option.
     */
    mobile: {
        enabled: boolean
        /**
         * Towns used ONLY for structured data (schema.org areaServed) and
         * the service-area landing pages. Public copy never lists them —
         * coverage is presented generically (see MOBILE_COVERAGE_TEXT).
         * Empty = schema omits areaServed; public copy is unaffected.
         */
        serviceAreas: string[]
        /** Short patient-facing note shown with home-visit content. */
        homeVisitNote: string
    }
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
    name: "Peak Kinetics Physical Therapy",
    shortName: "Peak Kinetics",
    tagline: "Move | Recover | Thrive",
    practitionerName: "Dr. Kayode Ojetola PT, DPT",
    specialties: ["Orthopedics", "Vestibular", "Sports"],
    streetAddress: "2261 Gattis Rd, Suite 125",
    city: "Round Rock",
    region: "TX",
    postalCode: "78664",
    country: "US",
    phoneDisplay: "737-368-2653",
    phoneE164: "+17373682653",
    whatsappNumber: "17373682653",
    email: "info@peakkineticspt.com",
    googleReviewUrl: "",
    googleBusinessUrl: "",
    facebookUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
    xUrl: "",
    youtubeUrl: "",
    tiktokUrl: "",
    bookingUrl: "",
    therapistPhotoUrl: "",
    announcementEnabled: false,
    announcementText: "",
    heroHeadline: "",
    heroSubheadline: "",
    therapistBio: "",
    seoTitle: "",
    seoDescription: "",
    insurancePlans: ["Blue Cross Blue Shield","Aetna","Cigna","UnitedHealthcare","Medicare","Medicaid","Anthem","Tricare","Workers' Compensation","WellCare"],
    hours: {
        weekday: "9:00 AM - 6:00 PM",
        saturday: "By Appointment Only",
        sunday: "Closed",
        weekdayOpens: "09:00",
        weekdayCloses: "18:00",
    },
    mobile: {
        enabled: true,
        // Schema / service-area-page towns only — never shown to patients
        // as a coverage list. Sam manages these in Admin → Site Settings.
        serviceAreas: ["Round Rock", "Georgetown", "Pflugerville", "Cedar Park", "Austin"],
        homeVisitNote:
            "Home visits bring the same evaluation-led care to your door — we bring the treatment table and equipment, you provide a clear, well-lit space.",
    },
}

/** Merge a (possibly partial) settings payload over the defaults. */
export function mergeSiteSettings(partial: Partial<SiteSettings> | null | undefined): SiteSettings {
    if (!partial) return DEFAULT_SITE_SETTINGS
    return {
        ...DEFAULT_SITE_SETTINGS,
        ...partial,
        // Older backends may omit or null these; never let null reach the UI.
        googleReviewUrl: partial.googleReviewUrl ?? DEFAULT_SITE_SETTINGS.googleReviewUrl,
        googleBusinessUrl: partial.googleBusinessUrl ?? DEFAULT_SITE_SETTINGS.googleBusinessUrl,
        facebookUrl: partial.facebookUrl ?? "",
        instagramUrl: partial.instagramUrl ?? "",
        linkedinUrl: partial.linkedinUrl ?? "",
        xUrl: partial.xUrl ?? "",
        youtubeUrl: partial.youtubeUrl ?? "",
        tiktokUrl: partial.tiktokUrl ?? "",
        bookingUrl: partial.bookingUrl ?? "",
        therapistPhotoUrl: partial.therapistPhotoUrl ?? "",
        announcementText: partial.announcementText ?? "",
        heroHeadline: partial.heroHeadline ?? "",
        heroSubheadline: partial.heroSubheadline ?? "",
        therapistBio: partial.therapistBio ?? "",
        seoTitle: partial.seoTitle ?? "",
        seoDescription: partial.seoDescription ?? "",
        announcementEnabled: partial.announcementEnabled ?? false,
        insurancePlans: Array.isArray(partial.insurancePlans) && partial.insurancePlans.length ? partial.insurancePlans : DEFAULT_SITE_SETTINGS.insurancePlans,
        hours: { ...DEFAULT_SITE_SETTINGS.hours, ...(partial.hours ?? {}) },
        mobile: {
            ...DEFAULT_SITE_SETTINGS.mobile,
            ...(partial.mobile ?? {}),
            // An older backend may omit these; never let null/empty reach the UI.
            enabled: partial.mobile?.enabled ?? DEFAULT_SITE_SETTINGS.mobile.enabled,
            // Respect an explicitly emptied list (admin cleared the towns):
            // schema then omits areaServed. Only a missing/null value from
            // an older backend falls back to the defaults.
            serviceAreas: Array.isArray(partial.mobile?.serviceAreas)
                ? partial.mobile.serviceAreas.filter((town) => typeof town === "string" && town.trim() !== "")
                : DEFAULT_SITE_SETTINGS.mobile.serviceAreas,
            homeVisitNote: partial.mobile?.homeVisitNote ?? DEFAULT_SITE_SETTINGS.mobile.homeVisitNote,
        },
    }
}

/** How a patient wants to be seen. Sent with callback/contact messages. */
export type VisitType = "in-clinic" | "home-visit"

export const VISIT_TYPE_LABELS: Record<VisitType, string> = {
    "in-clinic": "In-clinic visit",
    "home-visit": "Home visit",
}

/** Backend enum value for a visit type (messages.visit_type). */
export function visitTypeApiValue(visitType: VisitType): string {
    return visitType === "home-visit" ? "HOME_VISIT" : "IN_CLINIC"
}

/**
 * Generic public wording for mobile coverage. Sam's direction: the site
 * never restricts home visits to a named town list — coverage is
 * confirmed per address. The configured towns (mobile.serviceAreas)
 * feed search schema and service-area pages only.
 */
export const MOBILE_COVERAGE_SHORT = "the greater Round Rock and Austin area"

export const MOBILE_COVERAGE_TEXT =
    "Home visits across the greater Round Rock and Austin area — contact us to confirm coverage at your address."

export function telHref(settings: SiteSettings): string {
    return `tel:${settings.phoneE164}`
}

export function whatsappUrl(settings: SiteSettings, message?: string): string {
    const base = `https://wa.me/${settings.whatsappNumber}`
    return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** ["2261 Gattis Rd, Suite 125", "Round Rock, TX 78664"] */
export function addressLines(settings: SiteSettings): [string, string] {
    return [
        settings.streetAddress,
        `${settings.city}, ${settings.region} ${settings.postalCode}`,
    ]
}

export function fullAddress(settings: SiteSettings): string {
    const [line1, line2] = addressLines(settings)
    return `${line1}, ${line2}`
}

export function mapsSearchUrl(settings: SiteSettings): string {
    return `https://www.google.com/maps/search/${encodeURIComponent(fullAddress(settings))}`
}

export function mapsEmbedUrl(settings: SiteSettings): string {
    return `https://www.google.com/maps?q=${encodeURIComponent(fullAddress(settings))}&output=embed`
}

/**
 * Verified geocode of 2261 Gattis Rd, Suite 125, Round Rock, TX 78664
 * (geocoded Dec 20, 2026). Note: the geocoder names the street
 * "Gattis School Rd"; visible copy keeps the clinic's "Gattis Rd".
 */
export const CLINIC_GEO = { latitude: 30.49571, longitude: -97.65052 } as const

/** schema.org openingHours string, e.g. "Mo-Fr 09:00-18:00". */
export function openingHoursString(settings: SiteSettings): string {
    return `Mo-Fr ${settings.hours.weekdayOpens}-${settings.hours.weekdayCloses}`
}

/** schema.org openingHoursSpecification entries derived from settings. */
export function openingHoursSpecification(settings: SiteSettings) {
    return [
        {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: settings.hours.weekdayOpens,
            closes: settings.hours.weekdayCloses,
        },
    ]
}

/**
 * Legacy SITE export kept for existing consumers (sitemap, robots, service
 * metadata layouts). Derived from the defaults so it can never drift from
 * the settings object.
 */
export const SITE = {
    name: DEFAULT_SITE_SETTINGS.shortName,
    url: "https://peakkineticspt.com",
    twitterHandle: "@peakkineticspt",
    address: {
        street: DEFAULT_SITE_SETTINGS.streetAddress,
        city: DEFAULT_SITE_SETTINGS.city,
        region: DEFAULT_SITE_SETTINGS.region,
        postalCode: DEFAULT_SITE_SETTINGS.postalCode,
        country: DEFAULT_SITE_SETTINGS.country,
    },
    phone: `+1-${DEFAULT_SITE_SETTINGS.phoneDisplay}`,
    email: DEFAULT_SITE_SETTINGS.email,
} as const

export const SERVICES = [
    {
        slug: "orthopedic-therapy",
        title: "Orthopedic Therapy",
        description:
            "Targeted rehabilitation for joint, ligament, and post-surgical recovery — from rotator cuff to ACL to hip replacement.",
        visitAvailability: "both",
        visitAvailabilityNote:
            "Available at our Round Rock clinic and, for many post-surgical and mobility-limited patients, at home. Ask us which setting fits your stage of recovery.",
    },
    {
        slug: "vestibular-therapy",
        title: "Vestibular Therapy",
        description:
            "Specialized rehabilitation for dizziness, vertigo (including BPPV), and balance disorders — gaze-stabilization, habituation, and balance training.",
        visitAvailability: "home-friendly",
        visitAvailabilityNote:
            "Available at our Round Rock clinic and at home — home visits can be especially helpful when dizziness makes traveling difficult.",
    },
    {
        slug: "pain-management",
        title: "Pain Management",
        description:
            "Evidence-based care for chronic pain conditions, headaches, neck and lumbar pain, and tendinopathy.",
        visitAvailability: "both",
        visitAvailabilityNote:
            "Available at our Round Rock clinic and at home. Ask us which setting fits your condition and schedule.",
    },
    {
        slug: "sports-rehabilitation",
        title: "Sports Rehabilitation",
        description:
            "Return-to-sport programs, ACL reconstruction recovery, throwing rehab, and performance optimization for athletes.",
        visitAvailability: "clinic-leaning",
        visitAvailabilityNote:
            "Most return-to-sport testing and training happens at our Round Rock clinic, where the full equipment is. Early-stage rehab can often start at home — ask us what fits your stage.",
    },
    {
        slug: "geriatric-care",
        title: "Geriatric Physical Therapy",
        description:
            "Mobility, balance, and fall-prevention programs designed for older adults — including post-fracture and post-surgical recovery.",
        visitAvailability: "home-friendly",
        visitAvailabilityNote:
            "Available at home and at our Round Rock clinic. Home visits let us work on mobility and fall prevention in the environment where you actually live.",
    },
    {
        slug: "wellness-program",
        title: "Wellness Program",
        description:
            "Preventive care, biomechanics screening, and movement education for active adults who want to stay injury-free.",
        visitAvailability: "both",
        visitAvailabilityNote:
            "Available at our Round Rock clinic and at home. Ask us which setting fits your goals.",
    },
    {
        slug: "movement-screening",
        title: "Movement Screening",
        description:
            "Comprehensive functional movement assessment to identify dysfunction before it becomes injury.",
        visitAvailability: "clinic-leaning",
        visitAvailabilityNote:
            "Screening is usually done at our Round Rock clinic, where we have the space and equipment for a full assessment. Ask us if a home screening is possible for you.",
    },
] as const

export type ServiceSlug = (typeof SERVICES)[number]["slug"]
