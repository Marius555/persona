import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID } from "node-appwrite"
import { DB_ID, COLLECTION, USER_TYPES, type UserType } from "@/lib/appwrite-schema"

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email, password, userType } = body as {
    email: string
    password: string
    userType?: string
  }

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
  }

  const resolvedType: UserType = USER_TYPES.includes(userType as UserType)
    ? (userType as UserType)
    : "user"

  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)

  try {
    const account = new Account(client)
    const databases = new Databases(client)

    const user = await account.create({ userId: ID.unique(), email, password })

    const session = await account.createEmailPasswordSession({ email, password })

    if (!session.secret) {
      return NextResponse.json(
        { error: "Account created but login failed. Please sign in." },
        { status: 500 },
      )
    }

    await databases.createDocument(DB_ID, COLLECTION.userProfiles, ID.unique(), {
      userId: user.$id,
      email,
      userType: resolvedType,
      onboardingCompleted: false,
    })

    const response = NextResponse.json({ success: true, userType: resolvedType, userId: user.$id })
    const cookieOpts = {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      maxAge: 2592000,
      secure: process.env.NODE_ENV === "production",
    }
    response.cookies.set("appwrite-session", session.secret, cookieOpts)
    response.cookies.set("user-id", user.$id, cookieOpts)

    return response
  } catch (error) {
    if (error instanceof AppwriteException) {
      const message =
        error.code === 409
          ? "An account with this email already exists."
          : error.message
      return NextResponse.json({ error: message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
