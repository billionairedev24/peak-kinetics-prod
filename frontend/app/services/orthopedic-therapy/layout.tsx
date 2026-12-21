import type { Metadata } from "next"
import { breadcrumbJsonLd, serviceJsonLd, serviceMetadata } from "@/lib/seo"
import { SERVICES } from "@/lib/site"
import { jsonLd } from "@/lib/json-ld"
import { getSiteSettings } from "@/lib/site-settings-server"

const SERVICE = SERVICES.find((s) => s.slug === "orthopedic-therapy")!

export const metadata: Metadata = serviceMetadata("orthopedic-therapy")

export default async function Layout({ children }: { children: React.ReactNode }) {
    const settings = await getSiteSettings()
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLd([
                        serviceJsonLd("orthopedic-therapy", settings.mobile.enabled ? settings.mobile.serviceAreas : [settings.city]),
                        breadcrumbJsonLd([
                            { name: "Home", path: "/" },
                            { name: "Services", path: "/#services" },
                            { name: SERVICE.title, path: "/services/orthopedic-therapy" },
                        ]),
                    ]),
                }}
            />
            {children}
        </>
    )
}
