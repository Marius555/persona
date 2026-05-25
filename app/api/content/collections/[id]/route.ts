import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases } from "node-appwrite"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"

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
  return (await new Account(c).get()).$id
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

    const doc = await db.getDocument(DB_ID, COLLECTION.contentCollections, id)
    if ((doc as Record<string, unknown>).userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await db.deleteDocument(DB_ID, COLLECTION.contentCollections, id)
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
