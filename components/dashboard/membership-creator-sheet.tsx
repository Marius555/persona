"use client"

import { useEffect, useRef, useState } from "react"
import { Add01Icon, CancelIcon, InvoiceIcon, RepeatIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { MEMBERSHIP_DURATION_OPTIONS } from "@/lib/appwrite-schema"
import { createMembership, updateMembership } from "@/lib/memberships/rest"
import type { MembershipTier, PaymentType } from "@/lib/memberships/types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toastManager } from "@/components/ui/toast"

// ─── Currency helpers ─────────────────────────────────────────────────────────

const LOCALE_CURRENCY_MAP: Record<string, string> = {
  "en-US": "USD", "en-CA": "CAD", "en-GB": "GBP", "en-AU": "AUD", "en-NZ": "NZD",
  "de": "EUR", "fr": "EUR", "es": "EUR", "it": "EUR", "nl": "EUR", "pt": "EUR",
  "pt-BR": "BRL",
  "ja": "JPY", "ko": "KRW", "zh-TW": "TWD", "zh": "CNY",
  "ru": "RUB", "tr": "TRY", "pl": "PLN", "sv": "SEK",
  "no": "NOK", "da": "DKK", "cs": "CZK", "hu": "HUF",
  "ar": "SAR", "he": "ILS", "id": "IDR", "th": "THB", "vi": "VND",
}

const COMMON_CURRENCIES = [
  "USD", "EUR", "GBP", "CAD", "AUD", "JPY", "BRL", "KRW",
  "INR", "MXN", "SGD", "CHF", "SEK", "NOK", "DKK", "PLN",
]

function detectCurrency(): string {
  const lang = (typeof navigator !== "undefined" ? navigator.language : "") || "en-US"
  return LOCALE_CURRENCY_MAP[lang] ?? LOCALE_CURRENCY_MAP[lang.split("-")[0]] ?? "USD"
}

function getCurrencySymbol(code: string): string {
  try {
    return (
      new Intl.NumberFormat("en", { style: "currency", currency: code })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? code
    )
  } catch {
    return code
  }
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PRESET_COLORS = [
  { id: "purple", label: "Purple", dot: "bg-purple-500" },
  { id: "blue",   label: "Blue",   dot: "bg-blue-500" },
  { id: "green",  label: "Green",  dot: "bg-green-500" },
  { id: "amber",  label: "Gold",   dot: "bg-amber-500" },
  { id: "rose",   label: "Rose",   dot: "bg-rose-500" },
]

const CONTENT_ACCESS_OPTIONS = [
  { value: "free",      label: "Free" },
  { value: "gamified",  label: "Gamified" },
  { value: "exclusive", label: "Exclusive" },
]

const PRESET_PERKS = [
  "Early access",
  "Exclusive content",
  "Discord role",
  "Monthly shoutout",
  "Live Q&A access",
  "Behind the scenes",
  "Ad-free experience",
  "Direct messaging",
  "Priority support",
  "Custom badge",
]

const SUBSCRIPTION_DURATIONS = MEMBERSHIP_DURATION_OPTIONS.filter((o) => o.days !== null)
const ALL_DURATIONS = MEMBERSHIP_DURATION_OPTIONS

// ─── Form helpers ─────────────────────────────────────────────────────────────

function durationToSelect(days: number | null): string {
  if (days === null) return "lifetime"
  return String(days)
}

function selectToDuration(value: string): number | null {
  if (value === "lifetime") return null
  const n = parseInt(value, 10)
  return isNaN(n) ? 30 : n
}

interface FormState {
  name: string
  description: string
  color: string
  price: number
  currency: string
  paymentType: PaymentType
  durationSelect: string
  contentAccess: string[]
  perks: string[]
  hasMaxMembers: boolean
  maxMembers: number
}

function defaultForm(editTier?: MembershipTier | null): FormState {
  if (!editTier) {
    return {
      name: "",
      description: "",
      color: "purple",
      price: 0,
      currency: detectCurrency(),
      paymentType: "subscription",
      durationSelect: "30",
      contentAccess: [],
      perks: [],
      hasMaxMembers: false,
      maxMembers: 100,
    }
  }

  let perks: string[] = []
  try { perks = JSON.parse(editTier.perksJson) as string[] } catch { perks = [] }

  return {
    name: editTier.name,
    description: editTier.description,
    color: editTier.color ?? "purple",
    price: editTier.price,
    currency: editTier.currency ?? detectCurrency(),
    paymentType: editTier.paymentType ?? "subscription",
    durationSelect: durationToSelect(editTier.durationDays),
    contentAccess: editTier.contentAccess ?? [],
    perks,
    hasMaxMembers: editTier.maxMembers !== null,
    maxMembers: editTier.maxMembers ?? 100,
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (tier: MembershipTier) => void
  editTier?: MembershipTier | null
  onUpdated?: (tier: MembershipTier) => void
}

export function MembershipCreatorSheet({ open, onOpenChange, onCreated, editTier, onUpdated }: Props) {
  const isEditing = !!editTier
  const [form, setForm] = useState<FormState>(() => defaultForm(editTier))
  const [submitting, setSubmitting] = useState(false)
  const [customPerk, setCustomPerk] = useState("")
  const customPerkRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setForm(defaultForm(editTier))
      setCustomPerk("")
    }
  }, [open, editTier])

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function toggleContentAccess(value: string) {
    setForm((prev) => ({
      ...prev,
      contentAccess: prev.contentAccess.includes(value)
        ? prev.contentAccess.filter((v) => v !== value)
        : [...prev.contentAccess, value],
    }))
  }

  function addPerk(text: string) {
    const trimmed = text.trim()
    if (!trimmed || form.perks.includes(trimmed)) return
    setForm((prev) => ({ ...prev, perks: [...prev.perks, trimmed] }))
  }

  function removePerk(index: number) {
    setForm((prev) => ({ ...prev, perks: prev.perks.filter((_, i) => i !== index) }))
  }

  function handleCustomPerkKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      addPerk(customPerk)
      setCustomPerk("")
    }
  }

  const durations = form.paymentType === "subscription" ? SUBSCRIPTION_DURATIONS : ALL_DURATIONS

  // keep durationSelect valid when switching paymentType
  useEffect(() => {
    if (form.paymentType === "subscription" && form.durationSelect === "lifetime") {
      setField("durationSelect", "30")
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.paymentType])

  async function handleSubmit() {
    if (!form.name.trim()) {
      toastManager.add({ type: "error", title: "Name required", description: "Give this tier a name." })
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: form.price,
        currency: form.currency,
        paymentType: form.paymentType,
        durationDays: selectToDuration(form.durationSelect),
        contentAccess: form.contentAccess,
        maxMembers: form.hasMaxMembers ? form.maxMembers : null,
        isActive: true,
        color: form.color,
        perksJson: JSON.stringify(form.perks.filter((p) => p.trim().length > 0)),
      }

      if (isEditing && editTier) {
        const updated = await updateMembership(editTier.id, payload)
        onUpdated?.(updated)
        toastManager.add({ type: "success", title: "Tier updated" })
      } else {
        const created = await createMembership(payload)
        onCreated(created)
        toastManager.add({ type: "success", title: "Tier created" })
      }

      onOpenChange(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      toastManager.add({ type: "error", title: "Save failed", description: message })
    } finally {
      setSubmitting(false)
    }
  }

  const currencySymbol = getCurrencySymbol(form.currency)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup side="right" className="bg-background sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEditing ? "Edit Membership Tier" : "Create Membership Tier"}</SheetTitle>
          <SheetDescription>
            Define a tier for your audience — price, duration, content access, and perks.
          </SheetDescription>
        </SheetHeader>

        <SheetPanel>
          <div className="flex flex-col gap-5">

            {/* Name + Description */}
            <FieldGroup>
              <Field>
                <FieldLabel>Tier name</FieldLabel>
                <Input
                  placeholder="e.g. Supporter, VIP, Exclusive"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  maxLength={80}
                />
              </Field>
              <Field>
                <FieldLabel>
                  Description{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  placeholder="What do members get with this tier?"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  maxLength={500}
                />
              </Field>
            </FieldGroup>

            <Separator />

            {/* Color */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">Color</Label>
              <div className="flex gap-2">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setField("color", c.id)}
                    aria-label={c.label}
                    className={cn(
                      "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-all",
                      form.color === c.id
                        ? "scale-110 border-foreground/50"
                        : "border-transparent opacity-60 hover:opacity-90",
                    )}
                  >
                    <span className={cn("h-4 w-4 rounded-full", c.dot)} />
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Payment type */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">Payment type</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setField("paymentType", "subscription")}
                  className={cn(
                    "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors",
                    form.paymentType === "subscription"
                      ? "border-border bg-input/64 text-foreground"
                      : "border-border bg-transparent text-muted-foreground",
                  )}
                >
                  <HugeiconsIcon icon={RepeatIcon} className="size-4" strokeWidth={2} />
                  Subscription
                </button>
                <button
                  type="button"
                  onClick={() => setField("paymentType", "one_time")}
                  className={cn(
                    "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors",
                    form.paymentType === "one_time"
                      ? "border-border bg-input/64 text-foreground"
                      : "border-border bg-transparent text-muted-foreground",
                  )}
                >
                  <HugeiconsIcon icon={InvoiceIcon} className="size-4" strokeWidth={2} />
                  One-time
                </button>
              </div>
            </div>

            {/* Price & period — compact single row */}
            <Field>
              <FieldLabel>Price & period</FieldLabel>
              <div className="flex gap-2">
                <InputGroup className="flex-1 min-w-0">
                  <InputGroupAddon>
                    <InputGroupText>{currencySymbol}</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    type="number"
                    min="0"
                    step="1"
                    value={form.price === 0 ? "" : String(form.price)}
                    placeholder="0"
                    onChange={(e) => setField("price", parseFloat(e.target.value) || 0)}
                  />
                </InputGroup>
                <Select value={form.currency} onValueChange={(v) => { if (v) setField("currency", v) }}>
                  <SelectTrigger className="w-[4.5rem] shrink-0 px-2 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup>
                    {COMMON_CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
                <Select
                  value={form.durationSelect}
                  onValueChange={(v) => { if (v) setField("durationSelect", v) }}
                >
                  <SelectTrigger className="w-28 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup>
                    {durations.map((opt) => {
                      const val: string = opt.days === null ? "lifetime" : String(opt.days)
                      return (
                        <SelectItem key={opt.label} value={val}>
                          {opt.label}
                        </SelectItem>
                      )
                    })}
                  </SelectPopup>
                </Select>
              </div>
            </Field>

            <Separator />

            {/* Content access */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">Content access</Label>
              <p className="text-xs text-muted-foreground -mt-1">Which tiers can members unlock?</p>
              <div className="flex flex-row flex-wrap gap-x-5 gap-y-2">
                {CONTENT_ACCESS_OPTIONS.map((opt) => (
                  <label key={opt.value} className="flex cursor-pointer items-center gap-2">
                    <Checkbox
                      checked={form.contentAccess.includes(opt.value)}
                      onCheckedChange={() => toggleContentAccess(opt.value)}
                    />
                    <span className="text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <Separator />

            {/* Perks — single chip grid, presets toggle in-place */}
            <div className="flex flex-col gap-3">
              <Label className="text-sm font-medium">Perks</Label>

              <div className="flex flex-wrap gap-1.5">
                {PRESET_PERKS.map((perk) => {
                  const selected = form.perks.includes(perk)
                  return (
                    <button
                      key={perk}
                      type="button"
                      onClick={() => selected ? removePerk(form.perks.indexOf(perk)) : addPerk(perk)}
                      className={cn(
                        "cursor-pointer rounded-full border px-2.5 py-1 text-xs transition-colors",
                        selected
                          ? "border-transparent bg-foreground text-background"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {perk}
                    </button>
                  )
                })}
                {form.perks.filter((p) => !PRESET_PERKS.includes(p)).map((perk) => (
                  <span
                    key={perk}
                    className="inline-flex items-center gap-1 rounded-full border-transparent bg-foreground px-2.5 py-1 text-xs text-background"
                  >
                    {perk}
                    <button
                      type="button"
                      onClick={() => removePerk(form.perks.indexOf(perk))}
                      className="cursor-pointer opacity-70 hover:opacity-100"
                      aria-label={`Remove ${perk}`}
                    >
                      <HugeiconsIcon icon={CancelIcon} className="size-3" strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
                {/* Chip-sized custom perk input */}
                <div className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-1">
                  <input
                    ref={customPerkRef}
                    type="text"
                    placeholder="Add perk…"
                    value={customPerk}
                    onChange={(e) => setCustomPerk(e.target.value)}
                    onKeyDown={handleCustomPerkKeyDown}
                    maxLength={100}
                    className="w-28 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => { addPerk(customPerk); setCustomPerk("") }}
                    disabled={!customPerk.trim()}
                    className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                    aria-label="Add perk"
                  >
                    <HugeiconsIcon icon={Add01Icon} className="size-3" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>

            <Separator />

            {/* Limit member count — inline row, no layout shift */}
            <div className="flex items-center gap-3">
              <Switch
                checked={form.hasMaxMembers}
                onCheckedChange={(v) => setField("hasMaxMembers", v)}
              />
              <span className="flex-1 text-sm font-medium">Limit member count</span>
              <div className={cn(
                "w-32 shrink-0 transition-opacity duration-150",
                !form.hasMaxMembers && "pointer-events-none opacity-0",
              )}>
                <NumberField
                  value={form.maxMembers}
                  onValueChange={(v) => setField("maxMembers", v ?? 100)}
                  min={1}
                  step={1}
                >
                  <NumberFieldGroup>
                    <NumberFieldDecrement />
                    <NumberFieldInput aria-label="Max members" />
                    <NumberFieldIncrement />
                  </NumberFieldGroup>
                </NumberField>
              </div>
            </div>

          </div>
        </SheetPanel>

        <SheetFooter variant="default">
          <div className="flex w-full gap-2 sm:justify-end">
            <Button
              variant="outline"
              className="flex-1 sm:flex-none"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 sm:flex-none cursor-pointer"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <><Spinner className="mr-2 size-4" />{isEditing ? "Saving…" : "Creating…"}</>
              ) : isEditing ? "Save changes" : "Create tier"}
            </Button>
          </div>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  )
}
