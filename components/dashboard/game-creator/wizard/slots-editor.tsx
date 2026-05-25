"use client"

import { useEffect, useRef } from "react"
import {
  useFieldArray,
  useFormContext,
  type ArrayPath,
  type FieldValues,
  type FieldError,
} from "react-hook-form"
import {
  ODDS_TOTAL,
  SEGMENT_COLORS,
  SEGMENT_MAX,
  SEGMENT_MIN,
  SLOT_MAX,
  SLOT_MIN,
} from "@/lib/game-creator/constants"
import { SlotRow } from "./slot-row"

type EditorMode = "loot-box" | "spin-wheel"

const MODE_CONFIG: Record<
  EditorMode,
  {
    arrayField: "slots" | "segments"
    countField: "slotCount" | "segmentCount"
    label: string
    countLabel: string
    min: number
    max: number
  }
> = {
  "loot-box": {
    arrayField: "slots",
    countField: "slotCount",
    label: "Slot",
    countLabel: "Number of slots",
    min: SLOT_MIN,
    max: SLOT_MAX,
  },
  "spin-wheel": {
    arrayField: "segments",
    countField: "segmentCount",
    label: "Segment",
    countLabel: "Number of segments",
    min: SEGMENT_MIN,
    max: SEGMENT_MAX,
  },
}


export interface SlotsEditorProps {
  mode: EditorMode
  onOpenCreateContent: (slotIndex: number) => void
}

export function SlotsEditor({ mode, onOpenCreateContent }: SlotsEditorProps) {
  const config = MODE_CONFIG[mode]
  const { control, formState } = useFormContext()
  const containerRef = useRef<HTMLDivElement>(null)

  // Horizontal drag-to-scroll on the slot strip
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let startX = 0, scrollLeft = 0, isDown = false, hasDragged = false
    let savedTarget: Element | null = null, savedPX = 0, savedPY = 0

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isTrusted || e.button !== 0 || e.pointerType !== "mouse") return
      startX = e.clientX
      scrollLeft = el.scrollLeft
      isDown = true
      hasDragged = false
      savedTarget = e.target as Element
      savedPX = e.clientX
      savedPY = e.clientY
      e.stopPropagation()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDown) return
      const dx = startX - e.clientX
      if (Math.abs(dx) > 5) hasDragged = true
      if (hasDragged) el.scrollLeft = scrollLeft + dx
    }

    const onPointerUp = () => {
      if (!isDown) return
      isDown = false
      if (!hasDragged && savedTarget) {
        savedTarget.dispatchEvent(
          new PointerEvent("pointerdown", {
            bubbles: true,
            cancelable: true,
            clientX: savedPX,
            clientY: savedPY,
            pointerId: 1,
            pointerType: "mouse",
            isPrimary: true,
            button: 0,
            buttons: 1,
          }),
        )
      }
      savedTarget = null
      hasDragged = false
    }

    el.addEventListener("pointerdown", onPointerDown, true)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    return () => {
      el.removeEventListener("pointerdown", onPointerDown, true)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
    }
  }, [])

  const { fields } = useFieldArray<FieldValues>({
    control,
    name: config.arrayField as ArrayPath<FieldValues>,
  })

  return (
    <div className="flex flex-col gap-4">
      {/*
        Outer: scrollable, no visible scrollbar.
        Inner: min-w-full + justify-center → cards center when they fit the modal,
        left-align and scroll when they overflow.
      */}
      <div
        ref={containerRef}
        className="overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <div className="flex w-max min-w-full justify-center gap-2 py-0.5">
          {fields.map((field, index) => (
            <div key={field.id} className="w-[152px] h-[160px] shrink-0">
              <SlotRow
                index={index}
                fieldName={config.arrayField}
                label={config.label}
                onOpenCreateContent={onOpenCreateContent}
                accentColor={
                  mode === "spin-wheel" ? SEGMENT_COLORS[index % SEGMENT_COLORS.length] : undefined
                }
              />
            </div>
          ))}
        </div>
      </div>

      {(() => {
        const arrayError = (formState.errors as Record<string, unknown>)[config.arrayField] as
          | FieldError
          | undefined
        return arrayError?.message ? (
          <p className="text-center text-xs text-destructive">{arrayError.message}</p>
        ) : (
          <p className="text-center text-xs text-muted-foreground">
            Click any slot to swap the item. Each {config.label.toLowerCase()} needs at least 1% and all must total {ODDS_TOTAL}%.
          </p>
        )
      })()}
    </div>
  )
}
