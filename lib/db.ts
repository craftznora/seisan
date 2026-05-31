import { Pool } from "pg"

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured")
}

declare global {
  // eslint-disable-next-line no-var
  var __seisanPool: Pool | undefined
  // eslint-disable-next-line no-var
  var __seisanSchemaReady: Promise<void> | undefined
}

export const pool =
  global.__seisanPool ??
  new Pool({
    connectionString,
  })

if (process.env.NODE_ENV !== "production") {
  global.__seisanPool = pool
}

export async function ensureSchema() {
  if (!global.__seisanSchemaReady) {
    global.__seisanSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS app_users (
          id SERIAL PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          display_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'admin',
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)

      await pool.query(`
        ALTER TABLE app_users
        ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS app_sessions (
          token TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS app_state (
          id SMALLINT PRIMARY KEY CHECK (id = 1),
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS business_workers (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          role TEXT NOT NULL,
          active BOOLEAN NOT NULL
        );
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS business_accounts (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          role TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL
        );
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS business_settings (
          id SMALLINT PRIMARY KEY CHECK (id = 1),
          product_name TEXT NOT NULL,
          sell_price DOUBLE PRECISION NOT NULL,
          labor_per_unit DOUBLE PRECISION NOT NULL,
          other_daily_expense DOUBLE PRECISION NOT NULL,
          current_account_id TEXT NOT NULL
        );
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS business_production (
          worker_id TEXT NOT NULL,
          date TEXT NOT NULL,
          units DOUBLE PRECISION NOT NULL,
          PRIMARY KEY (worker_id, date)
        );
      `)

      await pool.query(`
        CREATE TABLE IF NOT EXISTS business_attendance (
          worker_id TEXT NOT NULL,
          date TEXT NOT NULL,
          scanned_at TIMESTAMPTZ NOT NULL,
          token TEXT NOT NULL,
          status TEXT NOT NULL,
          PRIMARY KEY (worker_id, date)
        );
      `)
    })()
  }

  await global.__seisanSchemaReady
}
