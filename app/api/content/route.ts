import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID, Query } from "node-appwrite"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"
import { contentItemSchema, type ContentItem } from "@/lib/game-creator/schemas"

function authedSession(request: NextRequest) {
  return request.cookies.get("appwrite-session")?.value ?? null
}

function adminDatabases() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)
  return new Databases(client)
}

async function getUserId(sessionSecret: string) {
  const sessionClient = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setSession(sessionSecret)
  const account = new Account(sessionClient)
  const user = await account.get()
  return user.$id
}

type Doc = Record<string, unknown> & { $id: string }

const APPWRITE_META = new Set([
  "$id",
  "$sequence",
  "$createdAt",
  "$updatedAt",
  "$databaseId",
  "$collectionId",
  "$permissions",
  "userId",
])

function toContentItem(doc: Doc): ContentItem {
  const result: Record<string, unknown> = { id: doc.$id }
  for (const [k, v] of Object.entries(doc)) {
    if (APPWRITE_META.has(k)) continue
    if (v === null) continue
    result[k] = v
  }
  if (!result.tier) result.tier = "free"
  if (!result.collectionId) result.collectionId = ""
  return result as ContentItem
}

export async function POST(request: NextRequest) {
  const sessionSecret = authedSession(request)
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = contentItemSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid content payload", issues: parsed.error.issues },
      { status: 400 },
    )
  }

  try {
    const userId = await getUserId(sessionSecret)
    const databases = adminDatabases()

    // Verify the collection belongs to this user
    const collectionDoc = await databases.getDocument(
      DB_ID,
      COLLECTION.contentCollections,
      parsed.data.collectionId,
    )
    if ((collectionDoc as Record<string, unknown>).userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const docData = {
      userId,
      collectionId: parsed.data.collectionId,
      type: parsed.data.type,
      title: parsed.data.title,
      description: parsed.data.description ?? "",
      fileId: parsed.data.fileId ?? "",
      previewUrl: parsed.data.previewUrl ?? "",
      discountCode: parsed.data.discountCode ?? "",
      discountPercent: parsed.data.discountPercent ?? null,
      membershipTier: parsed.data.membershipTier ?? "",
      membershipDurationDays: parsed.data.membershipDurationDays ?? null,
      eventDate: parsed.data.eventDate ?? "",
      eventLocation: parsed.data.eventLocation ?? "",
      isPaid: parsed.data.isPaid,
      price: parsed.data.price ?? null,
      tier: parsed.data.tier ?? "free",
    }

    const doc = (await databases.createDocument(
      DB_ID, COLLECTION.contentItems, ID.unique(), docData,
    )) as unknown as Doc

    return NextResponse.json({ item: toContentItem(doc) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const sessionSecret = authedSession(request)
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = await getUserId(sessionSecret)
    const databases = adminDatabases()

    const list = await databases.listDocuments(DB_ID, COLLECTION.contentItems, [
      Query.equal("userId", userId),
      Query.orderDesc("$createdAt"),
      Query.limit(200),
    ])

    const items = list.documents.map((d) => toContentItem(d as unknown as Doc))
    return NextResponse.json({ items })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
