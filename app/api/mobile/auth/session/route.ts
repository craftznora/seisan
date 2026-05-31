import { NextRequest, NextResponse } from "next/server"

import { getUserFromBearer } from "@/lib/mobile-auth"

export async function GET(request: NextRequest) {
  const user = await getUserFromBearer(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
    },
  })
}
