"use client"

import { useState } from "react"
import {
  Delete02Icon,
  Edit02Icon,
  LockIcon,
  StarIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { MembershipTier } from "@/lib/memberships/types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"

const COLOR_STYLES: Record<string, { bar: string; badge: string; text: string }> = {
  purple: {
    bar: "bg-purple-500",
    badge: "border-purple-500/30 bg-purple-500/10 text-purple-400",
    text: "text-purple-400",
  },
  blue: {
    bar: "bg-blue-500",
    badge: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    text: "text-blue-400",
  },
  green: {
    bar: "bg-green-500",
    badge: "border-green-500/30 bg-green-500/10 text-green-400",
    text: "text-green-400",
  },
  amber: {
    bar: "bg-amber-500",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    text: "text-amber-400",
  },
  rose: {
    bar: "bg-rose-500",
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-400",
    text: "text-rose-400",
  },
}

const DEFAULT_COLOR = COLOR_STYLES.purple

function getColor(color: string) {
  return COLOR_STYLES[color] ?? DEFAULT_COLOR
}

function formatDuration(days: number | null, paymentType: string): string {
  if (days === null) return "Lifetime"
  const cycle = days === 30 ? "mo" : days === 90 ? "qtr" : days === 365 ? "yr" : `${days}d`
  return paymentType === "one_time" ? `${cycle} access` : `/${cycle}`
}

function getCurrencySymbol(code: string): string {
  try {
    return (
      new Intl.NumberFormat("en", { style: "currency", currency: code })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? code
    )
  } catch {
    return code
  }
}

const TIER_LABELS: Record<string, string> = {
  free: "Free",
  gamified: "Gamified",
  exclusive: "Exclusive",
}

interface MembershipCardProps {
  tier: MembershipTier
  onEdit: (tier: MembershipTier) => void
  onDelete: (id: string) => void
  onToggleActive: (id: string, isActive: boolean) => void
  toggling?: boolean
}

export function MembershipCard({ tier, onEdit, onDelete, onToggleActive, toggling }: MembershipCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const color = getColor(tier.color)

  let perks: string[] = []
  try {
    perks = JSON.parse(tier.perksJson) as string[]
  } catch {
    perks = []
  }

  const symbol = getCurrencySymbol(tier.currency ?? "USD")
  const priceLabel = tier.price === 0 ? "Free" : `${symbol}${tier.price % 1 === 0 ? tier.price : tier.price.toFixed(2)}`
  const durationLabel = formatDuration(tier.durationDays, tier.paymentType ?? "subscription")
  const paymentBadge = tier.paymentType === "one_time" ? "One-time" : "Subscription"

  return (
    <>
      <div className="relative flex overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-sm">
        <div className={cn("w-1 shrink-0", color.bar)} />
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="truncate font-heading font-semibold text-base leading-tight">{tier.name}</span>
              {tier.description && (
                <span className="text-xs text-muted-foreground line-clamp-2">{tier.description}</span>
              )}
            </div>
            <Switch
              checked={tier.isActive}
              onCheckedChange={(checked) => onToggleActive(tier.id, checked)}
              disabled={toggling}
              aria-label={tier.isActive ? "Deactivate tier" : "Activate tier"}
              className="shrink-0 mt-0.5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", color.badge)}>
              {priceLabel}{tier.price > 0 && ` ${durationLabel}`}
            </span>
            <span className="inline-flex items-center rounded-full border border-border/60 bg-muted/30 px-2 py-0.5 text-xs text-muted-foreground">
              {paymentBadge}
            </span>
            {!tier.isActive && (
              <span className="inline-flex items-center rounded-full border border-muted bg-muted/50 px-2 py-0.5 text-xs text-muted-foreground">
                Inactive
              </span>
            )}
          </div>

          {tier.contentAccess.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tier.contentAccess.map((access) => (
                <span
                  key={access}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/30 px-1.5 py-0.5 text-xs text-muted-foreground"
                >
                  <HugeiconsIcon icon={LockIcon} className="size-3" strokeWidth={2} />
                  {TIER_LABELS[access] ?? access}
                </span>
              ))}
            </div>
          )}

          {perks.length > 0 && (
            <div className="flex flex-col gap-1">
              {perks.slice(0, 3).map((perk, i) => (
                <span key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <HugeiconsIcon icon={StarIcon} className="size-3 shrink-0 text-amber-400" strokeWidth={2} />
                  {perk}
                </span>
              ))}
              {perks.length > 3 && (
                <span className="text-xs text-muted-foreground">+{perks.length - 3} more perks</span>
              )}
            </div>
          )}

          {tier.maxMembers !== null && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <HugeiconsIcon icon={UserGroupIcon} className="size-3.5 shrink-0" strokeWidth={2} />
              Max {tier.maxMembers} members
            </div>
          )}

          <div className="mt-auto flex items-center justify-end gap-1 border-t border-border/50 pt-3">
            <Button
              variant="ghost"
              size="icon-sm"
              className="cursor-pointer"
              onClick={() => onEdit(tier)}
              aria-label="Edit tier"
            >
              <HugeiconsIcon icon={Edit02Icon} className="size-4" strokeWidth={2} />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="cursor-pointer text-destructive hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
              aria-label="Delete tier"
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-4" strokeWidth={2} />
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogPopup showCloseButton={false} className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete &ldquo;{tier.name}&rdquo;?</DialogTitle>
            <DialogDescription>
              This membership tier will be permanently removed. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel />
          <DialogFooter variant="default">
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                setDeleteOpen(false)
                onDelete(tier.id)
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </>
  )
}
