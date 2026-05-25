"use client"

import type { GameRecord } from "@/lib/game-creator/rest"
import { ResponsiveSheet } from "../responsive-sheet"
import { LootBoxPlay } from "./loot-box-play"
import { SpinWheelPlay } from "./spin-wheel-play"

export function PlayGameSheet({
  game,
  open,
  onOpenChange,
}: {
  game: GameRecord
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={game.name}
      description={
        <span className="text-xs text-muted-foreground">
          {game.type === "spin-wheel" ? "Spin the wheel" : "Open a box"}
        </span>
      }
    >
      {game.type === "spin-wheel" ? (
        <SpinWheelPlay game={game} onClose={() => onOpenChange(false)} />
      ) : (
        <LootBoxPlay game={game} onClose={() => onOpenChange(false)} />
      )}
    </ResponsiveSheet>
  )
}
