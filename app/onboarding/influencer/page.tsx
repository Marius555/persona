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
import {
  Camera01Icon,
  InstagramIcon,
  TiktokIcon,
  YoutubeIcon,
  NewTwitterIcon,
  TwitchIcon,
  GridIcon,
  GameController01Icon,
  HangerIcon,
  BrushIcon,
  SmartPhone01Icon,
  RestaurantIcon,
  Airplane01Icon,
  Dumbbell01Icon,
  HeartAddIcon,
  Basketball01Icon,
  MusicNote01Icon,
  Mortarboard01Icon,
  Dollar01Icon,
  LaughingIcon,
  PaintBrush01Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons"

const TOTAL_STEPS = 5
const FRAME = 160

const PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: InstagramIcon },
  { id: "tiktok", label: "TikTok", icon: TiktokIcon },
  { id: "youtube", label: "YouTube", icon: YoutubeIcon },
  { id: "twitter", label: "Twitter / X", icon: NewTwitterIcon },
  { id: "twitch", label: "Twitch", icon: TwitchIcon },
  { id: "other", label: "Other", icon: GridIcon },
]

const NICHES = [
  { value: "gaming", label: "Gaming", icon: GameController01Icon },
  { value: "fashion", label: "Fashion", icon: HangerIcon },
  { value: "beauty", label: "Beauty", icon: BrushIcon },
  { value: "tech", label: "Tech", icon: SmartPhone01Icon },
  { value: "food", label: "Food", icon: RestaurantIcon },
  { value: "travel", label: "Travel", icon: Airplane01Icon },
  { value: "fitness", label: "Fitness", icon: Dumbbell01Icon },
  { value: "lifestyle", label: "Lifestyle", icon: HeartAddIcon },
  { value: "sports", label: "Sports", icon: Basketball01Icon },
  { value: "music", label: "Music", icon: MusicNote01Icon },
  { value: "education", label: "Education", icon: Mortarboard01Icon },
  { value: "finance", label: "Finance", icon: Dollar01Icon },
  { value: "comedy", label: "Comedy", icon: LaughingIcon },
  { value: "art", label: "Art", icon: PaintBrush01Icon },
  { value: "other", label: "Other", icon: GridIcon },
]

const AUDIENCE_SIZES = [
  { value: "nano", label: "Nano", range: "Under 1K", description: "Niche & local reach" },
  { value: "micro", label: "Micro", range: "1K – 10K", description: "Growing community" },
  { value: "mid", label: "Mid-tier", range: "10K – 100K", description: "Established presence" },
  { value: "macro", label: "Macro", range: "100K – 1M", description: "Mass appeal" },
  { value: "mega", label: "Mega", range: "1M+", description: "Celebrity reach" },
]

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany",
  "France", "Spain", "Italy", "Netherlands", "Brazil", "Mexico",
  "Argentina", "Colombia", "Japan", "South Korea", "India", "China",
  "Indonesia", "Nigeria", "South Africa", "Kenya", "Egypt",
  "Saudi Arabia", "United Arab Emirates", "Turkey", "Russia", "Poland",
  "Sweden", "Norway", "Singapore", "Malaysia", "Thailand", "Philippines",
  "New Zealand", "Pakistan", "Bangladesh", "Other",
]

const STEP_META = [
  { title: "Add your photo", subtitle: "Choose a photo and drag to center on your face." },
  { title: "What's your name?", subtitle: "This is how brands will find you." },
  { title: "Where do you create?", subtitle: "Select all platforms where you post content." },
  { title: "What do you make?", subtitle: "Pick your main content category." },
  { title: "Your reach", subtitle: "Help brands find the right match for their campaign." },
]

type FormData = {
  displayName: string
  avatarId: string
  platforms: string[]
  niche: string
  audienceSize: string
  country: string
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function clampVal(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

async function cropImageToBlob(
  file: File,
  offset: { x: number; y: number },
): Promise<Blob> {
  const OUTPUT = 400
  const scale = OUTPUT / FRAME
  const url = URL.createObjectURL(file)
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const ratio = Math.max(OUTPUT / img.naturalWidth, OUTPUT / img.naturalHeight)
      const w = img.naturalWidth * ratio
      const h = img.naturalHeight * ratio
      const canvas = document.createElement("canvas")
      canvas.width = OUTPUT
      canvas.height = OUTPUT
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(img, (OUTPUT - w) / 2 + offset.x * scale, (OUTPUT - h) / 2 + offset.y * scale, w, h)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/jpeg", 0.92)
    }
    img.onerror = reject
    img.src = url
  })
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

// ── Photo crop widget ─────────────────────────────────────────────────────────

function PhotoCrop({
  src,
  onOffsetChange,
}: {
  src: string
  onOffsetChange: (o: { x: number; y: number }) => void
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [imgNat, setImgNat] = useState({ w: FRAME, h: FRAME })
  const isDragging = useRef(false)
  const dragRef = useRef({ sx: 0, sy: 0, ox: 0, oy: 0 })

  const ratio = Math.max(FRAME / imgNat.w, FRAME / imgNat.h)
  const displayW = imgNat.w * ratio
  const displayH = imgNat.h * ratio
  const maxX = Math.max(0, (displayW - FRAME) / 2)
  const maxY = Math.max(0, (displayH - FRAME) / 2)

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    isDragging.current = true
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y }
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging.current) return
    const nx = clampVal(dragRef.current.ox + (e.clientX - dragRef.current.sx), -maxX, maxX)
    const ny = clampVal(dragRef.current.oy + (e.clientY - dragRef.current.sy), -maxY, maxY)
    const newOffset = { x: nx, y: ny }
    setOffset(newOffset)
    onOffsetChange(newOffset)
  }

  function onPointerUp() {
    isDragging.current = false
  }

  return (
    <div
      className="relative overflow-hidden rounded-full touch-none cursor-grab active:cursor-grabbing ring-2 ring-purple-400/40 ring-offset-2 ring-offset-background select-none"
      style={{ width: FRAME, height: FRAME }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <img
        src={src}
        onLoad={(e) => {
          const img = e.currentTarget
          setImgNat({ w: img.naturalWidth, h: img.naturalHeight })
        }}
        draggable={false}
        alt="Avatar preview"
        className="absolute pointer-events-none"
        style={{
          width: displayW,
          height: displayH,
          left: (FRAME - displayW) / 2 + offset.x,
          top: (FRAME - displayH) / 2 + offset.y,
        }}
      />
    </div>
  )
}

// ── Steps ─────────────────────────────────────────────────────────────────────

function StepPhoto({
  preview,
  onFileSelect,
  onOffsetChange,
}: {
  preview: string | null
  onFileSelect: (file: File, url: string) => void
  onOffsetChange: (o: { x: number; y: number }) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    onFileSelect(file, url)
    e.target.value = ""
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 pt-3">
      {preview ? (
        <>
          <PhotoCrop src={preview} onOffsetChange={onOffsetChange} />
          <p className="text-xs text-muted-foreground">Drag to reposition</p>
          <button
            type="button"
            className="cursor-pointer text-xs text-purple-400 underline-offset-4 hover:underline"
            onClick={() => fileInputRef.current?.click()}
          >
            Change photo
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex size-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-full border-2 border-dashed border-border bg-muted/20 text-muted-foreground/40 transition-colors hover:border-purple-400/50 hover:bg-purple-400/5 hover:text-purple-400/60"
        >
          <HugeiconsIcon icon={Camera01Icon} className="size-8" strokeWidth={1.5} />
          <span className="text-xs font-medium">Add photo</span>
        </button>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleChange}
      />
      {!preview && (
        <p className="mt-2 text-center text-xs text-muted-foreground/60">
          This step is optional — you can add a photo later.
        </p>
      )}
    </div>
  )
}

function StepName({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-2">
      <Field>
        <FieldLabel className="text-sm text-muted-foreground">Creator name</FieldLabel>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. Alex Creates"
          nativeInput
          className="rounded-2xl"
        />
      </Field>
    </div>
  )
}

function StepPlatforms({
  selected,
  onToggle,
}: {
  selected: string[]
  onToggle: (id: string) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {PLATFORMS.map((p) => {
        const active = selected.includes(p.id)
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onToggle(p.id)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-left",
              active
                ? "border-purple-500/40 bg-purple-500/10 text-purple-300"
                : "border-border bg-card text-foreground/70",
            )}
          >
            <HugeiconsIcon
              icon={p.icon}
              className={cn("size-5 shrink-0", active ? "text-purple-300" : "text-foreground/40")}
              strokeWidth={1.5}
            />
            <span className="flex-1 text-sm font-medium">{p.label}</span>
            {active && (
              <svg viewBox="0 0 16 16" fill="currentColor" className="size-3.5 shrink-0 text-purple-400" aria-hidden>
                <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
              </svg>
            )}
          </button>
        )
      })}
    </div>
  )
}

function StepNiche({
  selected,
  onSelect,
}: {
  selected: string
  onSelect: (v: string) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {NICHES.map((n) => {
        const active = selected === n.value
        return (
          <button
            key={n.value}
            type="button"
            onClick={() => onSelect(n.value)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-3",
              active
                ? "border-purple-500/40 bg-purple-500/10 text-purple-300"
                : "border-border bg-card text-foreground/70",
            )}
          >
            <HugeiconsIcon
              icon={n.icon}
              className={cn("size-4 shrink-0", active ? "text-purple-300" : "text-foreground/40")}
              strokeWidth={1.5}
            />
            <span className="truncate text-xs font-medium">{n.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function StepReach({
  form,
  onChange,
}: {
  form: FormData
  onChange: (key: keyof FormData, value: string) => void
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Follower range</p>
        {AUDIENCE_SIZES.map((a) => {
          const active = form.audienceSize === a.value
          return (
            <button
              key={a.value}
              type="button"
              onClick={() => onChange("audienceSize", a.value)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left",
                active ? "border-purple-500/40 bg-purple-500/10" : "border-border bg-card",
              )}
            >
              <div
                className={cn(
                  "size-3.5 shrink-0 rounded-full border-2 transition-colors",
                  active ? "border-purple-400 bg-purple-400" : "border-muted-foreground/40",
                )}
              />
              <span className={cn("flex-1 text-sm font-semibold", active ? "text-purple-300" : "text-foreground")}>
                {a.label}
              </span>
              <span className={cn("text-xs", active ? "text-purple-400/70" : "text-muted-foreground/50")}>
                {a.range}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Your country</p>
        <Select
          value={form.country}
          onValueChange={(v) => v !== null && onChange("country", v)}
        >
          <SelectTrigger
            size="lg"
            className="rounded-xl min-h-12 text-base !bg-transparent dark:!bg-transparent cursor-pointer"
          >
            <HugeiconsIcon icon={Location01Icon} className="size-4.5 text-muted-foreground/60 shrink-0" strokeWidth={1.5} />
            <SelectValue placeholder="Select your country" />
          </SelectTrigger>
          <SelectPopup>
            {COUNTRIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function InfluencerOnboarding() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [rawFile, setRawFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 })
  const prevUrlRef = useRef<string | null>(null)
  const [form, setForm] = useState<FormData>({
    displayName: "",
    avatarId: "",
    platforms: [],
    niche: "",
    audienceSize: "",
    country: "",
  })

  function setField(key: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleFileSelect(file: File, url: string) {
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current)
    prevUrlRef.current = url
    setRawFile(file)
    setPreviewUrl(url)
    setCropOffset({ x: 0, y: 0 })
    setForm((prev) => ({ ...prev, avatarId: "" }))
  }

  function togglePlatform(id: string) {
    setForm((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(id)
        ? prev.platforms.filter((p) => p !== id)
        : [...prev.platforms, id],
    }))
  }

  async function handleNext() {
    if (step === 0) {
      if (rawFile) {
        setUploading(true)
        try {
          const blob = await cropImageToBlob(rawFile, cropOffset)
          const fd = new FormData()
          fd.append("file", blob, "avatar.jpg")
          const res = await fetch("/api/storage/upload", { method: "POST", body: fd })
          if (res.ok) {
            const { fileId } = await res.json()
            setForm((prev) => ({ ...prev, avatarId: fileId }))
            setRawFile(null)
          } else {
            toastManager.add({ type: "error", title: "Upload failed", description: "Please try a different image." })
            return
          }
        } catch {
          toastManager.add({ type: "error", title: "Upload failed", description: "Please try again." })
          return
        } finally {
          setUploading(false)
        }
      }
      setStep((s) => s + 1)
      return
    }

    if (step === 1 && !form.displayName.trim()) {
      toastManager.add({ type: "error", title: "Name required", description: "Please enter your creator name to continue." })
      return
    }

    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/onboarding/influencer", {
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

  const isLoading = uploading || submitting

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
                  <StepPhoto
                    preview={previewUrl}
                    onFileSelect={handleFileSelect}
                    onOffsetChange={setCropOffset}
                  />
                )}
                {step === 1 && (
                  <StepName value={form.displayName} onChange={(v) => setField("displayName", v)} />
                )}
                {step === 2 && (
                  <StepPlatforms selected={form.platforms} onToggle={togglePlatform} />
                )}
                {step === 3 && (
                  <StepNiche selected={form.niche} onSelect={(v) => setField("niche", v)} />
                )}
                {step === 4 && (
                  <StepReach form={form} onChange={setField} />
                )}
              </div>
            </div>

            {/* Navigation */}
            <div className="mt-auto flex gap-3 pt-4">
              {step > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setStep((s) => s - 1)}
                  disabled={isLoading}
                  className="flex-1"
                >
                  Back
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={isLoading}
                className="flex-1"
              >
                {uploading ? (
                  <><Spinner className="mr-2 size-4" />Uploading…</>
                ) : submitting ? (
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
