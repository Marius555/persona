"use client"

import { useEffect, useState } from "react"
import { Add01Icon, Crown02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { listMemberships, deleteMembership, updateMembership } from "@/lib/memberships/rest"
import type { MembershipTier } from "@/lib/memberships/types"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { toastManager } from "@/components/ui/toast"
import { MembershipCard } from "./membership-card"
import { MembershipCreatorSheet } from "./membership-creator-sheet"

export function MembershipHub() {
  const [tiers, setTiers] = useState<MembershipTier[]>([])
  const [loading, setLoading] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<MembershipTier | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    listMemberships()
      .then(setTiers)
      .catch((err) =>
        toastManager.add({
          type: "error",
          title: "Failed to load membership tiers",
          description: err instanceof Error ? err.message : undefined,
        }),
      )
      .finally(() => setLoading(false))
  }, [])

  function handleCreated(tier: MembershipTier) {
    setTiers((prev) => [tier, ...prev])
    listMemberships().then(setTiers).catch(() => {})
  }

  function handleUpdated(tier: MembershipTier) {
    setTiers((prev) => prev.map((t) => (t.id === tier.id ? tier : t)))
    listMemberships().then(setTiers).catch(() => {})
  }

  function handleEdit(tier: MembershipTier) {
    setEditTarget(tier)
    setSheetOpen(true)
  }

  function openCreate() {
    setEditTarget(null)
    setSheetOpen(true)
  }

  async function handleDelete(id: string) {
    setTiers((prev) => prev.filter((t) => t.id !== id))
    try {
      await deleteMembership(id)
      toastManager.add({ type: "success", title: "Tier deleted" })
    } catch {
      toastManager.add({ type: "error", title: "Failed to delete tier" })
      listMemberships().then(setTiers).catch(() => {})
    }
  }

  async function handleToggleActive(id: string, isActive: boolean) {
    setTogglingId(id)
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, isActive } : t)))
    try {
      await updateMembership(id, { isActive })
    } catch {
      setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, isActive: !isActive } : t)))
      toastManager.add({ type: "error", title: "Failed to update tier" })
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold leading-tight">Membership Tiers</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Create and manage subscription tiers for your audience.
          </p>
        </div>
        {!loading && tiers.length > 0 && (
          <Button size="sm" className="cursor-pointer gap-1.5 shrink-0" onClick={openCreate}>
            <HugeiconsIcon icon={Add01Icon} className="size-4" strokeWidth={2} />
            New tier
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : tiers.length === 0 ? (
        <Empty>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={Crown02Icon} className="size-5" strokeWidth={1.5} />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No membership tiers yet</EmptyTitle>
            <EmptyDescription>
              Create your first tier to offer exclusive content, perks, and access levels to your audience.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="cursor-pointer gap-1.5" onClick={openCreate}>
              <HugeiconsIcon icon={Add01Icon} className="size-4" strokeWidth={2} />
              Create your first tier
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiers.map((tier) => (
            <MembershipCard
              key={tier.id}
              tier={tier}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
              toggling={togglingId === tier.id}
            />
          ))}
        </div>
      )}

      <MembershipCreatorSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onCreated={handleCreated}
        editTier={editTarget}
        onUpdated={handleUpdated}
      />
    </div>
  )
}
