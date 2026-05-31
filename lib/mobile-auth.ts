import { NextRequest } from "next/server"

import { getSessionUser } from "@/lib/auth"

export async function getUserFromBearer(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? ""
  const [scheme, token] = auth.split(" ")

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null
  }

  return getSessionUser(token)
}
