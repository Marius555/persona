import type { MembershipTier, CreateMembershipValues, UpdateMembershipValues } from "./types"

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

export async function listMemberships(): Promise<MembershipTier[]> {
  const j = (await unwrap(await fetch("/api/memberships"))) as { memberships: MembershipTier[] }
  return j.memberships ?? []
}

export async function createMembership(values: CreateMembershipValues): Promise<MembershipTier> {
  const j = (await unwrap(
    await fetch("/api/memberships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  )) as { membership: MembershipTier }
  return j.membership
}

export async function updateMembership(id: string, values: UpdateMembershipValues): Promise<MembershipTier> {
  const j = (await unwrap(
    await fetch(`/api/memberships/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }),
  )) as { membership: MembershipTier }
  return j.membership
}

export async function deleteMembership(id: string): Promise<void> {
  await unwrap(await fetch(`/api/memberships/${id}`, { method: "DELETE" }))
}
