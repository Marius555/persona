"use client"

import { useRef, useState } from "react"
import { MagicWand01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { rollSlot } from "@/lib/game-creator/weighted-random"
import type { GameRecord } from "@/lib/game-creator/rest"
import { Button } from "@/components/ui/button"
import { useContentLibrary } from "../content-library/content-library-context"
import { PlayResult } from "./play-result"
import { WheelSvg, computeSegmentTargetRotation } from "./wheel-svg"

const SPIN_MS = 3000

export function SpinWheelPlay({
  game,
  onClose,
}: {
  game: GameRecord
  onClose: () => void
}) {
  const { getItem } = useContentLibrary()
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winningIndex, setWinningIndex] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const totalRotation = useRef(0)

  function spin() {
    if (spinning) return
    const { index } = rollSlot(game.slots)
    setWinningIndex(index)
    const additional = computeSegmentTargetRotation(game.slots, index, 5)
    totalRotation.current += additional
    setRotation(totalRotation.current)
    setSpinning(true)
    window.setTimeout(() => {
      setRevealed(true)
      setSpinning(false)
    }, SPIN_MS)
  }

  function reset() {
    setRevealed(false)
    setWinningIndex(null)
    // Keep the wheel's last rotation so it doesn't snap back; next spin keeps adding.
  }

  if (revealed && winningIndex !== null) {
    const slot = game.slots[winningIndex]
    const item = slot.contentItemId ? getItem(slot.contentItemId) ?? null : null
    return <PlayResult item={item} onPlayAgain={reset} onClose={onClose} />
  }

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="relative">
        {/* Pointer */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1.5"
        >
          <div
            className="size-0"
            style={{
              borderLeft: "10px solid transparent",
              borderRight: "10px solid transparent",
              borderTop: "16px solid var(--color-primary)",
            }}
          />
        </div>
        <div
          className="rounded-full p-2"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? `transform ${SPIN_MS}ms cubic-bezier(0.17, 0.67, 0.24, 0.99)`
              : "none",
          }}
        >
          <WheelSvg segments={game.slots} size={280} />
        </div>
      </div>

      <Button
        type="button"
        size="lg"
        className="cursor-pointer"
        onClick={spin}
        disabled={spinning}
      >
        <HugeiconsIcon icon={MagicWand01Icon} strokeWidth={2} className="size-4" />
        {spinning ? "Spinning…" : "Spin"}
      </Button>
    </div>
  )
}
