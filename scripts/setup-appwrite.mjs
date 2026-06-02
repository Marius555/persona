/**
 * Provisions Appwrite database, collections, and attributes for Mascon.
 *
 * Usage:
 *   node --env-file .env scripts/setup-appwrite.mjs
 *
 * Requires: NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID, APPWRITE_KEY
 */

import { Client, Databases, Permission, Role } from "node-appwrite"

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID
const apiKey = process.env.APPWRITE_KEY

if (!endpoint || !projectId || !apiKey) {
  console.error("Missing required environment variables.")
  console.error(
    "Run: node --env-file .env scripts/setup-appwrite.mjs",
  )
  process.exit(1)
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey)
const databases = new Databases(client)

const DB_ID = "mascon_db"
const DB_NAME = "Mascon Database"

const COLLECTIONS = {
  userProfiles: "user_profiles",
  influencerProfiles: "influencer_profiles",
  companyProfiles: "company_profiles",
  contentCollections: "content_collections",
  contentItems: "content_items",
  games: "games",
  memberships: "memberships",
}

const CONTENT_TYPES = ["photo", "video", "discount", "membership", "event"]
const CONTENT_TIERS = ["free", "gamified", "exclusive"]
const GAME_TYPES = ["loot-box", "spin-wheel"]

const DEFAULT_PERMS = [
  Permission.read(Role.any()),
  Permission.create(Role.users()),
  Permission.update(Role.users()),
  Permission.delete(Role.users()),
]

async function tryCreate(label, fn) {
  try {
    await fn()
    console.log(`  ✓ Created ${label}`)
  } catch (err) {
    if (err?.code === 409) {
      console.log(`  ~ Skipped ${label} (already exists)`)
    } else {
      console.error(`  ✗ Failed ${label}:`, err?.message ?? err)
    }
  }
}

// Wait for an attribute to become available before adding the next one
// Appwrite processes attributes asynchronously
async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function main() {
  console.log("\n🗄️  Setting up Appwrite schema...\n")

  // Database
  await tryCreate(`database "${DB_ID}"`, () =>
    databases.create(DB_ID, DB_NAME),
  )

  // ─── user_profiles ───────────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.userProfiles}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.userProfiles,
      "User Profiles",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for user_profiles…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.userProfiles, "userId", 36, true),
  )
  await wait(600)
  await tryCreate("email (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.userProfiles, "email", 320, true),
  )
  await wait(600)
  await tryCreate("userType (enum)", () =>
    databases.createEnumAttribute(
      DB_ID,
      COLLECTIONS.userProfiles,
      "userType",
      ["influencer", "company", "user"],
      true,
    ),
  )
  await wait(600)
  await tryCreate("onboardingCompleted (boolean)", () =>
    databases.createBooleanAttribute(
      DB_ID,
      COLLECTIONS.userProfiles,
      "onboardingCompleted",
      false,
      false,
    ),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.userProfiles,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  // ─── influencer_profiles ─────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.influencerProfiles}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "Influencer Profiles",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for influencer_profiles…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "userId",
      36,
      true,
    ),
  )
  await wait(600)
  await tryCreate("displayName (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "displayName",
      100,
      true,
    ),
  )
  await wait(600)
  await tryCreate("bio (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "bio",
      500,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("platforms (string[])", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "platforms",
      20,
      false,
      null,
      true,
    ),
  )
  await wait(600)
  await tryCreate("niche (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "niche",
      50,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("audienceSize (enum)", () =>
    databases.createEnumAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "audienceSize",
      ["nano", "micro", "mid", "macro", "mega"],
      false,
    ),
  )
  await wait(600)
  await tryCreate("avatarId (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "avatarId",
      36,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("coverId (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "coverId",
      36,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("country (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "country",
      100,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("username (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "username", 50, false, ""),
  )
  await wait(600)
  await tryCreate("tagline (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "tagline", 120, false, ""),
  )
  await wait(600)
  await tryCreate("website (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "website", 300, false, ""),
  )
  await wait(600)
  await tryCreate("contactEmail (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "contactEmail", 320, false, ""),
  )
  await wait(600)
  await tryCreate("location (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "location", 120, false, ""),
  )
  await wait(600)
  await tryCreate("socialLinksJson (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "socialLinksJson", 2000, false, "[]"),
  )
  await wait(600)
  await tryCreate("visibility (enum)", () =>
    databases.createEnumAttribute(DB_ID, COLLECTIONS.influencerProfiles, "visibility", ["public", "private"], false, "public"),
  )
  await wait(600)
  await tryCreate("notificationPrefsJson (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.influencerProfiles, "notificationPrefsJson", 1000, false, "{}"),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.influencerProfiles,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  // ─── company_profiles ────────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.companyProfiles}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "Company Profiles",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for company_profiles…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "userId",
      36,
      true,
    ),
  )
  await wait(600)
  await tryCreate("companyName (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "companyName",
      200,
      true,
    ),
  )
  await wait(600)
  await tryCreate("website (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "website",
      500,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("industry (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "industry",
      100,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("companySize (enum)", () =>
    databases.createEnumAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "companySize",
      ["micro", "small", "medium", "large", "enterprise"],
      false,
    ),
  )
  await wait(600)
  await tryCreate("targetNiches (string[])", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "targetNiches",
      50,
      false,
      null,
      true,
    ),
  )
  await wait(600)
  await tryCreate("budgetRange (enum)", () =>
    databases.createEnumAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "budgetRange",
      ["starter", "growth", "scale", "pro", "enterprise"],
      false,
    ),
  )
  await wait(600)
  await tryCreate("logoId (string)", () =>
    databases.createStringAttribute(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "logoId",
      36,
      false,
      "",
    ),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.companyProfiles,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  // ─── content_collections ─────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.contentCollections}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.contentCollections,
      "Content Collections",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for content_collections…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentCollections, "userId", 64, true),
  )
  await wait(600)
  await tryCreate("title (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentCollections, "title", 100, true),
  )
  await wait(600)
  await tryCreate("tier (enum)", () =>
    databases.createEnumAttribute(DB_ID, COLLECTIONS.contentCollections, "tier", CONTENT_TIERS, true),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.contentCollections,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  // ─── content_items ───────────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.contentItems}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.contentItems,
      "Content Items",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for content_items…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "userId", 64, true),
  )
  await wait(600)
  await tryCreate("collectionId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "collectionId", 64, false, ""),
  )
  await wait(600)
  await tryCreate("type (enum)", () =>
    databases.createEnumAttribute(DB_ID, COLLECTIONS.contentItems, "type", CONTENT_TYPES, true),
  )
  await wait(600)
  await tryCreate("title (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "title", 80, true),
  )
  await wait(600)
  await tryCreate("description (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "description", 500, false, ""),
  )
  await wait(600)
  await tryCreate("fileId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "fileId", 64, false, ""),
  )
  await wait(600)
  await tryCreate("previewUrl (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "previewUrl", 1024, false, ""),
  )
  await wait(600)
  await tryCreate("discountCode (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "discountCode", 40, false, ""),
  )
  await wait(600)
  await tryCreate("discountPercent (integer)", () =>
    databases.createIntegerAttribute(DB_ID, COLLECTIONS.contentItems, "discountPercent", false, 1, 100, null),
  )
  await wait(600)
  await tryCreate("membershipTier (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "membershipTier", 60, false, ""),
  )
  await wait(600)
  await tryCreate("membershipDurationDays (integer)", () =>
    databases.createIntegerAttribute(DB_ID, COLLECTIONS.contentItems, "membershipDurationDays", false, 1, 3650, null),
  )
  await wait(600)
  await tryCreate("eventDate (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "eventDate", 32, false, ""),
  )
  await wait(600)
  await tryCreate("eventLocation (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.contentItems, "eventLocation", 120, false, ""),
  )
  await wait(600)
  await tryCreate("isPaid (boolean)", () =>
    databases.createBooleanAttribute(DB_ID, COLLECTIONS.contentItems, "isPaid", false, false),
  )
  await wait(600)
  await tryCreate("price (float)", () =>
    databases.createFloatAttribute(DB_ID, COLLECTIONS.contentItems, "price", false, 0, undefined, null),
  )
  await wait(600)
  await tryCreate("tier (enum)", () =>
    databases.createEnumAttribute(DB_ID, COLLECTIONS.contentItems, "tier", CONTENT_TIERS, false, "free"),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.contentItems,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  // ─── games ───────────────────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.games}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.games,
      "Games",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for games…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.games, "userId", 64, true),
  )
  await wait(600)
  await tryCreate("collectionId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.games, "collectionId", 64, false, ""),
  )
  await wait(600)
  await tryCreate("type (enum)", () =>
    databases.createEnumAttribute(DB_ID, COLLECTIONS.games, "type", GAME_TYPES, true),
  )
  await wait(600)
  await tryCreate("name (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.games, "name", 80, true),
  )
  await wait(600)
  await tryCreate("slotsJson (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.games, "slotsJson", 4096, true),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.games,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  // ─── memberships ─────────────────────────────────────────────────────────

  await tryCreate(`collection "${COLLECTIONS.memberships}"`, () =>
    databases.createCollection(
      DB_ID,
      COLLECTIONS.memberships,
      "Memberships",
      DEFAULT_PERMS,
    ),
  )

  console.log("  Adding attributes for memberships…")
  await tryCreate("userId (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "userId", 64, true),
  )
  await wait(600)
  await tryCreate("name (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "name", 80, true),
  )
  await wait(600)
  await tryCreate("description (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "description", 500, false, ""),
  )
  await wait(600)
  await tryCreate("price (float)", () =>
    databases.createFloatAttribute(DB_ID, COLLECTIONS.memberships, "price", false, 0, undefined, 0),
  )
  await wait(600)
  await tryCreate("durationDays (integer)", () =>
    databases.createIntegerAttribute(DB_ID, COLLECTIONS.memberships, "durationDays", false, 1, 36500, null),
  )
  await wait(600)
  await tryCreate("contentAccess (string[])", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "contentAccess", 20, false, null, true),
  )
  await wait(600)
  await tryCreate("maxMembers (integer)", () =>
    databases.createIntegerAttribute(DB_ID, COLLECTIONS.memberships, "maxMembers", false, 1, 1000000, null),
  )
  await wait(600)
  await tryCreate("isActive (boolean)", () =>
    databases.createBooleanAttribute(DB_ID, COLLECTIONS.memberships, "isActive", false, true),
  )
  await wait(600)
  await tryCreate("color (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "color", 20, false, "purple"),
  )
  await wait(600)
  await tryCreate("perksJson (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "perksJson", 2000, false, "[]"),
  )
  await wait(600)
  await tryCreate("sortOrder (integer)", () =>
    databases.createIntegerAttribute(DB_ID, COLLECTIONS.memberships, "sortOrder", false, 0, 9999, 0),
  )
  await wait(600)
  await tryCreate("currency (string)", () =>
    databases.createStringAttribute(DB_ID, COLLECTIONS.memberships, "currency", 3, false, "USD"),
  )
  await wait(600)
  await tryCreate("paymentType (enum)", () =>
    databases.createEnumAttribute(DB_ID, COLLECTIONS.memberships, "paymentType", ["subscription", "one_time"], false, "subscription"),
  )
  await wait(600)
  await tryCreate("userId index", () =>
    databases.createIndex(
      DB_ID,
      COLLECTIONS.memberships,
      "idx_userId",
      "key",
      ["userId"],
    ),
  )

  console.log("\n✅  Schema setup complete!\n")
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
