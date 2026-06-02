"use client"

import type { ContentItem } from "@/lib/game-creator/schemas"
import { CONTENT_TYPE_LABELS } from "@/lib/game-creator/constants"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { ContentTypeIcon } from "./content-type-icon"

interface ContentCardProps {
  item: ContentItem
  className?: string
  compact?: boolean
  variant?: "list" | "grid"
  /** Object-fit for the grid thumbnail. `cover` fills the square uniformly. */
  fit?: "cover" | "contain"
  onClick?: () => void
}

export function ContentCard({
  item,
  className,
  compact = false,
  variant = "list",
  fit = "contain",
  onClick,
}: ContentCardProps) {
  if (variant === "grid") {
    const fitClass = fit === "cover" ? "object-cover" : "object-contain"
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "group relative w-full cursor-pointer overflow-hidden rounded-xl bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <div className="aspect-square w-full overflow-hidden">
          {item.previewUrl ? (
            item.type === "video" ? (
              <video
                src={item.previewUrl}
                className={cn("h-full w-full", fitClass)}
                muted
                playsInline
              />
            ) : (
              <img
                src={item.previewUrl}
                alt=""
                className={cn("h-full w-full", fitClass)}
              />
            )
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ContentTypeIcon type={item.type} className="size-10 text-white/20" />
            </div>
          )}
        </div>

        {/* Video indicator */}
        {item.type === "video" && item.previewUrl && (
          <div className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1">
            <ContentTypeIcon type="video" className="size-3 text-white" />
          </div>
        )}

        {/* Title overlay */}
        <div className="absolute bottom-2 right-2 max-w-[75%] truncate text-xs font-semibold text-white [text-shadow:0_1px_4px_rgba(0,0,0,1),0_0_12px_rgba(0,0,0,0.8)]">
          {item.title}
        </div>

        {/* Hover tint */}
        <div className="absolute inset-0 bg-transparent transition-colors group-hover:bg-black/10" />
      </button>
    )
  }

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2 text-left",
        className,
      )}
    >
      <div className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
        <ContentTypeIcon type={item.type} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{item.title}</div>
        {!compact ? (
          <div className="truncate text-xs text-muted-foreground">
            {CONTENT_TYPE_LABELS[item.type]}
            {item.isPaid && item.price !== undefined ? ` · $${item.price.toFixed(2)}` : null}
          </div>
        ) : null}
      </div>
      {item.tier === "exclusive" ? (
        <Badge variant="warning" size="sm">Exclusive</Badge>
      ) : item.tier === "gamified" ? (
        <Badge variant="success" size="sm">Gamified</Badge>
      ) : (
        <Badge variant={item.isPaid ? "info" : "success"} size="sm">
          {item.isPaid ? "Paid" : "Free"}
        </Badge>
      )}
    </div>
  )
}
