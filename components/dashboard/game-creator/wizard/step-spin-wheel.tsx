"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { WheelFrame, WheelSegments } from "../play/wheel-svg"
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

  const size = 110
  const hubSize = Math.round(size * 0.3)

  return (
    <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed p-2">
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-0">
          <WheelFrame size={size} />
        </div>
        <div className="absolute inset-0">
          <WheelSegments
            segments={segments.map((s) => ({ oddsPercent: s?.oddsPercent ?? 0 }))}
            size={size}
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[8px] font-bold uppercase tracking-wide text-white"
          style={{
            width: hubSize,
            height: hubSize,
            background: "radial-gradient(circle at 35% 30%, #7c4dff, #3d1a8a)",
            boxShadow: "0 0 0 2px #c8893f, 0 0 0 3px #7d5024",
          }}
        >
          Spin
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Preview updates as you set odds</p>
    </div>
  )
}
