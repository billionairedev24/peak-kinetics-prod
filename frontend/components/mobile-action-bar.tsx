"use client"

import { Button } from "@/components/ui/button"
import { Calendar, Phone } from "lucide-react"
import { useScheduling } from "./scheduling-context"
import { useSiteSettings } from "./site-settings-provider"
import { telHref } from "@/lib/site"

/**
 * Sticky call/book bar for small screens. Rendered with a spacer so page
 * content is never hidden behind it.
 */
export function MobileActionBar() {
  const settings = useSiteSettings()
  const { open: openScheduling } = useScheduling()

  return (
    <>
      <div className="h-20 md:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden bg-background/95 backdrop-blur border-t shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-2 gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <a
            href={telHref(settings)}
            aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}
            className="block"
          >
            <Button variant="outline" className="w-full h-12 text-base">
              <Phone className="mr-2 h-5 w-5" aria-hidden="true" />
              Call
            </Button>
          </a>
          <Button className="w-full h-12 text-base" onClick={openScheduling}>
            <Calendar className="mr-2 h-5 w-5" aria-hidden="true" />
            Book Online
          </Button>
        </div>
      </div>
    </>
  )
}
