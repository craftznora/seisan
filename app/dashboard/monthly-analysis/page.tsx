"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { getMonthlySeries, useBusiness } from "@/components/business-provider"
import { monthlyColumns, type MonthlyRow } from "@/components/monthly-columns"
import { MonthlyDataTable } from "@/components/monthly-data-table"
import { RoleGuardClient } from "@/components/role-guard-client"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const chartConfig = {
  revenue: { label: "Revenue", color: "var(--chart-2)" },
  expense: { label: "Expense", color: "var(--chart-4)" },
  profit: { label: "Profit", color: "var(--chart-1)" },
} satisfies ChartConfig

function money(value: number) {
  return `Rs. ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export default function MonthlyAnalysisPage() {
  const { state, today } = useBusiness()
  const [range, setRange] = React.useState("30")
  const days = Number(range)

  const data = React.useMemo(() => getMonthlySeries(state, today, days), [state, today, days])

  const totals = React.useMemo(() => {
    return data.reduce(
      (acc, row) => {
        acc.units += row.units
        acc.revenue += row.revenue
        acc.expense += row.expense
        acc.profit += row.profit
        return acc
      },
      { units: 0, revenue: 0, expense: 0, profit: 0 }
    )
  }, [data])

  const tableData: MonthlyRow[] = React.useMemo(
    () =>
      data.map((row) => ({
        ...row,
        margin: row.revenue > 0 ? (row.profit / row.revenue) * 100 : 0,
      })),
    [data]
  )

  const bestDay = React.useMemo(
    () => [...data].sort((a, b) => b.profit - a.profit)[0],
    [data]
  )

  const worstDay = React.useMemo(
    () => [...data].sort((a, b) => a.profit - b.profit)[0],
    [data]
  )

  const avgDailyProfit = data.length > 0 ? totals.profit / data.length : 0

  return (
    <RoleGuardClient allowedRoles={["admin", "manager"]} fallbackPath="/dashboard/daily-products">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 lg:grid-cols-4 lg:px-6">
        <Card><CardHeader><CardDescription>Total Units</CardDescription><CardTitle>{totals.units.toLocaleString()}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Total Revenue</CardDescription><CardTitle>{money(totals.revenue)}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Total Expense</CardDescription><CardTitle>{money(totals.expense)}</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardDescription>Total Profit</CardDescription><CardTitle>{money(totals.profit)}</CardTitle></CardHeader></Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Trend</CardTitle>
            <CardDescription>Revenue, expense, and profit analysis</CardDescription>
            <CardAction>
              <Select value={range} onValueChange={setRange}>
                <SelectTrigger size="sm" className="w-32">
                  <SelectValue placeholder="Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="14">Last 14 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                </SelectContent>
              </Select>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="table">Data Table</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-4 space-y-4">
                <ChartContainer config={chartConfig} className="h-72 w-full">
                  <AreaChart data={data}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      minTickGap={24}
                      tickFormatter={(value) => {
                        const date = new Date(value)
                        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
                      }}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          indicator="dot"
                          labelFormatter={(value) =>
                            new Date(value).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                          }
                        />
                      }
                    />
                    <Area type="monotone" dataKey="revenue" stroke="var(--color-revenue)" fill="var(--color-revenue)" fillOpacity={0.2} strokeWidth={2} />
                    <Area type="monotone" dataKey="expense" stroke="var(--color-expense)" fill="var(--color-expense)" fillOpacity={0.12} strokeWidth={2} />
                    <Area type="monotone" dataKey="profit" stroke="var(--color-profit)" fill="var(--color-profit)" fillOpacity={0.1} strokeWidth={2} />
                  </AreaChart>
                </ChartContainer>

                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardDescription>Best Day</CardDescription>
                      <CardTitle>{bestDay ? bestDay.date : "-"}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {bestDay ? `Profit ${money(bestDay.profit)}` : "No data"}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Worst Day</CardDescription>
                      <CardTitle>{worstDay ? worstDay.date : "-"}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      {worstDay ? `Profit ${money(worstDay.profit)}` : "No data"}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardDescription>Avg Daily Profit</CardDescription>
                      <CardTitle>{money(avgDailyProfit)}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm text-muted-foreground">
                      Across selected date range
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="table" className="mt-4">
                <MonthlyDataTable columns={monthlyColumns} data={tableData} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      </div>
    </RoleGuardClient>
  )
}
