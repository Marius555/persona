"use client"

import { useId } from "react"
import { WHEEL_SEGMENT_COLORS } from "@/lib/game-creator/constants"

interface Segment {
  oddsPercent: number
}

// Fraction of the outer radius taken up by the colored segment disk. The
// remaining outer band is the bronze frame.
const INNER_RATIO = 0.82

/**
 * Rotating layer: the colored pie segments only. Drawn within the inner radius
 * so the bronze frame sits in the outer band. No frame/hub here — those live in
 * WheelFrame so they can stay static while this layer spins.
 */
export function WheelSegments({
  segments,
  size = 280,
}: {
  segments: Segment[]
  size?: number
}) {
  const r = size / 2
  const rInner = r * INNER_RATIO
  const total = segments.reduce((s, x) => s + (x.oddsPercent || 0), 0)
  const denominator = total > 0 ? total : 1

  const pcts = segments.map((s) => (s.oddsPercent || 0) / denominator)
  const paths = pcts.map((pct, i) => {
    if (pct === 0) return null
    const startPct = pcts.slice(0, i).reduce((s, x) => s + x, 0)
    const endPct = startPct + pct
    const startAngle = startPct * Math.PI * 2 - Math.PI / 2
    const endAngle = endPct * Math.PI * 2 - Math.PI / 2
    const x1 = r + rInner * Math.cos(startAngle)
    const y1 = r + rInner * Math.sin(startAngle)
    const x2 = r + rInner * Math.cos(endAngle)
    const y2 = r + rInner * Math.sin(endAngle)
    const largeArc = pct > 0.5 ? 1 : 0
    const d = `M ${r} ${r} L ${x1} ${y1} A ${rInner} ${rInner} 0 ${largeArc} 1 ${x2} ${y2} Z`
    return (
      <path
        key={i}
        d={d}
        fill={WHEEL_SEGMENT_COLORS[i % WHEEL_SEGMENT_COLORS.length]}
        stroke="#ffffffcc"
        strokeWidth={1.5}
        strokeLinejoin="round"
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
      <circle cx={r} cy={r} r={rInner} fill="var(--muted)" />
      {paths}
      <circle
        cx={r}
        cy={r}
        r={rInner}
        fill="none"
        stroke="#ffffff55"
        strokeWidth={1}
      />
    </svg>
  )
}

/**
 * Static layer: the bronze metallic ring with rivets. Leaves a transparent
 * center hole (radius = INNER_RATIO * r) so the rotating segments show through.
 */
export function WheelFrame({ size = 280 }: { size?: number }) {
  const uid = useId()
  const bronzeId = `bronze-${uid}`
  const rivetId = `rivet-${uid}`
  const r = size / 2
  const rInner = r * INNER_RATIO
  // Ring spans from rInner out to the edge; rivets sit on its mid-line.
  const ringMid = (rInner + r) / 2
  const rivetR = Math.max(2.5, size * 0.018)
  const rivetCount = 8
  const rivets = Array.from({ length: rivetCount }, (_, i) => {
    const a = (i / rivetCount) * Math.PI * 2 - Math.PI / 2
    return {
      cx: r + ringMid * Math.cos(a),
      cy: r + ringMid * Math.sin(a),
    }
  })

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bronzeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6d3a0" />
          <stop offset="35%" stopColor="#d49a52" />
          <stop offset="70%" stopColor="#a96f33" />
          <stop offset="100%" stopColor="#7d5024" />
        </linearGradient>
        <radialGradient id={rivetId} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffe6a0" />
          <stop offset="60%" stopColor="#d49a52" />
          <stop offset="100%" stopColor="#8a5a28" />
        </radialGradient>
      </defs>

      {/* Bronze ring: a thick stroke from rInner to the outer edge. */}
      <circle
        cx={r}
        cy={r}
        r={ringMid}
        fill="none"
        stroke={`url(#${bronzeId})`}
        strokeWidth={r - rInner}
      />
      {/* Outer dark edge bevel */}
      <circle cx={r} cy={r} r={r - 0.75} fill="none" stroke="#6b4420" strokeWidth={1.5} />
      {/* Inner light bevel where frame meets segments */}
      <circle cx={r} cy={r} r={rInner + 0.75} fill="none" stroke="#ffe6b8" strokeWidth={1.5} opacity={0.7} />

      {/* Rivets */}
      {rivets.map((p, i) => (
        <g key={i}>
          <circle cx={p.cx} cy={p.cy} r={rivetR + 1} fill="#6b4420" opacity={0.5} />
          <circle cx={p.cx} cy={p.cy} r={rivetR} fill={`url(#${rivetId})`} />
        </g>
      ))}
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
