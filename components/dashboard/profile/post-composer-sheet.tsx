"use client"

import { useEffect, useRef, useState } from "react"
import { Cancel01Icon, Image01Icon, Video01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { ensureWallCollection } from "@/lib/profile/rest"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toastManager } from "@/components/ui/toast"
import { useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"
import { ResponsiveSheet } from "@/components/dashboard/game-creator/responsive-sheet"

export function PostComposerSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { addItem } = useContentLibrary()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const objectUrlRef = useRef<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [caption, setCaption] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const isVideo = file?.type.startsWith("video") ?? false

  function reset() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setFile(null)
    setPreviewUrl(null)
    setCaption("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  // Route every close (cancel, backdrop/ESC, successful post) through here so
  // the composer is cleared without a setState-in-effect.
  function handleOpenChange(next: boolean) {
    if (!next) reset()
    onOpenChange(next)
  }

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  function handleFile(selected: File) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(selected)
    objectUrlRef.current = url
    setFile(selected)
    setPreviewUrl(url)
  }

  function clearFile() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handlePost() {
    if (!file || submitting) return
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      const res = await fetch("/api/storage/upload", { method: "POST", body: fd })
      const json = (await res.json()) as { fileId?: string; previewUrl?: string; error?: string }
      if (!res.ok || !json.fileId || !json.previewUrl) {
        throw new Error(json.error ?? `Upload failed (${res.status})`)
      }

      const collectionId = await ensureWallCollection()
      const trimmed = caption.trim()

      await addItem({
        type: isVideo ? "video" : "photo",
        title: trimmed.slice(0, 80) || "Post",
        description: trimmed,
        tier: "free",
        collectionId,
        isPaid: false,
        fileId: json.fileId,
        previewUrl: json.previewUrl,
      })

      handleOpenChange(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not publish your post"
      toastManager.add({ type: "error", title: "Post failed", description: message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={handleOpenChange}
      title="New post"
      description="Share a photo or video on your wall."
      footer={
        <>
          <Button variant="outline" className="cursor-pointer" onClick={() => handleOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button className="cursor-pointer" onClick={handlePost} disabled={!file || submitting}>
            {submitting ? <Spinner className="size-4" /> : null}
            {submitting ? "Posting…" : "Post"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleFile(f)
          }}
        />

        {previewUrl ? (
          <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
            {isVideo ? (
              <video src={previewUrl} controls className="max-h-80 w-full object-contain" />
            ) : (
              <img src={previewUrl} alt="" className="max-h-80 w-full object-contain" />
            )}
            <button
              type="button"
              aria-label="Remove file"
              onClick={clearFile}
              className="absolute right-2 top-2 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
            >
              <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={Image01Icon} strokeWidth={1.8} className="size-7" />
              <HugeiconsIcon icon={Video01Icon} strokeWidth={1.8} className="size-7" />
            </div>
            <span className="text-sm font-medium">Select a photo or video</span>
          </button>
        )}

        <Field>
          <FieldLabel htmlFor="post-caption">Caption</FieldLabel>
          <Textarea
            id="post-caption"
            size="lg"
            placeholder="Write a caption…"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={500}
          />
        </Field>
      </div>
    </ResponsiveSheet>
  )
}
