"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle, X, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSiteSettings } from "./site-settings-provider"
import { SERVICES, whatsappUrl } from "@/lib/site"
import { SERVICE_AREAS } from "@/lib/service-areas"
import { CONDITIONS } from "@/lib/conditions"

/**
 * Page-contextual WhatsApp greeting: on a service page the prefilled
 * message names that service; on a service-area page it names the city.
 * Returns null on pages without a specific context.
 */
function contextualGreeting(pathname: string | null): string | null {
  if (!pathname) return null
  if (pathname.startsWith("/mobile-physical-therapy")) {
    return "Hi Peak Kinetics, I'd like to ask about a home visit for physical therapy."
  }
  if (pathname.startsWith("/prep-guide")) {
    return "Hi Peak Kinetics, I have a question about preparing for my visit."
  }
  const serviceMatch = pathname.match(/^\/services\/([^/]+)/)
  if (serviceMatch) {
    const service = SERVICES.find((s) => s.slug === serviceMatch[1])
    if (service) return `Hi Peak Kinetics, I'd like to ask about ${service.title}.`
  }
  const conditionMatch = pathname.match(/^\/conditions\/([^/]+)/)
  if (conditionMatch) {
    const condition = CONDITIONS.find((c) => c.slug === conditionMatch[1])
    if (condition) return `Hi Peak Kinetics, I'd like to ask about care for ${condition.name.toLowerCase()}.`
  }
  const areaMatch = pathname.match(/^\/service-areas\/([^/]+)/)
  if (areaMatch) {
    const area = SERVICE_AREAS.find((a) => a.slug === areaMatch[1])
    if (area) return `Hi Peak Kinetics, I'm in ${area.city} and I'd like to ask about physical therapy.`
  }
  return null
}

export function WhatsAppChat() {
  const settings = useSiteSettings()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState("")

  const greeting = contextualGreeting(pathname)

  const predefinedMessages = [
    ...(greeting ? [greeting] : []),
    "Hi Peak Kinetics, I'd like to schedule an appointment.",
    ...(settings.mobile.enabled
      ? ["Hi Peak Kinetics, I'd like to ask about a home visit."]
      : []),
    "What are your hours?",
    "Do you accept my insurance?",
    "I have a question about treatment.",
  ]

  const handleSendMessage = (msg?: string) => {
    const messageToSend = msg || message
    if (!messageToSend.trim()) return

    window.open(whatsappUrl(settings, messageToSend), "_blank")
    setMessage("")
    setIsOpen(false)
  }

  return (
    <>
      {/* WhatsApp Chat Widget */}
      <div className="fixed bottom-24 right-6 z-50 md:bottom-6">
        {isOpen && (
          <div className="mb-4 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-scale-in">
            {/* Header */}
            <div className="bg-[#075E54] text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white text-[#075E54] rounded-full flex items-center justify-center">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">PeakKinetics Support</h3>
                  <p className="text-xs text-white">Typically replies instantly</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white hover:text-slate-200 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="p-4 bg-gray-50 max-h-80 overflow-y-auto">
              {/* Welcome Message */}
              <div className="mb-4">
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <p className="text-sm text-gray-700">
                    Hi! 👋{" "}
                    {greeting
                      ? "Tap the first option to start a WhatsApp chat about this page, or type your own message."
                      : "How can we help you today? Choose a quick option below or type your message."}
                  </p>
                </div>
              </div>

              {/* Quick Reply Buttons */}
              <div className="space-y-2 mb-4">
                {predefinedMessages.map((msg, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(msg)}
                    className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-sm"
                  >
                    {msg}
                  </button>
                ))}
              </div>

              {/* Custom Message Input */}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 p-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#128C4B] focus:border-transparent"
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <Button
                  onClick={() => handleSendMessage()}
                  size="sm"
                  className="bg-[#128C4B] hover:bg-[#075E54] text-white px-3"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-gray-100 text-center">
              <p className="text-xs text-gray-600">Powered by WhatsApp Business</p>
            </div>
          </div>
        )}

        {/* Floating Action Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 bg-[#128C4B] hover:bg-[#075E54] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center group"
          aria-label="Open WhatsApp Chat"
        >
          {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6 group-hover:animate-pulse" />}
        </button>

        {/* Notification Badge */}
        {!isOpen && (
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
            1
          </div>
        )}
      </div>
    </>
  )
}
