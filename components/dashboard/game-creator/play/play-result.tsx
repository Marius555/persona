"use client"

import { GameController01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Mascot } from "@/components/landing/mascot"
import { Button } from "@/components/ui/button"
import type { ContentItem } from "@/lib/game-creator/schemas"
import { ContentCard } from "../content-library/content-card"
import { ContentTypeIcon } from "../content-library/content-type-icon"

export function PlayResult({
  item,
  onPlayAgain,
  onClose,
}: {
  item: ContentItem | null
  onPlayAgain: () => void
  onClose: () => void
}) {
  return (
    <div className="flex animate-in fade-in flex-col items-center gap-6 py-6 text-center">
      {item ? (
        <>
          <div className="relative grid size-24 place-items-center rounded-2xl bg-primary/8 text-primary">
            <div className="absolute inset-0 -z-10 rounded-2xl bg-primary/12 blur-xl" />
            <ContentTypeIcon type={item.type} className="size-10" />
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-primary">
              You won!
            </div>
            <div className="text-xl font-semibold">{item.title}</div>
            {item.description ? (
              <p className="max-w-sm text-sm text-muted-foreground">{item.description}</p>
            ) : null}
          </div>
          <div className="w-full max-w-sm">
            <div className="rounded-xl border border-input bg-card p-3 dark:bg-input/16">
              <ContentCard item={item} />
            </div>
          </div>
        </>
      ) : (
        <>
          <Mascot size={120} className="select-none" />
          <div className="flex flex-col items-center gap-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              No prize this time
            </div>
            <div className="text-xl font-semibold">Better luck next spin</div>
            <p className="max-w-sm text-sm text-muted-foreground">
              That slot was empty — try again to win something next time.
            </p>
          </div>
        </>
      )}

      <div className="flex w-full max-w-sm flex-col gap-2 sm:flex-row sm:justify-center">
        <Button
          type="button"
          size="lg"
          className="cursor-pointer"
          onClick={onPlayAgain}
        >
          <HugeiconsIcon icon={GameController01Icon} strokeWidth={2} className="size-4" />
          Play again
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="cursor-pointer"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </div>
  )
}
