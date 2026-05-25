import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID, Query } from "node-appwrite"
import { DB_ID, COLLECTION } from "@/lib/appwrite-schema"

export async function POST(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  const adminClient = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)

  try {
    const sessionClient = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setSession(sessionSecret)

    const account = new Account(sessionClient)
    const user = await account.get()
    const userId = user.$id

    const databases = new Databases(adminClient)

    await databases.createDocument(
      DB_ID,
      COLLECTION.companyProfiles,
      ID.unique(),
      {
        userId,
        companyName: body.companyName ?? "",
        website: body.website ?? "",
        logoId: body.logoId ?? "",
        industry: body.industry ?? "",
        companySize: body.companySize ?? "",
        targetNiches: body.targetNiches ?? [],
        budgetRange: body.budgetRange ?? "",
      },
    )

    const existing = await databases.listDocuments(DB_ID, COLLECTION.userProfiles, [
      Query.equal("userId", userId),
    ])
    if (existing.documents[0]) {
      await databases.updateDocument(
        DB_ID,
        COLLECTION.userProfiles,
        existing.documents[0].$id,
        { onboardingCompleted: true },
      )
    }

    return NextResponse.json({ success: true, userId })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
