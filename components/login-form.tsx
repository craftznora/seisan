"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const demoAccounts = [
  {
    label: "Admin",
    username: "craftznora",
    password: "Sasvin2006",
    initials: "AD",
  },
  {
    label: "Manager",
    username: "floormanager",
    password: "Manager@123",
    initials: "MG",
  },
  {
    label: "Worker",
    username: "worker1",
    password: "Worker@123",
    initials: "WK",
  },
]

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [username, setUsername] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to Seisan</CardTitle>
          <CardDescription>
            Enter your username and password to continue
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 space-y-2">
            <p className="text-xs text-muted-foreground">Quick login accounts (admin/manager for web, worker for mobile)</p>
            <div className="grid gap-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.username}
                  type="button"
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-left hover:bg-accent"
                  onClick={() => {
                    setUsername(account.username)
                    setPassword(account.password)
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Avatar size="sm">
                      <AvatarFallback>{account.initials}</AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <div className="font-medium">{account.label}</div>
                      <div className="text-xs text-muted-foreground">{account.username}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">{account.password}</div>
                </button>
              ))}
            </div>
          </div>
          <form
            onSubmit={async (event) => {
              event.preventDefault()
              setLoading(true)

              try {
                const response = await fetch("/api/auth/login", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ username, password }),
                })

                if (!response.ok) {
                  const body = (await response.json().catch(() => null)) as
                    | { error?: string }
                    | null
                  toast.error(body?.error ?? "Login failed")
                  return
                }

                const body = (await response.json().catch(() => null)) as
                  | { user?: { role?: string } }
                  | null
                const role = body?.user?.role ?? ""

                toast.success("Logged in successfully")
                const isMobileApp =
                  typeof navigator !== "undefined" &&
                  navigator.userAgent.includes("SeisanMobileApp/")
                if (isMobileApp && role === "staff") {
                  router.push("/worker-mobile/attendance")
                } else {
                  router.push("/dashboard")
                }
                router.refresh()
              } finally {
                setLoading(false)
              }
            }}
          >
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="username">Username</FieldLabel>
                <Input
                  id="username"
                  type="text"
                  placeholder="craftznora"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </Field>
              <Field>
                <Button type="submit" disabled={loading}>
                  {loading ? "Logging in..." : "Login"}
                </Button>
                <FieldDescription className="text-center">
                  Default credentials are configured from environment variables.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
