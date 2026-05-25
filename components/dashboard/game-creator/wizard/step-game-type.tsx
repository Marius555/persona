"use client"

import { Controller, useFormContext } from "react-hook-form"
import { GiftIcon, MagicWand01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  GAME_TYPES,
  GAME_TYPE_LABELS,
  type GameType,
} from "@/lib/game-creator/constants"
import { cn } from "@/lib/utils"

const GAME_DESCRIPTIONS: Record<GameType, string> = {
  "loot-box": "Fans open a hidden box to reveal a prize — you set the odds for each slot.",
  "spin-wheel": "Fans spin a colorful wheel — configure prizes and winning probabilities for each segment.",
}

const GAME_ICONS = {
  "loot-box": GiftIcon,
  "spin-wheel": MagicWand01Icon,
}

export function StepGameType({
  onSelect,
}: {
  onSelect?: (type: GameType) => void
}) {
  const { control } = useFormContext()

  return (
    <div className="flex flex-col gap-4">
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <div role="radiogroup" aria-label="Game type" className="grid gap-3 sm:grid-cols-2">
            {GAME_TYPES.map((t) => {
              const checked = field.value === t
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => {
                    field.onChange(t)
                    onSelect?.(t)
                  }}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-input bg-background p-5 text-center outline-none ring-ring/24 transition-colors focus-visible:border-ring focus-visible:ring-[3px] dark:bg-input/16",
                    checked &&
                      "border-primary bg-primary/8 dark:border-primary/40 dark:bg-primary/12",
                  )}
                >
                  <div
                    className={cn(
                      "grid size-14 place-items-center rounded-xl bg-muted text-muted-foreground transition-colors",
                      checked && "bg-primary/12 text-primary",
                    )}
                  >
                    <HugeiconsIcon
                      icon={GAME_ICONS[t]}
                      strokeWidth={1.8}
                      className="size-9"
                    />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{GAME_TYPE_LABELS[t]}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {GAME_DESCRIPTIONS[t]}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      />
    </div>
  )
}
