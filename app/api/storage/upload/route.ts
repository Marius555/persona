import { NextRequest, NextResponse } from "next/server"
import { Client, Storage, ID } from "node-appwrite"
import { InputFile } from "node-appwrite/file"

export async function POST(request: NextRequest) {
  const sessionSecret = request.cookies.get("appwrite-session")?.value
  if (!sessionSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get("file") as File | null

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file provided" }, { status: 400 })
  }

  const bucketId = process.env.STORAGE_BUCKET_ID
  if (!bucketId) {
    return NextResponse.json({ error: "Storage not configured" }, { status: 500 })
  }

  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setKey(process.env.APPWRITE_KEY!)

  const storage = new Storage(client)

  const arrayBuffer = await file.arrayBuffer()
  const result = await storage.createFile(
    bucketId,
    ID.unique(),
    InputFile.fromBuffer(Buffer.from(arrayBuffer), file.name),
  )

  const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT
  const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID
  const previewUrl = `${endpoint}/storage/buckets/${bucketId}/files/${result.$id}/view?project=${projectId}`

  return NextResponse.json({ fileId: result.$id, previewUrl })
}
