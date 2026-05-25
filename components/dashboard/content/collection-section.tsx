"use client"

import { useState } from "react"
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentItem } from "@/lib/game-creator/schemas"
import type { CollectionItem } from "@/lib/game-creator/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ContentCard } from "@/components/dashboard/game-creator/content-library/content-card"
import { ContentCreatorSheet } from "@/components/dashboard/game-creator/content-library/content-creator-sheet"
import { useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"

interface CollectionSectionProps {
  collection: CollectionItem
  items: ContentItem[]
  onDeleteCollection: () => void
  onItemClick: (item: ContentItem, allItems: ContentItem[], index: number) => void
}

export function CollectionSection({
  collection,
  items,
  onDeleteCollection,
  onItemClick,
}: CollectionSectionProps) {
  const { removeCollection } = useContentLibrary()
  const [open, setOpen] = useState(true)
  const [contentCreatorOpen, setContentCreatorOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDeleteCollection() {
    if (deleting) return
    setDeleting(true)
    try {
      await removeCollection(collection.id)
      onDeleteCollection()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Collapsible open={open} onOpenChange={setOpen} className="rounded-xl border border-input">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <CollapsibleTrigger className="flex cursor-pointer items-center gap-2 outline-none">
            <HugeiconsIcon
              icon={open ? ArrowDown01Icon : ArrowRight01Icon}
              strokeWidth={2}
              className="size-3.5 text-muted-foreground transition-transform"
            />
            <span className="text-sm font-semibold">{collection.title}</span>
          </CollapsibleTrigger>
          <Badge variant="secondary" size="sm" className="shrink-0">
            {items.length}
          </Badge>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 cursor-pointer gap-1.5 px-2 text-xs"
              onClick={() => setContentCreatorOpen(true)}
            >
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-3.5" />
              Add content
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 cursor-pointer text-muted-foreground hover:text-destructive"
              aria-label={`Delete ${collection.title}`}
              disabled={deleting}
              onClick={handleDeleteCollection}
            >
              <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-3.5" />
            </Button>
          </div>
        </div>

        <CollapsibleContent>
          {items.length === 0 ? (
            <div className="border-t border-input px-4 py-6 text-center text-sm text-muted-foreground">
              No content yet.{" "}
              <button
                type="button"
                className="cursor-pointer text-primary underline-offset-2 hover:underline"
                onClick={() => setContentCreatorOpen(true)}
              >
                Add some content
              </button>
            </div>
          ) : (
            <div className="border-t border-input p-3">
              <div className="columns-2 gap-2 sm:columns-3">
                {items.map((item, i) => (
                  <div key={item.id} className="mb-2 break-inside-avoid">
                    <ContentCard
                      item={item}
                      variant="grid"
                      onClick={() => onItemClick(item, items, i)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>

      <ContentCreatorSheet
        open={contentCreatorOpen}
        onOpenChange={setContentCreatorOpen}
        onCreated={() => setContentCreatorOpen(false)}
        initialTier={collection.tier}
        lockedTier={collection.tier}
        initialCollectionId={collection.id}
        lockedCollectionId={collection.id}
      />
    </>
  )
}
