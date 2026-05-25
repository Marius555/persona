"use client"

import { useState } from "react"
import { GiftIcon, MagicWand01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { rollSlot } from "@/lib/game-creator/weighted-random"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { GameRecord } from "@/lib/game-creator/rest"
import { useContentLibrary } from "../content-library/content-library-context"
import { PlayResult } from "./play-result"

const REVEAL_MS = 800

export function LootBoxPlay({
  game,
  onClose,
}: {
  game: GameRecord
  onClose: () => void
}) {
  const { getItem } = useContentLibrary()
  const [openingIndex, setOpeningIndex] = useState<number | null>(null)
  const [winningIndex, setWinningIndex] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)

  function play(clickedIndex: number | null) {
    if (openingIndex !== null) return
    const { index } = rollSlot(game.slots)
    setWinningIndex(index)
    // The visually-opened box is the one the user clicked. If "Open random",
    // we open the winning box so the visual matches the result.
    setOpeningIndex(clickedIndex ?? index)
    window.setTimeout(() => setRevealed(true), REVEAL_MS)
  }

  function reset() {
    setOpeningIndex(null)
    setWinningIndex(null)
    setRevealed(false)
  }

  if (revealed && winningIndex !== null) {
    const slot = game.slots[winningIndex]
    const item = slot.contentItemId ? getItem(slot.contentItemId) ?? null : null
    return <PlayResult item={item} onPlayAgain={reset} onClose={onClose} />
  }

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <p className="text-center text-sm text-muted-foreground">
        Pick a box to open — or let your luck decide.
      </p>
      <div
        className={cn(
          "grid w-full gap-3",
          game.slots.length <= 3 ? "grid-cols-3" : game.slots.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-5",
        )}
      >
        {game.slots.map((_, i) => {
          const isOpening = openingIndex === i
          const isDimmed = openingIndex !== null && openingIndex !== i
          return (
            <button
              key={i}
              type="button"
              onClick={() => play(i)}
              disabled={openingIndex !== null}
              className={cn(
                "group relative aspect-square cursor-pointer rounded-2xl border border-input bg-card text-primary outline-none ring-ring/24 transition-all duration-300 focus-visible:border-ring focus-visible:ring-[3px] disabled:cursor-default dark:bg-input/16",
                isOpening &&
                  "border-primary bg-primary/8 dark:border-primary/40 dark:bg-primary/12",
                isDimmed && "opacity-40",
              )}
              style={{
                transform: isOpening ? "scale(1.08) rotate(-3deg)" : "scale(1)",
                transition: "transform 700ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 300ms",
              }}
            >
              {isOpening ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl"
                  style={{
                    boxShadow:
                      "0 0 0 2px var(--color-primary), 0 0 32px 4px color-mix(in srgb, var(--color-primary) 50%, transparent)",
                  }}
                />
              ) : null}
              <div className="absolute inset-0 grid place-items-center">
                <HugeiconsIcon
                  icon={isOpening ? MagicWand01Icon : GiftIcon}
                  strokeWidth={1.5}
                  className="size-10 transition-transform"
                />
              </div>
            </button>
          )
        })}
      </div>
      <Button
        type="button"
        size="lg"
        variant="outline"
        className="cursor-pointer"
        onClick={() => play(null)}
        disabled={openingIndex !== null}
      >
        <HugeiconsIcon icon={MagicWand01Icon} strokeWidth={2} className="size-4" />
        Open a random box
      </Button>
    </div>
  )
}
