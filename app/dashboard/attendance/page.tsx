"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { useBusiness } from "@/components/business-provider"
import { QRCode } from "@/components/kibo-ui/qr-code"
import { RoleGuardClient } from "@/components/role-guard-client"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function AttendancePage() {
  const { state, today, qrToken, qrSecondsLeft } = useBusiness()
  const { resolvedTheme } = useTheme()

  const qrForeground =
    resolvedTheme === "dark"
      ? "oklch(0.985 0 0)"
      : "oklch(0.21 0.006 285.885)"

  const qrBackground =
    resolvedTheme === "dark"
      ? "oklch(0.21 0.006 285.885)"
      : "oklch(0.985 0 0)"

  const todayRecords = state.attendance.filter((item) => item.date === today)
  const presentCount = todayRecords.filter((item) => item.status === "present").length
  const invalidCount = todayRecords.filter((item) => item.status === "invalid").length
  const notMarkedCount = Math.max(state.workers.length - todayRecords.length, 0)

  return (
    <RoleGuardClient allowedRoles={["admin", "manager"]} fallbackPath="/dashboard/daily-products">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 lg:grid-cols-3 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Total Workers</CardDescription>
            <CardTitle>{state.workers.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Present Today</CardDescription>
            <CardTitle>{presentCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Not Marked / Invalid</CardDescription>
            <CardTitle>{notMarkedCount + invalidCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 px-4 lg:grid-cols-3 lg:px-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>QR Station</CardTitle>
            <CardDescription>
              One-tap worker check-in using the live rotating QR token.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <div className="space-y-2">
              <QRCode
                data={qrToken}
                foreground={qrForeground}
                background={qrBackground}
                className="size-55 rounded-md border p-2 shadow-xs"
              />
              <div className="text-xs text-muted-foreground">Refresh in {qrSecondsLeft}s</div>
            </div>
            <div className="text-center text-xs text-muted-foreground">
              Workers can scan this rotating QR to mark attendance.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Scan Console</CardTitle>
            <CardDescription>Quick action panel for front-desk attendance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Current Token</div>
              <div className="mt-1 break-all font-mono text-xs">{qrToken}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Rotation</div>
              <div className="mt-1">Refresh in {qrSecondsLeft}s</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-muted-foreground">Today Snapshot</div>
              <div className="mt-1 flex flex-wrap gap-2">
                <Badge variant="outline">Present: {presentCount}</Badge>
                <Badge variant="outline">Invalid: {invalidCount}</Badge>
                <Badge variant="secondary">Not Marked: {notMarkedCount}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Today Attendance</CardTitle>
            <CardDescription>Live attendance status for all workers</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scanned At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.workers.map((worker) => {
                  const record = state.attendance.find(
                    (item) => item.workerId === worker.id && item.date === today
                  )

                  return (
                    <TableRow key={worker.id}>
                      <TableCell className="font-medium">{worker.name}</TableCell>
                      <TableCell>{worker.role}</TableCell>
                      <TableCell>
                        {!record ? (
                          <Badge variant="secondary">Not Marked</Badge>
                        ) : record.status === "present" ? (
                          <Badge variant="outline">Present</Badge>
                        ) : (
                          <Badge variant="outline">Invalid</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {record
                          ? new Date(record.scannedAt).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })
                          : "-"}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      </div>
    </RoleGuardClient>
  )
}
