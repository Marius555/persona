import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID, Query } from "node-appwrite"
import { COLLECTION, DB_ID, CONTENT_TIER_VALUES } from "@/lib/appwrite-schema"
import { collectionSchema } from "@/lib/game-creator/schemas"
import type { CollectionItem } from "@/lib/game-creator/types"

type Doc = Record<string, unknown> & { $id: string; $createdAt?: string }

function adminDatabases() {
  const c = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)
  return new Databases(c)
}

async function getUserId(sessionSecret: string) {
  const c = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setSession(sessionSecret)
  const user = await new Account(c).get()
  return user.$id
}

function toCollection(doc: Doc): CollectionItem {
  return {
    id: doc.$id,
    userId: doc.userId as string,
    title: doc.title as string,
    tier: doc.tier as CollectionItem["tier"],
    createdAt: doc.$createdAt,
  }
}

export async function GET(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const tier = request.nextUrl.searchParams.get("tier")

  try {
    const userId = await getUserId(sessionSecret)
    const db = adminDatabases()

    const queries = [
      Query.equal("userId", userId),
      Query.orderDesc("$createdAt"),
      Query.limit(200),
    ]
    if (tier && (CONTENT_TIER_VALUES as readonly string[]).includes(tier)) {
      queries.push(Query.equal("tier", tier))
    }

    const list = await db.listDocuments(DB_ID, COLLECTION.contentCollections, queries)
    return NextResponse.json({ collections: list.documents.map((d) => toCollection(d as unknown as Doc)) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const parsed = collectionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: parsed.error.issues }, { status: 400 })
  }

  try {
    const userId = await getUserId(sessionSecret)
    const db = adminDatabases()

    const doc = (await db.createDocument(
      DB_ID,
      COLLECTION.contentCollections,
      ID.unique(),
      { userId, title: parsed.data.title, tier: parsed.data.tier },
    )) as unknown as Doc

    return NextResponse.json({ collection: toCollection(doc) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
