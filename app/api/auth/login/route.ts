import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client } from "node-appwrite"

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { email, password } = body as { email: string; password: string }

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
  }

  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)

  try {
    const account = new Account(client)
    const session = await account.createEmailPasswordSession({ email, password })

    if (!session.secret) {
      return NextResponse.json({ error: "Authentication failed. Please try again." }, { status: 500 })
    }

    const response = NextResponse.json({ success: true, userId: session.userId })
    const cookieOpts = {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      maxAge: 2592000,
      secure: process.env.NODE_ENV === "production",
    }
    response.cookies.set("appwrite-session", session.secret, cookieOpts)
    response.cookies.set("user-id", session.userId, cookieOpts)

    return response
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
