"use client"

import * as React from "react"

import { getMonthlySeries, getTodaySummary, useBusiness } from "@/components/business-provider"
import { monthlyColumns, type MonthlyRow } from "@/components/monthly-columns"
import { MonthlyDataTable } from "@/components/monthly-data-table"
import { RoleGuardClient } from "@/components/role-guard-client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function money(value: number) {
  return `Rs. ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export default function ReportsPage() {
  const { state, today } = useBusiness()
  const [range, setRange] = React.useState<"10" | "30">("10")
  const daily = getTodaySummary(state, today)
  const monthlyRows = getMonthlySeries(state, today, Number(range))
  const monthly = monthlyRows.reduce(
    (acc, row) => {
      acc.units += row.units
      acc.revenue += row.revenue
      acc.expense += row.expense
      acc.profit += row.profit
      return acc
    },
    { units: 0, revenue: 0, expense: 0, profit: 0 }
  )

  const tableData: MonthlyRow[] = monthlyRows.map((row) => ({
    ...row,
    margin: row.revenue > 0 ? (row.profit / row.revenue) * 100 : 0,
  }))

  return (
    <RoleGuardClient allowedRoles={["admin", "manager"]} fallbackPath="/dashboard/daily-products">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 lg:grid-cols-2 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Report</CardTitle>
            <CardDescription>{today}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <div>Workers present: {daily.presentWorkers}/{daily.totalWorkers}</div>
            <div>Units: {daily.units.toLocaleString()}</div>
            <div>Revenue: {money(daily.revenue)}</div>
            <div>Expense: {money(daily.totalExpense)}</div>
            <div className="font-medium">Profit: {money(daily.profit)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Monthly Report</CardTitle>
            <CardDescription>Last 30 days</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <div>Units: {monthly.units.toLocaleString()}</div>
            <div>Revenue: {money(monthly.revenue)}</div>
            <div>Expense: {money(monthly.expense)}</div>
            <div className="font-medium">Profit: {money(monthly.profit)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Operations Report</CardTitle>
            <CardDescription>Analyze and export your report data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="breakdown" className="w-full">
              <TabsList>
                <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
                <TabsTrigger value="table">Data Table</TabsTrigger>
              </TabsList>

              <TabsContent value="breakdown" className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant={range === "10" ? "default" : "outline"} onClick={() => setRange("10")}>
                    Last 10 Days
                  </Button>
                  <Button type="button" variant={range === "30" ? "default" : "outline"} onClick={() => setRange("30")}>
                    Last 30 Days
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardDescription>Average Daily Units</CardDescription>
                      <CardTitle>
                        {monthlyRows.length > 0
                          ? Math.round(monthly.units / monthlyRows.length).toLocaleString()
                          : "0"}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Average Daily Revenue</CardDescription>
                      <CardTitle>
                        {money(monthlyRows.length > 0 ? monthly.revenue / monthlyRows.length : 0)}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Average Daily Profit</CardDescription>
                      <CardTitle>
                        {money(monthlyRows.length > 0 ? monthly.profit / monthlyRows.length : 0)}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="table" className="mt-4">
                <MonthlyDataTable columns={monthlyColumns} data={tableData} />
              </TabsContent>
            </Tabs>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline">Export CSV</Button>
              <Button type="button" variant="outline">Export PDF</Button>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </RoleGuardClient>
  )
}
