"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X, Calendar, Phone, ChevronDown, Activity, Heart, Target, Zap, Ear, MapPin, Clock, Home } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { SchedulingIframeModal } from "./scheduling-iframe-modal"
import { useScheduling } from "./scheduling-context"
import { useSiteSettings } from "./site-settings-provider"
import { addressLines, telHref } from "@/lib/site"
import Link from "next/link"

const SERVICES_LIST = [
  { name: "Orthopedic Therapy", detail: "Joint, injury & post-surgery rehab", href: "/services/orthopedic-therapy", icon: Heart },
  { name: "Vestibular Therapy", detail: "Dizziness, vertigo & balance", href: "/services/vestibular-therapy", icon: Ear },
  { name: "Sports Rehabilitation", detail: "Return-to-sport programs", href: "/services/sports-rehabilitation", icon: Activity },
  { name: "Pain Management", detail: "Back, neck & chronic pain", href: "/services/pain-management", icon: Target },
  { name: "Geriatric Physical Therapy", detail: "Mobility & fall prevention", href: "/services/geriatric-care", icon: Heart },
  { name: "Movement Screening", detail: "Find dysfunction before injury", href: "/services/movement-screening", icon: Zap },
  { name: "Wellness Program", detail: "Stay strong & injury-free", href: "/services/wellness-program", icon: Activity },
]

const CONDITION_LINKS = [
  { name: "Back Pain", href: "/conditions/back-pain" },
  { name: "Knee Pain", href: "/conditions/knee-pain" },
  { name: "Dizziness & Vertigo", href: "/conditions/dizziness-and-vertigo" },
]

export function Header() {
  const settings = useSiteSettings()
  const servicesList = [
    ...SERVICES_LIST,
    ...(settings.mobile.enabled
      ? [{ name: "Mobile Physical Therapy", detail: "Home visits — we come to you", href: "/mobile-physical-therapy", icon: Home }]
      : []),
  ]
  const [addressLine1, addressLine2] = addressLines(settings)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isServicesOpen, setIsServicesOpen] = useState(false)
  const [isConditionsOpen, setIsConditionsOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true)
  const servicesRef = useRef<HTMLDivElement>(null)
  const conditionsRef = useRef<HTMLDivElement>(null)
  const { isOpen: isSchedulingOpen, open: openScheduling, close: closeScheduling } = useScheduling()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close desktop dropdowns on Escape or when focus/click leaves them.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsServicesOpen(false)
        setIsConditionsOpen(false)
        setIsMenuOpen(false)
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) setIsServicesOpen(false)
      if (conditionsRef.current && !conditionsRef.current.contains(e.target as Node)) setIsConditionsOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [])

  const navLinkClass =
    "flex items-center gap-1.5 min-h-11 px-2 text-[15px] font-bold text-[#1a1a1a] hover:text-[#2b59e1] transition-colors rounded-lg"

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full",
          isScrolled
            ? "bg-white border-b border-slate-200 shadow-sm"
            : "bg-white border-b border-transparent"
        )}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="grid grid-cols-[auto_1fr_auto] items-center gap-4 h-20" aria-label="Main">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-4 group min-h-11" aria-label="Peak Kinetics Physical Therapy — home">
              <div className="w-11 h-11 bg-[#2b59e1] rounded-xl flex items-center justify-center shadow-[0_4px_12px_rgba(43,89,225,0.25)] group-hover:scale-105 transition-transform duration-300">
                <span className="text-white font-bold text-xl tracking-tight" aria-hidden="true">PK</span>
              </div>
              <div className="flex flex-col">
                <p className="text-[17px] font-bold text-[#1a1a1a] tracking-tight leading-none mb-1">Peak Kinetics</p>
                <p className="text-[11px] font-medium text-[#555] leading-none">Physical Therapy · Round Rock</p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-4 xl:gap-6 justify-center min-w-0">
              {/* Services dropdown */}
              <div ref={servicesRef} className="relative" onMouseEnter={() => setIsServicesOpen(true)} onMouseLeave={() => setIsServicesOpen(false)}>
                <button
                  type="button"
                  className={navLinkClass}
                  aria-expanded={isServicesOpen}
                  aria-haspopup="true"
                  onClick={() => setIsServicesOpen((v) => !v)}
                >
                  Services
                  <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isServicesOpen && "rotate-180")} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {isServicesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-80 bg-white border border-[#eee] rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] p-3 grid gap-1 z-[60]"
                    >
                      {servicesList.map((service) => (
                        <Link
                          key={service.name}
                          href={service.href}
                          onClick={() => setIsServicesOpen(false)}
                          className="group/item flex items-center gap-3.5 p-3 min-h-11 rounded-xl hover:bg-[#2b59e1]/5 transition-all"
                        >
                          <div className="w-9 h-9 shrink-0 rounded-lg bg-[#2b59e1]/5 flex items-center justify-center group-hover/item:bg-[#2b59e1] transition-colors">
                            <service.icon className="w-4 h-4 text-[#2b59e1] group-hover/item:text-white" aria-hidden="true" />
                          </div>
                          <span>
                            <span className="block text-[14px] font-bold text-[#333] group-hover/item:text-[#2b59e1] leading-tight">{service.name}</span>
                            <span className="block text-[12px] text-[#666] leading-tight mt-0.5">{service.detail}</span>
                          </span>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Conditions dropdown */}
              <div ref={conditionsRef} className="relative" onMouseEnter={() => setIsConditionsOpen(true)} onMouseLeave={() => setIsConditionsOpen(false)}>
                <button
                  type="button"
                  className={navLinkClass}
                  aria-expanded={isConditionsOpen}
                  aria-haspopup="true"
                  onClick={() => setIsConditionsOpen((v) => !v)}
                >
                  Conditions
                  <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isConditionsOpen && "rotate-180")} aria-hidden="true" />
                </button>
                <AnimatePresence>
                  {isConditionsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-64 bg-white border border-[#eee] rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] p-3 grid gap-1 z-[60]"
                    >
                      {CONDITION_LINKS.map((condition) => (
                        <Link
                          key={condition.href}
                          href={condition.href}
                          onClick={() => setIsConditionsOpen(false)}
                          className="flex items-center min-h-11 px-3 rounded-xl text-[14px] font-bold text-[#333] hover:bg-[#2b59e1]/5 hover:text-[#2b59e1] transition-all"
                        >
                          {condition.name}
                        </Link>
                      ))}
                      <Link
                        href="/#conditions"
                        onClick={() => setIsConditionsOpen(false)}
                        className="flex items-center min-h-11 px-3 rounded-xl text-[14px] font-bold text-[#2b59e1] hover:bg-[#2b59e1]/5 transition-all"
                      >
                        All conditions →
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link href="/#insurance" className={navLinkClass}>Insurance</Link>
              <Link href="/#about" className={navLinkClass}>About</Link>
              <Link href="/blog" className={navLinkClass}>Blog</Link>
              <Link href="/#contact" className={navLinkClass}>Contact</Link>
            </div>

            {/* Right Actions */}
            <div className="flex items-center justify-end gap-2 md:gap-3">
              <Link
                href="/admin"
                className="hidden md:flex items-center min-h-11 px-3 rounded-xl text-[14px] font-bold text-[#555] hover:text-[#2b59e1] hover:bg-[#2b59e1]/5 transition-colors"
              >
                Admin
              </Link>
              <a
                href={telHref(settings)}
                className="hidden md:flex items-center gap-2.5 mr-1 group min-h-11 rounded-xl px-2"
                aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}
              >
                <div className="w-10 h-10 rounded-full bg-[#2b59e1]/5 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#2b59e1]" aria-hidden="true" />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-[15px] font-bold text-[#1a1a1a] group-hover:text-[#2b59e1] transition-colors">
                    {settings.phoneDisplay}
                  </span>
                  <span className="text-[11px] font-semibold text-[#555] tracking-wide uppercase mt-1">
                    Mon–Fri {settings.hours.weekday}
                  </span>
                </div>
              </a>

              <Button
                onClick={() => openScheduling()}
                className="rounded-xl px-3 sm:px-5 h-12 text-[14px] sm:text-[15px] font-bold bg-[#2b59e1] hover:bg-[#1e48c7] text-white shadow-[0_4px_12px_rgba(43,89,225,0.18)] transition-all flex items-center gap-2 whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Book Online</span>
              </Button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden w-12 h-12 flex items-center justify-center rounded-xl bg-[#f5f5f5] text-[#1a1a1a] hover:bg-[#2b59e1]/10 hover:text-[#2b59e1] transition-all shrink-0"
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 bg-background lg:hidden flex flex-col pt-24 overflow-y-auto"
          >
            <div className="px-6 pb-10 flex flex-col">
              <button
                type="button"
                onClick={() => setMobileServicesOpen((v) => !v)}
                aria-expanded={mobileServicesOpen}
                className="flex items-center justify-between min-h-14 py-3 text-2xl font-black text-foreground"
              >
                Services
                <ChevronDown className={cn("w-6 h-6 transition-transform", mobileServicesOpen && "rotate-180")} aria-hidden="true" />
              </button>
              {mobileServicesOpen && (
                <ul className="pl-2 pb-2 space-y-1">
                  {servicesList.map((service) => (
                    <li key={service.href}>
                      <Link
                        href={service.href}
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 min-h-12 px-3 py-2 rounded-xl text-[17px] font-bold text-foreground hover:bg-primary/5 hover:text-primary"
                      >
                        <service.icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        {service.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <p className="min-h-14 py-3 text-2xl font-black text-foreground flex items-center">Conditions</p>
              <ul className="pl-2 pb-2 space-y-1 -mt-3">
                {CONDITION_LINKS.map((condition) => (
                  <li key={condition.href}>
                    <Link
                      href={condition.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center min-h-12 px-3 py-2 rounded-xl text-[17px] font-bold text-foreground hover:bg-primary/5 hover:text-primary"
                    >
                      {condition.name}
                    </Link>
                  </li>
                ))}
              </ul>

              {[
                { href: "/#insurance", label: "Insurance" },
                { href: "/#about", label: "About Us" },
                { href: "/prep-guide", label: "First Visit Guide" },
                { href: "/blog", label: "Blog" },
                { href: "/#contact", label: "Contact & Directions" },
                { href: "/admin", label: "Admin" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center min-h-14 py-3 text-2xl font-black text-foreground hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              <div className="mt-8 rounded-2xl bg-muted/60 p-5 space-y-3">
                <a href={telHref(settings)} className="flex items-center gap-3 min-h-11" aria-label={`Call ${settings.name} at ${settings.phoneDisplay}`}>
                  <Phone className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <span className="text-lg font-black text-foreground">{settings.phoneDisplay}</span>
                </a>
                <p className="flex items-start gap-3 text-[15px] text-muted-foreground">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{addressLine1}<br />{addressLine2}</span>
                </p>
                <p className="flex items-start gap-3 text-[15px] text-muted-foreground">
                  <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Mon–Fri {settings.hours.weekday} · Sat {settings.hours.saturday}</span>
                </p>
              </div>

              <Button
                onClick={() => { openScheduling(); setIsMenuOpen(false); }}
                className="w-full h-16 mt-6 text-xl font-black rounded-3xl bg-primary shadow-2xl shadow-primary/30"
              >
                Book Online
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SchedulingIframeModal isOpen={isSchedulingOpen} onClose={closeScheduling} />
    </>
  )
}
