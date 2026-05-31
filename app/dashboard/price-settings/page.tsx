import { requireRole } from "@/lib/server-auth"

import PriceSettingsClientPage from "./price-settings-client"

export default async function PriceSettingsPage() {
  await requireRole(["admin"])
  return <PriceSettingsClientPage />
}
