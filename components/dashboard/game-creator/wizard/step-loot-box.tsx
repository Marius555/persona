"use client"

import { GiftIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { SlotsEditor } from "./slots-editor"

export function StepLootBox({
  onOpenCreateContent,
}: {
  onOpenCreateContent: (slotIndex: number) => void
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="grid size-14 place-items-center rounded-xl bg-muted text-muted-foreground">
        <HugeiconsIcon icon={GiftIcon} strokeWidth={1.8} className="size-9" />
      </div>
      <div className="w-full">
        <SlotsEditor mode="loot-box" onOpenCreateContent={onOpenCreateContent} />
      </div>
    </div>
  )
}
