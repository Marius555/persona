export interface SocialLink {
  platform: string
  url: string
}

export interface NotificationPrefs {
  emailUpdates: boolean
  newFollowers: boolean
  productNews: boolean
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  emailUpdates: true,
  newFollowers: true,
  productNews: false,
}

export type ProfileVisibility = "public" | "private"

export interface InfluencerProfile {
  id: string
  userId: string
  displayName: string
  username: string
  tagline: string
  bio: string
  niche: string
  platforms: string[]
  audienceSize: string
  country: string
  location: string
  website: string
  contactEmail: string
  visibility: ProfileVisibility
  socialLinks: SocialLink[]
  notificationPrefs: NotificationPrefs
  avatarId: string
  coverId: string
  /** Resolved Appwrite storage view URL for the avatar, or null when unset. */
  avatarUrl: string | null
  /** Resolved Appwrite storage view URL for the cover, or null when unset. */
  coverUrl: string | null
}
