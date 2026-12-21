import type { Metadata } from "next"
import { breadcrumbJsonLd, serviceJsonLd, serviceMetadata } from "@/lib/seo"
import { SERVICES } from "@/lib/site"
import { jsonLd } from "@/lib/json-ld"
import { getSiteSettings } from "@/lib/site-settings-server"

const SERVICE = SERVICES.find((s) => s.slug === "pain-management")!

export const metadata: Metadata = serviceMetadata("pain-management")

export default async function Layout({ children }: { children: React.ReactNode }) {
    const settings = await getSiteSettings()
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLd([
                        serviceJsonLd("pain-management", settings.mobile.enabled ? settings.mobile.serviceAreas : [settings.city]),
                        breadcrumbJsonLd([
                            { name: "Home", path: "/" },
                            { name: "Services", path: "/#services" },
                            { name: SERVICE.title, path: "/services/pain-management" },
                        ]),
                    ]),
                }}
            />
            {children}
        </>
    )
}
