"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectItem,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { toastManager } from "@/components/ui/toast"
import { HugeiconsIcon } from "@hugeicons/react"
import { Camera01Icon } from "@hugeicons/core-free-icons"

const TOTAL_STEPS = 4

const INDUSTRIES = [
  { value: "tech", label: "Technology" },
  { value: "retail", label: "Retail & E-commerce" },
  { value: "food", label: "Food & Beverage" },
  { value: "fashion", label: "Fashion & Apparel" },
  { value: "beauty", label: "Beauty & Cosmetics" },
  { value: "gaming", label: "Gaming" },
  { value: "sports", label: "Sports & Fitness" },
  { value: "health", label: "Health & Wellness" },
  { value: "finance", label: "Finance" },
  { value: "entertainment", label: "Entertainment & Media" },
  { value: "education", label: "Education" },
  { value: "travel", label: "Travel & Hospitality" },
  { value: "real_estate", label: "Real Estate" },
  { value: "automotive", label: "Automotive" },
  { value: "other", label: "Other" },
]

const COMPANY_SIZES = [
  { value: "micro", label: "Micro", range: "1–10" },
  { value: "small", label: "Small", range: "11–50" },
  { value: "medium", label: "Medium", range: "51–200" },
  { value: "large", label: "Large", range: "201–1K" },
  { value: "enterprise", label: "Enterprise", range: "1K+" },
]

const NICHES = [
  { value: "gaming", label: "Gaming" },
  { value: "fashion", label: "Fashion" },
  { value: "beauty", label: "Beauty" },
  { value: "tech", label: "Technology" },
  { value: "food", label: "Food" },
  { value: "travel", label: "Travel" },
  { value: "fitness", label: "Fitness" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "sports", label: "Sports" },
  { value: "music", label: "Music" },
  { value: "education", label: "Education" },
  { value: "finance", label: "Finance" },
  { value: "comedy", label: "Comedy" },
  { value: "art", label: "Art & Design" },
  { value: "other", label: "Other" },
]

const BUDGET_RANGES = [
  { value: "starter", label: "Starter", description: "Under $1,000 / month" },
  { value: "growth", label: "Growth", description: "$1,000 – $5,000 / month" },
  { value: "scale", label: "Scale", description: "$5,000 – $20,000 / month" },
  { value: "pro", label: "Pro", description: "$20,000 – $100,000 / month" },
  { value: "enterprise", label: "Enterprise", description: "$100,000+ / month" },
]

const STEP_META = [
  { title: "Your company", subtitle: "Add your logo and company name." },
  { title: "About your business", subtitle: "Help creators understand who you are." },
  { title: "Target creators", subtitle: "Which content niches interest you most?" },
  { title: "Campaign budget", subtitle: "What is your typical monthly creator spend?" },
]

type FormData = {
  companyName: string
  website: string
  logoId: string
  industry: string
  companySize: string
  targetNiches: string[]
  budgetRange: string
}

// ── Step bubbles ─────────────────────────────────────────────────────────────

function StepBubbles({ step }: { step: number }) {
  return (
    <div className="flex justify-center gap-1.5 pb-4 pt-6">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "size-2 rounded-full transition-all duration-300",
            i <= step ? "bg-purple-400" : "bg-border",
            i < step && "scale-90 opacity-60",
          )}
        />
      ))}
    </div>
  )
}

// ── Logo upload ───────────────────────────────────────────────────────────────

function LogoUpload({
  preview,
  onUpload,
}: {
  preview: string | null
  onUpload: (fileId: string, previewUrl: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      const res = await fetch("/api/storage/upload", { method: "POST", body: fd })
      if (res.ok) {
        const { fileId, previewUrl } = await res.json()
        onUpload(fileId, previewUrl)
      } else {
        toastManager.add({ type: "error", title: "Upload failed", description: "Please try a different image." })
      }
    } finally {
      setUploading(false)
      e.target.value = ""
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative flex size-24 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/20 transition-colors hover:border-purple-400/50 hover:bg-purple-400/5"
      >
        {preview ? (
          <img src={preview} alt="Logo" className="size-full object-contain p-1" />
        ) : uploading ? (
          <Spinner className="size-5 text-muted-foreground" />
        ) : (
          <HugeiconsIcon icon={Camera01Icon} className="size-7 text-muted-foreground/40" strokeWidth={1.5} />
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="sr-only"
        onChange={handleChange}
      />
      <p className="text-xs text-muted-foreground">
        {preview ? "Click to change logo" : "Upload company logo"}
      </p>
    </div>
  )
}

// ── Steps ─────────────────────────────────────────────────────────────────────

function StepIdentity({
  form,
  onChange,
  logoPreview,
  onLogoUpload,
}: {
  form: FormData
  onChange: (key: keyof FormData, value: string) => void
  logoPreview: string | null
  onLogoUpload: (fileId: string, url: string) => void
}) {
  return (
    <div className="flex flex-col items-center gap-5">
      <LogoUpload preview={logoPreview} onUpload={onLogoUpload} />
      <div className="flex w-full flex-col gap-3">
        <Field>
          <FieldLabel className="text-sm text-muted-foreground">Company Name</FieldLabel>
          <Input
            value={form.companyName}
            onChange={(e) => onChange("companyName", e.target.value)}
            placeholder="Acme Corp"
            nativeInput
            className="rounded-xl"
          />
        </Field>
        <Field>
          <FieldLabel className="text-sm text-muted-foreground">
            Website{" "}
            <span className="text-xs font-normal text-muted-foreground/60">(optional)</span>
          </FieldLabel>
          <Input
            value={form.website}
            onChange={(e) => onChange("website", e.target.value)}
            placeholder="https://example.com"
            type="url"
            nativeInput
            className="rounded-xl"
          />
        </Field>
      </div>
    </div>
  )
}

function StepAbout({
  form,
  onChange,
}: {
  form: FormData
  onChange: (key: keyof FormData, value: string) => void
}) {
  return (
    <div className="flex flex-col gap-5">
      <Field>
        <FieldLabel className="text-sm text-muted-foreground">Industry</FieldLabel>
        <Select
          value={form.industry}
          onValueChange={(v) => v !== null && onChange("industry", v)}
        >
          <SelectTrigger size="lg" className="rounded-xl min-h-12 text-base !bg-transparent dark:!bg-transparent cursor-pointer">
            <SelectValue placeholder="Select your industry" />
          </SelectTrigger>
          <SelectPopup>
            {INDUSTRIES.map((i) => (
              <SelectItem key={i.value} value={i.value}>
                {i.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </Field>

      <Field>
        <FieldLabel className="text-sm text-muted-foreground">Company Size</FieldLabel>
        <div className="grid grid-cols-5 gap-2">
          {COMPANY_SIZES.map((s) => {
            const active = form.companySize === s.value
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => onChange("companySize", s.value)}
                className={cn(
                  "cursor-pointer rounded-xl border p-3 text-center",
                  active
                    ? "border-purple-500/40 bg-purple-500/10 text-purple-300"
                    : "border-border bg-card text-foreground/70",
                )}
              >
                <div className="text-xs font-bold">{s.range}</div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">{s.label}</div>
              </button>
            )
          })}
        </div>
      </Field>
    </div>
  )
}

function StepNiches({
  selected,
  onToggle,
}: {
  selected: string[]
  onToggle: (value: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {NICHES.map((niche) => {
        const active = selected.includes(niche.value)
        return (
          <button
            key={niche.value}
            type="button"
            onClick={() => onToggle(niche.value)}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-2 text-sm font-medium",
              active
                ? "border-purple-500/40 bg-purple-500/10 text-purple-400"
                : "border-border bg-card text-foreground/60",
            )}
          >
            {niche.label}
          </button>
        )
      })}
    </div>
  )
}

function StepBudget({
  selected,
  onSelect,
}: {
  selected: string
  onSelect: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      {BUDGET_RANGES.map((b) => {
        const active = selected === b.value
        return (
          <button
            key={b.value}
            type="button"
            onClick={() => onSelect(b.value)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left",
              active ? "border-purple-500/40 bg-purple-500/10" : "border-border bg-card",
            )}
          >
            <div
              className={cn(
                "size-4 shrink-0 rounded-full border-2 transition-colors",
                active ? "border-purple-400 bg-purple-400" : "border-muted-foreground/40",
              )}
            />
            <div>
              <span className={cn("text-sm font-semibold", active ? "text-purple-300" : "text-foreground")}>
                {b.label}
              </span>
              <span className="ml-2 text-xs text-muted-foreground">{b.description}</span>
            </div>
          </button>
        )
      })}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CompanyOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>({
    companyName: "",
    website: "",
    logoId: "",
    industry: "",
    companySize: "",
    targetNiches: [],
    budgetRange: "",
  })

  function setField(key: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleLogoUpload(fileId: string, previewUrl: string) {
    setLogoPreview(previewUrl)
    setField("logoId", fileId)
  }

  function toggleNiche(value: string) {
    setForm((prev) => ({
      ...prev,
      targetNiches: prev.targetNiches.includes(value)
        ? prev.targetNiches.filter((n) => n !== value)
        : [...prev.targetNiches, value],
    }))
  }

  async function handleNext() {
    if (step === 0 && !form.companyName.trim()) {
      toastManager.add({ type: "error", title: "Company name required", description: "Please enter your company name to continue." })
      return
    }

    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/onboarding/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        toastManager.add({ type: "error", title: "Something went wrong", description: (json as { error?: string }).error ?? "Please try again." })
        return
      }
      router.push(`/auth/${(json as { userId?: string }).userId}/dashboard`)
    } finally {
      setSubmitting(false)
    }
  }

  const stepContentRef = useRef<HTMLDivElement>(null)
  const prevHeightRef = useRef<number | null>(null)

  useLayoutEffect(() => {
    const el = stepContentRef.current
    if (!el) return

    const newHeight = el.scrollHeight
    const oldHeight = prevHeightRef.current
    prevHeightRef.current = newHeight

    if (oldHeight === null || Math.abs(oldHeight - newHeight) < 2) return
    if (typeof window !== "undefined" && window.innerWidth < 640) return

    el.style.transition = "none"
    el.style.height = `${oldHeight}px`
    el.style.overflow = "hidden"
    void el.offsetHeight

    el.style.transition = "height 320ms cubic-bezier(0.4,0,0.2,1)"
    el.style.height = `${newHeight}px`

    const done = () => {
      el.style.height = ""
      el.style.overflow = ""
      el.style.transition = ""
    }
    el.addEventListener("transitionend", done, { once: true })
    return () => el.removeEventListener("transitionend", done)
  }, [step])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex flex-1 flex-col sm:items-center sm:justify-center sm:p-6">
        <div
          className={cn(
            "flex flex-1 flex-col bg-card",
            "sm:flex-none sm:w-full sm:max-w-[460px] sm:rounded-2xl sm:border sm:shadow-lg",
          )}
        >
          <StepBubbles step={step} />

          <div className="flex flex-1 flex-col px-6 pt-2 pb-8 min-h-0 gap-5">
            {/* Step header */}
            <div className="text-center">
              <h2 className="text-xl font-semibold tracking-tight">{STEP_META[step].title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{STEP_META[step].subtitle}</p>
            </div>

            {/* Step content */}
            <div ref={stepContentRef} className="overflow-y-auto py-1">
              <div key={step} className="animate-in fade-in-0 duration-200">
                {step === 0 && (
                  <StepIdentity
                    form={form}
                    onChange={setField}
                    logoPreview={logoPreview}
                    onLogoUpload={handleLogoUpload}
                  />
                )}
                {step === 1 && <StepAbout form={form} onChange={setField} />}
                {step === 2 && (
                  <StepNiches selected={form.targetNiches} onToggle={toggleNiche} />
                )}
                {step === 3 && (
                  <StepBudget
                    selected={form.budgetRange}
                    onSelect={(v) => setField("budgetRange", v)}
                  />
                )}
              </div>
            </div>

            {/* Navigation */}
            <div className="mt-auto flex gap-3 pt-4">
              {step > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setStep((s) => s - 1)}
                  disabled={submitting}
                  className="flex-1"
                >
                  Back
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={submitting}
                className="flex-1"
              >
                {submitting ? (
                  <><Spinner className="mr-2 size-4" />Saving…</>
                ) : step === TOTAL_STEPS - 1 ? (
                  "Get Started"
                ) : (
                  "Continue"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
