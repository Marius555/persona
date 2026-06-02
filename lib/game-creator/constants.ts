export const GAME_TYPES = ["loot-box", "spin-wheel"] as const
export type GameType = (typeof GAME_TYPES)[number]

export const GAME_TYPE_LABELS: Record<GameType, string> = {
  "loot-box": "Loot Box",
  "spin-wheel": "Spin Wheel",
}

export const CONTENT_TYPES = [
  "photo",
  "video",
  "discount",
  "membership",
  "event",
] as const
export type ContentType = (typeof CONTENT_TYPES)[number]

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  photo: "Photo",
  video: "Video",
  discount: "Discount",
  membership: "Membership",
  event: "Event Invitation",
}

export const SLOT_MIN = 3
export const SLOT_MAX = 5
export const SEGMENT_MIN = 3
export const SEGMENT_MAX = 8

export const ODDS_MIN = 1
export const ODDS_MAX = 100
export const ODDS_TOTAL = 100

export const CONTENT_TIERS = ["free", "gamified", "exclusive"] as const
export type ContentTier = (typeof CONTENT_TIERS)[number]

export const CONTENT_TIER_LABELS: Record<ContentTier, string> = {
  free: "Free",
  gamified: "Gamified",
  exclusive: "Exclusive",
}

export const SEGMENT_COLORS = [
  "#a855f7",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#ef4444",
  "#14b8a6",
  "#8b5cf6",
] as const

// Two-tone palette for the bronze spin wheel — segments alternate between
// a vibrant purple and a light lavender to match the wheel artwork.
export const WHEEL_SEGMENT_COLORS = ["#5b2bd6", "#efdcec"] as const
