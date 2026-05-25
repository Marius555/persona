"use client"

import { useState, type ReactNode } from "react"
import { Controller, useFormContext, useWatch } from "react-hook-form"
import { ArrowDown01Icon, CrownIcon, SparklesIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  SEGMENT_MAX,
  SEGMENT_MIN,
  SLOT_MAX,
  SLOT_MIN,
  type GameType,
} from "@/lib/game-creator/constants"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { selectTriggerVariants } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { useContentLibrary } from "../content-library/content-library-context"
import type { CollectionItem } from "@/lib/game-creator/types"


function Expandable({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "grid transition-all duration-200 ease-in-out",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none",
      )}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  )
}

interface CollectionMultiSelectProps {
  collections: CollectionItem[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  loading?: boolean
  emptyMessage?: string
}

function CollectionMultiSelect({
  collections,
  selectedIds,
  onChange,
  loading,
  emptyMessage = "No collections available",
}: CollectionMultiSelectProps) {
  const [open, setOpen] = useState(false)

  const allSelected = collections.length > 0 && selectedIds.length === collections.length

  const label =
    selectedIds.length === 0
      ? "Select collections…"
      : selectedIds.length === 1
        ? (collections.find((c) => c.id === selectedIds[0])?.title ?? "1 selected")
        : `${selectedIds.length} collections selected`

  function handleSelectAll() {
    if (allSelected) {
      onChange([])
      setOpen(false)
    } else {
      onChange(collections.map((c) => c.id))
      setOpen(false)
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn(selectTriggerVariants(), "mt-2")}>
          <span
            className={cn(
              "flex-1 truncate text-left",
              selectedIds.length === 0 && "text-muted-foreground",
            )}
          >
            {loading ? "Loading collections…" : label}
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className="size-4 shrink-0 opacity-70"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-48 overflow-y-auto">
        {loading ? (
          <DropdownMenuItem disabled>Loading…</DropdownMenuItem>
        ) : collections.length === 0 ? (
          <DropdownMenuItem disabled>{emptyMessage}</DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuCheckboxItem
              checked={allSelected}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={handleSelectAll}
            >
              Select all
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            {collections.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.id}
                checked={selectedIds.includes(c.id)}
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(checked) => {
                  const next = checked
                    ? [...selectedIds, c.id]
                    : selectedIds.filter((id) => id !== c.id)
                  onChange(next)
                  if (next.length === collections.length || next.length === 0) {
                    setOpen(false)
                  }
                }}
              >
                {c.title}
              </DropdownMenuCheckboxItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function StepGameOptions() {
  const { control, setValue } = useFormContext()
  const type = useWatch({ control, name: "type" }) as GameType | undefined
  const autoPopulate = useWatch({ control, name: "autoPopulate" }) as boolean
  const includeExclusiveContent = useWatch({ control, name: "includeExclusiveContent" }) as boolean
  const autoCreateSlots = useWatch({ control, name: "autoCreateSlots" }) as boolean

  const isSpinWheel = type === "spin-wheel"
  const slotMin = isSpinWheel ? SEGMENT_MIN : SLOT_MIN
  const slotMax = isSpinWheel ? SEGMENT_MAX : SLOT_MAX
  const countField = isSpinWheel ? "segmentCount" : "slotCount"
  const countLabel = isSpinWheel ? "Number of segments" : "Number of slots"
  const slotCount = (useWatch({ control, name: countField }) as number) ?? slotMin

  const { getCollectionsByTier, collectionsLoading } = useContentLibrary()
  const gamifiedCollections = getCollectionsByTier("gamified")
  const exclusiveCollections = getCollectionsByTier("exclusive")

  return (
    <div className="flex flex-col gap-4">
      {/* Option 1: Auto-populate */}
      <div className="rounded-xl border border-input p-4">
        <Controller
          control={control}
          name="autoPopulate"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3">
              <Switch
                checked={!!field.value}
                onCheckedChange={(v) => field.onChange(v)}
                className="mt-0.5 shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">Auto-populate from collection</span>
                <span className="text-xs text-muted-foreground">
                  Slots are pre-filled from collection items. Skips manual configuration.
                </span>
              </div>
            </label>
          )}
        />
        <Controller
          control={control}
          name="collectionIds"
          render={({ field }) => (
            <Expandable open={autoPopulate}>
              <CollectionMultiSelect
                collections={gamifiedCollections}
                selectedIds={field.value ?? []}
                onChange={field.onChange}
                loading={collectionsLoading}
                emptyMessage="No gamified collections yet"
              />
            </Expandable>
          )}
        />
      </div>

      {/* Option 2: Include exclusive content */}
      <div className="rounded-xl border border-input p-4">
        <Controller
          control={control}
          name="includeExclusiveContent"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3">
              <Switch
                checked={!!field.value}
                onCheckedChange={(v) => field.onChange(v)}
                className="mt-0.5 shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  <HugeiconsIcon
                    icon={CrownIcon}
                    strokeWidth={2}
                    className="size-3.5 text-muted-foreground"
                  />
                  Include exclusive content
                </span>
                <span className="text-xs text-muted-foreground">
                  Add exclusive-tier items alongside gamified collection prizes.
                </span>
              </div>
            </label>
          )}
        />
        <Controller
          control={control}
          name="exclusiveCollectionIds"
          render={({ field }) => (
            <Expandable open={includeExclusiveContent}>
              <CollectionMultiSelect
                collections={exclusiveCollections}
                selectedIds={field.value ?? []}
                onChange={field.onChange}
                loading={collectionsLoading}
                emptyMessage="No exclusive collections yet"
              />
            </Expandable>
          )}
        />
      </div>

      {/* Option 3: Auto create slots */}
      <div className="rounded-xl border border-input p-4">
        <Controller
          control={control}
          name="autoCreateSlots"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3">
              <Switch
                checked={!!field.value}
                onCheckedChange={(v) => field.onChange(v)}
                className="mt-0.5 shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  <HugeiconsIcon
                    icon={SparklesIcon}
                    strokeWidth={2}
                    className="size-3.5 text-muted-foreground"
                  />
                  Auto create slots
                </span>
                <span className="text-xs text-muted-foreground">
                  AI picks the optimal number of slots based on your content library.
                </span>
              </div>
            </label>
          )}
        />
        <Expandable open={!autoCreateSlots}>
          <div className="mt-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{countLabel}</span>
              <span className="font-semibold tabular-nums">
                {slotCount} {isSpinWheel ? "segments" : "slots"}
              </span>
            </div>
            <Slider
              value={[slotCount]}
              onValueChange={(v) => setValue(countField, Array.isArray(v) ? v[0] : v)}
              min={slotMin}
              max={slotMax}
              step={1}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/60">
              <span>{slotMin}</span>
              <span>{slotMax}</span>
            </div>
          </div>
        </Expandable>
      </div>
    </div>
  )
}
