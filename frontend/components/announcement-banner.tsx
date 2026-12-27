import { getSiteSettings } from "@/lib/site-settings-server"

/** Admin-configured announcement bar; renders nothing unless enabled with text. */
export async function AnnouncementBanner() {
  const settings = await getSiteSettings()
  if (!settings.announcementEnabled || !settings.announcementText) return null
  return (
    <div className="bg-primary text-primary-foreground text-center text-sm font-medium px-4 py-2" role="status">
      {settings.announcementText}
    </div>
  )
}
