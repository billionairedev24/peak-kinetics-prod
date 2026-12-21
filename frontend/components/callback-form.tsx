"use client"

import { useCallback, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertCircle, CheckCircle2, PhoneCall } from "lucide-react"
import { API_ENDPOINTS } from "@/lib/api-config"
import { Turnstile } from "@/components/turnstile"
import { VisitTypeSelector } from "@/components/visit-type-selector"
import { useSiteSettings } from "@/components/site-settings-provider"
import { VISIT_TYPE_LABELS, visitTypeApiValue, type VisitType } from "@/lib/site"

/**
 * "Request a callback" fallback for visitors who would rather not book
 * online. Submits through the same POST /api/messages endpoint (and the
 * same Turnstile anti-spam check) as the contact section, so requests
 * land in Admin → Messages as a normal thread.
 *
 * The messages endpoint requires an email and a 10+ character message,
 * and only accepts phone numbers in E.164 format — the form collects an
 * email, composes the callback details into the message body, and
 * normalizes a 10-digit US number to +1… before sending.
 */

const PREFERRED_TIMES = [
  "Weekday morning (9 AM – 12 PM)",
  "Weekday afternoon (12 PM – 6 PM)",
  "Saturday (by appointment)",
  "Any time during clinic hours",
] as const

interface CallbackFormProps {
  /** Context named in the message, e.g. "Vestibular Therapy" or "Georgetown". */
  contextLabel?: string
  /** Preselected visit type, e.g. from the homepage path chooser. */
  defaultVisitType?: VisitType
}

interface FieldErrors {
  name?: string
  phone?: string
  email?: string
}

function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "")
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`
  if (raw.trim().startsWith("+") && digits.length >= 7 && digits.length <= 15) return `+${digits}`
  return null
}

export function CallbackForm({ contextLabel, defaultVisitType = "in-clinic" }: CallbackFormProps) {
  const settings = useSiteSettings()
  const mobileEnabled = settings.mobile.enabled
  const [visitType, setVisitType] = useState<VisitType>(mobileEnabled ? defaultVisitType : "in-clinic")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [preferredTime, setPreferredTime] = useState<string>(PREFERRED_TIMES[3])
  const [note, setNote] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [turnstileToken, setTurnstileToken] = useState("")
  const handleTurnstile = useCallback((token: string) => setTurnstileToken(token), [])

  const validate = (): string | null => {
    const newErrors: FieldErrors = {}
    if (!name.trim()) newErrors.name = "Please tell us your name"
    const e164 = normalizePhone(phone)
    if (!phone.trim()) newErrors.phone = "A phone number is needed for a callback"
    else if (!e164) newErrors.phone = "Please enter a valid phone number"
    if (!email.trim()) newErrors.email = "Email is required so we can confirm your request"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) newErrors.email = "Please enter a valid email address"
    setErrors(newErrors)
    const firstInvalid = (["name", "phone", "email"] as const).find((f) => newErrors[f])
    if (firstInvalid) {
      document.getElementById(`callback-${firstInvalid}`)?.focus()
      return null
    }
    return e164
  }

  const handleSubmit = async () => {
    const e164 = validate()
    if (!e164) return

    const [firstName, ...rest] = name.trim().split(/\s+/)
    const message = [
      `Callback request from the website${contextLabel ? ` (${contextLabel})` : ""}.`,
      `Visit preference: ${VISIT_TYPE_LABELS[visitType]}.`,
      `Preferred time: ${preferredTime}.`,
      note.trim() ? `Note: ${note.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" ")

    setIsSubmitting(true)
    setSubmitError("")
    try {
      const response = await fetch(API_ENDPOINTS.messages.create, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(turnstileToken ? { "Cf-Turnstile-Response": turnstileToken } : {}),
        },
        body: JSON.stringify({
          firstName: firstName || null,
          lastName: rest.join(" ") || null,
          email: email.trim(),
          phone: e164,
          address: null,
          message,
          visitType: visitTypeApiValue(visitType),
        }),
      })
      const result = await response.json().catch(() => null)
      if (result?.success) {
        setSubmitted(true)
      } else {
        setSubmitError(result?.message || result?.error || "Something went wrong. Please call us instead.")
      }
    } catch {
      setSubmitError("Something went wrong. Please call us instead.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl bg-primary/5 border border-primary/20 p-5 text-left">
        <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold text-foreground">Callback requested — thank you, {name.trim().split(/\s+/)[0]}.</p>
          <p className="text-sm text-muted-foreground mt-1">
            We will call {phone} during your preferred time ({preferredTime.toLowerCase()}). A confirmation
            also goes to {email}.
          </p>
        </div>
      </div>
    )
  }

  const fieldError = (field: string, message?: string) =>
    message ? (
      <p id={`callback-${field}-error`} role="alert" className="flex items-center gap-1 mt-1 text-red-600 text-sm font-medium">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        {message}
      </p>
    ) : null

  return (
    <div className="text-left space-y-4">
      {mobileEnabled && (
        <div>
          <Label className="mb-2 block">How would you like to be seen?</Label>
          <VisitTypeSelector value={visitType} onChange={setVisitType} idPrefix="callback-visit" />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="callback-name" className="mb-2 block">
            Your name <span className="text-red-600" aria-hidden="true">*</span>
          </Label>
          <Input
            id="callback-name"
            autoComplete="name"
            aria-required="true"
            placeholder="Jane Smith"
            value={name}
            onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((prev) => ({ ...prev, name: undefined })) }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "callback-name-error" : undefined}
            className={errors.name ? "border-red-500" : ""}
          />
          {fieldError("name", errors.name)}
        </div>
        <div>
          <Label htmlFor="callback-phone" className="mb-2 block">
            Phone for the callback <span className="text-red-600" aria-hidden="true">*</span>
          </Label>
          <Input
            id="callback-phone"
            type="tel"
            autoComplete="tel"
            aria-required="true"
            inputMode="tel"
            placeholder="(737) 555-0123"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined })) }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "callback-phone-error" : undefined}
            className={errors.phone ? "border-red-500" : ""}
          />
          {fieldError("phone", errors.phone)}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="callback-email" className="mb-2 block">
            Email <span className="text-red-600" aria-hidden="true">*</span>
          </Label>
          <Input
            id="callback-email"
            type="email"
            autoComplete="email"
            aria-required="true"
            inputMode="email"
            placeholder="jane@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((prev) => ({ ...prev, email: undefined })) }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "callback-email-error" : undefined}
            className={errors.email ? "border-red-500" : ""}
          />
          {fieldError("email", errors.email)}
        </div>
        <div>
          <Label htmlFor="callback-time" className="mb-2 block">
            Preferred time
          </Label>
          <Select value={preferredTime} onValueChange={setPreferredTime}>
            <SelectTrigger id="callback-time" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PREFERRED_TIMES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="callback-note" className="mb-2 block">
          Anything we should know? <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Textarea
          id="callback-note"
          placeholder="e.g. Dizziness when I stand up, started last month…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="min-h-[80px]"
        />
      </div>

      <Turnstile onToken={handleTurnstile} />

      {submitError && (
        <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {submitError}
        </div>
      )}

      <Button size="lg" className="w-full" onClick={handleSubmit} disabled={isSubmitting}>
        <PhoneCall className="mr-2 h-5 w-5" aria-hidden="true" />
        {isSubmitting ? "Sending…" : "Request My Callback"}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        We only use these details to return your call and confirm by email.
      </p>
    </div>
  )
}
