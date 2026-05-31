"use client"

import * as React from "react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import { DashboardSquare01Icon, Menu01Icon, ChartHistogramIcon, UserGroupIcon, Database01Icon, Analytics01Icon, CommandIcon, QrCodeIcon, MoneyBag02Icon, UserMultipleIcon, SearchIcon } from "@hugeicons/core-free-icons"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      roles: ["admin", "manager"],
      icon: (
        <HugeiconsIcon icon={DashboardSquare01Icon} strokeWidth={2} />
      ),
    },
    {
      title: "Workers",
      url: "/dashboard/workers",
      roles: ["admin", "manager"],
      icon: (
        <HugeiconsIcon icon={UserGroupIcon} strokeWidth={2} />
      ),
    },
    {
      title: "Attendance QR",
      url: "/dashboard/attendance",
      roles: ["admin", "manager"],
      icon: (
        <HugeiconsIcon icon={QrCodeIcon} strokeWidth={2} />
      ),
    },
    {
      title: "Daily Products",
      url: "/dashboard/daily-products",
      roles: ["admin", "manager", "staff"],
      icon: (
        <HugeiconsIcon icon={Menu01Icon} strokeWidth={2} />
      ),
    },
    {
      title: "Daily Profit",
      url: "/dashboard/daily-profit",
      roles: ["admin", "manager"],
      icon: (
        <HugeiconsIcon icon={MoneyBag02Icon} strokeWidth={2} />
      ),
    },
    {
      title: "Monthly Analysis",
      url: "/dashboard/monthly-analysis",
      roles: ["admin", "manager"],
      icon: (
        <HugeiconsIcon icon={ChartHistogramIcon} strokeWidth={2} />
      ),
    },
  ],
  documents: [
    {
      name: "Price Settings",
      url: "/dashboard/price-settings",
      adminOnly: true,
      icon: (
        <HugeiconsIcon icon={Database01Icon} strokeWidth={2} />
      ),
    },
    {
      name: "User Accounts",
      url: "/dashboard/user-accounts",
      adminOnly: true,
      icon: (
        <HugeiconsIcon icon={UserMultipleIcon} strokeWidth={2} />
      ),
    },
    {
      name: "Reports",
      url: "/dashboard/reports",
      adminOnly: false,
      icon: (
        <HugeiconsIcon icon={Analytics01Icon} strokeWidth={2} />
      ),
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = React.useState({
    name: "User",
    email: "Signed in",
    role: "staff",
    avatar: "/avatars/shadcn.jpg",
  })

  const navMain = React.useMemo(
    () => data.navMain.filter((item) => item.roles.includes(user.role as "admin" | "manager" | "staff")),
    [user.role]
  )

  const documents = React.useMemo(
    () => data.documents.filter((item) => !item.adminOnly || user.role === "admin"),
    [user.role]
  )

  React.useEffect(() => {
    let active = true

    void (async () => {
      const response = await fetch("/api/auth/session", { cache: "no-store" })
      if (!response.ok) return

      const body = (await response.json()) as {
        user?: { username?: string; displayName?: string; role?: string }
      }

      if (!active || !body.user) return

      setUser({
        name: body.user.displayName ?? body.user.username ?? "User",
        email: `${body.user.username ?? "Signed in"} (${body.user.role ?? "user"})`,
        role: body.user.role ?? "user",
        avatar: "/avatars/shadcn.jpg",
      })
    })()

    return () => {
      active = false
    }
  }, [])

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#">
                <HugeiconsIcon icon={CommandIcon} strokeWidth={2} className="size-5!" />
                <span className="text-base font-semibold">Seisan</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="relative px-1">
          <HugeiconsIcon
            icon={SearchIcon}
            strokeWidth={2}
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sidebar-foreground/60"
          />
          <SidebarInput
            className="pl-8"
            placeholder="Search pages, workers, reports..."
            aria-label="Search dashboard"
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavDocuments items={documents} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
