"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { SEGMENT_COLORS } from "@/lib/game-creator/constants"
import { SlotsEditor } from "./slots-editor"

export function StepSpinWheel({
  onOpenCreateContent,
}: {
  onOpenCreateContent: (segmentIndex: number) => void
}) {
  return (
    <div className="flex flex-col gap-5">
      <WheelPreview />
      <SlotsEditor mode="spin-wheel" onOpenCreateContent={onOpenCreateContent} />
    </div>
  )
}

function WheelPreview() {
  const { control } = useFormContext()
  const segments =
    (useWatch({ control, name: "segments" }) as
      | Array<{ contentItemId?: string; oddsPercent?: number }>
      | undefined) ?? []

  const total = segments.reduce(
    (s, x) => s + (Number.isFinite(x?.oddsPercent) ? (x.oddsPercent as number) : 0),
    0,
  )

  const denominator = total > 0 ? total : 1
  const size = 110
  const r = size / 2

  const pcts = segments.map((s) => (s?.oddsPercent ?? 0) / denominator)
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
        opacity={0.85}
      />
    )
  })

  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed p-2">
      <div className="relative">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle cx={r} cy={r} r={r} fill="var(--muted)" />
          {paths}
          <circle cx={r} cy={r} r={r - 1} fill="none" stroke="var(--border)" strokeWidth={1} />
          <circle cx={r} cy={r} r={r / 6} fill="var(--background)" stroke="var(--border)" strokeWidth={1.5} />
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">Preview updates as you set odds</p>
    </div>
  )
}
