"use client"

import { useState } from "react"
import {
  Add01Icon,
  Delete02Icon,
  FolderLibraryIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentTier } from "@/lib/game-creator/constants"
import { CONTENT_TIER_LABELS } from "@/lib/game-creator/constants"
import type { CollectionItem } from "@/lib/game-creator/types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBackdrop,
  DialogPortal,
  DialogPrimitive,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import {
  Sheet,
  SheetPopup,
  SheetHeader,
  SheetTitle,
  SheetPanel,
  SheetFooter,
} from "@/components/ui/sheet"
import { useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"
import { CreateCollectionDialog } from "./create-collection-dialog"

interface CollectionsDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tier: ContentTier
  activeCollectionId: string | null
  onSelectCollection: (id: string | null) => void
}

const TIER_TEXT_STYLES: Record<ContentTier, string> = {
  free: "text-emerald-600 dark:text-emerald-400",
  gamified: "text-violet-600 dark:text-violet-400",
  exclusive: "text-amber-600 dark:text-amber-400",
}

export function CollectionsDrawer({
  open,
  onOpenChange,
  tier,
  activeCollectionId,
  onSelectCollection,
}: CollectionsDrawerProps) {
  const { items, collectionsLoading, getCollectionsByTier, removeCollection } = useContentLibrary()
  const [createCollectionOpen, setCreateCollectionOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CollectionItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const tierCollections = getCollectionsByTier(tier)
  const resolvedActiveId =
    tierCollections.find((c) => c.id === activeCollectionId)?.id ??
    tierCollections[0]?.id ??
    null

  function handleSelectCollection(id: string) {
    onSelectCollection(id)
    onOpenChange(false)
  }

  function handleNewCollection() {
    onOpenChange(false)
    setCreateCollectionOpen(true)
  }

  function handleDeleteClick() {
    const col = tierCollections.find((c) => c.id === resolvedActiveId)
    if (!col) return
    setDeleteTarget(col)
    onOpenChange(false)
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      await removeCollection(deleteTarget.id)
      if (deleteTarget.id === resolvedActiveId) {
        onSelectCollection(null)
      }
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetPopup side="right">
          <SheetHeader>
            <SheetTitle>Collections</SheetTitle>
          </SheetHeader>

          <SheetPanel className="flex flex-col gap-4">
            <Button
              variant="outline"
              size="sm"
              className="w-full cursor-pointer gap-1.5"
              onClick={handleNewCollection}
            >
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
              New collection
            </Button>

            <Separator />

            {collectionsLoading ? (
              <div className="flex justify-center py-6">
                <Spinner className="size-5" />
              </div>
            ) : tierCollections.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No collections yet
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {tierCollections.map((col) => {
                  const isActive = col.id === resolvedActiveId
                  const itemCount = items.filter((i) => i.collectionId === col.id).length
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleSelectCollection(col.id)}
                      className={cn(
                        "relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2 pb-5 text-center transition-colors",
                        isActive
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-primary/50",
                      )}
                    >
                      {/* Top-left: item count */}
                      <span className="absolute left-1.5 top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-muted px-1 py-0.5 text-[9px] font-semibold leading-none text-muted-foreground">
                        {itemCount}
                      </span>

                      {/* Top-right: radio indicator */}
                      <div
                        className={cn(
                          "absolute right-1.5 top-1.5 flex size-3.5 items-center justify-center rounded-full border-2",
                          isActive
                            ? "border-primary bg-primary"
                            : "border-muted-foreground/40 bg-background",
                        )}
                      >
                        {isActive && <div className="size-1 rounded-full bg-white" />}
                      </div>

                      {/* Center icon */}
                      <HugeiconsIcon
                        icon={FolderLibraryIcon}
                        strokeWidth={1.5}
                        className="size-7 text-muted-foreground"
                      />

                      {/* Below icon: title */}
                      <span className="line-clamp-1 w-full text-[10px] font-medium leading-tight text-foreground">
                        {col.title}
                      </span>

                      {/* Bottom-left: tier label */}
                      <span
                        className={cn(
                          "absolute bottom-1.5 left-1.5 text-[9px] font-medium leading-none",
                          TIER_TEXT_STYLES[col.tier],
                        )}
                      >
                        {CONTENT_TIER_LABELS[col.tier]}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </SheetPanel>

          {resolvedActiveId && (
            <SheetFooter variant="default">
              <Button
                variant="ghost"
                size="sm"
                className="w-full cursor-pointer gap-1.5 text-muted-foreground hover:text-destructive"
                onClick={handleDeleteClick}
              >
                <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-3.5" />
                Delete collection
              </Button>
            </SheetFooter>
          )}
        </SheetPopup>
      </Sheet>

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <DialogPortal>
          <DialogBackdrop className="bg-black/40 backdrop-blur-sm" />
          <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
            <DialogPrimitive.Popup className="w-full rounded-t-2xl bg-background p-6 shadow-xl outline-none sm:max-w-sm sm:rounded-2xl data-ending-style:translate-y-4 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:opacity-0 sm:data-ending-style:translate-y-0 sm:data-starting-style:translate-y-0">
              <DialogPrimitive.Title className="text-base font-semibold">
                Delete &ldquo;{deleteTarget?.title}&rdquo;?
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-2 text-sm text-muted-foreground">
                This collection and all its content will be permanently removed. This cannot be undone.
              </DialogPrimitive.Description>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="outline"
                  className="cursor-pointer"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="cursor-pointer"
                  disabled={deleting}
                  onClick={handleDeleteConfirm}
                >
                  {deleting ? "Deleting…" : "Delete collection"}
                </Button>
              </div>
            </DialogPrimitive.Popup>
          </DialogPrimitive.Viewport>
        </DialogPortal>
      </Dialog>

      <CreateCollectionDialog
        open={createCollectionOpen}
        onOpenChange={setCreateCollectionOpen}
        tier={tier}
        onCreated={(col) => onSelectCollection(col.id)}
      />
    </>
  )
}
