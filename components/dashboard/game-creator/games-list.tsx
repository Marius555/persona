"use client"

import type { GameRecord } from "@/lib/game-creator/rest"
import { GameCard } from "./game-card"

export function GamesList({
  games,
  onPlay,
  onDelete,
  deletingIds,
}: {
  games: GameRecord[]
  onPlay: (game: GameRecord) => void
  onDelete: (id: string) => void
  deletingIds?: Set<string>
}) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {games.map((game) => (
        <GameCard
          key={game.id}
          game={game}
          onPlay={onPlay}
          onDelete={onDelete}
          deleting={deletingIds?.has(game.id)}
        />
      ))}
    </div>
  )
}
