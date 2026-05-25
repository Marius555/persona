/**
 * Deletes all documents from every collection and all files from storage.
 *
 * Usage:
 *   node --env-file .env scripts/purge-appwrite.mjs
 *
 * Requires: NEXT_PUBLIC_APPWRITE_ENDPOINT, NEXT_PUBLIC_APPWRITE_PROJECT_ID,
 *           APPWRITE_KEY, STORAGE_BUCKET_ID
 */

import { Client, Databases, Storage, Query } from "node-appwrite"

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID
const apiKey = process.env.APPWRITE_KEY
const bucketId = process.env.STORAGE_BUCKET_ID

if (!endpoint || !projectId || !apiKey || !bucketId) {
  console.error("Missing required environment variables.")
  console.error("Run: node --env-file .env scripts/purge-appwrite.mjs")
  process.exit(1)
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey)
const databases = new Databases(client)
const storage = new Storage(client)

const DB_ID = "mascon_db"
const COLLECTIONS = [
  "user_profiles",
  "influencer_profiles",
  "company_profiles",
  "content_collections",
  "content_items",
  "games",
]

async function deleteAllDocuments(collectionId) {
  let total = 0
  while (true) {
    const { documents } = await databases.listDocuments(DB_ID, collectionId, [Query.limit(100)])
    if (documents.length === 0) break
    await Promise.all(documents.map((doc) => databases.deleteDocument(DB_ID, collectionId, doc.$id)))
    total += documents.length
  }
  console.log(`  Deleted ${total} documents from ${collectionId}`)
}

async function deleteAllFiles() {
  let total = 0
  while (true) {
    const { files } = await storage.listFiles(bucketId, [Query.limit(100)])
    if (files.length === 0) break
    await Promise.all(files.map((file) => storage.deleteFile(bucketId, file.$id)))
    total += files.length
  }
  console.log(`  Deleted ${total} files from storage bucket ${bucketId}`)
}

async function main() {
  console.log("Purging Appwrite data...\n")

  console.log("Collections:")
  for (const col of COLLECTIONS) {
    await deleteAllDocuments(col)
  }

  console.log("\nStorage:")
  await deleteAllFiles()

  console.log("\nDone.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
