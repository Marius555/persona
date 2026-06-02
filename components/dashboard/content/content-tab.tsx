"use client"

import { useState } from "react"
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  CrownIcon,
  EarthIcon,
  GameController01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentTier } from "@/lib/game-creator/constants"
import type { ContentItem } from "@/lib/game-creator/schemas"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBackdrop,
  DialogPortal,
  DialogPrimitive,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { ContentTypeIcon } from "@/components/dashboard/game-creator/content-library/content-type-icon"
import { ContentCard } from "@/components/dashboard/game-creator/content-library/content-card"
import { ContentCreatorSheet } from "@/components/dashboard/game-creator/content-library/content-creator-sheet"
import { useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"
import { CreateCollectionDialog } from "./create-collection-dialog"

/** Shared thumbnail grid used by the wall and the gamified/exclusive tabs so
 * every tier renders identical column counts, gaps and cell sizes. */
export const CONTENT_GRID_CLASS =
  "grid grid-cols-3 gap-1.5 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"

interface TierConfig {
  icon: React.ReactElement
  title: string
  description: string
}

const TIER_CONFIG: Record<ContentTier, TierConfig> = {
  free: {
    icon: <HugeiconsIcon icon={EarthIcon} strokeWidth={1.8} className="size-5" />,
    title: "No free collections yet",
    description: "Create a collection to organize your free content.",
  },
  gamified: {
    icon: <HugeiconsIcon icon={GameController01Icon} strokeWidth={1.8} className="size-5" />,
    title: "No gamified collections yet",
    description: "Create a collection to use as prizes in your games.",
  },
  exclusive: {
    icon: <HugeiconsIcon icon={CrownIcon} strokeWidth={1.8} className="size-5" />,
    title: "No exclusive collections yet",
    description: "Create a collection for your premium content.",
  },
}

export function ContentTab({
  tier,
  loading,
  activeCollectionId,
}: {
  tier: ContentTier
  loading: boolean
  activeCollectionId: string | null
}) {
  const { items, collectionsLoading, getCollectionsByTier } = useContentLibrary()
  const [contentCreatorOpen, setContentCreatorOpen] = useState(false)
  const [createCollectionOpen, setCreateCollectionOpen] = useState(false)
  const [lightboxItem, setLightboxItem] = useState<{ item: ContentItem; siblings: ContentItem[]; index: number } | null>(null)

  const tierCollections = getCollectionsByTier(tier)
  const isLoading = loading || collectionsLoading

  const resolvedCollectionId =
    tierCollections.find((c) => c.id === activeCollectionId)?.id ??
    tierCollections[0]?.id ??
    null

  const selectedCollection = tierCollections.find((c) => c.id === resolvedCollectionId) ?? null
  const collectionItems = selectedCollection
    ? items.filter((i) => i.collectionId === selectedCollection.id && i.tier === tier)
    : []

  const config = TIER_CONFIG[tier]

  function openLightbox(item: ContentItem, siblings: ContentItem[], index: number) {
    setLightboxItem({ item, siblings, index })
  }

  function closeLightbox() {
    setLightboxItem(null)
  }

  function goPrev() {
    if (!lightboxItem) return
    const newIndex = lightboxItem.index - 1
    if (newIndex >= 0) {
      setLightboxItem({ item: lightboxItem.siblings[newIndex], siblings: lightboxItem.siblings, index: newIndex })
    }
  }

  function goNext() {
    if (!lightboxItem) return
    const newIndex = lightboxItem.index + 1
    if (newIndex < lightboxItem.siblings.length) {
      setLightboxItem({ item: lightboxItem.siblings[newIndex], siblings: lightboxItem.siblings, index: newIndex })
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <Spinner className="size-6" />
      </div>
    )
  }

  return (
    <>
      {tierCollections.length === 0 ? (
        <Empty>
          <EmptyMedia variant="icon">{config.icon}</EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>{config.title}</EmptyTitle>
            <EmptyDescription>{config.description}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="cursor-pointer" onClick={() => setCreateCollectionOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
              New collection
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className={CONTENT_GRID_CLASS}>
          {collectionItems.map((item, i) => (
            <ContentCard
              key={item.id}
              item={item}
              variant="grid"
              fit="cover"
              onClick={() => openLightbox(item, collectionItems, i)}
            />
          ))}
          <button
            type="button"
            onClick={() => setContentCreatorOpen(true)}
            className="relative aspect-square cursor-pointer rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          >
            <span className="absolute right-2 top-2 text-[10px] leading-none text-border">
              Collection: {selectedCollection?.title}
            </span>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={1.5} className="size-6" />
            <span className="text-xs font-medium">Add content</span>
          </button>
        </div>
      )}

      {/* Lightbox */}
      <Dialog
        open={lightboxItem !== null}
        onOpenChange={(open) => { if (!open) closeLightbox() }}
      >
        <DialogPortal>
          <DialogBackdrop className="bg-black/90 backdrop-blur-md" />
          <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6">
            <DialogPrimitive.Popup
              aria-label={lightboxItem?.item?.title ?? "Content preview"}
              className="relative w-full max-w-3xl overflow-hidden bg-black outline-none sm:rounded-2xl data-ending-style:opacity-0 data-starting-style:opacity-0"
            >
              <button
                type="button"
                aria-label="Close"
                onClick={closeLightbox}
                className="absolute right-3 top-3 z-20 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              >
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4.5" />
              </button>

              {lightboxItem?.item?.previewUrl ? (
                lightboxItem.item.type === "video" ? (
                  <video
                    key={lightboxItem.item.id}
                    src={lightboxItem.item.previewUrl}
                    controls
                    className="block w-full max-h-[90dvh] object-contain"
                  />
                ) : (
                  <img
                    key={lightboxItem.item.id}
                    src={lightboxItem.item.previewUrl}
                    alt={lightboxItem.item.title}
                    className="block w-full max-h-[90dvh] object-contain"
                  />
                )
              ) : (
                <div className="flex flex-col items-center justify-center gap-4 py-24">
                  <div className="rounded-3xl bg-white/10 p-8">
                    {lightboxItem?.item && (
                      <ContentTypeIcon type={lightboxItem.item.type} className="size-16 text-white/50" />
                    )}
                  </div>
                  <span className="text-lg font-semibold text-white">{lightboxItem?.item?.title}</span>
                </div>
              )}

              {lightboxItem && lightboxItem.index > 0 && (
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={goPrev}
                  className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-5" />
                </button>
              )}

              {lightboxItem && lightboxItem.index < lightboxItem.siblings.length - 1 && (
                <button
                  type="button"
                  aria-label="Next"
                  onClick={goNext}
                  className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-5" />
                </button>
              )}
            </DialogPrimitive.Popup>
          </DialogPrimitive.Viewport>
        </DialogPortal>
      </Dialog>

      {selectedCollection && (
        <ContentCreatorSheet
          open={contentCreatorOpen}
          onOpenChange={setContentCreatorOpen}
          onCreated={() => setContentCreatorOpen(false)}
          initialTier={selectedCollection.tier}
          lockedTier={selectedCollection.tier}
          initialCollectionId={selectedCollection.id}
          lockedCollectionId={selectedCollection.id}
        />
      )}

      <CreateCollectionDialog
        open={createCollectionOpen}
        onOpenChange={setCreateCollectionOpen}
        tier={tier}
      />
    </>
  )
}
