"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader2, Save, Settings as SettingsIcon } from "lucide-react"
import { toast } from "sonner"
import { API_ENDPOINTS } from "@/lib/api-config"
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/lib/site"

interface SettingsForm {
    name: string
    shortName: string
    tagline: string
    practitionerName: string
    specialties: string
    streetAddress: string
    city: string
    region: string
    postalCode: string
    country: string
    phoneDisplay: string
    phoneE164: string
    whatsappNumber: string
    email: string
    googleReviewUrl: string
    googleBusinessUrl: string
    hoursWeekday: string
    hoursSaturday: string
    hoursSunday: string
    hoursWeekdayOpens: string
    hoursWeekdayCloses: string
    mobileEnabled: boolean
    mobileServiceAreas: string
    mobileHomeVisitNote: string
    facebookUrl: string
    instagramUrl: string
    linkedinUrl: string
    xUrl: string
    youtubeUrl: string
    tiktokUrl: string
    bookingUrl: string
    therapistPhotoUrl: string
    announcementText: string
    heroHeadline: string
    heroSubheadline: string
    therapistBio: string
    seoTitle: string
    seoDescription: string
    announcementEnabled: boolean
    insurancePlans: string
}

function toForm(settings: SiteSettings): SettingsForm {
    return {
        name: settings.name,
        shortName: settings.shortName,
        tagline: settings.tagline,
        practitionerName: settings.practitionerName,
        specialties: settings.specialties.join(", "),
        streetAddress: settings.streetAddress,
        city: settings.city,
        region: settings.region,
        postalCode: settings.postalCode,
        country: settings.country,
        phoneDisplay: settings.phoneDisplay,
        phoneE164: settings.phoneE164,
        whatsappNumber: settings.whatsappNumber,
        email: settings.email,
        googleReviewUrl: settings.googleReviewUrl ?? "",
        googleBusinessUrl: settings.googleBusinessUrl ?? "",
        hoursWeekday: settings.hours.weekday,
        hoursSaturday: settings.hours.saturday,
        hoursSunday: settings.hours.sunday,
        hoursWeekdayOpens: settings.hours.weekdayOpens,
        hoursWeekdayCloses: settings.hours.weekdayCloses,
        mobileEnabled: settings.mobile?.enabled ?? true,
        mobileServiceAreas: (settings.mobile?.serviceAreas ?? []).join(", "),
        mobileHomeVisitNote: settings.mobile?.homeVisitNote ?? "",
        facebookUrl: settings.facebookUrl ?? "",
        instagramUrl: settings.instagramUrl ?? "",
        linkedinUrl: settings.linkedinUrl ?? "",
        xUrl: settings.xUrl ?? "",
        youtubeUrl: settings.youtubeUrl ?? "",
        tiktokUrl: settings.tiktokUrl ?? "",
        bookingUrl: settings.bookingUrl ?? "",
        therapistPhotoUrl: settings.therapistPhotoUrl ?? "",
        announcementText: settings.announcementText ?? "",
        heroHeadline: settings.heroHeadline ?? "",
        heroSubheadline: settings.heroSubheadline ?? "",
        therapistBio: settings.therapistBio ?? "",
        seoTitle: settings.seoTitle ?? "",
        seoDescription: settings.seoDescription ?? "",
        announcementEnabled: settings.announcementEnabled ?? false,
        insurancePlans: (settings.insurancePlans ?? []).join(", "),
    }
}

export default function AdminSiteSettingsPage() {
    const [form, setForm] = useState<SettingsForm>(() => toForm(DEFAULT_SITE_SETTINGS))
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        setIsLoading(true)
        try {
            const response = await fetch(API_ENDPOINTS.siteSettings.get, {
                credentials: "include",
            })
            if (response.ok) {
                const payload = await response.json()
                const data = (payload?.data ?? payload) as SiteSettings
                setForm(toForm({ ...DEFAULT_SITE_SETTINGS, ...data }))
            } else {
                toast.error("Failed to load site settings — showing current defaults")
            }
        } catch (error) {
            console.error("Failed to fetch site settings:", error)
            toast.error("Failed to load site settings — showing current defaults")
        } finally {
            setIsLoading(false)
        }
    }

    const update = (field: keyof SettingsForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }))

    const handleSave = async () => {
        if (!form.name.trim() || !form.streetAddress.trim() || !form.phoneE164.trim() || !form.email.trim()) {
            toast.error("Name, street address, phone (E.164), and email are required")
            return
        }

        setIsSaving(true)
        try {
            const response = await fetch(API_ENDPOINTS.siteSettings.update, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    ...form,
                    specialties: form.specialties
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    mobileServiceAreas: form.mobileServiceAreas
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    insurancePlans: form.insurancePlans
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                }),
            })

            if (response.ok) {
                const payload = await response.json()
                const data = (payload?.data ?? payload) as SiteSettings
                setForm(toForm({ ...DEFAULT_SITE_SETTINGS, ...data }))
                toast.success("Site settings saved — the website now uses these values")
            } else {
                const payload = await response.json().catch(() => null)
                toast.error(payload?.message || "Failed to save site settings")
            }
        } catch (error) {
            console.error("Failed to save site settings:", error)
            toast.error("Failed to save site settings")
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-10 w-64" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <SettingsIcon className="h-6 w-6" />
                        Site Settings
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Clinic facts shown across the website — address, phone, WhatsApp, email, hours, and
                        the mobile home-visit service. Changes go live within a few minutes, no deploy needed.
                    </p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Settings
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Clinic Identity</CardTitle>
                    <CardDescription>Name, tagline, practitioner, and specialties used in page copy and search listings.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Clinic Name</Label>
                        <Input id="name" value={form.name} onChange={update("name")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="shortName">Short Name</Label>
                        <Input id="shortName" value={form.shortName} onChange={update("shortName")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tagline">Tagline</Label>
                        <Input id="tagline" value={form.tagline} onChange={update("tagline")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="practitionerName">Practitioner</Label>
                        <Input id="practitionerName" value={form.practitionerName} onChange={update("practitionerName")} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="specialties">Specialties (comma-separated)</Label>
                        <Input id="specialties" value={form.specialties} onChange={update("specialties")} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Address</CardTitle>
                    <CardDescription>Shown in the contact section, footer, map, and search listings.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="streetAddress">Street Address (include suite)</Label>
                        <Input id="streetAddress" value={form.streetAddress} onChange={update("streetAddress")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input id="city" value={form.city} onChange={update("city")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="region">State / Region</Label>
                        <Input id="region" value={form.region} onChange={update("region")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="postalCode">ZIP / Postal Code</Label>
                        <Input id="postalCode" value={form.postalCode} onChange={update("postalCode")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="country">Country (ISO code)</Label>
                        <Input id="country" value={form.country} onChange={update("country")} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Contact Channels</CardTitle>
                    <CardDescription>Phone, WhatsApp, and email used by every call, chat, and mail link on the site.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="phoneDisplay">Phone (display)</Label>
                        <Input id="phoneDisplay" value={form.phoneDisplay} onChange={update("phoneDisplay")} placeholder="737-368-2653" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phoneE164">Phone (E.164 for tel: links)</Label>
                        <Input id="phoneE164" value={form.phoneE164} onChange={update("phoneE164")} placeholder="+17373682653" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="whatsappNumber">WhatsApp Number (digits with country code)</Label>
                        <Input id="whatsappNumber" value={form.whatsappNumber} onChange={update("whatsappNumber")} placeholder="17373682653" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={form.email} onChange={update("email")} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Google Links</CardTitle>
                    <CardDescription>
                        Optional. Paste the links from your Google Business Profile — the site shows
                        &quot;Review us on Google&quot; and &quot;Find us on Google&quot; only while these are filled in.
                        Leave blank to hide them.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="googleReviewUrl">Google Review Link (write-a-review URL)</Label>
                        <Input id="googleReviewUrl" type="url" value={form.googleReviewUrl} onChange={update("googleReviewUrl")} placeholder="https://g.page/r/…/review" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="googleBusinessUrl">Google Business Profile / Maps Link</Label>
                        <Input id="googleBusinessUrl" type="url" value={form.googleBusinessUrl} onChange={update("googleBusinessUrl")} placeholder="https://maps.google.com/…" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Clinic Hours</CardTitle>
                    <CardDescription>Display text for the site, plus 24-hour open/close times for search listings (Mon–Fri).</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="hoursWeekday">Monday – Friday</Label>
                        <Input id="hoursWeekday" value={form.hoursWeekday} onChange={update("hoursWeekday")} placeholder="9:00 AM - 6:00 PM" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="hoursSaturday">Saturday</Label>
                        <Input id="hoursSaturday" value={form.hoursSaturday} onChange={update("hoursSaturday")} placeholder="By Appointment Only" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="hoursSunday">Sunday</Label>
                        <Input id="hoursSunday" value={form.hoursSunday} onChange={update("hoursSunday")} placeholder="Closed" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="hoursWeekdayOpens">Opens (24h)</Label>
                            <Input id="hoursWeekdayOpens" value={form.hoursWeekdayOpens} onChange={update("hoursWeekdayOpens")} placeholder="09:00" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="hoursWeekdayCloses">Closes (24h)</Label>
                            <Input id="hoursWeekdayCloses" value={form.hoursWeekdayCloses} onChange={update("hoursWeekdayCloses")} placeholder="18:00" />
                        </div>
                    </div>
                </CardContent>
            </Card>


            <Card>
                <CardHeader>
                    <CardTitle>Mobile Physical Therapy (Home Visits)</CardTitle>
                    <CardDescription>
                        The mobile arm of the clinic. When enabled, the website shows home-visit pages,
                        sections, and booking options. Public copy stays generic — "home visits across
                        the greater Round Rock and Austin area, contact us to confirm coverage at your
                        address" — so patients are never shown a restrictive town list. Turn it off to
                        hide all home-visit content.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="flex items-center gap-3">
                        <Checkbox
                            id="mobileEnabled"
                            checked={form.mobileEnabled}
                            onCheckedChange={(checked) =>
                                setForm((prev) => ({ ...prev, mobileEnabled: checked === true }))
                            }
                        />
                        <Label htmlFor="mobileEnabled">Home visits are offered</Label>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="mobileServiceAreas">Search &amp; service-area towns (comma-separated)</Label>
                        <Input
                            id="mobileServiceAreas"
                            value={form.mobileServiceAreas}
                            onChange={update("mobileServiceAreas")}
                            placeholder="Round Rock, Georgetown, Pflugerville, Cedar Park, Austin"
                        />
                        <p className="text-sm text-muted-foreground">
                            These towns drive search structured data (areaServed) and the service-area
                            landing pages only — they are not shown to patients as a coverage list, and
                            public copy stays generic. Leave empty to omit areaServed from schema; the
                            website copy is unaffected either way.
                        </p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="mobileHomeVisitNote">Home-visit note (shown to patients)</Label>
                        <Textarea
                            id="mobileHomeVisitNote"
                            value={form.mobileHomeVisitNote}
                            onChange={(e) => setForm((prev) => ({ ...prev, mobileHomeVisitNote: e.target.value }))}
                            placeholder="Home visits bring the same evaluation-led care to your door…"
                        />
                    </div>
                </CardContent>
            </Card>


            <Card>
                <CardHeader>
                    <CardTitle>Social Media</CardTitle>
                    <CardDescription>Profile links shown as icons in the footer and listed in search structured data. Leave a field empty to hide that network — only paste real, confirmed profile URLs.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="facebookUrl">Facebook URL</Label>
                        <Input id="facebookUrl" value={form.facebookUrl} onChange={update("facebookUrl")} placeholder="https://… (leave empty to hide)" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="instagramUrl">Instagram URL</Label>
                        <Input id="instagramUrl" value={form.instagramUrl} onChange={update("instagramUrl")} placeholder="https://… (leave empty to hide)" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                        <Input id="linkedinUrl" value={form.linkedinUrl} onChange={update("linkedinUrl")} placeholder="https://… (leave empty to hide)" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="xUrl">X (Twitter) URL</Label>
                        <Input id="xUrl" value={form.xUrl} onChange={update("xUrl")} placeholder="https://… (leave empty to hide)" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="youtubeUrl">YouTube URL</Label>
                        <Input id="youtubeUrl" value={form.youtubeUrl} onChange={update("youtubeUrl")} placeholder="https://… (leave empty to hide)" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tiktokUrl">TikTok URL</Label>
                        <Input id="tiktokUrl" value={form.tiktokUrl} onChange={update("tiktokUrl")} placeholder="https://… (leave empty to hide)" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Booking &amp; Announcement</CardTitle>
                    <CardDescription>Online scheduler link used by every Book Online button (empty = current Prompt EMR scheduler), plus an optional announcement bar at the top of every page.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="bookingUrl">Online booking / scheduler URL</Label>
                        <Input id="bookingUrl" value={form.bookingUrl} onChange={update("bookingUrl")} placeholder="https://…" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="announcementText">Announcement text</Label>
                        <Input id="announcementText" value={form.announcementText} onChange={update("announcementText")} placeholder="e.g. Now accepting new patients in Round Rock" />
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="announcementEnabled" checked={form.announcementEnabled} onCheckedChange={(v) => setForm((prev) => ({ ...prev, announcementEnabled: v === true }))} />
                        <Label htmlFor="announcementEnabled">Show announcement bar</Label>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Homepage Hero &amp; Therapist Profile</CardTitle>
                    <CardDescription>Optional overrides — leave empty to keep the current built-in copy and photo.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="heroHeadline">Hero headline</Label>
                        <Input id="heroHeadline" value={form.heroHeadline} onChange={update("heroHeadline")} placeholder="Move Better. Recover Stronger." />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="heroSubheadline">Hero sub-headline</Label>
                        <Input id="heroSubheadline" value={form.heroSubheadline} onChange={update("heroSubheadline")} placeholder="" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="therapistPhotoUrl">Therapist photo URL</Label>
                        <Input id="therapistPhotoUrl" value={form.therapistPhotoUrl} onChange={update("therapistPhotoUrl")} placeholder="https://…" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="therapistBio">Therapist bio</Label>
                        <Textarea id="therapistBio" value={form.therapistBio} onChange={(e) => setForm((prev) => ({ ...prev, therapistBio: e.target.value }))} placeholder="Leave empty for the current bio text" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Insurance &amp; Search (SEO)</CardTitle>
                    <CardDescription>Accepted plans shown in the insurance checker (comma-separated), and optional homepage search title/description overrides.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="insurancePlans">Accepted insurance plans (comma-separated)</Label>
                        <Textarea id="insurancePlans" value={form.insurancePlans} onChange={(e) => setForm((prev) => ({ ...prev, insurancePlans: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="seoTitle">Homepage SEO title</Label>
                        <Input id="seoTitle" value={form.seoTitle} onChange={update("seoTitle")} placeholder="" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="seoDescription">Homepage SEO description</Label>
                        <Input id="seoDescription" value={form.seoDescription} onChange={update("seoDescription")} placeholder="" />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Settings
                </Button>
            </div>
        </div>
    )
}
