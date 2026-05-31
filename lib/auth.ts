import bcrypt from "bcryptjs"
import { randomUUID } from "crypto"
import { NextRequest } from "next/server"

import { ensureSchema, pool } from "@/lib/db"

export const SESSION_COOKIE = "seisan_session"
const SESSION_TTL_DAYS = 7

async function ensureDefaultUser() {
  const defaults: Array<{
    username: string
    password: string
    displayName: string
    role: "admin" | "manager" | "staff"
  }> = [
    {
      username: process.env.APP_DEFAULT_USERNAME ?? "craftznora",
      password: process.env.APP_DEFAULT_PASSWORD ?? "Sasvin2006",
      displayName: process.env.APP_DEFAULT_DISPLAY_NAME ?? "Owner Admin",
      role: "admin",
    },
    {
      username: process.env.APP_MANAGER_USERNAME ?? "floormanager",
      password: process.env.APP_MANAGER_PASSWORD ?? "Manager@123",
      displayName: process.env.APP_MANAGER_DISPLAY_NAME ?? "Floor Manager",
      role: "manager",
    },
    {
      username: process.env.APP_WORKER_USERNAME ?? "worker1",
      password: process.env.APP_WORKER_PASSWORD ?? "Worker@123",
      displayName: process.env.APP_WORKER_DISPLAY_NAME ?? "Worker One",
      role: "staff",
    },
  ]

  for (const item of defaults) {
    const existing = await pool.query<{ id: number }>(
      "SELECT id FROM app_users WHERE username = $1 LIMIT 1",
      [item.username]
    )

    if (existing.rowCount && existing.rowCount > 0) {
      continue
    }

    const passwordHash = await bcrypt.hash(item.password, 10)
    await pool.query(
      "INSERT INTO app_users (username, display_name, role, password_hash) VALUES ($1, $2, $3, $4)",
      [item.username, item.displayName, item.role, passwordHash]
    )
  }
}

export async function initializeAuth() {
  await ensureSchema()
  await ensureDefaultUser()
}

export async function verifyCredentials(username: string, password: string) {
  await initializeAuth()

  const result = await pool.query<{
    id: number
    username: string
    display_name: string
    role: "admin" | "manager" | "staff"
    password_hash: string
  }>(
    "SELECT id, username, display_name, role, password_hash FROM app_users WHERE username = $1 LIMIT 1",
    [username]
  )

  if (!result.rowCount) {
    return null
  }

  const user = result.rows[0]
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) {
    return null
  }

  return {
    id: user.id,
    username: user.username,
    displayName: user.display_name,
    role: user.role,
  }
}

export async function createSession(userId: number) {
  await initializeAuth()

  const token = randomUUID()
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000)

  await pool.query(
    "INSERT INTO app_sessions (token, user_id, expires_at) VALUES ($1, $2, $3)",
    [token, userId, expiresAt.toISOString()]
  )

  return { token, expiresAt }
}

export async function getSessionUser(token: string) {
  await initializeAuth()

  const result = await pool.query<{
    id: number
    username: string
    display_name: string
    role: "admin" | "manager" | "staff"
  }>(
    `
      SELECT u.id, u.username, u.display_name, u.role
      FROM app_sessions s
      JOIN app_users u ON u.id = s.user_id
      WHERE s.token = $1 AND s.expires_at > NOW()
      LIMIT 1
    `,
    [token]
  )

  if (!result.rowCount) {
    return null
  }

  return {
    id: result.rows[0].id,
    username: result.rows[0].username,
    displayName: result.rows[0].display_name,
    role: result.rows[0].role,
  }
}

export async function getUserFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return null
  return getSessionUser(token)
}

export async function clearSession(token: string) {
  await initializeAuth()
  await pool.query("DELETE FROM app_sessions WHERE token = $1", [token])
}

export async function changePassword(userId: number, currentPassword: string, newPassword: string) {
  await initializeAuth()

  const result = await pool.query<{ password_hash: string }>(
    "SELECT password_hash FROM app_users WHERE id = $1 LIMIT 1",
    [userId]
  )

  if (!result.rowCount) {
    return { ok: false as const, reason: "User not found" }
  }

  const ok = await bcrypt.compare(currentPassword, result.rows[0].password_hash)
  if (!ok) {
    return { ok: false as const, reason: "Current password is incorrect" }
  }

  const nextHash = await bcrypt.hash(newPassword, 10)
  await pool.query("UPDATE app_users SET password_hash = $1 WHERE id = $2", [nextHash, userId])
  return { ok: true as const }
}
