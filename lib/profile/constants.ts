import {
  Airplane01Icon,
  Basketball01Icon,
  BrushIcon,
  Dollar01Icon,
  Dumbbell01Icon,
  GameController01Icon,
  GridIcon,
  Link01Icon,
  HangerIcon,
  HeartAddIcon,
  InstagramIcon,
  LaughingIcon,
  Mortarboard01Icon,
  MusicNote01Icon,
  NewTwitterIcon,
  PaintBrush01Icon,
  RestaurantIcon,
  SmartPhone01Icon,
  TiktokIcon,
  TwitchIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons"

// Social platforms shown in the editor and rendered as icon links on the
// profile. `website` is a generic catch-all.
export const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: InstagramIcon, placeholder: "https://instagram.com/yourhandle" },
  { id: "tiktok", label: "TikTok", icon: TiktokIcon, placeholder: "https://tiktok.com/@yourhandle" },
  { id: "youtube", label: "YouTube", icon: YoutubeIcon, placeholder: "https://youtube.com/@yourchannel" },
  { id: "twitter", label: "Twitter / X", icon: NewTwitterIcon, placeholder: "https://x.com/yourhandle" },
  { id: "twitch", label: "Twitch", icon: TwitchIcon, placeholder: "https://twitch.tv/yourchannel" },
] as const

export const SOCIAL_ICON_BY_ID: Record<string, typeof InstagramIcon> = {
  instagram: InstagramIcon,
  tiktok: TiktokIcon,
  youtube: YoutubeIcon,
  twitter: NewTwitterIcon,
  twitch: TwitchIcon,
  website: Link01Icon,
}

// Preset taglines shown as a select in the profile editor. Short role-style
// descriptors that pair with a creator's category.
export const TAGLINE_OPTIONS = [
  "Content Creator",
  "Streamer & Gamer",
  "Influencer",
  "Fashion & Lifestyle",
  "Beauty Creator",
  "Tech Reviewer",
  "Food & Travel",
  "Fitness Coach",
  "Musician & Artist",
  "Educator",
  "Comedian & Entertainer",
] as const

export const NICHE_OPTIONS = [
  { value: "gaming", label: "Gaming", icon: GameController01Icon },
  { value: "fashion", label: "Fashion", icon: HangerIcon },
  { value: "beauty", label: "Beauty", icon: BrushIcon },
  { value: "tech", label: "Tech", icon: SmartPhone01Icon },
  { value: "food", label: "Food", icon: RestaurantIcon },
  { value: "travel", label: "Travel", icon: Airplane01Icon },
  { value: "fitness", label: "Fitness", icon: Dumbbell01Icon },
  { value: "lifestyle", label: "Lifestyle", icon: HeartAddIcon },
  { value: "sports", label: "Sports", icon: Basketball01Icon },
  { value: "music", label: "Music", icon: MusicNote01Icon },
  { value: "education", label: "Education", icon: Mortarboard01Icon },
  { value: "finance", label: "Finance", icon: Dollar01Icon },
  { value: "comedy", label: "Comedy", icon: LaughingIcon },
  { value: "art", label: "Art", icon: PaintBrush01Icon },
  { value: "other", label: "Other", icon: GridIcon },
] as const

export const AUDIENCE_OPTIONS = [
  { value: "nano", label: "Nano", range: "Under 1K" },
  { value: "micro", label: "Micro", range: "1K – 10K" },
  { value: "mid", label: "Mid-tier", range: "10K – 100K" },
  { value: "macro", label: "Macro", range: "100K – 1M" },
  { value: "mega", label: "Mega", range: "1M+" },
] as const

export const COUNTRY_OPTIONS = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany",
  "France", "Spain", "Italy", "Netherlands", "Brazil", "Mexico",
  "Argentina", "Colombia", "Japan", "South Korea", "India", "China",
  "Indonesia", "Nigeria", "South Africa", "Kenya", "Egypt",
  "Saudi Arabia", "United Arab Emirates", "Turkey", "Russia", "Poland",
  "Sweden", "Norway", "Singapore", "Malaysia", "Thailand", "Philippines",
  "New Zealand", "Pakistan", "Bangladesh", "Other",
] as const
