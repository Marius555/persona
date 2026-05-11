export const DB_ID = "mascon_db"
export const DB_NAME = "Mascon Database"

export const COLLECTION = {
  userProfiles: "user_profiles",
  influencerProfiles: "influencer_profiles",
  companyProfiles: "company_profiles",
} as const

export const USER_TYPES = ["influencer", "company", "user"] as const
export type UserType = (typeof USER_TYPES)[number]

export const PLATFORM_VALUES = ["instagram", "tiktok", "youtube", "twitter", "twitch", "other"] as const
export const NICHE_VALUES = [
  "gaming", "fashion", "beauty", "tech", "food", "travel",
  "fitness", "lifestyle", "sports", "music", "education",
  "finance", "comedy", "art", "other",
] as const
export const AUDIENCE_SIZE_VALUES = ["nano", "micro", "mid", "macro", "mega"] as const
export const COMPANY_SIZE_VALUES = ["micro", "small", "medium", "large", "enterprise"] as const
export const BUDGET_RANGE_VALUES = ["starter", "growth", "scale", "pro", "enterprise"] as const
export const INDUSTRY_VALUES = [
  "tech", "retail", "food", "fashion", "beauty", "gaming",
  "sports", "health", "finance", "entertainment", "education",
  "travel", "real_estate", "automotive", "other",
] as const
