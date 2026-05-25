"use client"

import { useState } from "react"
import { Add01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentTier } from "@/lib/game-creator/constants"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogPortal,
  DialogTitle,
  DialogPrimitive,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toastManager } from "@/components/ui/toast"
import { useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"
import type { CollectionItem } from "@/lib/game-creator/types"

interface CreateCollectionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tier: ContentTier
  onCreated?: (collection: CollectionItem) => void
}

export function CreateCollectionDialog({
  open,
  onOpenChange,
  tier,
  onCreated,
}: CreateCollectionDialogProps) {
  const { addCollection } = useContentLibrary()
  const [title, setTitle] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  function handleClose() {
    setTitle("")
    setError("")
    onOpenChange(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError("Enter a collection title")
      return
    }
    if (trimmed.length > 100) {
      setError("Keep title under 100 characters")
      return
    }
    setSaving(true)
    try {
      const created = await addCollection({ title: trimmed, tier })
      onCreated?.(created)
      handleClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not create collection"
      toastManager.add({ type: "error", title: "Error", description: message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose() }}>
      <DialogPortal>
        <DialogBackdrop />
        <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <DialogPrimitive.Popup
            aria-label="New collection"
            className="w-full max-w-sm rounded-2xl border bg-background p-6 shadow-xl outline-none data-ending-style:opacity-0 data-starting-style:opacity-0"
          >
            <DialogTitle className="text-base font-semibold">New collection</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              Give your collection a name. Content will be organized inside it.
            </DialogDescription>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              <Field data-invalid={error ? "true" : undefined}>
                <FieldLabel htmlFor="collection-title">Title</FieldLabel>
                <Input
                  id="collection-title"
                  nativeInput
                  autoFocus
                  placeholder="e.g. Summer Drops"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    setError("")
                  }}
                />
                {error && <FieldError errors={[{ message: error }]} />}
              </Field>

              <div className="flex justify-end gap-2">
                <DialogClose
                  render={<Button variant="ghost" type="button" className="cursor-pointer" disabled={saving} onClick={handleClose} />}
                >
                  Cancel
                </DialogClose>
                <Button type="submit" className="cursor-pointer" disabled={saving}>
                  {saving ? (
                    <Spinner className="size-4" />
                  ) : (
                    <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
                  )}
                  Create
                </Button>
              </div>
            </form>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPortal>
    </Dialog>
  )
}
