export type { ContentType, GameType, ContentTier } from "./constants"
export type {
  CollectionValues,
  ContentItem,
  ContentItemValues,
  GameCreatorValues,
  GameSlot,
  LootBoxGame,
  SpinWheelGame,
} from "./schemas"

import type { ContentTier } from "./constants"

export interface CollectionItem {
  id: string
  userId: string
  title: string
  tier: ContentTier
  createdAt?: string
}
