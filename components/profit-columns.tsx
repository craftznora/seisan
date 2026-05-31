"use client"

import type { ColumnDef } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"

export type ProfitWorkerRow = {
  worker: string
  role: string
  units: number
  labor: number
  contribution: number
}

function money(value: number) {
  return `Rs. ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

export const profitColumns: ColumnDef<ProfitWorkerRow>[] = [
  {
    accessorKey: "worker",
    header: ({ column }) => (
      <Button
        variant="ghost"
        className="-ml-3"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Worker
      </Button>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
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
    cell: ({ row }) => (
      <div className="text-right font-medium">{row.original.units.toLocaleString()}</div>
    ),
  },
  {
    accessorKey: "labor",
    header: () => <div className="text-right">Labor</div>,
    cell: ({ row }) => <div className="text-right">{money(row.original.labor)}</div>,
  },
  {
    accessorKey: "contribution",
    header: () => <div className="text-right">Net Contribution</div>,
    cell: ({ row }) => <div className="text-right">{money(row.original.contribution)}</div>,
  },
]
