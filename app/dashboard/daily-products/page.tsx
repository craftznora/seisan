"use client"

import * as React from "react"
import { toast } from "sonner"

import { useBusiness } from "@/components/business-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DailyProductsPage() {
  const { state, today, setWorkerUnits } = useBusiness()
  const [targetUnits, setTargetUnits] = React.useState(1000)
  const [roleFilter, setRoleFilter] = React.useState("all")
  const [search, setSearch] = React.useState("")
  const safeTargetUnits = Number.isFinite(targetUnits) ? Math.max(targetUnits, 0) : 0

  const rows = state.workers.map((worker) => {
    const units =
      state.production.find((item) => item.workerId === worker.id && item.date === today)?.units ?? 0
    const labor = units * state.settings.laborPerUnit
    const revenue = units * state.settings.sellPrice
    const contribution = revenue - labor
    return { ...worker, units, labor, revenue, contribution }
  })

  const totalUnits = rows.reduce((sum, row) => sum + row.units, 0)
  const totalRevenue = rows.reduce((sum, row) => sum + row.revenue, 0)
  const totalLabor = rows.reduce((sum, row) => sum + row.labor, 0)
  const completion = safeTargetUnits > 0 ? Math.min((totalUnits / safeTargetUnits) * 100, 999) : 0

  const filteredRows = rows.filter((row) => {
    const passRole = roleFilter === "all" ? true : row.role === roleFilter
    const passSearch = row.name.toLowerCase().includes(search.toLowerCase())
    return passRole && passSearch
  })

  const rankedRows = [...rows].sort((a, b) => b.units - a.units)
  const topWorker = rankedRows[0]
  const activeWorkers = rows.filter((row) => row.active)
  const avgUnitsPerActiveWorker =
    activeWorkers.length > 0
      ? rows.reduce((sum, row) => sum + row.units, 0) / activeWorkers.length
      : 0
  const targetGap = Math.max(safeTargetUnits - totalUnits, 0)

  const uniqueRoles = Array.from(new Set(state.workers.map((worker) => worker.role))).sort()

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 lg:grid-cols-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Product</CardDescription>
            <CardTitle>{state.settings.productName}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Date</CardDescription>
            <CardTitle>{today}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Units</CardDescription>
            <CardTitle>{totalUnits.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Completion</CardDescription>
            <CardTitle>{completion.toFixed(1)}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Production Control Room</CardTitle>
            <CardDescription>
              Update worker output, track target completion, and monitor revenue contribution in real time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
              <Field className="lg:col-span-3">
                <FieldLabel htmlFor="target-units">Daily Target Units</FieldLabel>
                <Input
                  id="target-units"
                  type="number"
                  min="0"
                  step="1"
                  value={targetUnits}
                  onChange={(event) => setTargetUnits(Number(event.target.value || 0))}
                />
              </Field>
              <Field className="lg:col-span-3">
                <FieldLabel htmlFor="search-worker">Search Worker</FieldLabel>
                <Input
                  id="search-worker"
                  placeholder="Search by name"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </Field>
              <Field className="lg:col-span-3">
                <FieldLabel htmlFor="role-filter">Role Filter</FieldLabel>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger id="role-filter">
                    <SelectValue placeholder="Filter by role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    {uniqueRoles.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field className="lg:col-span-3">
                <FieldLabel className="sr-only">Quick Actions</FieldLabel>
                <div className="flex flex-row flex-nowrap items-end justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="shrink-0"
                    onClick={() => {
                      const scopedRows = filteredRows.filter((row) => row.active)
                      if (scopedRows.length === 0) {
                        toast.error("No active visible workers to split target")
                        return
                      }
                      const even = Math.floor(safeTargetUnits / scopedRows.length)
                      let remainder = safeTargetUnits - even * scopedRows.length

                      scopedRows.forEach((row) => {
                        const extra = remainder > 0 ? 1 : 0
                        remainder = Math.max(remainder - 1, 0)
                        setWorkerUnits(row.id, Math.max(even + extra, 0))
                      })

                      toast.success(`Target split across ${scopedRows.length} workers`)
                    }}
                  >
                    Auto Split Visible
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="shrink-0"
                    onClick={() => {
                      if (filteredRows.length === 0) {
                        toast.error("No visible rows to clear")
                        return
                      }

                      filteredRows.forEach((row) => setWorkerUnits(row.id, 0))
                      toast.success(`Cleared ${filteredRows.length} visible entries`)
                    }}
                  >
                    Clear Visible
                  </Button>
                </div>
              </Field>
            </div>

            <Tabs defaultValue="entry" className="w-full">
              <TabsList>
                <TabsTrigger value="entry">Entry</TabsTrigger>
                <TabsTrigger value="insights">Insights</TabsTrigger>
              </TabsList>

              <TabsContent value="entry" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Worker</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Labor</TableHead>
                      <TableHead className="text-right">Net Contribution</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-medium">{row.name}</TableCell>
                        <TableCell>{row.role}</TableCell>
                        <TableCell>
                          {row.active ? <Badge variant="outline">Active</Badge> : <Badge variant="secondary">Inactive</Badge>}
                        </TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            className="ml-auto w-28 text-right"
                            value={row.units}
                            onChange={(event) => setWorkerUnits(row.id, Number(event.target.value || 0))}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          Rs. {row.revenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          Rs. {row.labor.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          Rs. {row.contribution.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>

              <TabsContent value="insights" className="mt-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardDescription>Top Performer</CardDescription>
                      <CardTitle>{topWorker ? topWorker.name : "-"}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {topWorker
                        ? `${topWorker.units.toLocaleString()} units (${topWorker.role})`
                        : "No production data yet"}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Avg Units / Active Worker</CardDescription>
                      <CardTitle>
                        {avgUnitsPerActiveWorker.toLocaleString(undefined, {
                          maximumFractionDigits: 2,
                        })}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      Based on {activeWorkers.length} active workers
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Target Gap</CardDescription>
                      <CardTitle>
                        {targetGap.toLocaleString()} units
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {targetGap === 0 ? "Target achieved" : "Units needed to hit target"}
                    </CardContent>
                  </Card>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardDescription>Total Revenue</CardDescription>
                      <CardTitle>
                        Rs. {totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Total Labor Cost</CardDescription>
                      <CardTitle>
                        Rs. {totalLabor.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                </div>

                <div className="mt-4 rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Rank</TableHead>
                        <TableHead>Worker</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Units</TableHead>
                        <TableHead className="text-right">Net Contribution</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rankedRows.map((row, index) => (
                        <TableRow key={row.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell>{row.role}</TableCell>
                          <TableCell className="text-right">{row.units.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            Rs. {row.contribution.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
