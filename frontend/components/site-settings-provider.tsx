"use client"

import { createContext, useContext, type ReactNode } from "react"
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/site"

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SITE_SETTINGS)

/**
 * Provides site settings to client components. The root layout fetches
 * settings server-side (with static fallback) and passes them in, so
 * client components render the same values the server used.
 */
export function SiteSettingsProvider({
    settings,
    children,
}: {
    settings: SiteSettings
    children: ReactNode
}) {
    return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>
}

export function useSiteSettings(): SiteSettings {
    return useContext(SiteSettingsContext)
}
