"use client"

import { getMonthlySeries, getTodaySummary, useBusiness } from "@/components/business-provider"
import { profitColumns, type ProfitWorkerRow } from "@/components/profit-columns"
import { ProfitDataTable } from "@/components/profit-data-table"
import { RoleGuardClient } from "@/components/role-guard-client"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function money(value: number) {
  return `Rs. ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export default function DailyProfitPage() {
  const { state, today } = useBusiness()
  const summary = getTodaySummary(state, today)
  const last7Days = getMonthlySeries(state, today, 7)

  const grossPerUnit = state.settings.sellPrice - state.settings.laborPerUnit
  const breakEvenUnits = grossPerUnit > 0 ? 0 : Number.POSITIVE_INFINITY

  const profitMargin = summary.revenue > 0 ? (summary.profit / summary.revenue) * 100 : 0
  const healthLabel =
    summary.profit > 0 ? "Profitable" : summary.profit === 0 ? "Break-even" : "Loss"

  const workerRows: ProfitWorkerRow[] = state.workers.map((worker) => {
    const units =
      state.production.find((item) => item.workerId === worker.id && item.date === today)?.units ?? 0
    const labor = units * state.settings.laborPerUnit
    const revenue = units * state.settings.sellPrice
    const contribution = revenue - labor
    return { worker: worker.name, role: worker.role, units, labor, contribution }
  })

  const weekly = last7Days.reduce(
    (acc, day) => {
      acc.revenue += day.revenue
      acc.expense += day.expense
      acc.profit += day.profit
      acc.units += day.units
      return acc
    },
    { revenue: 0, expense: 0, profit: 0, units: 0 }
  )

  return (
    <RoleGuardClient allowedRoles={["admin", "manager"]} fallbackPath="/dashboard/daily-products">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 lg:grid-cols-5 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Daily Units</CardDescription>
            <CardTitle>{summary.units.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Revenue</CardDescription>
            <CardTitle>{money(summary.revenue)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Expense</CardDescription>
            <CardTitle>{money(summary.totalExpense)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Net Profit</CardDescription>
            <CardTitle>{money(summary.profit)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Profit Margin</CardDescription>
            <CardTitle>{profitMargin.toFixed(1)}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 px-4 lg:grid-cols-3 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Profit Health</CardDescription>
            <CardTitle>{healthLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={summary.profit > 0 ? "outline" : "secondary"}>{healthLabel}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Break-even Units</CardDescription>
            <CardTitle>{Number.isFinite(breakEvenUnits) ? breakEvenUnits.toLocaleString() : "N/A"}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No fixed daily overhead configured
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Gross Per Unit</CardDescription>
            <CardTitle>{money(grossPerUnit)}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Sale price minus labor per item
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Profit Workspace</CardTitle>
            <CardDescription>Daily performance, worker contribution, and short trend monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="workers" className="w-full">
              <TabsList>
                <TabsTrigger value="workers">Worker Contribution</TabsTrigger>
                <TabsTrigger value="trend">7-Day Trend</TabsTrigger>
              </TabsList>

              <TabsContent value="workers" className="mt-4">
                <ProfitDataTable columns={profitColumns} data={workerRows} />
              </TabsContent>

              <TabsContent value="trend" className="mt-4 space-y-4">
                <div className="grid gap-4 md:grid-cols-4">
                  <Card>
                    <CardHeader>
                      <CardDescription>Units (7d)</CardDescription>
                      <CardTitle>{weekly.units.toLocaleString()}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Revenue (7d)</CardDescription>
                      <CardTitle>{money(weekly.revenue)}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Expense (7d)</CardDescription>
                      <CardTitle>{money(weekly.expense)}</CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Profit (7d)</CardDescription>
                      <CardTitle>{money(weekly.profit)}</CardTitle>
                    </CardHeader>
                  </Card>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Expense</TableHead>
                      <TableHead className="text-right">Profit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...last7Days].reverse().map((day) => (
                      <TableRow key={day.date}>
                        <TableCell>{day.date}</TableCell>
                        <TableCell className="text-right">{day.units.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{money(day.revenue)}</TableCell>
                        <TableCell className="text-right">{money(day.expense)}</TableCell>
                        <TableCell className="text-right">{money(day.profit)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      </div>
    </RoleGuardClient>
  )
}
