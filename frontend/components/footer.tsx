import { MapPin, Phone, Mail, Star, MapPinned } from "lucide-react"
import Link from "next/link"
import { getSiteSettings } from "@/lib/site-settings-server"
import { RatingSummary } from "./rating-summary"
import { SERVICE_AREAS } from "@/lib/service-areas"
import { SERVICES, addressLines, telHref } from "@/lib/site"

export async function Footer() {
  const settings = await getSiteSettings()
  const [addressLine1, addressLine2] = addressLines(settings)
  const quickLinks = [
    { href: "/#services", label: "Services" },
    ...(settings.mobile.enabled ? [{ href: "/mobile-physical-therapy", label: "Mobile Physical Therapy" }] : []),
    { href: "/#conditions", label: "Conditions We Treat" },
    { href: "/#insurance", label: "Insurance" },
    { href: "/#about", label: "About Us" },
    { href: "/#reviews", label: "Patient Reviews" },
    { href: "/prep-guide", label: "First Visit Guide" },
    { href: "/home-vs-clinic-physical-therapy", label: "Home Visit vs Clinic" },
    { href: "/blog", label: "Blog" },
    { href: "/#contact", label: "Contact & Directions" },
  ]

  const services = SERVICES

  const socialLinks = [
    {
      name: "Facebook",
      href: settings.facebookUrl,
      bgColor: "bg-[#1877F2]",
      hoverColor: "hover:bg-[#166fe5]",
      icon: (
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.367-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      name: "Instagram",
      href: settings.instagramUrl,
      bgColor: "bg-gradient-to-r from-[#E4405F] to-[#833AB4]",
      hoverColor: "hover:from-[#d73653] hover:to-[#7530a0]",
      icon: (
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.85.069-3.204 0-3.584-.012-4.849-.07-4.358-.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.689-.073-4.948-.073zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.69.073 4.948.073 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      ),
    },
    {
      name: "LinkedIn",
      href: settings.linkedinUrl,
      bgColor: "bg-[#0A66C2]",
      hoverColor: "hover:bg-[#095bb0]",
      icon: (
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      name: "X",
      href: settings.xUrl,
      bgColor: "bg-[#1273B8]",
      hoverColor: "hover:bg-[#0e5f96]",
      icon: (
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
        </svg>
      ),
    },
    { name: "YouTube", href: settings.youtubeUrl, bgColor: "bg-[#FF0000]", hoverColor: "hover:bg-[#cc0000]", icon: (<svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z"/></svg>) },
    { name: "TikTok", href: settings.tiktokUrl, bgColor: "bg-black", hoverColor: "hover:bg-neutral-800", icon: (<svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3-.05.61-.07.92-.05V9.4a6.33 6.33 0 0 0-1-.05A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>) },
  ].filter((social) => social.href)

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">PK</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">PeakKinetics</h3>
                <p className="text-xs text-muted-foreground">Physical Therapy</p>
              </div>
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed text-pretty">
              Transform your movement, reclaim your life. Expert physical therapy services for all ages with
              personalized care and proven results.
            </p>

            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-11 h-11 ${social.bgColor} ${social.hoverColor} text-white rounded-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110`}
                  aria-label={`Follow us on ${social.name}`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-1">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Our Services</h4>
            <ul className="space-y-1">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              {settings.mobile.enabled && (
                <li>
                  <Link
                    href="/mobile-physical-therapy"
                    className="flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors"
                  >
                    Mobile Physical Therapy
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Service Areas */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Service Areas</h4>
            <ul className="space-y-1">
              {SERVICE_AREAS.map((area) => (
                <li key={area.slug}>
                  <Link
                    href={`/service-areas/${area.slug}`}
                    className="flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors"
                  >
                    Physical Therapy in {area.city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Contact Info</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-muted-foreground">
                  <div>{addressLine1}</div>
                  <div>{addressLine2}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary flex-shrink-0" />
                <a href={telHref(settings)} className="text-muted-foreground hover:text-primary transition-colors">
                  {settings.phoneDisplay}
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary flex-shrink-0" />
                <a href={`mailto:${settings.email}`} className="text-muted-foreground hover:text-primary transition-colors">
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="mt-6">
              <RatingSummary variant="footer" />
            </div>

            {(settings.googleReviewUrl || settings.googleBusinessUrl) && (
              <div className="mt-4 space-y-2">
                {settings.googleReviewUrl && (
                  <a
                    href={settings.googleReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Star className="h-4 w-4 text-primary" aria-hidden="true" />
                    Review us on Google
                  </a>
                )}
                {settings.googleBusinessUrl && (
                  <a
                    href={settings.googleBusinessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <MapPinned className="h-4 w-4 text-primary" aria-hidden="true" />
                    Find us on Google
                  </a>
                )}
              </div>
            )}

            {/* Hours */}
            <div className="mt-6">
              <h5 className="font-medium text-foreground mb-2">Hours</h5>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>Mon-Fri: {settings.hours.weekday}</div>
                <div>Sat: {settings.hours.saturday}</div>
                <div>Sun: {settings.hours.sunday}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} Peak Kinetics Physical Therapy. All rights reserved.
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/privacy-policy" className="flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms-of-service" className="flex items-center min-h-11 text-muted-foreground hover:text-primary transition-colors">
                Terms of Service
              </Link>
              <Link href="/admin" className="flex items-center min-h-11 font-semibold text-muted-foreground hover:text-primary transition-colors">
                Admin
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
