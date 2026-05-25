import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases } from "node-appwrite"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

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

    const doc = (await databases.getDocument(
      DB_ID,
      COLLECTION.contentItems,
      id,
    )) as unknown as { userId?: string }

    if (doc.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    await databases.deleteDocument(DB_ID, COLLECTION.contentItems, id)
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
