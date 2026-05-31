import { requireRole } from "@/lib/server-auth"

export default async function WorkerMobileLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  await requireRole(["staff"], {
    forbiddenRedirectTo: "/dashboard",
    requireMobileAppForStaff: true,
  })
  return (
    <div className="min-h-svh bg-muted/20 text-foreground">
      <div className="min-h-svh bg-[radial-gradient(circle_at_top,rgba(120,120,120,0.14),transparent_42%)]">
        {children}
      </div>
    </div>
  )
}
