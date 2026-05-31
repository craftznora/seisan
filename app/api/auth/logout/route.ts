import { NextRequest, NextResponse } from "next/server"

import { SESSION_COOKIE, clearSession } from "@/lib/auth"

function expireSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  })
}

function getSafeNextPath(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next")
  if (!next || !next.startsWith("/")) {
    return "/login?loggedOut=1"
  }

  return next
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value

  if (token) {
    await clearSession(token)
  }

  const response = NextResponse.json({ ok: true })
  expireSessionCookie(response)

  return response
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value

  if (token) {
    await clearSession(token)
  }

  const nextPath = getSafeNextPath(request)
  const response = new NextResponse(null, {
    status: 307,
    headers: {
      Location: nextPath,
    },
  })
  expireSessionCookie(response)

  return response
}
