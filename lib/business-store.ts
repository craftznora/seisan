import { pool } from "@/lib/db"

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

function parseDate(value: unknown) {
  if (typeof value !== "string") {
    return new Date().toISOString()
  }
  return value
}

export async function writeBusinessState(state: BusinessState) {
  const client = await pool.connect()
  try {
    await client.query("BEGIN")

    await client.query(
      `
      INSERT INTO app_state (id, data, updated_at)
      VALUES (1, $1::jsonb, NOW())
      ON CONFLICT (id)
      DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
      `,
      [JSON.stringify(state)]
    )

    await client.query("DELETE FROM business_workers")
    await client.query("DELETE FROM business_accounts")
    await client.query("DELETE FROM business_production")
    await client.query("DELETE FROM business_attendance")
    await client.query("DELETE FROM business_settings")

    for (const worker of state.workers) {
      await client.query(
        `
        INSERT INTO business_workers (id, name, role, active)
        VALUES ($1, $2, $3, $4)
        `,
        [worker.id, worker.name, worker.role, worker.active]
      )
    }

    for (const account of state.accounts) {
      await client.query(
        `
        INSERT INTO business_accounts (id, name, email, role, created_at)
        VALUES ($1, $2, $3, $4, $5)
        `,
        [account.id, account.name, account.email, account.role, account.createdAt]
      )
    }

    await client.query(
      `
      INSERT INTO business_settings (id, product_name, sell_price, labor_per_unit, other_daily_expense, current_account_id)
      VALUES (1, $1, $2, $3, $4, $5)
      `,
      [
        state.settings.productName,
        state.settings.sellPrice,
        state.settings.laborPerUnit,
        state.settings.otherDailyExpense,
        state.currentAccountId,
      ]
    )

    for (const row of state.production) {
      await client.query(
        `
        INSERT INTO business_production (worker_id, date, units)
        VALUES ($1, $2, $3)
        `,
        [row.workerId, row.date, row.units]
      )
    }

    for (const row of state.attendance) {
      await client.query(
        `
        INSERT INTO business_attendance (worker_id, date, scanned_at, token, status)
        VALUES ($1, $2, $3, $4, $5)
        `,
        [row.workerId, row.date, row.scannedAt, row.token, row.status]
      )
    }

    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
  }
}

export async function readBusinessState() {
  const settingsResult = await pool.query<{
    product_name: string
    sell_price: number
    labor_per_unit: number
    other_daily_expense: number
    current_account_id: string
  }>(
    "SELECT product_name, sell_price, labor_per_unit, other_daily_expense, current_account_id FROM business_settings WHERE id = 1 LIMIT 1"
  )

  if (!settingsResult.rowCount) {
    const fallback = await pool.query<{ data: unknown }>(
      "SELECT data FROM app_state WHERE id = 1 LIMIT 1"
    )
    return (fallback.rows[0]?.data ?? null) as BusinessState | null
  }

  const workersResult = await pool.query<{
    id: string
    name: string
    role: string
    active: boolean
  }>("SELECT id, name, role, active FROM business_workers ORDER BY name ASC")

  const accountsResult = await pool.query<{
    id: string
    name: string
    email: string
    role: AccountRole
    created_at: string
  }>("SELECT id, name, email, role, created_at FROM business_accounts ORDER BY created_at DESC")

  const productionResult = await pool.query<{
    worker_id: string
    date: string
    units: number
  }>("SELECT worker_id, date, units FROM business_production")

  const attendanceResult = await pool.query<{
    worker_id: string
    date: string
    scanned_at: string
    token: string
    status: "present" | "invalid"
  }>("SELECT worker_id, date, scanned_at, token, status FROM business_attendance")

  const settings = settingsResult.rows[0]

  const state: BusinessState = {
    workers: workersResult.rows.map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      active: row.active,
    })),
    accounts: accountsResult.rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: parseDate(row.created_at),
    })),
    currentAccountId: settings.current_account_id,
    settings: {
      productName: settings.product_name,
      sellPrice: Number(settings.sell_price),
      laborPerUnit: Number(settings.labor_per_unit),
      otherDailyExpense: Number(settings.other_daily_expense),
    },
    production: productionResult.rows.map((row) => ({
      workerId: row.worker_id,
      date: row.date,
      units: Number(row.units),
    })),
    attendance: attendanceResult.rows.map((row) => ({
      workerId: row.worker_id,
      date: row.date,
      scannedAt: parseDate(row.scanned_at),
      token: row.token,
      status: row.status,
    })),
  }

  return state
}
