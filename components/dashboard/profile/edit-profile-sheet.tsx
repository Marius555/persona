"use client"

import { useEffect, useRef, useState } from "react"
import { Camera01Icon, Image01Icon, Link01Icon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { updateProfile } from "@/lib/profile/rest"
import type { InfluencerProfile } from "@/lib/profile/types"
import {
  COUNTRY_OPTIONS,
  NICHE_OPTIONS,
  SOCIAL_PLATFORMS,
  TAGLINE_OPTIONS,
} from "@/lib/profile/constants"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { toastManager } from "@/components/ui/toast"
import { ResponsiveSheet } from "@/components/dashboard/game-creator/responsive-sheet"
import { initialsOf } from "./utils"

type ImageSlot = { file: File | null; previewUrl: string | null; objectUrl: string | null }
const emptySlot: ImageSlot = { file: null, previewUrl: null, objectUrl: null }

type FormState = {
  username: string
  tagline: string
  bio: string
  niche: string
  country: string
  location: string
  website: string
  contactEmail: string
}

function seedForm(p: InfluencerProfile): FormState {
  return {
    username: p.username || p.displayName,
    tagline: p.tagline,
    bio: p.bio,
    niche: p.niche,
    country: p.country,
    location: p.location,
    website: p.website,
    contactEmail: p.contactEmail,
  }
}

function seedSocials(p: InfluencerProfile): Record<string, string> {
  const map: Record<string, string> = {}
  for (const s of SOCIAL_PLATFORMS) {
    map[s.id] = p.socialLinks.find((l) => l.platform === s.id)?.url ?? ""
  }
  return map
}

export function EditProfileSheet({
  open,
  onOpenChange,
  profile,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  profile: InfluencerProfile
  onSaved: (next: InfluencerProfile) => void
}) {
  const [form, setForm] = useState<FormState>(() => seedForm(profile))
  const [socials, setSocials] = useState<Record<string, string>>(() => seedSocials(profile))
  const [avatar, setAvatar] = useState<ImageSlot>(emptySlot)
  const [cover, setCover] = useState<ImageSlot>(emptySlot)
  const [submitting, setSubmitting] = useState(false)
  const [wasOpen, setWasOpen] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement | null>(null)
  const coverInputRef = useRef<HTMLInputElement | null>(null)

  // Re-seed on closed→open (render-phase; React's recommended reset-on-prop pattern).
  if (open && !wasOpen) {
    setWasOpen(true)
    setForm(seedForm(profile))
    setSocials(seedSocials(profile))
    setAvatar(emptySlot)
    setCover(emptySlot)
  } else if (!open && wasOpen) {
    setWasOpen(false)
  }

  useEffect(() => {
    return () => {
      if (avatar.objectUrl) URL.revokeObjectURL(avatar.objectUrl)
      if (cover.objectUrl) URL.revokeObjectURL(cover.objectUrl)
    }
  }, [avatar.objectUrl, cover.objectUrl])

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function pickImage(slot: ImageSlot, setSlot: (s: ImageSlot) => void, file: File) {
    if (slot.objectUrl) URL.revokeObjectURL(slot.objectUrl)
    const url = URL.createObjectURL(file)
    setSlot({ file, previewUrl: url, objectUrl: url })
  }

  async function uploadIfNeeded(slot: ImageSlot): Promise<string | undefined> {
    if (!slot.file) return undefined
    const fd = new FormData()
    fd.append("file", slot.file)
    const res = await fetch("/api/storage/upload", { method: "POST", body: fd })
    const json = (await res.json()) as { fileId?: string; error?: string }
    if (!res.ok || !json.fileId) throw new Error(json.error ?? `Upload failed (${res.status})`)
    return json.fileId
  }

  async function handleSave() {
    if (submitting) return
    const username = form.username.trim().replace(/^@/, "")
    if (!username) {
      toastManager.add({ type: "error", title: "Username required", description: "Add a username." })
      return
    }
    setSubmitting(true)
    try {
      const [avatarId, coverId] = await Promise.all([uploadIfNeeded(avatar), uploadIfNeeded(cover)])
      const socialLinks = SOCIAL_PLATFORMS.map((s) => ({ platform: s.id, url: socials[s.id]?.trim() ?? "" })).filter(
        (l) => l.url.length > 0,
      )
      const next = await updateProfile({
        // Identity is the username/@handle; keep displayName in sync so any
        // legacy readers still resolve a name.
        displayName: username,
        username,
        tagline: form.tagline.trim(),
        bio: form.bio.trim(),
        niche: form.niche,
        country: form.country,
        location: form.location.trim(),
        website: form.website.trim(),
        contactEmail: form.contactEmail.trim(),
        socialLinks,
        ...(avatarId ? { avatarId } : {}),
        ...(coverId ? { coverId } : {}),
      })
      onSaved(next)
      onOpenChange(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save your profile"
      toastManager.add({ type: "error", title: "Save failed", description: message })
    } finally {
      setSubmitting(false)
    }
  }

  const avatarSrc = avatar.previewUrl ?? profile.avatarUrl ?? undefined
  const coverSrc = cover.previewUrl ?? profile.coverUrl ?? undefined

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Edit profile"
      description="Update how your profile appears to others."
      className="sm:max-w-lg"
      footer={
        <>
          <Button variant="outline" className="cursor-pointer" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button className="cursor-pointer" onClick={handleSave} disabled={submitting}>
            {submitting ? <Spinner className="size-4" /> : null}
            {submitting ? "Saving…" : "Save changes"}
          </Button>
        </>
      }
    >
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) pickImage(cover, setCover, f)
        }}
      />
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) pickImage(avatar, setAvatar, f)
        }}
      />

      <Tabs defaultValue="profile" className="flex flex-col gap-5">
        <TabsList className="w-full">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="links">Links</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        {/* ── Profile ───────────────────────────────────────────────── */}
        <TabsContent value="profile" className="flex flex-col gap-4">
          {/* Cover */}
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            className="group relative block aspect-[3/1] w-full cursor-pointer overflow-hidden rounded-xl border border-border bg-muted shadow-xs"
          >
            {coverSrc ? (
              <>
                <img src={coverSrc} alt="" className="size-full object-cover" />
                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-md bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
                  <HugeiconsIcon icon={Image01Icon} strokeWidth={2} className="size-3.5" />
                  Change cover
                </span>
              </>
            ) : (
              <span className="flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground transition-colors group-hover:text-foreground">
                <HugeiconsIcon icon={Image01Icon} strokeWidth={1.8} className="size-6" />
                <span className="text-xs font-medium">Add cover photo</span>
              </span>
            )}
          </button>

          {/* Avatar — single control with a Change-photo hover overlay */}
          <div className="-mt-10 flex items-end gap-3 px-1">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Change profile photo"
              className="group relative size-20 cursor-pointer overflow-hidden rounded-full ring-4 ring-background outline-none"
            >
              <Avatar className="size-20 border border-border">
                {avatarSrc ? <AvatarImage src={avatarSrc} alt={form.username} /> : null}
                <AvatarFallback className="bg-secondary text-lg font-semibold text-secondary-foreground">
                  {initialsOf(form.username)}
                </AvatarFallback>
              </Avatar>
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <HugeiconsIcon icon={Camera01Icon} strokeWidth={2} className="size-4" />
                <span className="text-[10px] font-medium leading-none">Change</span>
              </span>
            </button>
            <p className="pb-1 text-xs text-muted-foreground">Square image works best.</p>
          </div>

          <Field>
            <FieldLabel htmlFor="edit-username">Username</FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <InputGroupText>@</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                id="edit-username"
                value={form.username}
                onChange={(e) => setField("username", e.target.value)}
                maxLength={50}
                placeholder="yourhandle"
              />
            </InputGroup>
            <FieldDescription>This is your public @handle, shown across your profile.</FieldDescription>
          </Field>

          <Field>
            <FieldLabel>Tagline</FieldLabel>
            <Select value={form.tagline || null} onValueChange={(v) => v !== null && setField("tagline", v as string)}>
              <SelectTrigger className="cursor-pointer">
                <SelectValue placeholder="Select a tagline" />
              </SelectTrigger>
              <SelectPopup>
                {TAGLINE_OPTIONS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="edit-bio">Bio</FieldLabel>
            <Textarea id="edit-bio" size="lg" value={form.bio} onChange={(e) => setField("bio", e.target.value)} maxLength={500} placeholder="Tell people about yourself…" />
          </Field>
        </TabsContent>

        {/* ── Links ─────────────────────────────────────────────────── */}
        <TabsContent value="links" className="flex flex-col gap-4">
          {SOCIAL_PLATFORMS.map((s) => (
            <Field key={s.id}>
              <FieldLabel htmlFor={`edit-social-${s.id}`}>{s.label}</FieldLabel>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <HugeiconsIcon icon={s.icon} strokeWidth={1.8} />
                </InputGroupAddon>
                <InputGroupInput
                  id={`edit-social-${s.id}`}
                  type="url"
                  value={socials[s.id] ?? ""}
                  onChange={(e) => setSocials((prev) => ({ ...prev, [s.id]: e.target.value }))}
                  placeholder={s.placeholder}
                />
              </InputGroup>
            </Field>
          ))}

          <Field>
            <FieldLabel htmlFor="edit-website">Website</FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <HugeiconsIcon icon={Link01Icon} strokeWidth={1.8} />
              </InputGroupAddon>
              <InputGroupInput id="edit-website" type="url" value={form.website} onChange={(e) => setField("website", e.target.value)} placeholder="https://yoursite.com" />
            </InputGroup>
          </Field>

          <Field>
            <FieldLabel htmlFor="edit-contact">Contact email</FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <HugeiconsIcon icon={Mail01Icon} strokeWidth={1.8} />
              </InputGroupAddon>
              <InputGroupInput id="edit-contact" type="email" value={form.contactEmail} onChange={(e) => setField("contactEmail", e.target.value)} placeholder="business@email.com" />
            </InputGroup>
          </Field>
        </TabsContent>

        {/* ── Details ───────────────────────────────────────────────── */}
        <TabsContent value="details" className="flex flex-col gap-4">
          <Field>
            <FieldLabel>Category</FieldLabel>
            <Select value={form.niche || null} onValueChange={(v) => v !== null && setField("niche", v as string)}>
              <SelectTrigger className="cursor-pointer">
                <SelectValue placeholder="Select a category">
                  {(value) => {
                    const opt = NICHE_OPTIONS.find((n) => n.value === value)
                    if (!opt) return null
                    return (
                      <span className="flex items-center gap-2">
                        <HugeiconsIcon icon={opt.icon} strokeWidth={1.8} className="size-4 text-muted-foreground" />
                        {opt.label}
                      </span>
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {NICHE_OPTIONS.map((n) => (
                  <SelectItem key={n.value} value={n.value}>
                    <span className="flex items-center gap-2">
                      <HugeiconsIcon icon={n.icon} strokeWidth={1.8} className="size-4 text-muted-foreground" />
                      {n.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Field>

          <Field>
            <FieldLabel>Country</FieldLabel>
            <Combobox
              items={[...COUNTRY_OPTIONS]}
              value={form.country || null}
              onValueChange={(v) => setField("country", (v as string | null) ?? "")}
            >
              <ComboboxInput placeholder="Search your country…" showClear={!!form.country} />
              <ComboboxPopup>
                <ComboboxEmpty>No country found.</ComboboxEmpty>
                <ComboboxList>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxPopup>
            </Combobox>
          </Field>

          <Field>
            <FieldLabel htmlFor="edit-location">City / region</FieldLabel>
            <Input id="edit-location" value={form.location} onChange={(e) => setField("location", e.target.value)} maxLength={120} placeholder="e.g. Los Angeles" />
          </Field>
        </TabsContent>
      </Tabs>
    </ResponsiveSheet>
  )
}
