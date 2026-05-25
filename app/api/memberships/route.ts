import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID, Query } from "node-appwrite"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"
import { membershipSchema } from "@/lib/memberships/schemas"
import type { MembershipTier, PaymentType } from "@/lib/memberships/types"

export const dynamic = 'force-dynamic'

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

function toMembership(doc: Doc): MembershipTier {
  return {
    id: doc.$id,
    userId: doc.userId as string,
    name: doc.name as string,
    description: (doc.description as string) ?? "",
    price: (doc.price as number) ?? 0,
    currency: (doc.currency as string) ?? "USD",
    paymentType: ((doc.paymentType as string) ?? "subscription") as PaymentType,
    durationDays: (doc.durationDays as number | null) ?? null,
    contentAccess: (doc.contentAccess as string[]) ?? [],
    maxMembers: (doc.maxMembers as number | null) ?? null,
    isActive: (doc.isActive as boolean) ?? true,
    color: (doc.color as string) ?? "purple",
    perksJson: (doc.perksJson as string) ?? "[]",
    sortOrder: (doc.sortOrder as number) ?? 0,
    createdAt: doc.$createdAt,
  }
}

export async function GET(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const userId = await getUserId(sessionSecret)
    const db = adminDatabases()

    const list = await db.listDocuments(DB_ID, COLLECTION.memberships, [
      Query.equal("userId", userId),
      Query.orderAsc("sortOrder"),
      Query.orderDesc("$createdAt"),
      Query.limit(100),
    ])

    return NextResponse.json(
      { memberships: list.documents.map((d) => toMembership(d as unknown as Doc)) },
      { headers: { "Cache-Control": "no-store" } },
    )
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
  const parsed = membershipSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: parsed.error.issues }, { status: 400 })
  }

  try {
    const userId = await getUserId(sessionSecret)
    const db = adminDatabases()

    const { name, description, price, currency, paymentType, durationDays, contentAccess, maxMembers, isActive, color, perksJson, sortOrder } = parsed.data

    const doc = (await db.createDocument(
      DB_ID,
      COLLECTION.memberships,
      ID.unique(),
      {
        userId,
        name,
        description: description ?? "",
        price,
        currency: currency ?? "USD",
        paymentType: paymentType ?? "subscription",
        durationDays: durationDays ?? null,
        contentAccess: contentAccess ?? [],
        maxMembers: maxMembers ?? null,
        isActive: isActive ?? true,
        color: color ?? "purple",
        perksJson: perksJson ?? "[]",
        sortOrder: sortOrder ?? 0,
      },
    )) as unknown as Doc

    return NextResponse.json({ membership: toMembership(doc) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
