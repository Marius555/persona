"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  Add01Icon,
  Image01Icon,
  Link01Icon,
  Location01Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
  Settings02Icon,
  Share08Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { InfluencerProfile } from "@/lib/profile/types"
import { SOCIAL_ICON_BY_ID } from "@/lib/profile/constants"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toastManager } from "@/components/ui/toast"
import { EditProfileSheet } from "./edit-profile-sheet"
import { PostComposerSheet } from "./post-composer-sheet"
import { initialsOf, prettyLabel } from "./utils"

export function ProfileHeader({
  profile,
  postCount,
  onProfileChange,
}: {
  profile: InfluencerProfile
  postCount: number
  onProfileChange: (next: InfluencerProfile) => void
}) {
  const router = useRouter()
  const pathname = usePathname()
  const userId = pathname.split("/")[2] ?? ""
  const [editOpen, setEditOpen] = useState(false)
  const [composerOpen, setComposerOpen] = useState(false)

  const name = profile.username || profile.displayName || "Creator"

  // Social icon links shown under the bio (each platform with a URL + website).
  const links = [
    ...profile.socialLinks.filter((l) => l.url.trim().length > 0),
    ...(profile.website.trim() ? [{ platform: "website", url: profile.website.trim() }] : []),
  ]

  async function copyLink() {
    try {
      const url = `${window.location.origin}/auth/${userId}/profile`
      await navigator.clipboard.writeText(url)
      toastManager.add({ type: "success", title: "Link copied", description: "Your profile link is on the clipboard." })
    } catch {
      toastManager.add({ type: "error", title: "Couldn't copy", description: "Copy the link from your address bar instead." })
    }
  }

  return (
    <div className="flex flex-col">
      {/* Cover */}
      <div className="relative aspect-[3/1] max-h-64 w-full overflow-hidden rounded-2xl border border-border bg-muted">
        {profile.coverUrl ? (
          <img src={profile.coverUrl} alt="" className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground/40">
            <HugeiconsIcon icon={Image01Icon} strokeWidth={1.5} className="size-8" />
          </div>
        )}
      </div>

      {/* Avatar + actions row */}
      <div className="flex items-end justify-between gap-4 px-2 sm:px-4">
        <Avatar className="relative z-10 -mt-12 size-24 border border-border shadow-md ring-4 ring-background sm:-mt-14 sm:size-32">
          {profile.avatarUrl ? <AvatarImage src={profile.avatarUrl} alt={name} /> : null}
          <AvatarFallback className="bg-secondary text-2xl font-semibold text-secondary-foreground">
            {initialsOf(name)}
          </AvatarFallback>
        </Avatar>

        <div className="mb-1 flex items-center gap-2">
          <Button variant="outline" className="cursor-pointer gap-1.5" onClick={() => setEditOpen(true)}>
            <HugeiconsIcon icon={PencilEdit01Icon} strokeWidth={2} className="size-4" />
            <span className="hidden sm:inline">Edit profile</span>
            <span className="sm:hidden">Edit</span>
          </Button>
          <Button className="cursor-pointer gap-1.5" onClick={() => setComposerOpen(true)}>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} className="size-4" />
            <span className="hidden sm:inline">New post</span>
            <span className="sm:hidden">Post</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="More actions"
                className={cn(buttonVariants({ variant: "outline", size: "icon" }), "cursor-pointer")}
              >
                <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-52">
              <DropdownMenuItem className="cursor-pointer" onClick={copyLink}>
                <HugeiconsIcon icon={Share08Icon} strokeWidth={2} />
                Share profile
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onClick={copyLink}>
                <HugeiconsIcon icon={Link01Icon} strokeWidth={2} />
                Copy link
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer" onClick={() => router.push(`/auth/${userId}/settings`)}>
                <HugeiconsIcon icon={Settings02Icon} strokeWidth={2} />
                Settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Identity */}
      <div className="mt-3 flex flex-col gap-3 px-2 sm:px-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="font-heading text-2xl font-semibold leading-tight">@{name}</h1>
            {profile.niche ? <Badge variant="secondary">{prettyLabel(profile.niche)}</Badge> : null}
          </div>
          {profile.tagline ? <p className="text-sm font-medium text-foreground">{profile.tagline}</p> : null}
        </div>

        {profile.country || profile.location ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <HugeiconsIcon icon={Location01Icon} strokeWidth={1.8} className="size-4" />
              {[profile.location, profile.country].filter(Boolean).join(", ")}
            </span>
          </div>
        ) : null}

        {profile.bio ? (
          <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-foreground">{profile.bio}</p>
        ) : null}

        {links.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {links.map((l) => (
              <a
                key={l.platform}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={prettyLabel(l.platform)}
                className={cn(buttonVariants({ variant: "outline", size: "icon" }), "cursor-pointer")}
              >
                <HugeiconsIcon icon={SOCIAL_ICON_BY_ID[l.platform] ?? Link01Icon} strokeWidth={1.8} className="size-4" />
              </a>
            ))}
          </div>
        ) : null}

        <div className="flex items-center gap-1.5 text-sm">
          <span className="font-semibold text-foreground">{postCount}</span>
          <span className="text-muted-foreground">{postCount === 1 ? "post" : "posts"}</span>
        </div>
      </div>

      <EditProfileSheet open={editOpen} onOpenChange={setEditOpen} profile={profile} onSaved={onProfileChange} />
      <PostComposerSheet open={composerOpen} onOpenChange={setComposerOpen} />
    </div>
  )
}
