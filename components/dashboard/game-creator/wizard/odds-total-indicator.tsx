"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { ODDS_TOTAL } from "@/lib/game-creator/constants"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export function OddsTotalIndicator({
  fieldName,
}: {
  fieldName: "slots" | "segments"
}) {
  const { control } = useFormContext()
  const watched = useWatch({
    control,
    name: fieldName,
  }) as Array<{ oddsPercent?: number }> | undefined

  const total = (watched ?? []).reduce(
    (sum, x) => sum + (Number.isFinite(x?.oddsPercent) ? (x.oddsPercent as number) : 0),
    0,
  )
  const valid = total === ODDS_TOTAL

  return (
    <Badge
      variant={valid ? "success" : "error"}
      size="lg"
      className={cn("tabular-nums", !valid && "border border-destructive/24")}
    >
      {total} / {ODDS_TOTAL}%
    </Badge>
  )
}
