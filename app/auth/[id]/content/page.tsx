import { redirect } from "next/navigation"

// Content management now lives inside the Profile page (Wall + Gamified +
// Exclusive). Keep this route as a redirect so old links/bookmarks resolve.
export default async function ContentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  redirect(`/auth/${id}/profile`)
}
