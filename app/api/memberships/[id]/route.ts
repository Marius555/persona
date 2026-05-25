import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases } from "node-appwrite"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"
import { updateMembershipSchema } from "@/lib/memberships/schemas"
import type { MembershipTier, PaymentType } from "@/lib/memberships/types"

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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const body = await request.json()
  const parsed = updateMembershipSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: parsed.error.issues }, { status: 400 })
  }

  try {
    const userId = await getUserId(sessionSecret)
    const db = adminDatabases()

    const existing = (await db.getDocument(DB_ID, COLLECTION.memberships, id)) as unknown as Doc
    if (existing.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const doc = (await db.updateDocument(
      DB_ID,
      COLLECTION.memberships,
      id,
      parsed.data,
    )) as unknown as Doc

    return NextResponse.json({ membership: toMembership(doc) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params

  try {
    const userId = await getUserId(sessionSecret)
    const db = adminDatabases()

    const existing = (await db.getDocument(DB_ID, COLLECTION.memberships, id)) as unknown as Doc
    if (existing.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await db.deleteDocument(DB_ID, COLLECTION.memberships, id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
