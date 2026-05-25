"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import {
  createCollection as restCreateCollection,
  deleteCollection as restDeleteCollection,
  listCollections,
  createContent as restCreateContent,
  deleteContent as restDeleteContent,
  listContent,
} from "@/lib/game-creator/rest"
import type { ContentTier } from "@/lib/game-creator/constants"
import type { ContentItem, ContentItemValues } from "@/lib/game-creator/schemas"
import type { CollectionItem } from "@/lib/game-creator/types"

interface ContentLibraryContextValue {
  items: ContentItem[]
  loading: boolean
  collections: CollectionItem[]
  collectionsLoading: boolean
  addItem: (values: ContentItemValues) => Promise<ContentItem>
  removeItem: (id: string) => Promise<void>
  getItem: (id: string) => ContentItem | undefined
  refresh: () => Promise<void>
  addCollection: (values: { title: string; tier: ContentTier }) => Promise<CollectionItem>
  removeCollection: (id: string) => Promise<void>
  getCollectionsByTier: (tier: ContentTier) => CollectionItem[]
  refreshCollections: () => Promise<void>
}

const ContentLibraryContext = createContext<ContentLibraryContextValue | null>(null)

export function ContentLibraryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ContentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [collections, setCollections] = useState<CollectionItem[]>([])
  const [collectionsLoading, setCollectionsLoading] = useState(true)

  const refresh = useCallback(async () => {
    const fresh = await listContent()
    setItems(fresh)
  }, [])

  const refreshCollections = useCallback(async () => {
    const fresh = await listCollections()
    setCollections(fresh)
  }, [])

  useEffect(() => {
    let cancelled = false
    listContent()
      .then((fresh) => { if (!cancelled) setItems(fresh) })
      .catch(() => { if (!cancelled) setItems([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    listCollections()
      .then((fresh) => { if (!cancelled) setCollections(fresh) })
      .catch(() => { if (!cancelled) setCollections([]) })
      .finally(() => { if (!cancelled) setCollectionsLoading(false) })
    return () => { cancelled = true }
  }, [])

  const addItem = useCallback(async (values: ContentItemValues) => {
    const created = await restCreateContent(values)
    setItems((prev) => [created, ...prev])
    return created
  }, [])

  const removeItem = useCallback(async (id: string) => {
    await restDeleteContent(id)
    setItems((prev) => prev.filter((it) => it.id !== id))
  }, [])

  const getItem = useCallback((id: string) => items.find((it) => it.id === id), [items])

  const addCollection = useCallback(async (values: { title: string; tier: ContentTier }) => {
    const created = await restCreateCollection(values)
    setCollections((prev) => [created, ...prev])
    return created
  }, [])

  const removeCollection = useCallback(async (id: string) => {
    await restDeleteCollection(id)
    setCollections((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const getCollectionsByTier = useCallback(
    (tier: ContentTier) => collections.filter((c) => c.tier === tier),
    [collections],
  )

  const value = useMemo<ContentLibraryContextValue>(
    () => ({
      items,
      loading,
      collections,
      collectionsLoading,
      addItem,
      removeItem,
      getItem,
      refresh,
      addCollection,
      removeCollection,
      getCollectionsByTier,
      refreshCollections,
    }),
    [
      items, loading, collections, collectionsLoading,
      addItem, removeItem, getItem, refresh,
      addCollection, removeCollection, getCollectionsByTier, refreshCollections,
    ],
  )

  return (
    <ContentLibraryContext.Provider value={value}>{children}</ContentLibraryContext.Provider>
  )
}

export function useContentLibrary() {
  const ctx = useContext(ContentLibraryContext)
  if (!ctx) {
    throw new Error("useContentLibrary must be used inside ContentLibraryProvider")
  }
  return ctx
}
