"use client"

import * as React from "react"

type Worker = {
  id: string
  name: string
  role: string
  active: boolean
}

type AccountRole = "admin" | "manager" | "staff"

type Account = {
  id: string
  name: string
  email: string
  role: AccountRole
  createdAt: string
}

type Settings = {
  productName: string
  sellPrice: number
  laborPerUnit: number
  otherDailyExpense: number
}

type Production = {
  workerId: string
  date: string
  units: number
}

type Attendance = {
  workerId: string
  date: string
  scannedAt: string
  token: string
  status: "present" | "invalid"
}

type BusinessState = {
  workers: Worker[]
  accounts: Account[]
  currentAccountId: string
  settings: Settings
  production: Production[]
  attendance: Attendance[]
}

type BusinessContextValue = {
  state: BusinessState
  today: string
  qrToken: string
  qrSecondsLeft: number
  addWorker: (name: string, role: string) => void
  setWorkerActive: (workerId: string, active: boolean) => void
  setWorkerUnits: (workerId: string, units: number) => void
  addAccount: (name: string, email: string, role: AccountRole) => void
  setCurrentAccount: (accountId: string) => void
  updateSettings: (next: Settings) => { ok: boolean; reason?: string }
  markAttendance: (workerId: string, scannedToken: string) => boolean
}

const QR_WINDOW_SECONDS = 20

function isoToday() {
  return new Date().toISOString().slice(0, 10)
}

function tokenForWindow(date: string, windowIndex: number) {
  return `SEISAN-${date}-${windowIndex.toString(36).toUpperCase()}`
}

function baseState(): BusinessState {
  const now = new Date().toISOString()
  return {
    workers: [
      { id: "w-1", name: "Kamal", role: "Molding", active: true },
      { id: "w-2", name: "Sunil", role: "Cutting", active: true },
      { id: "w-3", name: "Nuwan", role: "Packing", active: true },
    ],
    accounts: [
      {
        id: "a-1",
        name: "Owner Admin",
        email: "admin@factory.local",
        role: "admin",
        createdAt: now,
      },
      {
        id: "a-2",
        name: "Floor Manager",
        email: "manager@factory.local",
        role: "manager",
        createdAt: now,
      },
    ],
    currentAccountId: "a-1",
    settings: {
      productName: "Standard Item",
      sellPrice: 6,
      laborPerUnit: 2.7,
      otherDailyExpense: 0,
    },
    production: [
      { workerId: "w-1", date: isoToday(), units: 420 },
      { workerId: "w-2", date: isoToday(), units: 350 },
      { workerId: "w-3", date: isoToday(), units: 230 },
    ],
    attendance: [],
  }
}

const BusinessContext = React.createContext<BusinessContextValue | null>(null)

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<BusinessState>(baseState)
  const [ready, setReady] = React.useState(false)
  const [nowMs, setNowMs] = React.useState(() => Date.now())

  React.useEffect(() => {
    let active = true

    void (async () => {
      const response = await fetch("/api/business", { cache: "no-store" })

      if (response.status === 401) {
        window.location.href = "/login"
        return
      }

      if (!response.ok) {
        setReady(true)
        return
      }

      const body = (await response.json()) as { state?: Partial<BusinessState> | null }

      if (active && body.state) {
        const initial = baseState()
        setState({
          ...initial,
          ...body.state,
          workers: body.state.workers ?? initial.workers,
          accounts: body.state.accounts ?? initial.accounts,
          settings: body.state.settings ?? initial.settings,
          production: body.state.production ?? initial.production,
          attendance: body.state.attendance ?? initial.attendance,
          currentAccountId: body.state.currentAccountId ?? initial.currentAccountId,
        })
      }

      if (active) {
        setReady(true)
      }
    })()

    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    if (!ready) {
      return
    }

    const timer = window.setTimeout(() => {
      void (async () => {
        const response = await fetch("/api/business", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state }),
        })

        if (response.status === 401) {
          window.location.href = "/login"
          return
        }

        if (response.status === 403) {
          console.warn("Only admin can save business changes")
        }
      })()
    }, 300)

    return () => window.clearTimeout(timer)
  }, [state, ready])

  React.useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const today = isoToday()
  const windowIndex = Math.floor(nowMs / (QR_WINDOW_SECONDS * 1000))
  const qrToken = tokenForWindow(today, windowIndex)
  const qrSecondsLeft = QR_WINDOW_SECONDS - Math.floor((nowMs / 1000) % QR_WINDOW_SECONDS)

  const addWorker = React.useCallback((name: string, role: string) => {
    setState((prev) => ({
      ...prev,
      workers: [
        {
          id: `w-${crypto.randomUUID()}`,
          name,
          role,
          active: true,
        },
        ...prev.workers,
      ],
    }))
  }, [])

  const setWorkerActive = React.useCallback((workerId: string, active: boolean) => {
    setState((prev) => ({
      ...prev,
      workers: prev.workers.map((worker) =>
        worker.id === workerId ? { ...worker, active } : worker
      ),
    }))
  }, [])

  const setWorkerUnits = React.useCallback(
    (workerId: string, units: number) => {
      setState((prev) => {
        const index = prev.production.findIndex(
          (entry) => entry.workerId === workerId && entry.date === today
        )

        if (index === -1) {
          return {
            ...prev,
            production: [{ workerId, date: today, units }, ...prev.production],
          }
        }

        const next = [...prev.production]
        next[index] = { ...next[index], units }
        return { ...prev, production: next }
      })
    },
    [today]
  )

  const addAccount = React.useCallback((name: string, email: string, role: AccountRole) => {
    setState((prev) => ({
      ...prev,
      accounts: [
        {
          id: `a-${crypto.randomUUID()}`,
          name,
          email,
          role,
          createdAt: new Date().toISOString(),
        },
        ...prev.accounts,
      ],
    }))
  }, [])

  const setCurrentAccount = React.useCallback((accountId: string) => {
    setState((prev) => ({ ...prev, currentAccountId: accountId }))
  }, [])

  const updateSettings = React.useCallback((next: Settings) => {
    const actor = state.accounts.find((item) => item.id === state.currentAccountId)
    if (!actor || actor.role !== "admin") {
      return { ok: false, reason: "Only admin can change price settings" }
    }

    setState((prev) => ({ ...prev, settings: next }))
    return { ok: true }
  }, [state.accounts, state.currentAccountId])

  const markAttendance = React.useCallback(
    (workerId: string, scannedToken: string) => {
      const current = tokenForWindow(today, windowIndex)
      const previous = tokenForWindow(today, windowIndex - 1)
      const valid = scannedToken === current || scannedToken === previous

      setState((prev) => {
        const kept = prev.attendance.filter(
          (entry) => !(entry.workerId === workerId && entry.date === today)
        )

        return {
          ...prev,
          attendance: [
            {
              workerId,
              date: today,
              scannedAt: new Date().toISOString(),
              token: scannedToken,
              status: valid ? "present" : "invalid",
            },
            ...kept,
          ],
        }
      })

      return valid
    },
    [today, windowIndex]
  )

  const value = React.useMemo<BusinessContextValue>(
    () => ({
      state,
      today,
      qrToken,
      qrSecondsLeft,
      addWorker,
      setWorkerActive,
      setWorkerUnits,
      addAccount,
      setCurrentAccount,
      updateSettings,
      markAttendance,
    }),
    [
      state,
      today,
      qrToken,
      qrSecondsLeft,
      addWorker,
      setWorkerActive,
      setWorkerUnits,
      addAccount,
      setCurrentAccount,
      updateSettings,
      markAttendance,
    ]
  )

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>
}

export function useBusiness() {
  const ctx = React.useContext(BusinessContext)
  if (!ctx) {
    throw new Error("useBusiness must be used inside BusinessProvider")
  }
  return ctx
}

export function getTodaySummary(state: BusinessState, date: string) {
  const units = state.production
    .filter((item) => item.date === date)
    .reduce((sum, item) => sum + item.units, 0)

  const attendanceMap = new Map<string, "present" | "invalid">()
  state.attendance
    .filter((entry) => entry.date === date)
    .forEach((entry) => attendanceMap.set(entry.workerId, entry.status))

  const presentWorkers = [...attendanceMap.values()].filter((v) => v === "present").length

  const revenue = units * state.settings.sellPrice
  const laborExpense = units * state.settings.laborPerUnit
  const totalExpense = laborExpense
  const profit = revenue - totalExpense

  return {
    units,
    presentWorkers,
    totalWorkers: state.workers.length,
    absentWorkers: Math.max(state.workers.length - presentWorkers, 0),
    revenue,
    laborExpense,
    totalExpense,
    profit,
  }
}

export function getMonthlySeries(state: BusinessState, endDate: string, days = 30) {
  const end = new Date(endDate)
  const points: Array<{ date: string; revenue: number; expense: number; profit: number; units: number }> = []

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(end)
    d.setDate(d.getDate() - i)
    const date = d.toISOString().slice(0, 10)

    const units = state.production
      .filter((item) => item.date === date)
      .reduce((sum, item) => sum + item.units, 0)

    const revenue = units * state.settings.sellPrice
    const laborExpense = units * state.settings.laborPerUnit
    const expense = laborExpense

    points.push({
      date,
      units,
      revenue,
      expense,
      profit: revenue - expense,
    })
  }

  return points
}

export type { Worker, Account, AccountRole, Settings, Production, Attendance, BusinessState }
