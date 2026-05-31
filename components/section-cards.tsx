"use client"

import { getMonthlySeries, getTodaySummary, useBusiness } from "@/components/business-provider"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { ChartUpIcon, ChartDownIcon } from "@hugeicons/core-free-icons"

function money(value: number) {
  const formatted = Math.abs(value).toLocaleString(undefined, { maximumFractionDigits: 2 })
  return value < 0 ? `-Rs. ${formatted}` : `Rs. ${formatted}`
}

export function SectionCards() {
  const { state, today } = useBusiness()
  const daily = getTodaySummary(state, today)
  const monthlyRows = getMonthlySeries(state, today, 30)

  const monthly = monthlyRows.reduce(
    (acc, row) => {
      acc.revenue += row.revenue
      acc.profit += row.profit
      acc.units += row.units
      return acc
    },
    { revenue: 0, profit: 0, units: 0 }
  )

  const latest7 = monthlyRows.slice(-7)
  const previous7 = monthlyRows.slice(-14, -7)

  const latestRevenue = latest7.reduce((sum, row) => sum + row.revenue, 0)
  const previousRevenue = previous7.reduce((sum, row) => sum + row.revenue, 0)
  const revenueDelta =
    previousRevenue > 0 ? ((latestRevenue - previousRevenue) / previousRevenue) * 100 : 0

  const latestProfit = latest7.reduce((sum, row) => sum + row.profit, 0)
  const previousProfit = previous7.reduce((sum, row) => sum + row.profit, 0)
  const profitDelta =
    previousProfit !== 0 ? ((latestProfit - previousProfit) / Math.abs(previousProfit)) * 100 : 0

  const attendanceRate =
    daily.totalWorkers > 0 ? (daily.presentWorkers / daily.totalWorkers) * 100 : 0

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Monthly Revenue</CardDescription>
          <CardTitle className="whitespace-nowrap text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {money(monthly.revenue)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <HugeiconsIcon icon={revenueDelta >= 0 ? ChartUpIcon : ChartDownIcon} strokeWidth={2} />
              {`${revenueDelta >= 0 ? "+" : ""}${revenueDelta.toFixed(1)}%`}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Weekly revenue change{" "}
            <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} className="size-4" />
          </div>
          <div className="text-muted-foreground">
            30-day summary
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Today Units</CardDescription>
          <CardTitle className="whitespace-nowrap text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {daily.units.toLocaleString()}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} />
              Live
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Based on worker input
            <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Team: {daily.totalWorkers}
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Attendance Rate</CardDescription>
          <CardTitle className="whitespace-nowrap text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {attendanceRate.toFixed(0)}%
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} />
              {daily.presentWorkers}/{daily.totalWorkers}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Today attendance{" "}
            <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} className="size-4" />
          </div>
          <div className="text-muted-foreground">Absent today: {daily.absentWorkers}</div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Monthly Profit</CardDescription>
          <CardTitle className="whitespace-nowrap text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {money(monthly.profit)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <HugeiconsIcon icon={profitDelta >= 0 ? ChartUpIcon : ChartDownIcon} strokeWidth={2} />
              {`${profitDelta >= 0 ? "+" : ""}${profitDelta.toFixed(1)}%`}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Weekly profit change{" "}
            <HugeiconsIcon icon={ChartUpIcon} strokeWidth={2} className="size-4" />
          </div>
          <div className="text-muted-foreground">Includes daily costs</div>
        </CardFooter>
      </Card>
    </div>
  )
}
