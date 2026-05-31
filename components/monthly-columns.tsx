"use client"

import type { ColumnDef } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"

export type MonthlyRow = {
  date: string
  units: number
  revenue: number
  expense: number
  profit: number
  margin: number
}

function money(value: number) {
  return `Rs. ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export const monthlyColumns: ColumnDef<MonthlyRow>[] = [
  {
    accessorKey: "date",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="-ml-3"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Date
      </Button>
    ),
  },
  {
    accessorKey: "units",
    header: ({ column }) => (
      <div className="text-right">
        <Button
          variant="ghost"
          className="-mr-3"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Units
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right">{row.original.units.toLocaleString()}</div>,
  },
  {
    accessorKey: "revenue",
    header: () => <div className="text-right">Revenue</div>,
    cell: ({ row }) => <div className="text-right">{money(row.original.revenue)}</div>,
  },
  {
    accessorKey: "expense",
    header: () => <div className="text-right">Expense</div>,
    cell: ({ row }) => <div className="text-right">{money(row.original.expense)}</div>,
  },
  {
    accessorKey: "profit",
    header: ({ column }) => (
      <div className="text-right">
        <Button
          variant="ghost"
          className="-mr-3"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Profit
        </Button>
      </div>
    ),
    cell: ({ row }) => <div className="text-right font-medium">{money(row.original.profit)}</div>,
  },
  {
    accessorKey: "margin",
    header: () => <div className="text-right">Margin</div>,
    cell: ({ row }) => <div className="text-right">{row.original.margin.toFixed(1)}%</div>,
  },
]
