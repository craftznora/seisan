import { requireRole } from "@/lib/server-auth"

import UserAccountsClientPage from "./user-accounts-client"

export default async function UserAccountsPage() {
  await requireRole(["admin"])
  return <UserAccountsClientPage />
}
