import type { Metadata } from "next"
import { breadcrumbJsonLd, serviceJsonLd, serviceMetadata } from "@/lib/seo"
import { SERVICES } from "@/lib/site"
import { jsonLd } from "@/lib/json-ld"

const SERVICE = SERVICES.find((s) => s.slug === "wellness-program")!

export const metadata: Metadata = serviceMetadata("wellness-program")

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLd([
                        serviceJsonLd("wellness-program"),
                        breadcrumbJsonLd([
                            { name: "Home", path: "/" },
                            { name: "Services", path: "/#services" },
                            { name: SERVICE.title, path: "/services/wellness-program" },
                        ]),
                    ]),
                }}
            />
            {children}
        </>
    )
}
