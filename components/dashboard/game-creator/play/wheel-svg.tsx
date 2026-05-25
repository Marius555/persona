"use client"

import { SEGMENT_COLORS } from "@/lib/game-creator/constants"

interface Segment {
  oddsPercent: number
}

export function WheelSvg({
  segments,
  size = 280,
}: {
  segments: Segment[]
  size?: number
}) {
  const r = size / 2
  const total = segments.reduce((s, x) => s + (x.oddsPercent || 0), 0)
  const denominator = total > 0 ? total : 1

  const pcts = segments.map((s) => (s.oddsPercent || 0) / denominator)
  const paths = pcts.map((pct, i) => {
    if (pct === 0) return null
    const startPct = pcts.slice(0, i).reduce((s, x) => s + x, 0)
    const endPct = startPct + pct
    const startAngle = startPct * Math.PI * 2 - Math.PI / 2
    const endAngle = endPct * Math.PI * 2 - Math.PI / 2
    const x1 = r + r * Math.cos(startAngle)
    const y1 = r + r * Math.sin(startAngle)
    const x2 = r + r * Math.cos(endAngle)
    const y2 = r + r * Math.sin(endAngle)
    const largeArc = pct > 0.5 ? 1 : 0
    const d = `M ${r} ${r} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`
    return (
      <path
        key={i}
        d={d}
        fill={SEGMENT_COLORS[i % SEGMENT_COLORS.length]}
        opacity={0.9}
      />
    )
  })

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
    >
      <circle cx={r} cy={r} r={r} fill="var(--muted)" />
      {paths}
      <circle cx={r} cy={r} r={r - 1} fill="none" stroke="var(--border)" strokeWidth={1} />
      <circle
        cx={r}
        cy={r}
        r={r / 5.5}
        fill="var(--background)"
        stroke="var(--border)"
        strokeWidth={1.5}
      />
    </svg>
  )
}

export function computeSegmentTargetRotation(
  segments: Segment[],
  winningIndex: number,
  extraTurns = 5,
): number {
  const total = segments.reduce((s, x) => s + (x.oddsPercent || 0), 0)
  if (total <= 0) return extraTurns * 360
  const startPct = segments.slice(0, winningIndex).reduce((s, x) => s + x.oddsPercent, 0)
  const segmentMid = startPct + segments[winningIndex].oddsPercent / 2
  const theta = (segmentMid / total) * 360
  // Rotate clockwise so the segment's center lands at 12 o'clock (under the pointer).
  return extraTurns * 360 + ((360 - theta) % 360)
}
