"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
    Home,
    Dog,
    Maximize,
    Lightbulb,
    Thermometer,
    UserCheck,
    ClipboardCheck,
    Sparkles,
    Armchair,
    Building2,
    Clock,
    MapPin
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useSiteSettings } from "@/components/site-settings-provider"
import { addressLines, mapsSearchUrl } from "@/lib/site"

const PREP_ITEMS = [
    {
        id: "space",
        icon: Maximize,
        title: "Clear 6'x6' Area",
        description: "Please clear a small space for the treatment table and movement assessment.",
    },
    {
        id: "pets",
        icon: Dog,
        title: "Secure Pets",
        description: "For focus and safety, please keep pets in a separate room during the session.",
    },
    {
        id: "clothing",
        icon: UserCheck,
        title: "Loose Clothing",
        description: "Wear athletic wear or loose clothing that allows access to the area being treated.",
    },
    {
        id: "lighting",
        icon: Lightbulb,
        title: "Well-Lit Room",
        description: "Ensure the treatment area is well-lit for a proper physical assessment.",
    },
    {
        id: "temp",
        icon: Thermometer,
        title: "Comfortable Temp",
        description: "Keep the room at a comfortable temperature for physical activity.",
    },
    {
        id: "chair",
        icon: Armchair,
        title: "A Sturdy Chair",
        description: "If you have a firm chair without wheels, keep it nearby — we use it for sit-to-stand and balance work.",
    },
    {
        id: "consent",
        icon: ClipboardCheck,
        title: "Paperwork Ready",
        description: "Have your insurance card, photo ID, and any surgical instructions or imaging reports handy for your first visit.",
    }
]

export function HomeVisitPrep() {
    const settings = useSiteSettings()
    const [clinicLine1, clinicLine2] = addressLines(settings)
    const [checkedItems, setCheckedItems] = useState<string[]>([])

    const toggleItem = (id: string) => {
        setCheckedItems(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        )
    }

    const progress = (checkedItems.length / PREP_ITEMS.length) * 100

    return (
        <div className="py-20 bg-muted/30">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto space-y-12">
                    {/* Header */}
                    <div className="text-center space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold uppercase tracking-wider">
                            <Home className="w-4 h-4" />
                            Patient Preparation
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight">
                            Ready for your <span className="text-primary underline decoration-primary/20">Home Session?</span>
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Follow this checklist to get your home ready for a successful physical therapy visit.
                            Coming to our clinic instead? Your in-clinic prep is just below.
                        </p>
                    </div>

                    <Card className="border-primary/20 shadow-2xl overflow-hidden bg-card rounded-[2.5rem]">
                        <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <CardTitle className="text-2xl font-black">Visit Readiness</CardTitle>
                                    <CardDescription className="text-base font-medium">Complete these steps before the therapist arrives.</CardDescription>
                                </div>
                                <div className="hidden sm:block text-right">
                                    <p className="text-2xl font-black text-primary">{Math.round(progress)}%</p>
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Complete</p>
                                </div>
                            </div>
                            <div className="h-2 w-full bg-primary/10 rounded-full mt-6 overflow-hidden">
                                <motion.div
                                    className="h-full bg-primary"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                />
                            </div>
                        </CardHeader>
                        <CardContent className="p-8 md:p-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {PREP_ITEMS.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        className={`flex items-start gap-4 p-6 rounded-3xl border-2 transition-all cursor-pointer ${checkedItems.includes(item.id)
                                                ? "bg-primary/5 border-primary/30 shadow-lg shadow-primary/5"
                                                : "bg-white border-slate-200 hover:border-primary/10 hover:bg-white"
                                            }`}
                                        onClick={() => toggleItem(item.id)}
                                        whileHover={{ y: -5 }}
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors ${checkedItems.includes(item.id) ? "bg-primary text-white" : "bg-muted text-primary"
                                            }`}>
                                            <item.icon className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-1 flex-grow">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-lg font-black leading-none cursor-pointer">{item.title}</Label>
                                                <Checkbox
                                                    checked={checkedItems.includes(item.id)}
                                                    onCheckedChange={() => toggleItem(item.id)}
                                                />
                                            </div>
                                            <p className="text-sm text-muted-foreground leading-relaxed italic">
                                                {item.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {progress === 100 && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="mt-12 p-8 bg-primary rounded-[2rem] text-white text-center shadow-2xl shadow-primary/40 flex flex-col items-center gap-4"
                                >
                                    <div className="w-16 h-16 rounded-full bg-white text-primary flex items-center justify-center">
                                        <Sparkles className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-2xl font-black">You&apos;re All Set!</h3>
                                    <p className="text-white max-w-md mx-auto">
                                        Your space is perfect. Our therapist will see you at your scheduled time.
                                        Have your hydration ready and we&apos;ll handle the rest!
                                    </p>
                                </motion.div>
                            )}
                        </CardContent>
                    </Card>

                {/* In-clinic prep */}
                <Card className="border-primary/20 shadow-2xl overflow-hidden bg-card rounded-[2.5rem]">
                    <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
                        <CardTitle className="text-2xl font-black flex items-center gap-2">
                            <Building2 className="w-6 h-6 text-primary" />
                            Coming to the Clinic Instead?
                        </CardTitle>
                        <CardDescription className="text-base font-medium">
                            Here is how to prepare for an in-clinic visit at {clinicLine1}, {clinicLine2}.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 md:p-12">
                        <figure className="relative mb-8 h-44 sm:h-52 overflow-hidden rounded-3xl">
                            <Image
                                src="/clinic/reception-desk.svg"
                                alt="Reception desk with spine and knee models where you will check in when you arrive for your in-clinic visit"
                                fill
                                sizes="(max-width: 1024px) 100vw, 1024px"
                                className="object-cover" unoptimized
                            />
                            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-3 pt-10 text-sm font-semibold text-white">
                                Check in at reception when you arrive — we will take it from there.
                            </figcaption>
                        </figure>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {[
                                {
                                    icon: Clock,
                                    title: "Arrive a Few Minutes Early",
                                    description: `Plan to arrive about 10 minutes before your appointment so we can complete any remaining paperwork without cutting into your session. Clinic hours: Mon–Fri ${settings.hours.weekday}, Sat ${settings.hours.saturday.toLowerCase()}.`,
                                },
                                {
                                    icon: ClipboardCheck,
                                    title: "Bring Your Paperwork",
                                    description: "Bring your insurance card and photo ID, plus any surgical instructions, referrals, or imaging reports you have.",
                                },
                                {
                                    icon: UserCheck,
                                    title: "Wear Movement-Friendly Clothing",
                                    description: "Athletic wear or loose clothing that allows access to the area being treated, and supportive shoes you can move in.",
                                },
                                {
                                    icon: MapPin,
                                    title: "Finding Us",
                                    description: `We are at ${clinicLine1}, ${clinicLine2}. Use the directions link below, or call ${settings.phoneDisplay} if you need help finding the suite.`,
                                },
                            ].map((item) => (
                                <div key={item.title} className="flex items-start gap-4 p-6 rounded-3xl border-2 bg-white border-slate-200">
                                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-muted text-primary">
                                        <item.icon className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-lg font-black leading-none">{item.title}</p>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex flex-wrap gap-4">
                            <Button asChild>
                                <a href={mapsSearchUrl(settings)} target="_blank" rel="noopener noreferrer">
                                    Get Directions
                                </a>
                            </Button>
                            {settings.mobile.enabled && (
                                <Button asChild variant="outline">
                                    <Link href="/mobile-physical-therapy">Prefer a Home Visit?</Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
                </div>
            </div>
        </div>
    )
}
