"use client"

import { useState } from "react"
import { FolderLibraryIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ContentTier } from "@/lib/game-creator/constants"
import { ContentLibraryProvider, useContentLibrary } from "@/components/dashboard/game-creator/content-library/content-library-context"
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ContentTab } from "./content-tab"
import { CollectionsDrawer } from "./collections-drawer"

export function ContentHub() {
  return (
    <ContentLibraryProvider>
      <ContentHubInner />
    </ContentLibraryProvider>
  )
}

function ContentHubInner() {
  const { loading } = useContentLibrary()
  const [activeTier, setActiveTier] = useState<ContentTier>("free")
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [activeCollectionIdByTier, setActiveCollectionIdByTier] = useState<Partial<Record<ContentTier, string>>>({})

  function handleCollectionChange(tier: ContentTier, id: string | null) {
    setActiveCollectionIdByTier((prev) => ({ ...prev, [tier]: id ?? undefined }))
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
      <Tabs
        defaultValue="free"
        onValueChange={(v) => setActiveTier(v as ContentTier)}
        className="flex flex-col gap-4"
      >
        <div className="flex items-end justify-between border-b border-border">
          <TabsList variant="underline">
            <TabsTrigger value="free">Free</TabsTrigger>
            <TabsTrigger value="gamified">Gamified</TabsTrigger>
            <TabsTrigger value="exclusive">Exclusive</TabsTrigger>
          </TabsList>
          <Button
            variant="ghost"
            size="sm"
            className="mb-1.5 shrink-0 cursor-pointer gap-1.5"
            onClick={() => setCollectionsOpen(true)}
          >
            <HugeiconsIcon icon={FolderLibraryIcon} strokeWidth={2} className="size-4" />
            Collections
          </Button>
        </div>

        <TabsContent value="free">
          <ContentTab
            tier="free"
            loading={loading}
            activeCollectionId={activeCollectionIdByTier.free ?? null}
          />
        </TabsContent>
        <TabsContent value="gamified">
          <ContentTab
            tier="gamified"
            loading={loading}
            activeCollectionId={activeCollectionIdByTier.gamified ?? null}
          />
        </TabsContent>
        <TabsContent value="exclusive">
          <ContentTab
            tier="exclusive"
            loading={loading}
            activeCollectionId={activeCollectionIdByTier.exclusive ?? null}
          />
        </TabsContent>
      </Tabs>

      <CollectionsDrawer
        open={collectionsOpen}
        onOpenChange={setCollectionsOpen}
        tier={activeTier}
        activeCollectionId={activeCollectionIdByTier[activeTier] ?? null}
        onSelectCollection={(id) => handleCollectionChange(activeTier, id)}
      />
    </div>
  )
}
