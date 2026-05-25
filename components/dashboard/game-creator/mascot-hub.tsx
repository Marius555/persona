"use client"

import { useCallback, useEffect, useState } from "react"
import { Add01Icon, SparklesIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Mascot } from "@/components/landing/mascot"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toastManager } from "@/components/ui/toast"
import {
  deleteGame as restDeleteGame,
  listGames,
  type GameRecord,
} from "@/lib/game-creator/rest"
import { ContentLibraryProvider } from "./content-library/content-library-context"
import { GameCreatorSheet } from "./game-creator-sheet"
import { GamesList } from "./games-list"
import { PlayGameSheet } from "./play/play-game-sheet"

export function MascotHub() {
  return (
    <ContentLibraryProvider>
      <MascotHubInner />
    </ContentLibraryProvider>
  )
}

function MascotHubInner() {
  const [games, setGames] = useState<GameRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [creatorOpen, setCreatorOpen] = useState(false)
  const [playingGame, setPlayingGame] = useState<GameRecord | null>(null)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    let cancelled = false
    listGames()
      .then((fresh) => {
        if (!cancelled) setGames(fresh)
      })
      .catch(() => {
        if (!cancelled) setGames([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleCreated = useCallback((game: GameRecord) => {
    setGames((prev) => [game, ...prev])
  }, [])

  const handleDelete = useCallback(async (id: string) => {
    setDeletingIds((prev) => new Set(prev).add(id))
    try {
      await restDeleteGame(id)
      setGames((prev) => prev.filter((g) => g.id !== id))
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not delete game"
      toastManager.add({ type: "error", title: "Delete failed", description: message })
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }, [])

  const isEmpty = !loading && games.length === 0

  return (
    <div className="flex flex-1 flex-col p-4 sm:p-6">
      {loading ? (
        <div className="flex flex-1 items-center justify-center">
          <Spinner className="size-6" />
        </div>
      ) : isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <Mascot size={220} className="select-none" />
          <div className="flex max-w-md flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground">
              Spin up a loot box or a spin wheel and drop in the content you want fans to win.
            </p>
            <Button size="lg" className="cursor-pointer" onClick={() => setCreatorOpen(true)}>
              <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-4" />
              Create a Game
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-8">
          <div className="flex flex-col items-center gap-4">
            <Mascot size={140} className="select-none" />
            <Button
              variant="outline"
              size="lg"
              className="cursor-pointer"
              onClick={() => setCreatorOpen(true)}
            >
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
              New game
            </Button>
          </div>
          <GamesList
            games={games}
            onPlay={setPlayingGame}
            onDelete={handleDelete}
            deletingIds={deletingIds}
          />
        </div>
      )}

      <GameCreatorSheet
        open={creatorOpen}
        onOpenChange={setCreatorOpen}
        existingGames={games}
        onCreated={handleCreated}
      />
      {playingGame ? (
        <PlayGameSheet
          key={playingGame.id}
          game={playingGame}
          open
          onOpenChange={(o) => {
            if (!o) setPlayingGame(null)
          }}
        />
      ) : null}
    </div>
  )
}
