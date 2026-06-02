import { NextRequest, NextResponse } from "next/server"
import { Account, AppwriteException, Client, Databases, ID, Query } from "node-appwrite"
import { COLLECTION, DB_ID } from "@/lib/appwrite-schema"
import { profileUpdateSchema } from "@/lib/profile/schemas"
import { DEFAULT_NOTIFICATION_PREFS } from "@/lib/profile/types"
import type { InfluencerProfile, NotificationPrefs, SocialLink } from "@/lib/profile/types"

function authedSession(request: NextRequest) {
  return request.cookies.get("appwrite-session")?.value ?? null
}

function adminDatabases() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)
  return new Databases(client)
}

async function getUserId(sessionSecret: string) {
  const sessionClient = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setSession(sessionSecret)
  const user = await new Account(sessionClient).get()
  return user.$id
}

type Doc = Record<string, unknown> & { $id: string }

function fileViewUrl(fileId: string | null | undefined): string | null {
  if (!fileId) return null
  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
  const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID
  const bucketId = process.env.STORAGE_BUCKET_ID
  if (!endpoint || !projectId || !bucketId) return null
  return `${endpoint}/storage/buckets/${bucketId}/files/${fileId}/view?project=${projectId}`
}

function parseSocialLinks(raw: unknown): SocialLink[] {
  if (typeof raw !== "string" || !raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((l) => l && typeof l.platform === "string" && typeof l.url === "string")
      .map((l) => ({ platform: l.platform, url: l.url }))
  } catch {
    return []
  }
}

function parseNotificationPrefs(raw: unknown): NotificationPrefs {
  if (typeof raw !== "string" || !raw) return { ...DEFAULT_NOTIFICATION_PREFS }
  try {
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>
    return { ...DEFAULT_NOTIFICATION_PREFS, ...parsed }
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFS }
  }
}

function toProfile(doc: Doc): InfluencerProfile {
  const avatarId = (doc.avatarId as string) ?? ""
  const coverId = (doc.coverId as string) ?? ""
  return {
    id: doc.$id,
    userId: (doc.userId as string) ?? "",
    displayName: (doc.displayName as string) ?? "",
    username: (doc.username as string) ?? "",
    tagline: (doc.tagline as string) ?? "",
    bio: (doc.bio as string) ?? "",
    niche: (doc.niche as string) ?? "",
    platforms: (doc.platforms as string[]) ?? [],
    audienceSize: (doc.audienceSize as string) ?? "",
    country: (doc.country as string) ?? "",
    location: (doc.location as string) ?? "",
    website: (doc.website as string) ?? "",
    contactEmail: (doc.contactEmail as string) ?? "",
    visibility: (doc.visibility as InfluencerProfile["visibility"]) ?? "public",
    socialLinks: parseSocialLinks(doc.socialLinksJson),
    notificationPrefs: parseNotificationPrefs(doc.notificationPrefsJson),
    avatarId,
    coverId,
    avatarUrl: fileViewUrl(avatarId),
    coverUrl: fileViewUrl(coverId),
  }
}

async function findProfileDoc(databases: Databases, userId: string): Promise<Doc | null> {
  const list = await databases.listDocuments(DB_ID, COLLECTION.influencerProfiles, [
    Query.equal("userId", userId),
    Query.limit(1),
  ])
  return (list.documents[0] as unknown as Doc) ?? null
}

export async function GET(request: NextRequest) {
  const sessionSecret = authedSession(request)
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const userId = await getUserId(sessionSecret)
    const databases = adminDatabases()
    const doc = await findProfileDoc(databases, userId)
    return NextResponse.json({ profile: doc ? toProfile(doc) : null })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  const sessionSecret = authedSession(request)
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = profileUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid profile payload", issues: parsed.error.issues },
      { status: 400 },
    )
  }

  try {
    const userId = await getUserId(sessionSecret)
    const databases = adminDatabases()
    const existing = await findProfileDoc(databases, userId)

    const d = parsed.data
    // Only persist the fields actually present in the payload.
    const patch: Record<string, unknown> = {}
    if (d.displayName !== undefined) patch.displayName = d.displayName
    if (d.username !== undefined) patch.username = d.username
    if (d.tagline !== undefined) patch.tagline = d.tagline
    if (d.bio !== undefined) patch.bio = d.bio
    if (d.niche !== undefined) patch.niche = d.niche
    if (d.audienceSize !== undefined) patch.audienceSize = d.audienceSize
    if (d.country !== undefined) patch.country = d.country
    if (d.location !== undefined) patch.location = d.location
    if (d.website !== undefined) patch.website = d.website
    if (d.contactEmail !== undefined) patch.contactEmail = d.contactEmail
    if (d.visibility !== undefined) patch.visibility = d.visibility
    if (d.avatarId !== undefined) patch.avatarId = d.avatarId
    if (d.coverId !== undefined) patch.coverId = d.coverId
    if (d.socialLinks !== undefined) {
      patch.socialLinksJson = JSON.stringify(d.socialLinks.filter((l) => l.url.trim().length > 0))
    }
    if (d.notificationPrefs !== undefined) {
      const merged = { ...DEFAULT_NOTIFICATION_PREFS, ...d.notificationPrefs }
      patch.notificationPrefsJson = JSON.stringify(merged)
    }

    let doc: Doc
    if (existing) {
      doc = (await databases.updateDocument(
        DB_ID,
        COLLECTION.influencerProfiles,
        existing.$id,
        patch,
      )) as unknown as Doc
    } else {
      // No profile yet (e.g. user skipped onboarding) — create one. displayName
      // is required by the schema, so fall back to a placeholder.
      doc = (await databases.createDocument(
        DB_ID,
        COLLECTION.influencerProfiles,
        ID.unique(),
        { userId, displayName: d.displayName ?? "Creator", ...patch },
      )) as unknown as Doc
    }

    return NextResponse.json({ profile: toProfile(doc) })
  } catch (error) {
    if (error instanceof AppwriteException) {
      return NextResponse.json({ error: error.message }, { status: error.code ?? 400 })
    }
    return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 })
  }
}
