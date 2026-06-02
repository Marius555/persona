"use client"

import { Controller, useFormContext, useWatch } from "react-hook-form"
import { GiftIcon, MagicWand01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  GAME_TYPE_LABELS,
  type GameType,
  ODDS_MIN,
  ODDS_TOTAL,
  SEGMENT_COLORS,
} from "@/lib/game-creator/constants"
import { Badge } from "@/components/ui/badge"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field"
import { Separator } from "@/components/ui/separator"
import { useContentLibrary } from "../content-library/content-library-context"
import { ContentCard } from "../content-library/content-card"
import { WheelFrame, WheelSegments } from "../play/wheel-svg"

const GAME_ICONS = {
  "loot-box": GiftIcon,
  "spin-wheel": MagicWand01Icon,
}

interface Row {
  contentItemId?: string
  oddsPercent?: number
}

export function StepReview() {
  const { control } = useFormContext()
  const type = useWatch({ control, name: "type" }) as GameType | undefined
  const slots = (useWatch({ control, name: "slots" }) as Row[] | undefined) ?? []
  const segments = (useWatch({ control, name: "segments" }) as Row[] | undefined) ?? []
  const rows = type === "spin-wheel" ? segments : slots
  const fieldName = type === "spin-wheel" ? "segments" : "slots"
  const label = type === "spin-wheel" ? "Segment" : "Slot"

  const { getItem } = useContentLibrary()

  const total = rows.reduce(
    (s, r) => s + (Number.isFinite(r?.oddsPercent) ? (r.oddsPercent as number) : 0),
    0,
  )

  const GameIcon = type ? GAME_ICONS[type] : GiftIcon

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col items-center gap-2 py-2">
        {type === "spin-wheel" ? (
          <div className="relative" style={{ width: 180, height: 180 }}>
            <div className="absolute inset-0">
              <WheelFrame size={180} />
            </div>
            <div className="absolute inset-0">
              <WheelSegments
                segments={segments.map((s) => ({ oddsPercent: s.oddsPercent ?? 0 }))}
                size={180}
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[10px] font-bold uppercase tracking-wide text-white"
              style={{
                width: 54,
                height: 54,
                background: "radial-gradient(circle at 35% 30%, #7c4dff, #3d1a8a)",
                boxShadow: "0 0 0 3px #c8893f, 0 0 0 4px #7d5024",
              }}
            >
              Spin
            </div>
          </div>
        ) : (
          <div className="grid size-14 place-items-center rounded-xl bg-muted text-muted-foreground">
            <HugeiconsIcon icon={GameIcon} strokeWidth={1.8} className="size-9" />
          </div>
        )}
        <div className="flex flex-col items-center gap-1.5">
          <span className="font-semibold">{type ? GAME_TYPE_LABELS[type] : "—"}</span>
          <Badge variant={total === ODDS_TOTAL ? "success" : "error"} size="lg">
            Total odds {total}%
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Slot list */}
      <div className="max-h-[240px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="flex flex-col gap-1.5">
          {rows.map((row, i) => {
            const item = row.contentItemId ? getItem(row.contentItemId) : undefined

            const otherTotal = rows.reduce(
              (s, r, j) =>
                j !== i && Number.isFinite(r?.oddsPercent) ? s + (r.oddsPercent as number) : s,
              0,
            )
            const maxAllowed = Math.max(ODDS_MIN, ODDS_TOTAL - otherTotal)

            return (
              <div
                key={i}
                className="flex items-center gap-2 rounded-lg border bg-background p-2 dark:bg-input/16"
              >
                <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  {type === "spin-wheel" ? (
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: SEGMENT_COLORS[i % SEGMENT_COLORS.length] }}
                    />
                  ) : null}
                  {label} {i + 1}
                </div>
                <div className="min-w-0 flex-1 overflow-hidden">
                  {item ? (
                    <ContentCard item={item} compact />
                  ) : (
                    <span className="text-sm text-muted-foreground">No prize</span>
                  )}
                </div>
                {/* Editable odds */}
                <div className="shrink-0">
                  <Controller
                    control={control}
                    name={`${fieldName}.${i}.oddsPercent`}
                    render={({ field }) => (
                      <NumberField
                        value={typeof field.value === "number" ? field.value : null}
                        onValueChange={(v) => field.onChange(v ?? 0)}
                        min={ODDS_MIN}
                        max={maxAllowed}
                        step={1}
                        aria-label={`${label} ${i + 1} odds`}
                      >
                        <NumberFieldGroup className="h-8 w-28 items-center">
                          <NumberFieldDecrement />
                          <NumberFieldInput className="text-center text-sm px-0 tabular-nums" />
                          <span className="select-none self-center pr-1 text-xs font-medium text-muted-foreground">%</span>
                          <NumberFieldIncrement />
                        </NumberFieldGroup>
                      </NumberField>
                    )}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
