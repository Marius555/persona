"use client"

import { Delete02Icon, GameController01Icon, GiftIcon, MagicWand01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { GAME_TYPE_LABELS, type GameType } from "@/lib/game-creator/constants"
import type { GameRecord } from "@/lib/game-creator/rest"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const GAME_ICONS: Record<GameType, typeof GiftIcon> = {
  "loot-box": GiftIcon,
  "spin-wheel": MagicWand01Icon,
}

export function GameCard({
  game,
  onPlay,
  onDelete,
  deleting,
}: {
  game: GameRecord
  onPlay: (game: GameRecord) => void
  onDelete: (id: string) => void
  deleting?: boolean
}) {
  const prizeCount = game.slots.filter((s) => s.contentItemId.trim().length > 0).length
  const slotLabel = game.type === "spin-wheel" ? "segments" : "slots"

  return (
    <div
      className={cn(
        "relative flex flex-col gap-4 rounded-2xl border border-input bg-card p-5 dark:bg-input/16",
        deleting && "pointer-events-none opacity-50",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/8 text-primary">
          <HugeiconsIcon icon={GAME_ICONS[game.type]} strokeWidth={1.8} className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-semibold">{game.name}</div>
          <div className="truncate text-xs text-muted-foreground">
            {GAME_TYPE_LABELS[game.type]} · {game.slots.length} {slotLabel} · {prizeCount} prize
            {prizeCount === 1 ? "" : "s"}
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Delete game"
          className="cursor-pointer text-muted-foreground"
          onClick={() => onDelete(game.id)}
        >
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-4" />
        </Button>
      </div>
      <Button
        type="button"
        size="lg"
        className="cursor-pointer"
        onClick={() => onPlay(game)}
      >
        <HugeiconsIcon icon={GameController01Icon} strokeWidth={2} className="size-4" />
        Play
      </Button>
    </div>
  )
}
