import { clearToken, getToken, saveToken, getApiUrl, saveApiUrl } from "@/lib/storage"
import type { BusinessState, SessionUser, Worker } from "@/lib/types"

const DEFAULT_API_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://192.168.1.100:3000"

let cachedApiUrl: string | null = null

async function getAPIBaseUrl() {
  if (cachedApiUrl) return cachedApiUrl
  const stored = await getApiUrl()
  if (stored) {
    cachedApiUrl = stored
    return stored
  }
  return DEFAULT_API_URL
}

// Export for settings screen to use
export async function setApiUrl(url: string) {
  cachedApiUrl = url
  await saveApiUrl(url)
}

async function request(path: string, init: RequestInit = {}, token?: string | null) {
  const API_BASE_URL = await getAPIBaseUrl()
  const headers = new Headers(init.headers)
  headers.set("Content-Type", "application/json")

  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const url = `${API_BASE_URL}${path}`
  console.log(`[API] Request: ${init.method ?? "GET"} ${url}`)

  try {
    const response = await fetch(url, {
      ...init,
      headers,
    })
    return response
  } catch (error) {
    console.error(`[API] Network error for ${url}:`, error)
    throw new Error(
      `Network request failed. API URL: ${API_BASE_URL}. Error: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}

export async function login(username: string, password: string) {
  try {
    const apiBaseUrl = await getAPIBaseUrl()
    console.log(`[API] Attempting login to ${apiBaseUrl}/api/mobile/auth/login`)
    const response = await request("/api/mobile/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    })

    console.log(`[API] Login response status: ${response.status}`)
    const body = (await response.json().catch(() => null)) as
      | { error?: string; token?: string; user?: SessionUser }
      | null

    console.log(`[API] Login response body:`, body)

    if (!response.ok || !body?.token || !body.user) {
      const errorMsg = body?.error ?? `Login failed (HTTP ${response.status})`
      console.error(`[API] Login error:`, errorMsg)
      throw new Error(errorMsg)
    }

    await saveToken(body.token)
    console.log(`[API] Login successful, token saved`)
    return body.user
  } catch (error) {
    console.error(`[API] Login request failed:`, error)
    throw error
  }
}

export async function loadSession() {
  const token = await getToken()
  if (!token) return null

  const response = await request("/api/mobile/auth/session", { method: "GET" }, token)
  if (!response.ok) {
    await clearToken()
    return null
  }

  const body = (await response.json()) as { user: SessionUser }
  return { user: body.user, token }
}

export async function logout() {
  const token = await getToken()
  if (token) {
    await request("/api/mobile/auth/logout", { method: "POST" }, token)
  }
  await clearToken()
}

export async function getWorkers() {
  const token = await getToken()
  if (!token) throw new Error("Not authenticated")

  const response = await request("/api/mobile/workers", { method: "GET" }, token)
  const body = (await response.json().catch(() => null)) as
    | { error?: string; workers?: Worker[] }
    | null

  if (!response.ok || !body?.workers) {
    throw new Error(body?.error ?? "Could not load workers")
  }

  return body.workers
}

export async function submitProduction(workerId: string, units: number) {
  const token = await getToken()
  if (!token) throw new Error("Not authenticated")

  const response = await request(
    "/api/mobile/worker/production",
    {
      method: "POST",
      body: JSON.stringify({ workerId, units }),
    },
    token
  )

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? "Could not submit production")
  }
}

export async function submitAttendance(workerId: string, tokenValue: string) {
  const token = await getToken()
  if (!token) throw new Error("Not authenticated")

  const response = await request(
    "/api/mobile/worker/attendance",
    {
      method: "POST",
      body: JSON.stringify({ workerId, token: tokenValue }),
    },
    token
  )

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? "Could not submit attendance")
  }
}

export async function getBusinessState() {
  const token = await getToken()
  if (!token) throw new Error("Not authenticated")

  const response = await request("/api/mobile/business", { method: "GET" }, token)
  const body = (await response.json().catch(() => null)) as
    | { error?: string; state?: BusinessState | null }
    | null

  if (!response.ok || !body?.state) {
    throw new Error(body?.error ?? "Could not load business data")
  }

  return body.state
}

export async function saveBusinessState(state: BusinessState) {
  const token = await getToken()
  if (!token) throw new Error("Not authenticated")

  const response = await request(
    "/api/mobile/business",
    {
      method: "PUT",
      body: JSON.stringify({ state }),
    },
    token
  )

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? "Could not save business data")
  }
}
