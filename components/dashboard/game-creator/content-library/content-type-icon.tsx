"use client"

import {
  CouponPercentIcon,
  CrownIcon,
  Image01Icon,
  TicketStarIcon,
  Video01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentType } from "@/lib/game-creator/constants"
import { cn } from "@/lib/utils"

const ICONS: Record<ContentType, typeof Image01Icon> = {
  photo: Image01Icon,
  video: Video01Icon,
  discount: CouponPercentIcon,
  membership: CrownIcon,
  event: TicketStarIcon,
}

export function ContentTypeIcon({
  type,
  className,
}: {
  type: ContentType
  className?: string
}) {
  return (
    <HugeiconsIcon
      icon={ICONS[type]}
      strokeWidth={1.8}
      className={cn("size-4 shrink-0", className)}
    />
  )
}
