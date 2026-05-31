"use client"

import * as React from "react"
import { toast } from "sonner"

import { getTodaySummary, useBusiness, type Settings } from "@/components/business-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

function money(value: number) {
  return `Rs. ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export default function PriceSettingsClientPage() {
  const { state, today, setCurrentAccount, updateSettings } = useBusiness()
  const [draft, setDraft] = React.useState<Settings>(state.settings)
  const summary = getTodaySummary({ ...state, settings: draft }, today)

  React.useEffect(() => {
    setDraft(state.settings)
  }, [state.settings])

  const actor = state.accounts.find((item) => item.id === state.currentAccountId)
  const margin = summary.revenue > 0 ? (summary.profit / summary.revenue) * 100 : 0
  const scenarios = [500, 1000, 1500].map((units) => {
    const revenue = units * draft.sellPrice
    const laborExpense = units * draft.laborPerUnit
    const totalExpense = laborExpense
    const profit = revenue - totalExpense
    return { units, revenue, laborExpense, totalExpense, profit }
  })

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="grid gap-4 px-4 lg:grid-cols-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Product</CardDescription>
            <CardTitle>{draft.productName || "Not set"}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Current Sell Price</CardDescription>
            <CardTitle>{money(draft.sellPrice)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Today Profit Margin</CardDescription>
            <CardTitle>{margin.toFixed(1)}%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Active Role</CardDescription>
            <CardTitle className="capitalize">{actor?.role ?? "unknown"}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Admin Price Configuration</CardTitle>
            <CardDescription>
              Only admin users can update sale price and labor per unit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 md:max-w-sm">
              <Label htmlFor="acting-account">Acting account</Label>
              <Select value={state.currentAccountId} onValueChange={setCurrentAccount}>
                <SelectTrigger id="acting-account">
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {state.accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name} ({account.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="text-xs text-muted-foreground">
                Active role: <Badge variant="outline">{actor?.role ?? "unknown"}</Badge>
              </div>
            </div>

            <form
              className="grid gap-3 md:grid-cols-3"
              onSubmit={(event) => {
                event.preventDefault()
                const result = updateSettings(draft)
                if (!result.ok) {
                  toast.error(result.reason)
                  return
                }
                toast.success("Price settings updated")
              }}
            >
              <div className="grid gap-2">
                <Label htmlFor="product">Product name</Label>
                <Input id="product" value={draft.productName} onChange={(e) => setDraft((p) => ({ ...p, productName: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="price">Sale price per item</Label>
                <Input id="price" type="number" min="0" step="0.1" value={draft.sellPrice} onChange={(e) => setDraft((p) => ({ ...p, sellPrice: Number(e.target.value || 0) }))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="labor">Labor per item</Label>
                <Input id="labor" type="number" min="0" step="0.1" value={draft.laborPerUnit} onChange={(e) => setDraft((p) => ({ ...p, laborPerUnit: Number(e.target.value || 0) }))} />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <Button type="submit">Save Settings</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 px-4 lg:grid-cols-2 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Live Preview</CardTitle>
            <CardDescription>Calculation impact based on today units</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>Units today: {summary.units.toLocaleString()}</div>
            <div>Revenue: {money(summary.revenue)}</div>
            <div>Labor expense: {money(summary.laborExpense)}</div>
            <div>Total expense: {money(summary.totalExpense)}</div>
            <div className="font-medium">Net profit: {money(summary.profit)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Scenario Impact</CardTitle>
            <CardDescription>Fast outcome preview at common daily volumes</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Units</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Expense</TableHead>
                  <TableHead className="text-right">Profit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.map((row) => (
                  <TableRow key={row.units}>
                    <TableCell>{row.units.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{money(row.revenue)}</TableCell>
                    <TableCell className="text-right">{money(row.totalExpense)}</TableCell>
                    <TableCell className="text-right font-medium">{money(row.profit)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
