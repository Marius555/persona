import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Account, Client } from "node-appwrite"
import { AppSidebar } from "@/components/app-sidebar"
import { MascotHub } from "@/components/dashboard/game-creator/mascot-hub"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get("appwrite-session")
  const userIdCookie = cookieStore.get("user-id")

  if (!sessionCookie?.value || !userIdCookie?.value) {
    redirect("/login")
  }

  if (userIdCookie.value !== id) {
    redirect(`/auth/${userIdCookie.value}/dashboard`)
  }

  let user = { name: "", email: "" }
  try {
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setSession(sessionCookie.value)

    const account = new Account(client)
    const appwriteUser = await account.get()
    user = {
      name: appwriteUser.name || appwriteUser.email,
      email: appwriteUser.email,
    }
  } catch {
    redirect("/login")
  }

  return (
    <div className="[--header-height:calc(--spacing(14))]">
      <SidebarProvider className="flex flex-col">
        <SiteHeader user={user} />
        <div className="flex flex-1">
          <AppSidebar userId={id} />
          <SidebarInset>
            <MascotHub />
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
