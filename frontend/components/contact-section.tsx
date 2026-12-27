"use client"

import { useCallback, useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, Phone, Mail, Clock, MessageSquare, AlertCircle, Map, Home } from "lucide-react"
import { SuccessToast } from "@/components/ui/success-toast"
import { API_ENDPOINTS } from "@/lib/api-config"
import { Turnstile } from "@/components/turnstile"
import { useSiteSettings } from "./site-settings-provider"
import { addressLines, mapsEmbedUrl, mapsSearchUrl, telHref, visitTypeApiValue, type VisitType } from "@/lib/site"
import { VisitTypeSelector } from "@/components/visit-type-selector"

interface FormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  message: string
}

interface FormErrors {
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
  email?: string
  message?: string
}

export function ContactSection() {
  const settings = useSiteSettings()
  const [visitType, setVisitType] = useState<VisitType>("in-clinic")
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    message: "",
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showError, setShowError] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [turnstileToken, setTurnstileToken] = useState("")
  const handleTurnstile = useCallback((token: string) => setTurnstileToken(token), [])

  const handleGetDirections = () => {
    window.open(mapsSearchUrl(settings), "_blank")
  }

  const handleCallNow = () => {
    window.location.href = telHref(settings)
  }

  const handleSendEmail = () => {
    const subject = encodeURIComponent("Inquiry from Peak Kinetics Website")
    const body = encodeURIComponent("Hello Peak Kinetics team,\n\nI would like to inquire about...")
    window.location.href = `mailto:${settings.email}?subject=${subject}&body=${body}`
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required"
    }

    setErrors(newErrors)
    const firstInvalid = (["email", "message"] as const).find((f) => newErrors[f])
    if (firstInvalid) document.getElementById(`contact-${firstInvalid}`)?.focus()
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSendMessage = async () => {
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const requestData = {
        firstName: formData.firstName.trim() || null,
        lastName: formData.lastName.trim() || null,
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        message: formData.message.trim(),
        visitType: visitTypeApiValue(visitType),
      }

      const response = await fetch(API_ENDPOINTS.messages.create, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(turnstileToken ? { "Cf-Turnstile-Response": turnstileToken } : {}),
        },
        body: JSON.stringify(requestData),
      })

      const result = await response.json()

      if (result.success) {
        setToastMessage(result.message || "Message sent successfully!")
        setShowSuccess(true)

        // Reset form
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          address: "",
          message: "",
        })
      } else {
        setToastMessage(result.error || "Error sending message. Please try again.")
        setShowError(true)
      }
    } catch {
      console.error("Error sending message")
      setToastMessage("Error sending message. Please try again.")
      setShowError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactInfo = [
    {
      icon: MapPin,
      title: "Visit Us",
      details: addressLines(settings),
      action: "Get Directions",
      handler: handleGetDirections,
    },
    {
      icon: Phone,
      title: "Call Us",
      details: [settings.phoneDisplay, `Mon–Fri ${settings.hours.weekday}`],
      action: "Call Now",
      handler: handleCallNow,
    },
    {
      icon: Mail,
      title: "Email Us",
      details: [settings.email, "We respond within 2 hours"],
      action: "Send Email",
      handler: handleSendEmail,
    },
    ...(settings.mobile.enabled
      ? [
          {
            icon: Home,
            title: "Home Visits",
            details: ["Across the greater Round Rock & Austin area", "We bring the table & equipment"],
            action: "How Home Visits Work",
            handler: () => {
              window.location.href = "/mobile-physical-therapy"
            },
          },
        ]
      : []),
  ]

  const hours = [
    { day: "Monday - Friday", time: settings.hours.weekday },
    { day: "Saturday", time: settings.hours.saturday },
    { day: "Sunday", time: settings.hours.sunday },
  ]

  return (
      <>
        {showSuccess && <SuccessToast message={toastMessage} type="success" onClose={() => setShowSuccess(false)} />}
        {showError && <SuccessToast message={toastMessage} type="error" onClose={() => setShowError(false)} />}

        <section id="contact" className="py-24 bg-linear-to-b from-background to-primary/5">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
                Ready to <span className="text-primary">Get Started?</span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
                Take the first step toward a pain-free, active lifestyle. Contact us today to schedule your comprehensive
                evaluation.
              </p>
            </div>

            <div className="space-y-12">
              {/* Quick Contact Cards */}
              <div className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${settings.mobile.enabled ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
                {contactInfo.map((info) => (
                    <Card
                        key={info.title}
                        className="border-0 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col items-center text-center gap-4">
                          <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center">
                            <info.icon className="h-7 w-7 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground mb-2">{info.title}</h3>
                            {info.details.map((detail, index) => (
                                <p key={index} className="text-muted-foreground text-sm mb-1">
                                  {detail}
                                </p>
                            ))}
                            <Button
                                variant="link"
                                className="p-0 h-auto text-primary hover:text-accent text-sm mt-3 font-semibold"
                                onClick={info.handler}
                            >
                              {info.action} →
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                ))}
              </div>

              {/* Form and Map Side by Side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Contact Form */}
                <Card className="border-0 shadow-lg h-fit">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-foreground text-2xl">
                      <MessageSquare className="h-6 w-6 text-primary" />
                      Send Us a Message
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {settings.mobile.enabled && (
                      <div>
                        <span className="text-sm font-medium text-foreground mb-2 block">How would you like to be seen?</span>
                        <VisitTypeSelector value={visitType} onChange={setVisitType} idPrefix="contact-visit" />
                        {visitType === "home-visit" && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            For a home visit, please include your home address below so we can confirm coverage.
                          </p>
                        )}
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-firstName" className="text-sm font-medium text-foreground mb-2 block">First Name</label>
                        <Input
                            placeholder="John"
                            className="bg-background"
                            value={formData.firstName}
                            id="contact-firstName" autoComplete="given-name" onChange={(e) => handleInputChange("firstName", e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-lastName" className="text-sm font-medium text-foreground mb-2 block">Last Name</label>
                        <Input
                            placeholder="Doe"
                            className="bg-background"
                            value={formData.lastName}
                            id="contact-lastName" autoComplete="family-name" onChange={(e) => handleInputChange("lastName", e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="text-sm font-medium text-foreground mb-2 block">Phone</label>
                      <Input
                          type="tel"
                          placeholder={settings.phoneDisplay}
                          className="bg-background"
                          value={formData.phone}
                          id="contact-phone" autoComplete="tel" inputMode="tel" onChange={(e) => handleInputChange("phone", e.target.value)}
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-address" className="text-sm font-medium text-foreground mb-2 block">Address</label>
                      <Input
                          placeholder="123 Main Street, City, State 12345"
                          className="bg-background"
                          value={formData.address}
                          id="contact-address" autoComplete="street-address" onChange={(e) => handleInputChange("address", e.target.value)}
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="text-sm font-medium text-foreground mb-2 block">
                        Email <span className="text-red-600" aria-hidden="true">*</span>
                      </label>
                      <Input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          aria-required="true"
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "contact-email-error" : undefined}
                          placeholder="john.doe@example.com"
                          className={`bg-background ${errors.email ? "border-red-500" : ""}`}
                          value={formData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                      />
                      {errors.email && (
                          <p id="contact-email-error" role="alert" className="flex items-center gap-1 mt-1 text-red-600 text-sm font-medium">
                            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {errors.email}
                          </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="text-sm font-medium text-foreground mb-2 block">
                        Message <span className="text-red-600" aria-hidden="true">*</span>
                      </label>
                      <Textarea
                          id="contact-message"
                          aria-required="true"
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? "contact-message-error" : undefined}
                          placeholder="Tell us about your condition, goals, or any questions you have..."
                          className={`bg-background min-h-[100px] ${errors.message ? "border-red-500" : ""}`}
                          value={formData.message}
                          onChange={(e) => handleInputChange("message", e.target.value)}
                      />
                      {errors.message && (
                          <p id="contact-message-error" role="alert" className="flex items-center gap-1 mt-1 text-red-600 text-sm font-medium">
                            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {errors.message}
                          </p>
                      )}
                    </div>

                    <Turnstile onToken={handleTurnstile} />

                    <Button
                        size="lg"
                        className="modern-button bg-primary hover:bg-accent shadow-lg w-full"
                        onClick={handleSendMessage}
                        disabled={isSubmitting}
                    >
                      <MessageSquare className="mr-2 h-5 w-5" />
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </Button>

                    <p className="text-sm text-muted-foreground text-center">
                      We'll get back to you within 2 hours during business hours.
                    </p>
                  </CardContent>
                </Card>

                {/* Map and Hours */}
                <div className="space-y-6">
                  {/* Map */}
                  <Card className="border-0 shadow-lg overflow-hidden">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-foreground text-lg">
                        <Map className="h-5 w-5 text-primary" />
                        Our Location
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <figure className="relative h-44 overflow-hidden">
                        <Image
                          src="/clinic/clinic-exterior.webp"
                          alt={`${settings.name} storefront at ${settings.streetAddress} — look for Suite 125`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                        />
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-2.5 pt-8 text-sm font-semibold text-white">
                          Look for Suite 125 — {settings.streetAddress}
                        </figcaption>
                      </figure>
                      <figure className="relative h-36 overflow-hidden">
                        <Image
                          src="/clinic/clinic-entrance-waiting.svg"
                          alt="Inside the Suite 125 entrance at Peak Kinetics — waiting chairs and the reception desk where you check in"
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover" unoptimized
                        />
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pb-2.5 pt-8 text-sm font-semibold text-white">
                          Inside Suite 125 — check in at reception when you arrive
                        </figcaption>
                      </figure>
                      <div className="w-full h-80 rounded-b-lg overflow-hidden">
                        <iframe
                            title="Peak Kinetics location on Google Maps"
                            src={mapsEmbedUrl(settings)}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen={true}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="w-full h-full"
                        ></iframe>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Hours */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-2 text-foreground">
                        <Clock className="h-5 w-5 text-primary" />
                        Office Hours
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        {hours.map((schedule) => (
                            <div
                                key={schedule.day}
                                className="flex justify-between items-center pb-3 border-b last:border-0"
                            >
                              <span className="text-muted-foreground text-sm font-medium">{schedule.day}</span>
                              <span className="text-foreground font-semibold text-sm">{schedule.time}</span>
                            </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
  )
}
