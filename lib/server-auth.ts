import { cookies } from "next/headers"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { getSessionUser, SESSION_COOKIE } from "@/lib/auth"

type AppRole = "admin" | "manager" | "staff"

export async function requireRole(
  roles: AppRole[],
  options?: {
    forbiddenRedirectTo?: string
    allowStaffFromMobileApp?: boolean
    requireMobileAppForStaff?: boolean
  }
) {
  const forbiddenRedirectTo = options?.forbiddenRedirectTo ?? "/login"
  const allowStaffFromMobileApp = options?.allowStaffFromMobileApp ?? false
  const requireMobileAppForStaff = options?.requireMobileAppForStaff ?? false
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value

  if (!token) {
    redirect("/login")
  }

  const user = await getSessionUser(token)
  if (!user) {
    redirect("/login")
  }

  const requestHeaders = await headers()
  const userAgent = requestHeaders.get("user-agent") ?? ""
  const isMobileAppRequest = userAgent.includes("SeisanMobileApp/")

  if (requireMobileAppForStaff && user.role === "staff" && !isMobileAppRequest) {
    redirect(forbiddenRedirectTo)
  }

  const isAllowedByMobileStaffException =
    allowStaffFromMobileApp && isMobileAppRequest && user.role === "staff"

  if (!roles.includes(user.role) && !isAllowedByMobileStaffException) {
    redirect(forbiddenRedirectTo)
  }

  return user
}
