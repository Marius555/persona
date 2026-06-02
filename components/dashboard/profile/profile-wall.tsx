"use client"

import { useState } from "react"
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  GridViewIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentItem } from "@/lib/game-creator/schemas"
import { Button } from "@/components/ui/button"
import { Dialog, DialogBackdrop, DialogPortal, DialogPrimitive } from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { ContentCard } from "@/components/dashboard/game-creator/content-library/content-card"
import { ContentTypeIcon } from "@/components/dashboard/game-creator/content-library/content-type-icon"
import { useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"
import { CONTENT_GRID_CLASS } from "@/components/dashboard/content/content-tab"
import { PostComposerSheet } from "./post-composer-sheet"

export function ProfileWall() {
  const { items, loading } = useContentLibrary()
  const [composerOpen, setComposerOpen] = useState(false)
  const [lightbox, setLightbox] = useState<{ siblings: ContentItem[]; index: number } | null>(null)

  // All free-tier posts across collections form the public wall feed.
  const posts = items.filter((i) => i.tier === "free")
  const current = lightbox ? lightbox.siblings[lightbox.index] : null

  function goPrev() {
    setLightbox((lb) => (lb && lb.index > 0 ? { ...lb, index: lb.index - 1 } : lb))
  }
  function goNext() {
    setLightbox((lb) => (lb && lb.index < lb.siblings.length - 1 ? { ...lb, index: lb.index + 1 } : lb))
  }

  if (!loading && posts.length === 0) {
    return (
      <>
        <Empty>
          <EmptyMedia variant="icon">
            <HugeiconsIcon icon={GridViewIcon} strokeWidth={1.8} className="size-5" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>Share your first post</EmptyTitle>
            <EmptyDescription>Photos and videos you post appear here on your wall for everyone to see.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button className="cursor-pointer gap-1.5" onClick={() => setComposerOpen(true)}>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
              New post
            </Button>
          </EmptyContent>
        </Empty>
        <PostComposerSheet open={composerOpen} onOpenChange={setComposerOpen} />
      </>
    )
  }

  return (
    <>
      <div className={CONTENT_GRID_CLASS}>
        {posts.map((item, i) => (
          <ContentCard
            key={item.id}
            item={item}
            variant="grid"
            fit="cover"
            onClick={() => setLightbox({ siblings: posts, index: i })}
          />
        ))}
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="relative aspect-square cursor-pointer rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
        >
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.5} className="size-6" />
          <span className="text-xs font-medium">New post</span>
        </button>
      </div>

      <Dialog open={lightbox !== null} onOpenChange={(open) => { if (!open) setLightbox(null) }}>
        <DialogPortal>
          <DialogBackdrop className="bg-black/90 backdrop-blur-md" />
          <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6">
            <DialogPrimitive.Popup
              aria-label={current?.title ?? "Post"}
              className="relative w-full max-w-3xl overflow-hidden bg-black outline-none sm:rounded-2xl data-ending-style:opacity-0 data-starting-style:opacity-0"
            >
              <button
                type="button"
                aria-label="Close"
                onClick={() => setLightbox(null)}
                className="absolute right-3 top-3 z-20 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              >
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4.5" />
              </button>

              {current?.previewUrl ? (
                current.type === "video" ? (
                  <video key={current.id} src={current.previewUrl} controls className="block max-h-[90dvh] w-full object-contain" />
                ) : (
                  <img key={current.id} src={current.previewUrl} alt={current.title} className="block max-h-[90dvh] w-full object-contain" />
                )
              ) : (
                <div className="flex flex-col items-center justify-center gap-4 py-24">
                  <div className="rounded-3xl bg-white/10 p-8">
                    {current && <ContentTypeIcon type={current.type} className="size-16 text-white/50" />}
                  </div>
                  <span className="text-lg font-semibold text-white">{current?.title}</span>
                </div>
              )}

              {current?.description ? (
                <div className="absolute inset-x-0 bottom-0 bg-black/60 p-4 backdrop-blur-sm">
                  <p className="line-clamp-3 text-sm text-white/90">{current.description}</p>
                </div>
              ) : null}

              {lightbox && lightbox.index > 0 ? (
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={goPrev}
                  className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-5" />
                </button>
              ) : null}

              {lightbox && lightbox.index < lightbox.siblings.length - 1 ? (
                <button
                  type="button"
                  aria-label="Next"
                  onClick={goNext}
                  className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-5" />
                </button>
              ) : null}
            </DialogPrimitive.Popup>
          </DialogPrimitive.Viewport>
        </DialogPortal>
      </Dialog>

      <PostComposerSheet open={composerOpen} onOpenChange={setComposerOpen} />
    </>
  )
}
