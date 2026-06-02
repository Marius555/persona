import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client } from "node-appwrite"
import { accountUpdateSchema } from "@/lib/profile/schemas"

function sessionAccount(sessionSecret: string) {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setSession(sessionSecret)
  return new Account(client)
}

export async function PATCH(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = accountUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload", issues: parsed.error.issues },
      { status: 400 },
    )
  }

  const { name, email, currentPassword, newPassword } = parsed.data

  try {
    const account = sessionAccount(sessionSecret)

    if (name !== undefined) {
      await account.updateName(name)
    }
    if (email && currentPassword) {
      await account.updateEmail(email, currentPassword)
    }
    if (newPassword && currentPassword) {
      await account.updatePassword(newPassword, currentPassword)
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
