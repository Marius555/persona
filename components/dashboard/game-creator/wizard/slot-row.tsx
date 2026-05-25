"use client"

import { Controller, useFormContext, useWatch } from "react-hook-form"
import { Add01Icon, Delete02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { ODDS_MIN, ODDS_TOTAL } from "@/lib/game-creator/constants"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field"
import type { ContentItem } from "@/lib/game-creator/schemas"
import { useContentLibrary } from "../content-library/content-library-context"
import { ContentTypeIcon } from "../content-library/content-type-icon"

interface RowErrors {
  contentItemId?: { message?: string }
  oddsPercent?: { message?: string }
}

export interface SlotRowProps {
  index: number
  fieldName: "slots" | "segments"
  label: string
  onOpenCreateContent: (slotIndex: number) => void
  accentColor?: string
}

export function SlotRow({
  index,
  fieldName,
  label,
  onOpenCreateContent,
  accentColor,
}: SlotRowProps) {
  const { control, formState, setValue } = useFormContext()
  const { items: allItems, getItem, loading } = useContentLibrary()

  const arrErrors = (formState.errors as Record<string, unknown>)[fieldName] as
    | Array<RowErrors | undefined>
    | undefined
  const rowErrors = arrErrors?.[index]

  const contentItemId = useWatch({ control, name: `${fieldName}.${index}.contentItemId` }) as string
  const collectionIds = (useWatch({ control, name: "collectionIds" }) ?? []) as string[]
  const exclusiveCollectionIds = (useWatch({ control, name: "exclusiveCollectionIds" }) ?? []) as string[]
  const includeExclusiveContent = useWatch({ control, name: "includeExclusiveContent" }) as boolean | undefined
  const allOdds = useWatch({ control, name: fieldName }) as Array<{ oddsPercent?: number }> | undefined

  const otherTotal = (allOdds ?? []).reduce(
    (s, r, i) => (i !== index && Number.isFinite(r?.oddsPercent) ? s + (r.oddsPercent as number) : s),
    0,
  )
  const maxAllowed = Math.max(ODDS_MIN, ODDS_TOTAL - otherTotal)

  const collectionItems = allItems.filter((item) => {
    if (collectionIds.length > 0 && collectionIds.includes(item.collectionId ?? "")) return true
    if (includeExclusiveContent) {
      if (exclusiveCollectionIds.length > 0) return exclusiveCollectionIds.includes(item.collectionId ?? "")
      return item.tier === "exclusive"
    }
    if (collectionIds.length === 0) return item.tier === "gamified"
    return false
  })

  const hasContent = !!contentItemId
  const selectedItem = contentItemId ? getItem(contentItemId) : undefined

  function pickItem(id: string) {
    setValue(`${fieldName}.${index}.contentItemId`, id, { shouldValidate: true })
  }

  function clearContent() {
    setValue(`${fieldName}.${index}.contentItemId`, "", { shouldValidate: true })
  }

  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border w-full h-full",
        hasContent
          ? "border-input bg-card dark:bg-input/16"
          : "border-dashed border-input/60 bg-card/50 dark:bg-input/8",
        (rowErrors?.contentItemId || rowErrors?.oddsPercent) && "ring-2 ring-destructive/40",
      )}
    >
      {/* Slot label + clear button */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-1 pt-1">
        <span className="flex items-center gap-0.5 rounded-full bg-black/50 px-1.5 py-px text-[9px] font-semibold leading-4 text-white backdrop-blur-sm">
          {accentColor ? (
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
          ) : null}
          {index + 1}
        </span>
        {hasContent && (
          <button
            type="button"
            aria-label={`Clear ${label.toLowerCase()} ${index + 1}`}
            className="flex size-4 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
            onClick={clearContent}
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-2.5" />
          </button>
        )}
      </div>

      {/* Clickable picker area */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="relative z-10 flex min-h-0 flex-1 cursor-pointer select-none flex-col items-center justify-center gap-0.5 overflow-hidden px-1 pt-4 focus:outline-none"
            aria-label={`Pick prize for ${label.toLowerCase()} ${index + 1}`}
          >
            {hasContent && selectedItem ? (
              <CompactItemPreview item={selectedItem} />
            ) : (
              <HugeiconsIcon
                icon={Add01Icon}
                strokeWidth={1.2}
                className="size-7 text-muted-foreground/25"
              />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" side="bottom" className="w-auto min-w-52 max-h-60 overflow-y-auto">
          <DropdownMenuLabel>Collection items</DropdownMenuLabel>
          {loading ? (
            <DropdownMenuItem disabled>Loading…</DropdownMenuItem>
          ) : collectionItems.length === 0 ? (
            <DropdownMenuItem disabled>No items in collection</DropdownMenuItem>
          ) : (
            collectionItems.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onSelect={() => pickItem(item.id)}
                className={cn("gap-2", contentItemId === item.id && "bg-accent/50")}
              >
                <ContentTypeIcon type={item.type} className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
                {item.tier === "exclusive" ? (
                  <Badge variant="warning" size="sm" className="shrink-0">
                    Exclusive
                  </Badge>
                ) : item.tier === "gamified" ? (
                  <Badge variant="success" size="sm" className="shrink-0">
                    Gamified
                  </Badge>
                ) : null}
              </DropdownMenuItem>
            ))
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => onOpenCreateContent(index)} className="text-primary gap-2">
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
            Create new content
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Odds strip — always visible */}
      <div className="relative z-10 flex h-9 shrink-0 items-center justify-center overflow-hidden border-t border-input bg-card dark:bg-input/24">
        <Controller
          control={control}
          name={`${fieldName}.${index}.oddsPercent`}
          render={({ field }) => (
            <OddsInput
              value={typeof field.value === "number" ? field.value : null}
              onChange={(v) => field.onChange(v ?? 0)}
              max={maxAllowed}
              ariaInvalid={!!rowErrors?.oddsPercent}
              ariaLabel={`${label} ${index + 1} odds percent`}
            />
          )}
        />
      </div>
    </div>
  )
}

function CompactItemPreview({ item }: { item: ContentItem }) {
  if (item.previewUrl) {
    return (
      <>
        <img
          src={item.previewUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-1 right-1 truncate text-[9px] font-semibold text-white leading-tight">
          {item.title}
        </div>
      </>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center gap-0.5 text-center">
      <div className="rounded-lg bg-muted p-1.5">
        <ContentTypeIcon type={item.type} className="size-4 text-muted-foreground" />
      </div>
      <span className="line-clamp-1 w-full text-[9px] font-semibold text-foreground leading-tight">
        {item.title}
      </span>
    </div>
  )
}

interface OddsInputProps {
  value: number | null
  onChange: (v: number | null) => void
  max: number
  ariaInvalid?: boolean
  ariaLabel?: string
}

function OddsInput({ value, onChange, max, ariaInvalid, ariaLabel }: OddsInputProps) {
  return (
    <NumberField
      value={value}
      onValueChange={onChange}
      min={ODDS_MIN}
      max={max}
      step={1}
      aria-label={ariaLabel}
      className="w-auto gap-0"
    >
      <NumberFieldGroup className="h-6 items-center border-0 bg-transparent shadow-none before:hidden focus-within:border-0 focus-within:ring-0">
        <NumberFieldDecrement className="size-5 text-[10px]" />
        <NumberFieldInput
          aria-invalid={ariaInvalid}
          className="w-7 text-center text-[10px] px-0"
        />
        <span className="select-none self-center text-[9px] font-semibold text-muted-foreground pr-0.5">%</span>
        <NumberFieldIncrement className="size-5 text-[10px]" />
      </NumberFieldGroup>
    </NumberField>
  )
}
