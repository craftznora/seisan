export type Role = "admin" | "manager" | "staff"

export type SessionUser = {
  id: number
  username: string
  displayName: string
  role: Role
}

export type Worker = {
  id: string
  name: string
  role: string
  active: boolean
}

export type Account = {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}

export type Settings = {
  productName: string
  sellPrice: number
  laborPerUnit: number
  otherDailyExpense: number
}

export type Production = {
  workerId: string
  date: string
  units: number
}

export type Attendance = {
  workerId: string
  date: string
  scannedAt: string
  token: string
  status: "present" | "invalid"
}

export type BusinessState = {
  workers: Worker[]
  accounts: Account[]
  currentAccountId: string
  settings: Settings
  production: Production[]
  attendance: Attendance[]
}
