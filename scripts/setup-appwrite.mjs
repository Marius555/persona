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
}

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
      false, // not required so a default value can be set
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
      true, // array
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
      true, // array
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

  console.log("\n✅  Schema setup complete!\n")
}

main().catch((err) => {
  console.error("Fatal error:", err)
  process.exit(1)
})
