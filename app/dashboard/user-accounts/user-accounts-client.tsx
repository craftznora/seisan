"use client"

import * as React from "react"
import { toast } from "sonner"

import { useBusiness, type AccountRole } from "@/components/business-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function UserAccountsClientPage() {
  const { state, addAccount } = useBusiness()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<AccountRole>("staff")
  const [query, setQuery] = React.useState("")
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [changingPassword, setChangingPassword] = React.useState(false)

  const filtered = React.useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return state.accounts
    return state.accounts.filter(
      (account) =>
        account.name.toLowerCase().includes(term) ||
        account.email.toLowerCase().includes(term) ||
        account.role.toLowerCase().includes(term)
    )
  }, [query, state.accounts])

  const roleCount = React.useMemo(
    () =>
      state.accounts.reduce(
        (acc, item) => {
          acc[item.role] += 1
          return acc
        },
        { admin: 0, manager: 0, staff: 0 } as Record<AccountRole, number>
      ),
    [state.accounts]
  )

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 md:grid-cols-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Total Accounts</CardDescription>
            <CardTitle>{state.accounts.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Admins</CardDescription>
            <CardTitle>{roleCount.admin}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Managers</CardDescription>
            <CardTitle>{roleCount.manager}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Staff</CardDescription>
            <CardTitle>{roleCount.staff}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Create User Account</CardTitle>
            <CardDescription>Add users who can manage business operations.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 md:grid-cols-4"
              onSubmit={(event) => {
                event.preventDefault()
                if (!name.trim() || !email.trim()) {
                  toast.error("Name and email are required")
                  return
                }
                addAccount(name.trim(), email.trim(), role)
                setName("")
                setEmail("")
                setRole("staff")
                toast.success("Account created")
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="acc-name">Name</Label>
                <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="acc-email">Email</Label>
                <Input id="acc-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="acc-role">Role</Label>
                <Select value={role} onValueChange={(value: AccountRole) => setRole(value)}>
                  <SelectTrigger id="acc-role">
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  Create Account
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Change Login Password</CardTitle>
            <CardDescription>Update your current account password.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 md:grid-cols-4"
              onSubmit={async (event) => {
                event.preventDefault()

                if (!currentPassword || !newPassword || !confirmPassword) {
                  toast.error("All password fields are required")
                  return
                }

                if (newPassword !== confirmPassword) {
                  toast.error("New password and confirm password do not match")
                  return
                }

                setChangingPassword(true)
                try {
                  const response = await fetch("/api/auth/change-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ currentPassword, newPassword }),
                  })

                  if (!response.ok) {
                    const body = (await response.json().catch(() => null)) as
                      | { error?: string }
                      | null
                    toast.error(body?.error ?? "Could not change password")
                    return
                  }

                  setCurrentPassword("")
                  setNewPassword("")
                  setConfirmPassword("")
                  toast.success("Password updated")
                } finally {
                  setChangingPassword(false)
                }
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="current-password">Current password</Label>
                <Input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm-password">Confirm password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full" disabled={changingPassword}>
                  {changingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Accounts</CardTitle>
            <CardDescription>Current users and roles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="md:max-w-sm">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, or role"
              />
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.name}</TableCell>
                    <TableCell>{account.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{account.role}</Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(account.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                      No accounts found for &quot;{query}&quot;.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
