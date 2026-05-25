import { NextRequest, NextResponse } from "next/server"

const AUTH_ROUTES = ["/login", "/signup"]
const PROTECTED_PREFIXES = ["/settings", "/profile", "/onboarding"]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get("appwrite-session")
  const userIdCookie = request.cookies.get("user-id")
  const isAuthenticated = Boolean(sessionCookie?.value)
  const userId = userIdCookie?.value

  const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  )

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (isAuthenticated && userId) {
      return NextResponse.redirect(new URL(`/auth/${userId}/dashboard`, request.url))
    }
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (isAuthenticated && (isAuthRoute || pathname === "/")) {
    const dest = userId ? `/auth/${userId}/dashboard` : "/"
    return NextResponse.redirect(new URL(dest, request.url))
  }

  const isProtected =
    pathname.startsWith("/auth/") ||
    PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  if (!isAuthenticated && isProtected) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public/).*)" ],
}
