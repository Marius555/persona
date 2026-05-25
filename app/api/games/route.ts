import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID, Query } from "node-appwrite"
import { z } from "zod"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"
import { GAME_TYPES, ODDS_MAX, ODDS_MIN } from "@/lib/game-creator/constants"

const slotPayloadSchema = z.object({
  contentItemId: z.string(),
  oddsPercent: z.number().int().min(ODDS_MIN).max(ODDS_MAX),
})

const gamePayloadSchema = z.object({
  type: z.enum(GAME_TYPES),
  name: z.string().min(1).max(80),
  collectionId: z.string().min(1),
  slots: z.array(slotPayloadSchema).min(3).max(8),
})

export interface GameRecord {
  id: string
  type: (typeof GAME_TYPES)[number]
  name: string
  collectionId: string
  slots: Array<{ contentItemId: string; oddsPercent: number }>
  createdAt?: string
}

type Doc = Record<string, unknown> & { $id: string; $createdAt?: string }

function parseGame(doc: Doc): GameRecord {
  let slots: GameRecord["slots"] = []
  try {
    const raw = doc.slotsJson
    if (typeof raw === "string") {
      slots = JSON.parse(raw)
    }
  } catch {
    slots = []
  }
  return {
    id: doc.$id,
    type: doc.type as GameRecord["type"],
    name: typeof doc.name === "string" ? doc.name : "Game",
    collectionId: typeof doc.collectionId === "string" ? doc.collectionId : "",
    slots,
    createdAt: doc.$createdAt,
  }
}

export async function POST(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = gamePayloadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid game payload", issues: parsed.error.issues },
      { status: 400 },
    )
  }

  const total = parsed.data.slots.reduce((s, x) => s + x.oddsPercent, 0)
  if (total !== 100) {
    return NextResponse.json(
      { error: `Odds must total 100% (got ${total})` },
      { status: 400 },
    )
  }
  const filled = parsed.data.slots.filter((s) => s.contentItemId.trim().length > 0).length
  if (filled < 1) {
    return NextResponse.json(
      { error: "At least one slot must have a prize" },
      { status: 400 },
    )
  }

  try {
    const sessionClient = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setSession(sessionSecret)
    const account = new Account(sessionClient)
    const user = await account.get()
    const userId = user.$id

    const adminClient = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_KEY!)
    const databases = new Databases(adminClient)

    // Verify the collection belongs to this user
    const collectionDoc = await databases.getDocument(
      DB_ID,
      COLLECTION.contentCollections,
      parsed.data.collectionId,
    )
    if ((collectionDoc as Record<string, unknown>).userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const doc = (await databases.createDocument(
      DB_ID,
      COLLECTION.games,
      ID.unique(),
      {
        userId,
        type: parsed.data.type,
        name: parsed.data.name,
        collectionId: parsed.data.collectionId,
        slotsJson: JSON.stringify(parsed.data.slots),
      },
    )) as unknown as Doc

    return NextResponse.json({ game: parseGame(doc) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const sessionClient = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setSession(sessionSecret)
    const account = new Account(sessionClient)
    const user = await account.get()
    const userId = user.$id

    const adminClient = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_KEY!)
    const databases = new Databases(adminClient)

    const list = await databases.listDocuments(DB_ID, COLLECTION.games, [
      Query.equal("userId", userId),
      Query.orderDesc("$createdAt"),
      Query.limit(100),
    ])

    const games = list.documents.map((d) => parseGame(d as unknown as Doc))
    return NextResponse.json({ games })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
