"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { FormProvider, useForm, type Resolver } from "react-hook-form"
import { SparklesIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  GAME_TYPE_LABELS,
  SEGMENT_MAX,
  SEGMENT_MIN,
  SLOT_MAX,
  SLOT_MIN,
  type GameType,
} from "@/lib/game-creator/constants"
import {
  createGame,
  type CreateGamePayload,
  type GameRecord,
} from "@/lib/game-creator/rest"
import {
  lootBoxGameSchema,
  spinWheelGameSchema,
  type ContentItem,
} from "@/lib/game-creator/schemas"
import { makeZodResolver } from "@/lib/game-creator/zod-resolver"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toastManager } from "@/components/ui/toast"
import { useContentLibrary } from "./content-library/content-library-context"
import { ContentCreatorSheet } from "./content-library/content-creator-sheet"
import { ResponsiveSheet } from "./responsive-sheet"
import { StepGameType } from "./wizard/step-game-type"
import { StepGameOptions } from "./wizard/step-game-options"
import { StepLootBox } from "./wizard/step-loot-box"
import { StepReview } from "./wizard/step-review"
import { StepSpinWheel } from "./wizard/step-spin-wheel"

interface GameCreatorValues {
  type: GameType
  collectionIds: string[]
  exclusiveCollectionIds: string[]
  autoPopulate: boolean
  includeExclusiveContent: boolean
  autoCreateSlots: boolean
  slotCount: number
  slots: Array<{ contentItemId: string; oddsPercent: number }>
  segmentCount: number
  segments: Array<{ contentItemId: string; oddsPercent: number }>
}

function distribute(count: number) {
  const base = Math.floor(100 / count)
  const rem = 100 - base * count
  return Array.from({ length: count }, (_, i) => ({
    contentItemId: "",
    oddsPercent: base + (i === 0 ? rem : 0),
  }))
}

const DEFAULT_VALUES: GameCreatorValues = {
  type: "loot-box",
  collectionIds: [],
  exclusiveCollectionIds: [],
  autoPopulate: false,
  includeExclusiveContent: false,
  autoCreateSlots: false,
  slotCount: SLOT_MIN,
  slots: distribute(SLOT_MIN),
  segmentCount: SEGMENT_MIN,
  segments: distribute(SEGMENT_MIN),
}

const gameResolver: Resolver<GameCreatorValues> = (values, ctx, opts) => {
  if (values?.type === "spin-wheel") {
    const subset = {
      type: "spin-wheel" as const,
      segmentCount: values.segmentCount,
      segments: values.segments,
    }
    return (
      makeZodResolver<typeof subset>(spinWheelGameSchema) as unknown as Resolver<GameCreatorValues>
    )(subset as unknown as GameCreatorValues, ctx, opts)
  }
  const subset = {
    type: "loot-box" as const,
    slotCount: values?.slotCount,
    slots: values?.slots,
  }
  return (
    makeZodResolver<typeof subset>(lootBoxGameSchema) as unknown as Resolver<GameCreatorValues>
  )(subset as unknown as GameCreatorValues, ctx, opts)
}

type Step = 0 | 1 | 2 | 3

function autoName(type: GameType, existing: GameRecord[]): string {
  const sameType = existing.filter((g) => g.type === type).length
  return `${GAME_TYPE_LABELS[type]} ${sameType + 1}`
}

function stepTitleFor(step: Step, type: GameType): string {
  if (step === 0) return "Pick game type"
  if (step === 1) return "Game options"
  if (step === 2) return type === "spin-wheel" ? "Configure spin wheel" : "Configure loot box"
  return "Review your game"
}

function AnimatedStepContent({
  children,
  stepKey,
}: {
  children: ReactNode
  stepKey: string
}) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    const from = outer.offsetHeight
    const to = inner.scrollHeight
    if (from === to) return
    outer.style.height = `${from}px`
    outer.style.overflow = "hidden"
    outer.getBoundingClientRect()
    outer.style.transition = "height 0.3s cubic-bezier(0.4,0,0.2,1)"
    outer.style.height = `${to}px`
    const tid = window.setTimeout(() => {
      outer.style.height = "auto"
      outer.style.overflow = ""
      outer.style.transition = ""
    }, 310)
    return () => window.clearTimeout(tid)
  }, [stepKey])

  return (
    <div ref={outerRef}>
      <div ref={innerRef} key={stepKey} className="animate-in fade-in duration-200">
        {children}
      </div>
    </div>
  )
}

export interface GameCreatorSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  existingGames: GameRecord[]
  onCreated: (game: GameRecord) => void
}

export function GameCreatorSheet({
  open,
  onOpenChange,
  existingGames,
  onCreated,
}: GameCreatorSheetProps) {
  const [step, setStep] = useState<Step>(0)
  const [contentCreatorOpen, setContentCreatorOpen] = useState(false)
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [validating, setValidating] = useState(false)

  const { items } = useContentLibrary()

  const methods = useForm<GameCreatorValues>({
    resolver: gameResolver,
    defaultValues: DEFAULT_VALUES,
    mode: "onSubmit",
  })

  const { handleSubmit, reset, trigger, setValue, getValues } = methods

  useEffect(() => {
    if (!open) {
      reset(DEFAULT_VALUES)
      // Delay step reset until after the close animation finishes so the
      // content doesn't flash back to step 0 while the modal is fading out.
      const tid = window.setTimeout(() => setStep(0), 350)
      setContentCreatorOpen(false)
      setActiveSlotIndex(null)
      setSubmitting(false)
      setValidating(false)
      return () => window.clearTimeout(tid)
    }
  }, [open, reset])

  const type = methods.watch("type")

  const stepFields = useMemo<Array<keyof GameCreatorValues>>(() => {
    if (step === 0) return ["type"]
    if (step === 2) return type === "spin-wheel" ? ["segments", "segmentCount"] : ["slots", "slotCount"]
    return []
  }, [step, type])

  async function handleNext() {
    if (validating) return
    setValidating(true)
    try {
      if (step === 1) {
        const collectionIds = getValues("collectionIds") as string[]
        const exclusiveCollectionIds = getValues("exclusiveCollectionIds") as string[]
        const autoPopulate = getValues("autoPopulate")
        const includeExclusiveContent = getValues("includeExclusiveContent")
        const autoCreateSlots = getValues("autoCreateSlots")
        const currentType = getValues("type")
        const isSpinWheel = currentType === "spin-wheel"
        const arrField = isSpinWheel ? "segments" : "slots"
        const countField = isSpinWheel ? "segmentCount" : "slotCount"
        const slotMin = isSpinWheel ? SEGMENT_MIN : SLOT_MIN
        const slotMax = isSpinWheel ? SEGMENT_MAX : SLOT_MAX

        if (autoPopulate && collectionIds.length === 0) {
          toastManager.add({
            type: "error",
            title: "Select a collection",
            description: "Pick at least one gamified collection to auto-populate slots.",
          })
          return
        }

        const pool = items.filter((item) => {
          if (collectionIds.length > 0 && collectionIds.includes(item.collectionId ?? "")) return true
          if (includeExclusiveContent) {
            if (exclusiveCollectionIds.length > 0) return exclusiveCollectionIds.includes(item.collectionId ?? "")
            return item.tier === "exclusive"
          }
          return false
        })

        if (autoPopulate && pool.length === 0) {
          toastManager.add({
            type: "error",
            title: "No content to populate",
            description: "The selected collection(s) have no content items. Add content first.",
          })
          return
        }

        if (autoPopulate) {
          let count = getValues(countField) as number
          if (autoCreateSlots) {
            count = Math.max(slotMin, Math.min(slotMax, pool.length || slotMin))
          }
          count = Math.max(slotMin, Math.min(slotMax, count))

          const shuffled = [...pool].sort(() => Math.random() - 0.5)
          const base = Math.floor(100 / count)
          const rem = 100 - base * count
          const newSlots = Array.from({ length: count }, (_, i) => ({
            contentItemId: shuffled[i]?.id ?? "",
            oddsPercent: base + (i === 0 ? rem : 0),
          }))
          setValue(arrField, newSlots, { shouldValidate: false })
          setValue(countField, count, { shouldValidate: false })
          setStep(3)
          return
        }

        // Not auto-populate: initialise slots for step 2
        let count = getValues(countField) as number
        if (autoCreateSlots) {
          count = Math.max(slotMin, Math.min(slotMax, pool.length || slotMax))
        }
        count = Math.max(slotMin, Math.min(slotMax, count))
        const base = Math.floor(100 / count)
        const rem = 100 - base * count
        const newSlots = Array.from({ length: count }, (_, i) => ({
          contentItemId: "",
          oddsPercent: base + (i === 0 ? rem : 0),
        }))
        setValue(arrField, newSlots, { shouldValidate: false })
        setValue(countField, count, { shouldValidate: false })
        setStep(2)
        return
      }

      if (stepFields.length > 0) {
        const ok = await trigger(stepFields)
        if (!ok) return
      }

      if (step < 3) setStep((s) => (s + 1) as Step)
    } finally {
      setValidating(false)
    }
  }

  function handleBack() {
    if (step === 0) {
      onOpenChange(false)
      return
    }
    if (step === 3 && getValues("autoPopulate")) {
      setStep(1)
      return
    }
    setStep((s) => Math.max(0, s - 1) as Step)
  }

  const onSubmit = handleSubmit(
    async (values) => {
      const collectionIds = getValues("collectionIds") as string[]
      const slotArray = values.type === "spin-wheel" ? values.segments : values.slots

      const payload: CreateGamePayload = {
        type: values.type,
        name: autoName(values.type, existingGames),
        collectionId: collectionIds[0] ?? "",
        slots: slotArray.map((s) => ({
          contentItemId: s.contentItemId,
          oddsPercent: s.oddsPercent,
        })),
      }

      setSubmitting(true)
      try {
        const created = await createGame(payload)
        onCreated(created)
        toastManager.add({
          type: "success",
          title: "Game saved",
          description: `${created.name} is ready to play.`,
        })
        onOpenChange(false)
      } catch (err) {
        const message = err instanceof Error ? err.message : "Could not save game"
        toastManager.add({ type: "error", title: "Save failed", description: message })
      } finally {
        setSubmitting(false)
      }
    },
    (errors) => {
      const raw = errors as Record<string, { message?: string } | undefined>
      const message =
        raw.slots?.message ??
        raw.segments?.message ??
        "Fix the errors above and try again."
      toastManager.add({ type: "error", title: "Cannot create game", description: message })
    },
  )

  function openContentCreator(slotIndex: number) {
    setActiveSlotIndex(slotIndex)
    setContentCreatorOpen(true)
  }

  function handleContentCreated(item: ContentItem) {
    if (activeSlotIndex !== null) {
      const currentType = getValues("type")
      const arrField = currentType === "spin-wheel" ? "segments" : "slots"
      setValue(`${arrField}.${activeSlotIndex}.contentItemId`, item.id, { shouldValidate: true })
    }
    setActiveSlotIndex(null)
  }

  // The primary collection locked for content creation inside the game wizard
  const activeCollectionId = (methods.watch("collectionIds") as string[])[0]

  return (
    <>
      <ResponsiveSheet
        open={open}
        onOpenChange={onOpenChange}
        title={stepTitleFor(step, type)}
        description={
          <span className="text-xs text-muted-foreground">Step {step + 1} of 4</span>
        }
        footer={
          <>
            <Button
              variant="ghost"
              type="button"
              className="cursor-pointer"
              onClick={handleBack}
              disabled={submitting}
            >
              {step === 0 ? "Cancel" : "Back"}
            </Button>
            {step < 3 ? (
              <Button
                key="next"
                type="button"
                className="cursor-pointer"
                onClick={handleNext}
                disabled={!type || validating}
              >
                Next
              </Button>
            ) : (
              <Button
                key="submit"
                type="submit"
                form="game-creator-form"
                className="cursor-pointer"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Spinner className="mr-2 size-4" />
                    Creating…
                  </>
                ) : (
                  <>
                    <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-4" />
                    Create game
                  </>
                )}
              </Button>
            )}
          </>
        }
      >
        <FormProvider {...methods}>
          <form
            id="game-creator-form"
            onSubmit={(e) => {
              if (step !== 3) { e.preventDefault(); return }
              onSubmit(e)
            }}
          >
            <AnimatedStepContent stepKey={step === 2 ? `${step}-${type}` : `${step}`}>
              {step === 0 ? <StepGameType /> : null}
              {step === 1 ? <StepGameOptions /> : null}
              {step === 2 && type === "loot-box" ? (
                <StepLootBox onOpenCreateContent={openContentCreator} />
              ) : null}
              {step === 2 && type === "spin-wheel" ? (
                <StepSpinWheel onOpenCreateContent={openContentCreator} />
              ) : null}
              {step === 3 ? <StepReview /> : null}
            </AnimatedStepContent>
          </form>
        </FormProvider>
      </ResponsiveSheet>

      <ContentCreatorSheet
        open={contentCreatorOpen}
        onOpenChange={setContentCreatorOpen}
        onCreated={handleContentCreated}
        initialTier="gamified"
        lockedTier="gamified"
        initialCollectionId={activeCollectionId || undefined}
        lockedCollectionId={activeCollectionId || undefined}
      />
    </>
  )
}
