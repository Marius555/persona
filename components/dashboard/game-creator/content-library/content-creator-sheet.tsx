"use client"

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar01Icon,
  CrownIcon,
  Delete02Icon,
  EarthIcon,
  GameController01Icon,
  Image01Icon,
  Video01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CONTENT_TIERS,
  CONTENT_TIER_LABELS,
  CONTENT_TYPES,
  CONTENT_TYPE_LABELS,
} from "@/lib/game-creator/constants"
import type { ContentTier, ContentType } from "@/lib/game-creator/constants"
import {
  contentItemSchema,
  type ContentItem,
  type ContentItemValues,
} from "@/lib/game-creator/schemas"
import { makeZodResolver } from "@/lib/game-creator/zod-resolver"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field"
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toastManager } from "@/components/ui/toast"
import { ContentTypeIcon } from "./content-type-icon"
import { useContentLibrary } from "./content-library-context"
import { ResponsiveSheet } from "../responsive-sheet"

type FormValues = ContentItemValues

const TYPE_SPECIFIC_FIELDS = [
  "fileId",
  "previewUrl",
  "discountCode",
  "discountPercent",
  "membershipTier",
  "membershipDurationDays",
  "eventDate",
  "eventLocation",
] as const

const contentItemResolver = makeZodResolver<FormValues>(contentItemSchema)

const TOTAL_STEPS = 4

const STEP_TITLES = ["Content type", "Details", "About this content", "Settings"]
const STEP_DESCRIPTIONS = [
  "What kind of content are you adding?",
  "Fill in the specifics for this content.",
  "Give it a name and description.",
  "Configure access and pricing.",
]

export interface ContentCreatorSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (item: ContentItem) => void
  initialTier?: ContentTier
  lockedTier?: ContentTier
  initialCollectionId?: string
  lockedCollectionId?: string
}

export function ContentCreatorSheet({
  open,
  onOpenChange,
  onCreated,
  initialTier = "free",
  lockedTier,
  initialCollectionId,
  lockedCollectionId,
}: ContentCreatorSheetProps) {
  const formId = "content-creator-form"
  const { addItem, getCollectionsByTier } = useContentLibrary()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState<"forward" | "backward">("forward")

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: contentItemResolver,
    defaultValues: {
      type: "photo",
      title: "",
      description: "",
      isPaid: false,
      tier: lockedTier ?? initialTier,
      collectionId: lockedCollectionId ?? initialCollectionId ?? "",
    },
  })

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const pendingFileRef = useRef<File | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  const [uploadState, setUploadState] = useState<
    | { status: "idle" }
    | { status: "selected"; fileName: string }
    | { status: "uploading"; fileName: string }
  >({ status: "idle" })

  React.useEffect(() => {
    if (open) {
      setStep(0)
      setDirection("forward")
      reset({
        type: "photo",
        title: "",
        description: "",
        isPaid: false,
        tier: lockedTier ?? initialTier,
        collectionId: lockedCollectionId ?? initialCollectionId ?? "",
      })
    } else {
      setUploadState({ status: "idle" })
      pendingFileRef.current = null
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }, [open, reset, initialTier, lockedTier, initialCollectionId, lockedCollectionId])

  const type = watch("type")
  const tier = watch("tier")
  const isPaid = watch("isPaid")
  const previewUrl = watch("previewUrl")
  const fileId = watch("fileId")
  const collectionId = watch("collectionId")

  const availableCollections = getCollectionsByTier(tier)

  React.useEffect(() => {
    if (!lockedCollectionId && collectionId) {
      const stillValid = availableCollections.some((c) => c.id === collectionId)
      if (!stillValid) {
        setValue("collectionId", "", { shouldValidate: false })
      }
    }
  }, [tier, collectionId, availableCollections, lockedCollectionId, setValue])

  function handleFile(file: File) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    pendingFileRef.current = file
    setValue("fileId", "_pending_", { shouldValidate: false })
    setValue("previewUrl", url, { shouldValidate: false })
    setUploadState({ status: "selected", fileName: file.name })
  }

  function clearFile() {
    pendingFileRef.current = null
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setValue("fileId", undefined, { shouldValidate: false })
    setValue("previewUrl", undefined, { shouldValidate: false })
    setUploadState({ status: "idle" })
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  function handleTypeChange(nextType: ContentType) {
    for (const f of TYPE_SPECIFIC_FIELDS) {
      setValue(f, undefined, { shouldValidate: false, shouldDirty: false })
    }
    pendingFileRef.current = null
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setUploadState({ status: "idle" })
    if (fileInputRef.current) fileInputRef.current.value = ""
    setValue("type", nextType, { shouldValidate: false })
  }

  async function handleNext() {
    let fields: (keyof FormValues)[] = []
    if (step === 1) {
      if (type === "photo" || type === "video") fields = ["fileId", "previewUrl"]
      else if (type === "discount") fields = ["discountCode", "discountPercent"]
      else if (type === "membership") fields = ["membershipTier", "membershipDurationDays"]
      else if (type === "event") fields = ["eventDate", "eventLocation"]
    } else if (step === 2) {
      fields = ["title"]
    }
    const valid = await trigger(fields)
    if (valid) {
      setDirection("forward")
      setStep((s) => s + 1)
    }
  }

  function handleBack() {
    setDirection("backward")
    setStep((s) => s - 1)
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      let resolvedFileId = values.fileId
      let resolvedPreviewUrl = values.previewUrl

      if (pendingFileRef.current) {
        const file = pendingFileRef.current
        setUploadState({ status: "uploading", fileName: file.name })
        const fd = new FormData()
        fd.append("file", file)
        const res = await fetch("/api/storage/upload", { method: "POST", body: fd })
        const json = (await res.json()) as { fileId?: string; previewUrl?: string; error?: string }
        if (!res.ok || !json.fileId || !json.previewUrl) {
          throw new Error(json.error ?? `Upload failed (${res.status})`)
        }
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current)
          objectUrlRef.current = null
        }
        pendingFileRef.current = null
        resolvedFileId = json.fileId
        resolvedPreviewUrl = json.previewUrl
      }

      const created = await addItem({ ...values, fileId: resolvedFileId, previewUrl: resolvedPreviewUrl })
      onCreated(created)
      onOpenChange(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save content"
      toastManager.add({ type: "error", title: "Save failed", description: message })
      if (pendingFileRef.current) {
        setUploadState({ status: "selected", fileName: pendingFileRef.current.name })
      }
    }
  })

  const busy = isSubmitting
  const isLastStep = step === TOTAL_STEPS - 1

  const stepDots = (
    <div className="flex items-center gap-2">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "rounded-full transition-all duration-300",
            i === step
              ? "h-1.5 w-4 bg-primary"
              : i < step
                ? "size-1.5 bg-primary/40"
                : "size-1.5 bg-muted-foreground/25",
          )}
        />
      ))}
    </div>
  )

  const footer = (
    <>
      {step > 0 ? (
        <Button
          variant="ghost"
          type="button"
          className="cursor-pointer"
          onClick={handleBack}
          disabled={busy}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-4" />
          Back
        </Button>
      ) : (
        <Button
          variant="ghost"
          type="button"
          className="cursor-pointer"
          onClick={() => onOpenChange(false)}
          disabled={busy}
        >
          Cancel
        </Button>
      )}

      {isLastStep ? (
        <Button
          key="submit-btn"
          type="submit"
          form={formId}
          className="cursor-pointer"
          disabled={busy}
        >
          {busy ? (
            <>
              <Spinner className="mr-2 size-4" />
              {uploadState.status === "uploading" ? "Uploading…" : "Saving…"}
            </>
          ) : (
            <>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
              Create content
            </>
          )}
        </Button>
      ) : (
        <Button
          key="next-btn"
          type="button"
          className="cursor-pointer"
          onClick={handleNext}
          disabled={busy}
        >
          Next
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
        </Button>
      )}
    </>
  )

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      className="[&_[data-slot=scroll-area-scrollbar]]:hidden"
      title={STEP_TITLES[step]}
      description={STEP_DESCRIPTIONS[step]}
      headerCenter={stepDots}
      footer={footer}
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <AnimatedStepContent step={step}>
          <div
            key={step}
            className={cn(
              "animate-in fade-in duration-200",
              direction === "forward" ? "slide-in-from-right-4" : "slide-in-from-left-4",
            )}
          >
            {/* Step 0 — Type */}
            {step === 0 && (
              <FieldGroup>
                <Field>
                  <Controller
                    control={control}
                    name="type"
                    render={({ field }) => (
                      <div
                        role="radiogroup"
                        aria-label="Content type"
                        className="grid grid-cols-2 gap-2 sm:grid-cols-5"
                      >
                        {CONTENT_TYPES.map((t) => {
                          const checked = field.value === t
                          return (
                            <button
                              key={t}
                              type="button"
                              role="radio"
                              aria-checked={checked}
                              onClick={() => handleTypeChange(t)}
                              className={cn(
                                "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-input bg-background px-2 py-3 text-xs font-medium text-foreground outline-none ring-ring/24 transition-colors focus-visible:border-ring focus-visible:ring-[3px] dark:bg-input/32",
                                checked &&
                                  "border-primary bg-primary/8 text-primary dark:border-primary/40 dark:bg-primary/12",
                              )}
                            >
                              <ContentTypeIcon type={t} className="size-5" />
                              <span>{CONTENT_TYPE_LABELS[t]}</span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  />
                </Field>
              </FieldGroup>
            )}

            {/* Step 1 — Details (type-specific fields) */}
            {step === 1 && (
              <FieldGroup>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={type === "photo" ? "image/*" : "video/*"}
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) void handleFile(file)
                  }}
                />

                {(type === "photo" || type === "video") && (
                  <Field data-invalid={errors.fileId ? "true" : undefined}>
                    <FileDropArea
                      state={uploadState}
                      fileId={fileId}
                      previewUrl={previewUrl}
                      type={type}
                      onPick={() => fileInputRef.current?.click()}
                      onClear={clearFile}
                    />
                    {errors.fileId && <FieldError errors={[errors.fileId]} />}
                  </Field>
                )}

                {type === "discount" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field data-invalid={errors.discountCode ? "true" : undefined}>
                      <FieldLabel htmlFor="content-discount-code">Code</FieldLabel>
                      <Input
                        id="content-discount-code"
                        type="text"
                        nativeInput
                        placeholder="MASCOT25"
                        {...register("discountCode")}
                      />
                      {errors.discountCode && <FieldError errors={[errors.discountCode]} />}
                    </Field>
                    <Field data-invalid={errors.discountPercent ? "true" : undefined}>
                      <FieldLabel htmlFor="content-discount-percent">Percent off</FieldLabel>
                      <Controller
                        control={control}
                        name="discountPercent"
                        render={({ field }) => (
                          <NumberField
                            id="content-discount-percent"
                            value={field.value ?? null}
                            onValueChange={(v) => field.onChange(v ?? undefined)}
                            min={1}
                            max={100}
                            step={1}
                          >
                            <NumberFieldGroup>
                              <NumberFieldDecrement />
                              <NumberFieldInput />
                              <NumberFieldIncrement />
                            </NumberFieldGroup>
                          </NumberField>
                        )}
                      />
                      {errors.discountPercent && <FieldError errors={[errors.discountPercent]} />}
                    </Field>
                  </div>
                )}

                {type === "membership" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field data-invalid={errors.membershipTier ? "true" : undefined}>
                      <FieldLabel htmlFor="content-membership-tier">Tier</FieldLabel>
                      <Input
                        id="content-membership-tier"
                        type="text"
                        nativeInput
                        placeholder="Silver, Gold…"
                        {...register("membershipTier")}
                      />
                      {errors.membershipTier && <FieldError errors={[errors.membershipTier]} />}
                    </Field>
                    <Field data-invalid={errors.membershipDurationDays ? "true" : undefined}>
                      <FieldLabel htmlFor="content-membership-duration">Duration (days)</FieldLabel>
                      <Controller
                        control={control}
                        name="membershipDurationDays"
                        render={({ field }) => (
                          <NumberField
                            id="content-membership-duration"
                            value={field.value ?? null}
                            onValueChange={(v) => field.onChange(v ?? undefined)}
                            min={1}
                            max={3650}
                            step={1}
                          >
                            <NumberFieldGroup>
                              <NumberFieldDecrement />
                              <NumberFieldInput />
                              <NumberFieldIncrement />
                            </NumberFieldGroup>
                          </NumberField>
                        )}
                      />
                      {errors.membershipDurationDays && (
                        <FieldError errors={[errors.membershipDurationDays]} />
                      )}
                    </Field>
                  </div>
                )}

                {type === "event" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field data-invalid={errors.eventDate ? "true" : undefined}>
                      <FieldLabel htmlFor="content-event-date">Date</FieldLabel>
                      <Controller
                        control={control}
                        name="eventDate"
                        render={({ field }) => (
                          <DatePickerField
                            value={typeof field.value === "string" ? field.value : ""}
                            onChange={field.onChange}
                            invalid={!!errors.eventDate}
                          />
                        )}
                      />
                      {errors.eventDate && <FieldError errors={[errors.eventDate]} />}
                    </Field>
                    <Field data-invalid={errors.eventLocation ? "true" : undefined}>
                      <FieldLabel htmlFor="content-event-location">Location</FieldLabel>
                      <Input
                        id="content-event-location"
                        type="text"
                        nativeInput
                        placeholder="Berlin, online, etc."
                        {...register("eventLocation")}
                      />
                      {errors.eventLocation && <FieldError errors={[errors.eventLocation]} />}
                    </Field>
                  </div>
                )}
              </FieldGroup>
            )}

            {/* Step 2 — Info */}
            {step === 2 && (
              <FieldGroup>
                <Field data-invalid={errors.title ? "true" : undefined}>
                  <FieldLabel htmlFor="content-title">Title</FieldLabel>
                  <Input
                    id="content-title"
                    type="text"
                    nativeInput
                    aria-invalid={!!errors.title}
                    placeholder="Give it a short, recognizable name"
                    {...register("title")}
                  />
                  {errors.title && <FieldError errors={[errors.title]} />}
                </Field>

                <Field data-invalid={errors.description ? "true" : undefined}>
                  <FieldLabel htmlFor="content-description">Description</FieldLabel>
                  <Textarea
                    id="content-description"
                    aria-invalid={!!errors.description}
                    placeholder="Optional: what the user wins"
                    {...register("description")}
                  />
                  {errors.description && <FieldError errors={[errors.description]} />}
                </Field>
              </FieldGroup>
            )}

            {/* Step 3 — Settings */}
            {step === 3 && (
              <FieldGroup>
                {!lockedTier && (
                  <Field>
                    <FieldLabel>Tier</FieldLabel>
                    <Controller
                      control={control}
                      name="tier"
                      render={({ field }) => (
                        <div
                          role="radiogroup"
                          aria-label="Content tier"
                          className="grid grid-cols-3 gap-2"
                        >
                          {CONTENT_TIERS.map((t) => {
                            const checked = field.value === t
                            return (
                              <button
                                key={t}
                                type="button"
                                role="radio"
                                aria-checked={checked}
                                onClick={() => field.onChange(t)}
                                className={cn(
                                  "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-input bg-background px-2 py-3 text-xs font-medium text-foreground outline-none ring-ring/24 transition-colors focus-visible:border-ring focus-visible:ring-[3px] dark:bg-input/32",
                                  checked &&
                                    "border-primary bg-primary/8 text-primary dark:border-primary/40 dark:bg-primary/12",
                                )}
                              >
                                <TierIcon tier={t} />
                                <span>{CONTENT_TIER_LABELS[t]}</span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    />
                  </Field>
                )}

                <div className="flex items-center gap-3">
                  <Controller
                    control={control}
                    name="isPaid"
                    render={({ field }) => (
                      <Switch
                        id="content-paid"
                        checked={!!field.value}
                        onCheckedChange={(v) => field.onChange(v)}
                      />
                    )}
                  />
                  <label htmlFor="content-paid" className="cursor-pointer text-sm font-medium">
                    Paid content
                  </label>
                  <div className={cn("flex min-w-0 flex-1 items-center gap-2", !isPaid && "invisible pointer-events-none")}>
                    <span className="shrink-0 text-sm font-medium text-muted-foreground">$</span>
                    <Controller
                      control={control}
                      name="price"
                      render={({ field }) => (
                        <NumberField
                          id="content-price"
                          value={field.value ?? null}
                          onValueChange={(v) => field.onChange(v ?? undefined)}
                          min={1}
                          step={1}
                        >
                          <NumberFieldGroup>
                            <NumberFieldDecrement />
                            <NumberFieldInput aria-invalid={!!errors.price} />
                            <NumberFieldIncrement />
                          </NumberFieldGroup>
                        </NumberField>
                      )}
                    />
                  </div>
                </div>
                {isPaid && errors.price ? <FieldError errors={[errors.price]} /> : null}
              </FieldGroup>
            )}
          </div>
        </AnimatedStepContent>
      </form>
    </ResponsiveSheet>
  )
}

function AnimatedStepContent({
  children,
  step,
}: {
  children: React.ReactNode
  step: number
}) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  // Tracks the inner height AFTER each step settles — used to lock the outer div
  // at the OLD height when the next step change fires, because useLayoutEffect runs
  // after the DOM update and can no longer read the pre-change height from offsetHeight.
  const prevHeightRef = useRef<number>(0)

  // Before browser paints: lock outer at the height captured from the PREVIOUS step.
  useLayoutEffect(() => {
    const outer = outerRef.current
    if (!outer || prevHeightRef.current === 0) return
    outer.style.height = `${prevHeightRef.current}px`
  }, [step])

  // After browser paints: animate outer to new inner height, then reset to "auto".
  useEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    const newH = inner.offsetHeight
    const curH = parseFloat(outer.style.height) || 0

    if (curH === 0) {
      // Initial mount: no animation, just record the height for the first transition.
      outer.style.height = "auto"
      prevHeightRef.current = newH
      return
    }

    if (Math.abs(newH - curH) > 20) {
      outer.style.height = `${newH}px`
      const timer = setTimeout(() => {
        if (outerRef.current) {
          outerRef.current.style.height = "auto"
          if (innerRef.current) prevHeightRef.current = innerRef.current.offsetHeight
        }
      }, 210)
      return () => clearTimeout(timer)
    } else {
      outer.style.transition = "none"
      outer.style.height = "auto"
      prevHeightRef.current = inner.offsetHeight
      requestAnimationFrame(() => {
        if (outer) outer.style.transition = ""
      })
    }
  }, [step])

  return (
    // clip-path instead of overflow-hidden: clips the bottom (for height animation)
    // while allowing horizontal overflow so the slide-in animation is fully visible.
    <div
      ref={outerRef}
      className="transition-[height] duration-200 ease-in-out"
      style={{ clipPath: "inset(0 -200px)" }}
    >
      <div ref={innerRef}>{children}</div>
    </div>
  )
}

function DatePickerField({
  value,
  onChange,
  invalid,
}: {
  value: string
  onChange: (iso: string) => void
  invalid?: boolean
}) {
  const [open, setOpen] = useState(false)
  const formatter = useMemo(
    () => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }),
    [],
  )
  const date = value ? new Date(`${value}T00:00:00`) : undefined
  const label = date && !Number.isNaN(date.getTime()) ? formatter.format(date) : "Pick a date"

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "relative inline-flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-3 text-left text-sm text-foreground shadow-xs/5 outline-none ring-ring/24 transition-shadow focus-visible:border-ring focus-visible:ring-[3px] aria-invalid:border-destructive/64 aria-invalid:ring-destructive/16 dark:bg-input/32",
        )}
        aria-invalid={invalid || undefined}
      >
        <HugeiconsIcon
          icon={Calendar01Icon}
          strokeWidth={2}
          className="size-4 text-muted-foreground"
        />
        <span className={cn("flex-1", !value && "text-muted-foreground")}>{label}</span>
      </PopoverTrigger>
      <PopoverPopup className="p-2" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={(d) => {
            if (d) {
              const y = d.getFullYear()
              const m = String(d.getMonth() + 1).padStart(2, "0")
              const day = String(d.getDate()).padStart(2, "0")
              onChange(`${y}-${m}-${day}`)
            } else {
              onChange("")
            }
            setOpen(false)
          }}
        />
      </PopoverPopup>
    </Popover>
  )
}

const TIER_ICONS: Record<ContentTier, React.ReactElement> = {
  free: <HugeiconsIcon icon={EarthIcon} strokeWidth={2} className="size-5" />,
  gamified: <HugeiconsIcon icon={GameController01Icon} strokeWidth={2} className="size-5" />,
  exclusive: <HugeiconsIcon icon={CrownIcon} strokeWidth={2} className="size-5" />,
}

function TierIcon({ tier }: { tier: ContentTier }) {
  return TIER_ICONS[tier]
}

function FileDropArea({
  state,
  type,
  fileId,
  previewUrl,
  onPick,
  onClear,
}: {
  state:
    | { status: "idle" }
    | { status: "selected"; fileName: string }
    | { status: "uploading"; fileName: string }
  type: ContentType
  fileId?: string
  previewUrl?: string
  onPick: () => void
  onClear: () => void
}) {
  if (fileId && previewUrl) {
    const fileName = state.status !== "idle" ? state.fileName : "File"
    return (
      <div className="flex items-center gap-3 rounded-lg border p-3">
        {type === "photo" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt={fileName}
            className="size-14 rounded-md object-cover"
          />
        ) : (
          <div className="grid size-14 place-items-center rounded-md bg-muted text-muted-foreground">
            <HugeiconsIcon icon={Video01Icon} strokeWidth={1.8} className="size-6" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{fileName}</div>
          <div className="truncate text-xs text-muted-foreground">
            {state.status === "uploading" ? "Uploading…" : "Will upload on save"}
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Remove file"
          className="cursor-pointer"
          onClick={onClear}
        >
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
        </Button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onPick}
      className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-dashed border-input bg-background p-6 text-left text-sm text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/24 dark:bg-input/16"
    >
      <HugeiconsIcon
        icon={type === "photo" ? Image01Icon : Video01Icon}
        strokeWidth={1.8}
        className="size-6"
      />
      <div className="flex-1">
        <div className="text-sm font-medium text-foreground">
          {type === "photo" ? "Upload image" : "Upload video"}
        </div>
        <div className="text-xs">
          {type === "photo" ? "PNG, JPG, GIF — any size" : "MP4, MOV — any size"}
        </div>
      </div>
      <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
    </button>
  )
}
