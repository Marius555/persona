"use client"

import { useState } from "react"
import { Add01Icon, ArrowDown01Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { useContentLibrary } from "./content-library-context"
import { ContentCard } from "./content-card"

export interface ContentPickerProps {
  value: string
  onChange: (id: string) => void
  onCreateNew: () => void
  invalid?: boolean
  className?: string
  compact?: boolean
}

export function ContentPicker({
  value,
  onChange,
  onCreateNew,
  invalid,
  className,
  compact = false,
}: ContentPickerProps) {
  const { items, getItem, loading } = useContentLibrary()
  const [open, setOpen] = useState(false)
  const selected = value ? getItem(value) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "relative inline-flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-lg border border-input bg-background text-left text-sm text-foreground shadow-xs/5 outline-none ring-ring/24 transition-shadow focus-visible:border-ring focus-visible:ring-[3px] aria-invalid:border-destructive/64 aria-invalid:ring-destructive/16 dark:bg-input/32",
          compact ? "h-10 px-2 sm:h-9" : "h-12 px-2.5 sm:h-11",
          className,
        )}
        aria-invalid={invalid || undefined}
      >
        {selected ? (
          <ContentCard item={selected} compact className="flex-1" />
        ) : (
          <NoPrizeRow />
        )}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          strokeWidth={2}
          className="size-4 shrink-0 text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverPopup
        align="start"
        className="w-[min(22rem,calc(100vw-2rem))] max-w-(--available-width) p-0"
      >
        <button
          type="button"
          onClick={() => {
            onChange("")
            setOpen(false)
          }}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-left text-sm outline-none transition-colors focus-visible:bg-accent/30",
            value === "" && "bg-accent/40",
          )}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium">No prize</div>
            <div className="text-xs text-muted-foreground">Player gets nothing for this slot</div>
          </div>
        </button>
        <Separator />
        <div className="flex max-h-64 flex-col gap-px overflow-y-auto p-1">
          {loading ? (
            <div className="px-3 py-6 text-center text-sm text-muted-foreground">Loading…</div>
          ) : items.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-muted-foreground">
              No content yet. Create your first item below.
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.id)
                  setOpen(false)
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none transition-colors focus-visible:bg-accent/30",
                  value === item.id && "bg-accent/40",
                )}
              >
                <ContentCard item={item} className="flex-1" />
              </button>
            ))
          )}
        </div>
        <Separator />
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            onCreateNew()
          }}
          className="flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-sm font-medium text-primary outline-none transition-colors focus-visible:bg-accent/30"
        >
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
          Create new content
        </button>
      </PopoverPopup>
    </Popover>
  )
}

function NoPrizeRow() {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 text-muted-foreground">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted">
        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">No prize</div>
        <div className="text-xs">Tap to pick a prize</div>
      </div>
    </div>
  )
}
