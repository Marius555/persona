import type { GameType, ContentTier } from "./constants"
import type { ContentItem, ContentItemValues } from "./schemas"
import type { CollectionItem } from "./types"

async function unwrap(res: Response) {
  if (!res.ok) {
    let detail = ""
    try {
      const j = (await res.json()) as { error?: string }
      detail = j.error ?? ""
    } catch {
      // ignore
    }
    throw new Error(detail || `Request failed (${res.status})`)
  }
  return res.json()
}

// ─── Collections ─────────────────────────────────────────────────────────────

export async function listCollections(tier?: ContentTier): Promise<CollectionItem[]> {
  const url = tier ? `/api/content/collections?tier=${tier}` : "/api/content/collections"
  const j = (await unwrap(await fetch(url))) as { collections: CollectionItem[] }
  return j.collections ?? []
}

export async function createCollection(values: { title: string; tier: ContentTier }): Promise<CollectionItem> {
  const j = (await unwrap(
    await fetch("/api/content/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  )) as { collection: CollectionItem }
  return j.collection
}

export async function deleteCollection(id: string): Promise<void> {
  await unwrap(await fetch(`/api/content/collections/${id}`, { method: "DELETE" }))
}

// ─── Content items ────────────────────────────────────────────────────────────

export async function listContent(): Promise<ContentItem[]> {
  const j = (await unwrap(await fetch("/api/content"))) as { items: ContentItem[] }
  return j.items ?? []
}

export async function createContent(values: ContentItemValues): Promise<ContentItem> {
  const j = (await unwrap(
    await fetch("/api/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  )) as { item: ContentItem }
  return j.item
}

export async function deleteContent(id: string): Promise<void> {
  await unwrap(await fetch(`/api/content/${id}`, { method: "DELETE" }))
}

// ─── Games ────────────────────────────────────────────────────────────────────

export interface GameRecord {
  id: string
  type: GameType
  name: string
  collectionId: string
  slots: Array<{ contentItemId: string; oddsPercent: number }>
  createdAt?: string
}

export async function listGames(): Promise<GameRecord[]> {
  const j = (await unwrap(await fetch("/api/games"))) as { games: GameRecord[] }
  return j.games ?? []
}

export interface CreateGamePayload {
  type: GameType
  name: string
  collectionId: string
  slots: Array<{ contentItemId: string; oddsPercent: number }>
}

export async function createGame(payload: CreateGamePayload): Promise<GameRecord> {
  const j = (await unwrap(
    await fetch("/api/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  )) as { game: GameRecord }
  return j.game
}

export async function deleteGame(id: string): Promise<void> {
  await unwrap(await fetch(`/api/games/${id}`, { method: "DELETE" }))
}
