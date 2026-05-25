/**
 * Drops and recreates the memberships collection with all attributes.
 * Use this when setup-appwrite left attributes in "processing" or "failed" state.
 *
 * Usage:
 *   node --env-file .env scripts/reset-memberships.mjs
 */

import { Client, Databases, Permission, Role } from "node-appwrite"

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID
const apiKey = process.env.APPWRITE_KEY

if (!endpoint || !projectId || !apiKey) {
  console.error("Missing env vars. Run: node --env-file .env scripts/reset-memberships.mjs")
  process.exit(1)
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey)
const db = new Databases(client)

const DB_ID = "mascon_db"
const COL = "memberships"

const DEFAULT_PERMS = [
  Permission.read(Role.any()),
  Permission.create(Role.users()),
  Permission.update(Role.users()),
  Permission.delete(Role.users()),
]

async function wait(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function waitForAttribute(key, timeoutMs = 20000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const attr = await db.getAttribute(DB_ID, COL, key)
      if (attr.status === "available") return
      if (attr.status === "failed" || attr.status === "stuck") {
        console.error(`  ✗ Attribute "${key}" ended up in status: ${attr.status}`)
        return
      }
    } catch {
      // not created yet, keep polling
    }
    await wait(400)
  }
  console.warn(`  ⚠  Attribute "${key}" not available after ${timeoutMs / 1000}s — continuing anyway`)
}

async function main() {
  console.log("\n🗑️  Dropping memberships collection…")
  try {
    await db.deleteCollection(DB_ID, COL)
    console.log("  ✓ Deleted")
  } catch (err) {
    if (err?.code === 404) {
      console.log("  ~ Collection didn't exist, skipping delete")
    } else {
      console.error("  ✗ Delete failed:", err?.message)
      process.exit(1)
    }
  }

  await wait(1500)

  console.log("\n🏗️  Recreating memberships collection…")
  await db.createCollection(DB_ID, COL, "Memberships", DEFAULT_PERMS)
  console.log("  ✓ Collection created")

  await wait(800)

  const attrs = [
    () => db.createStringAttribute(DB_ID, COL, "userId", 64, true),
    () => db.createStringAttribute(DB_ID, COL, "name", 80, true),
    () => db.createStringAttribute(DB_ID, COL, "description", 500, false, ""),
    () => db.createFloatAttribute(DB_ID, COL, "price", false, 0, undefined, 0),
    () => db.createIntegerAttribute(DB_ID, COL, "durationDays", false, 1, 36500, null),
    () => db.createStringAttribute(DB_ID, COL, "contentAccess", 20, false, null, true),
    () => db.createIntegerAttribute(DB_ID, COL, "maxMembers", false, 1, 1000000, null),
    () => db.createBooleanAttribute(DB_ID, COL, "isActive", false, true),
    () => db.createStringAttribute(DB_ID, COL, "color", 20, false, "purple"),
    () => db.createStringAttribute(DB_ID, COL, "perksJson", 2000, false, "[]"),
    () => db.createIntegerAttribute(DB_ID, COL, "sortOrder", false, 0, 9999, 0),
    () => db.createStringAttribute(DB_ID, COL, "currency", 3, false, "USD"),
    () => db.createEnumAttribute(DB_ID, COL, "paymentType", ["subscription", "one_time"], false, "subscription"),
  ]

  const keys = [
    "userId", "name", "description", "price", "durationDays",
    "contentAccess", "maxMembers", "isActive", "color", "perksJson",
    "sortOrder", "currency", "paymentType",
  ]

  console.log("\n📋  Adding attributes…")
  for (let i = 0; i < attrs.length; i++) {
    const key = keys[i]
    try {
      await attrs[i]()
      process.stdout.write(`  Creating ${key}…`)
      await waitForAttribute(key)
      console.log(" ✓")
    } catch (err) {
      if (err?.code === 409) {
        console.log(`  ~ ${key} already exists`)
      } else {
        console.error(`  ✗ ${key} failed:`, err?.message)
      }
    }
  }

  await wait(800)

  console.log("\n🔍  Adding userId index…")
  try {
    await db.createIndex(DB_ID, COL, "idx_userId", "key", ["userId"])
    console.log("  ✓ Index created")
  } catch (err) {
    if (err?.code === 409) console.log("  ~ Index already exists")
    else console.error("  ✗ Index failed:", err?.message)
  }

  console.log("\n✅  Memberships collection is ready!\n")
}

main().catch((err) => {
  console.error("Fatal:", err)
  process.exit(1)
})
