"use client"

import { useEffect, useState } from "react"
import { FolderLibraryIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"
import { getProfile } from "@/lib/profile/rest"
import { DEFAULT_NOTIFICATION_PREFS, type InfluencerProfile } from "@/lib/profile/types"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ContentLibraryProvider,
  useContentLibrary,
} from "@/components/dashboard/game-creator/content-library/content-library-context"
import { ContentTab } from "@/components/dashboard/content/content-tab"
import { CollectionsDrawer } from "@/components/dashboard/content/collections-drawer"
import { ProfileAbout } from "./profile-about"
import { ProfileHeader } from "./profile-header"
import { ProfileWall } from "./profile-wall"

type ManagedTier = "gamified" | "exclusive"

const TAB_ORDER = ["wall", "about", "gamified", "exclusive"] as const

function emptyProfile(): InfluencerProfile {
  return {
    id: "",
    userId: "",
    displayName: "Creator",
    username: "",
    tagline: "",
    bio: "",
    niche: "",
    platforms: [],
    audienceSize: "",
    country: "",
    location: "",
    website: "",
    contactEmail: "",
    visibility: "public",
    socialLinks: [],
    notificationPrefs: { ...DEFAULT_NOTIFICATION_PREFS },
    avatarId: "",
    coverId: "",
    avatarUrl: null,
    coverUrl: null,
  }
}

export function ProfileHub() {
  return (
    <ContentLibraryProvider>
      <ProfileHubInner />
    </ContentLibraryProvider>
  )
}

function ProfileHubInner() {
  const { items, loading } = useContentLibrary()
  const [profile, setProfile] = useState<InfluencerProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<string>("wall")
  const [direction, setDirection] = useState<"forward" | "backward">("forward")
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [activeCollectionIdByTier, setActiveCollectionIdByTier] = useState<Partial<Record<ManagedTier, string>>>({})

  // Keep the current scroll position when switching tabs; only set the slide
  // direction so the incoming panel animates in from the matching side.
  function handleTabChange(value: string) {
    const prev = TAB_ORDER.indexOf(activeTab as (typeof TAB_ORDER)[number])
    const next = TAB_ORDER.indexOf(value as (typeof TAB_ORDER)[number])
    setDirection(next >= prev ? "forward" : "backward")
    setActiveTab(value)
  }

  // Each panel remounts on activation (Base UI unmounts inactive panels), so the
  // enter animation fires on every switch. Shared so all four tabs stay in sync.
  const panelAnim = cn(
    "animate-in fade-in duration-200 overflow-x-clip",
    direction === "forward" ? "slide-in-from-right-4" : "slide-in-from-left-4",
  )

  useEffect(() => {
    let cancelled = false
    getProfile()
      .then((p) => { if (!cancelled) setProfile(p ?? emptyProfile()) })
      .catch(() => { if (!cancelled) setProfile(emptyProfile()) })
      .finally(() => { if (!cancelled) setProfileLoading(false) })
    return () => { cancelled = true }
  }, [])

  const postCount = items.filter((i) => i.tier === "free").length
  const managedTier: ManagedTier | null = activeTab === "gamified" || activeTab === "exclusive" ? activeTab : null

  function handleCollectionChange(tier: ManagedTier, id: string | null) {
    setActiveCollectionIdByTier((prev) => ({ ...prev, [tier]: id ?? undefined }))
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-5 p-4 sm:p-6">
      {profileLoading || !profile ? (
        <ProfileHeaderSkeleton />
      ) : (
        <ProfileHeader profile={profile} postCount={postCount} onProfileChange={setProfile} />
      )}

      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex flex-col gap-4">
        <div className="sticky top-(--header-height) z-20 flex items-end justify-between border-b border-border bg-background">
          <TabsList variant="underline">
            <TabsTrigger value="wall">Wall</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="gamified">Gamified</TabsTrigger>
            <TabsTrigger value="exclusive">Exclusive</TabsTrigger>
          </TabsList>
          {managedTier ? (
            <Button
              variant="ghost"
              size="sm"
              className="mb-1.5 shrink-0 cursor-pointer gap-1.5"
              onClick={() => setCollectionsOpen(true)}
            >
              <HugeiconsIcon icon={FolderLibraryIcon} strokeWidth={2} className="size-4" />
              Collections
            </Button>
          ) : null}
        </div>

        <TabsContent value="wall" className={panelAnim}>
          <ProfileWall />
        </TabsContent>
        <TabsContent value="about" className={panelAnim}>
          {profile ? <ProfileAbout profile={profile} /> : null}
        </TabsContent>
        <TabsContent value="gamified" className={panelAnim}>
          <ContentTab tier="gamified" loading={loading} activeCollectionId={activeCollectionIdByTier.gamified ?? null} />
        </TabsContent>
        <TabsContent value="exclusive" className={panelAnim}>
          <ContentTab tier="exclusive" loading={loading} activeCollectionId={activeCollectionIdByTier.exclusive ?? null} />
        </TabsContent>
      </Tabs>

      {managedTier ? (
        <CollectionsDrawer
          open={collectionsOpen}
          onOpenChange={setCollectionsOpen}
          tier={managedTier}
          activeCollectionId={activeCollectionIdByTier[managedTier] ?? null}
          onSelectCollection={(id) => handleCollectionChange(managedTier, id)}
        />
      ) : null}
    </div>
  )
}

function ProfileHeaderSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="aspect-[3/1] max-h-64 w-full rounded-2xl" />
      <div className="px-2 sm:px-4">
        <Skeleton className="-mt-12 size-24 rounded-full ring-4 ring-background sm:-mt-14 sm:size-32" />
      </div>
      <div className="mt-3 flex flex-col gap-3 px-2 sm:px-4">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  )
}
