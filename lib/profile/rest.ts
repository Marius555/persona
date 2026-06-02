import { listCollections, createCollection } from "@/lib/game-creator/rest"
import type { AccountUpdateValues, ProfileUpdateValues } from "./schemas"
import type { InfluencerProfile } from "./types"

async function unwrap(res: Response) {
  if (!res.ok) {
    let detail = ""
    try {
      const j = (await res.json()) as { error?: string }
      detail = j.error ?? ""
    } catch {
      // ignore
    }
    throw new Error(detail || `Request failed (${res.status})`)
  }
  return res.json()
}

export async function getProfile(): Promise<InfluencerProfile | null> {
  const j = (await unwrap(await fetch("/api/profile"))) as { profile: InfluencerProfile | null }
  return j.profile ?? null
}

export async function updateProfile(values: ProfileUpdateValues): Promise<InfluencerProfile> {
  const j = (await unwrap(
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  )) as { profile: InfluencerProfile }
  return j.profile
}

export async function updateAccount(values: AccountUpdateValues): Promise<void> {
  await unwrap(
    await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  )
}

/**
 * Returns the id of the creator's wall collection (free tier), creating a
 * "Wall" collection on first use. Reuses the existing collection endpoints so
 * the simple post composer never asks the user to manage collections.
 */
export async function ensureWallCollection(): Promise<string> {
  const existing = await listCollections("free")
  if (existing.length > 0) return existing[0].id
  const created = await createCollection({ title: "Wall", tier: "free" })
  return created.id
}
