"use client"

import * as React from "react"
import { toast } from "sonner"

import { getTodaySummary, useBusiness } from "@/components/business-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Toggle } from "@/components/ui/toggle"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RoleGuardClient } from "@/components/role-guard-client"

export default function WorkersPage() {
  const { state, today, addWorker, setWorkerActive } = useBusiness()
  const summary = getTodaySummary(state, today)
  const [name, setName] = React.useState("")
  const [role, setRole] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [confirmDetails, setConfirmDetails] = React.useState(true)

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
            <CardTitle>{summary.presentWorkers}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Absent Today</CardDescription>
            <CardTitle>{summary.absentWorkers}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Add Worker</CardTitle>
            <CardDescription>Create new worker profiles for attendance and production tracking.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault()
                if (!name.trim() || !role.trim()) {
                  toast.error("Name and role are required")
                  return
                }
                if (!confirmDetails) {
                  toast.error("Please confirm worker details")
                  return
                }
                addWorker(name.trim(), role.trim())
                setName("")
                setRole("")
                setNotes("")
                setConfirmDetails(true)
                toast.success("Worker added")
              }}
            >
              <FieldGroup>
                <FieldSet>
                  <FieldLegend>Worker Details</FieldLegend>
                  <FieldDescription>
                    Create a worker profile for attendance and production tracking.
                  </FieldDescription>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="worker-name">Worker Name</FieldLabel>
                      <Input
                        id="worker-name"
                        placeholder="Kamal Perera"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="worker-role">Role</FieldLabel>
                      <Select value={role} onValueChange={setRole}>
                        <SelectTrigger id="worker-role">
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="Molding">Molding</SelectItem>
                            <SelectItem value="Cutting">Cutting</SelectItem>
                            <SelectItem value="Packing">Packing</SelectItem>
                            <SelectItem value="Quality Check">Quality Check</SelectItem>
                            <SelectItem value="Machine Operator">Machine Operator</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldDescription>Select the worker department role</FieldDescription>
                    </Field>
                  </FieldGroup>
                </FieldSet>

                <FieldSeparator />

                <FieldSet>
                  <FieldLegend>Verification</FieldLegend>
                  <FieldGroup>
                    <Field orientation="horizontal">
                      <Checkbox
                        id="worker-confirm-details"
                        checked={confirmDetails}
                        onCheckedChange={(checked) => setConfirmDetails(Boolean(checked))}
                      />
                      <FieldLabel htmlFor="worker-confirm-details" className="font-normal">
                        I confirm these worker details are correct
                      </FieldLabel>
                    </Field>
                  </FieldGroup>
                </FieldSet>

                <FieldSet>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="worker-notes">Notes</FieldLabel>
                      <Textarea
                        id="worker-notes"
                        placeholder="Optional notes about this worker"
                        className="resize-none"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </Field>
                  </FieldGroup>
                </FieldSet>

                <Field orientation="horizontal">
                  <Button type="submit">Add Worker</Button>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      setName("")
                      setRole("")
                      setNotes("")
                      setConfirmDetails(true)
                    }}
                  >
                    Cancel
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Worker Directory</CardTitle>
            <CardDescription>Manage active status and see today productivity context.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Today Units</TableHead>
                  <TableHead className="text-right">Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.workers.map((worker) => {
                  const units =
                    state.production.find((item) => item.workerId === worker.id && item.date === today)
                      ?.units ?? 0
                  const attendance = state.attendance.find(
                    (item) => item.workerId === worker.id && item.date === today && item.status === "present"
                  )

                  return (
                    <TableRow key={worker.id}>
                      <TableCell className="font-medium">{worker.name}</TableCell>
                      <TableCell>{worker.role}</TableCell>
                      <TableCell>
                        {attendance ? <Badge variant="outline">Present</Badge> : <Badge variant="secondary">Not Marked</Badge>}
                      </TableCell>
                      <TableCell>{units.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <Toggle
                          pressed={worker.active}
                          onPressedChange={(value: boolean) => setWorkerActive(worker.id, value)}
                          aria-label={`Set ${worker.name} active status`}
                        >
                          {worker.active ? "Active" : "Inactive"}
                        </Toggle>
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
