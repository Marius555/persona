import { NextResponse } from "next/server"

export async function POST() {
  const response = NextResponse.json({ success: true })
  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  }
  response.cookies.set("appwrite-session", "", cookieOpts)
  response.cookies.set("user-id", "", cookieOpts)
  return response
}
