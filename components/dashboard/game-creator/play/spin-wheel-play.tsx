"use client"

import { useRef, useState } from "react"
import { rollSlot } from "@/lib/game-creator/weighted-random"
import type { GameRecord } from "@/lib/game-creator/rest"
import { useContentLibrary } from "../content-library/content-library-context"
import { PlayResult } from "./play-result"
import { WheelFrame, WheelSegments, computeSegmentTargetRotation } from "./wheel-svg"

const SPIN_MS = 3000
const WHEEL_SIZE = 280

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

  const hubSize = Math.round(WHEEL_SIZE * 0.3)

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="relative" style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
        {/* Static bronze frame + rivets */}
        <div className="absolute inset-0">
          <WheelFrame size={WHEEL_SIZE} />
        </div>

        {/* Rotating segment disk */}
        <div
          className="absolute inset-0"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? `transform ${SPIN_MS}ms cubic-bezier(0.17, 0.67, 0.24, 0.99)`
              : "none",
          }}
        >
          <WheelSegments segments={game.slots} size={WHEEL_SIZE} />
        </div>

        {/* Bronze pointer at top, pointing down into the wheel */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1"
        >
          <svg width={28} height={24} viewBox="0 0 28 24">
            <defs>
              <linearGradient id="wheel-pointer" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f6d3a0" />
                <stop offset="100%" stopColor="#a96f33" />
              </linearGradient>
            </defs>
            <path
              d="M2 2 H26 L14 22 Z"
              fill="url(#wheel-pointer)"
              stroke="#6b4420"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Clickable center SPIN hub */}
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          aria-label="Spin the wheel"
          className="absolute left-1/2 top-1/2 z-20 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-bold uppercase tracking-wide text-white transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-80 disabled:hover:scale-100"
          style={{
            width: hubSize,
            height: hubSize,
            background: "radial-gradient(circle at 35% 30%, #7c4dff, #3d1a8a)",
            boxShadow:
              "0 0 0 4px #c8893f, 0 0 0 6px #7d5024, 0 4px 10px rgba(0,0,0,0.35)",
            fontSize: Math.round(hubSize * 0.22),
          }}
        >
          {spinning ? "…" : "Spin"}
        </button>
      </div>
    </div>
  )
}
