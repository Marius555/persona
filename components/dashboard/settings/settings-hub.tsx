"use client"

import { useEffect, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { PencilEdit01Icon } from "@hugeicons/core-free-icons"
import { getProfile, updateAccount, updateProfile } from "@/lib/profile/rest"
import type { InfluencerProfile, NotificationPrefs, ProfileVisibility } from "@/lib/profile/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toastManager } from "@/components/ui/toast"
import { EditProfileSheet } from "@/components/dashboard/profile/edit-profile-sheet"
import { initialsOf } from "@/components/dashboard/profile/utils"
import { cn } from "@/lib/utils"

const SETTINGS_TABS = ["account", "privacy", "notifications", "billing"] as const

const NOTIFICATION_ROWS: { key: keyof NotificationPrefs; label: string; description: string }[] = [
  { key: "emailUpdates", label: "Email updates", description: "Account and security emails." },
  { key: "newFollowers", label: "New followers", description: "Tell me when someone follows my profile." },
  { key: "productNews", label: "Product news", description: "Tips and announcements about new features." },
]

function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

export function SettingsHub({ user }: { user: { name: string; email: string } }) {
  const [profile, setProfile] = useState<InfluencerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<string>("account")
  const [direction, setDirection] = useState<"forward" | "backward">("forward")

  function handleTabChange(value: string) {
    const prev = SETTINGS_TABS.indexOf(activeTab as (typeof SETTINGS_TABS)[number])
    const next = SETTINGS_TABS.indexOf(value as (typeof SETTINGS_TABS)[number])
    setDirection(next >= prev ? "forward" : "backward")
    setActiveTab(value)
  }

  const panelAnim = cn(
    "animate-in fade-in duration-200 overflow-x-clip flex flex-col gap-5",
    direction === "forward" ? "slide-in-from-right-4" : "slide-in-from-left-4",
  )

  // Account form
  const [accName, setAccName] = useState(user.name)
  const [accEmail, setAccEmail] = useState(user.email)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [savingAccount, setSavingAccount] = useState(false)

  const [savingVisibility, setSavingVisibility] = useState(false)

  useEffect(() => {
    let cancelled = false
    getProfile()
      .then((p) => { if (!cancelled) setProfile(p) })
      .catch(() => { if (!cancelled) setProfile(null) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  async function patchProfile(patch: Parameters<typeof updateProfile>[0], onDone?: () => void) {
    try {
      const next = await updateProfile(patch)
      setProfile(next)
      onDone?.()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save"
      toastManager.add({ type: "error", title: "Save failed", description: message })
    }
  }

  async function handleSaveAccount() {
    if (savingAccount) return
    const patch: Parameters<typeof updateAccount>[0] = {}
    if (accName.trim() && accName.trim() !== user.name) patch.name = accName.trim()
    if (accEmail.trim() && accEmail.trim() !== user.email) patch.email = accEmail.trim()
    if (newPassword) patch.newPassword = newPassword
    if ((patch.email || patch.newPassword) && !currentPassword) {
      toastManager.add({ type: "error", title: "Current password required", description: "Enter your current password to change email or password." })
      return
    }
    if (Object.keys(patch).length === 0) {
      toastManager.add({ type: "info", title: "Nothing to update", description: "Make a change first." })
      return
    }
    if (patch.email || patch.newPassword) patch.currentPassword = currentPassword
    setSavingAccount(true)
    try {
      await updateAccount(patch)
      toastManager.add({ type: "success", title: "Account updated", description: "Your changes were saved." })
      setCurrentPassword("")
      setNewPassword("")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update account"
      toastManager.add({ type: "error", title: "Update failed", description: message })
    } finally {
      setSavingAccount(false)
    }
  }

  async function handleVisibility(value: ProfileVisibility) {
    setSavingVisibility(true)
    await patchProfile({ visibility: value }, () =>
      toastManager.add({ type: "success", title: "Privacy updated", description: `Profile is now ${value}.` }),
    )
    setSavingVisibility(false)
  }

  function handleNotification(key: keyof NotificationPrefs, value: boolean) {
    if (!profile) return
    const nextPrefs = { ...profile.notificationPrefs, [key]: value }
    // optimistic
    setProfile({ ...profile, notificationPrefs: nextPrefs })
    void patchProfile({ notificationPrefs: nextPrefs })
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Spinner className="size-6" />
      </div>
    )
  }

  const name = profile?.displayName || user.name || "Creator"

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 p-4 sm:p-6">
      <h1 className="font-heading text-2xl font-semibold">Settings</h1>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex flex-col gap-5">
        <div className="sticky top-(--header-height) z-20 border-b border-border bg-background">
          <TabsList variant="underline">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>
        </div>

        {/* Account — profile card + login details */}
        <TabsContent value="account" className={panelAnim}>
          <Panel title="Profile" description="Your public creator profile.">
            <div className="flex items-center gap-3">
              <Avatar className="size-12 border border-border">
                {profile?.avatarUrl ? <AvatarImage src={profile.avatarUrl} alt={name} /> : null}
                <AvatarFallback className="bg-secondary text-secondary-foreground">{initialsOf(name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">{name}</p>
                {profile?.username ? <p className="truncate text-sm text-muted-foreground">@{profile.username}</p> : null}
              </div>
              <Button
                variant="outline"
                className="cursor-pointer gap-1.5"
                disabled={!profile}
                onClick={() => setEditOpen(true)}
              >
                <HugeiconsIcon icon={PencilEdit01Icon} strokeWidth={2} className="size-4" />
                Edit profile
              </Button>
            </div>
          </Panel>

          <Panel title="Login details" description="Manage your login details. Email and password changes require your current password.">
            <div className="flex flex-col gap-4">
              <Field>
                <FieldLabel htmlFor="acc-name">Name</FieldLabel>
                <Input id="acc-name" value={accName} onChange={(e) => setAccName(e.target.value)} maxLength={100} />
              </Field>
              <Field>
                <FieldLabel htmlFor="acc-email">Email</FieldLabel>
                <Input id="acc-email" type="email" value={accEmail} onChange={(e) => setAccEmail(e.target.value)} />
              </Field>
              <Separator />
              <Field>
                <FieldLabel htmlFor="acc-new-password">New password</FieldLabel>
                <Input id="acc-new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Leave blank to keep current" autoComplete="new-password" />
              </Field>
              <Field>
                <FieldLabel htmlFor="acc-current-password">Current password</FieldLabel>
                <Input id="acc-current-password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Required to change email or password" autoComplete="current-password" />
              </Field>
              <div className="flex justify-end">
                <Button className="cursor-pointer" onClick={handleSaveAccount} disabled={savingAccount}>
                  {savingAccount ? <Spinner className="size-4" /> : null}
                  {savingAccount ? "Saving…" : "Save account"}
                </Button>
              </div>
            </div>
          </Panel>
        </TabsContent>

        {/* Privacy */}
        <TabsContent value="privacy" className={panelAnim}>
          <Panel title="Privacy" description="Control who can see your profile.">
            <Field>
              <FieldLabel>Profile visibility</FieldLabel>
              <Select
                value={profile?.visibility ?? "public"}
                onValueChange={(v) => v !== null && handleVisibility(v as ProfileVisibility)}
                disabled={!profile || savingVisibility}
              >
                <SelectTrigger className="cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  <SelectItem value="public">Public — anyone can view</SelectItem>
                  <SelectItem value="private">Private — only you</SelectItem>
                </SelectPopup>
              </Select>
            </Field>
          </Panel>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className={panelAnim}>
          <Panel title="Notifications" description="Choose what we email you about.">
            <div className="-my-2 divide-y divide-border">
              {NOTIFICATION_ROWS.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{row.label}</p>
                    <p className="text-sm text-muted-foreground">{row.description}</p>
                  </div>
                  <Switch
                    checked={profile?.notificationPrefs[row.key] ?? false}
                    onCheckedChange={(checked) => handleNotification(row.key, checked)}
                    disabled={!profile}
                  />
                </div>
              ))}
            </div>
          </Panel>
        </TabsContent>

        {/* Billing */}
        <TabsContent value="billing" className={panelAnim}>
          <Panel title="Billing" description="Your plan and payment details.">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Free plan</p>
                <p className="text-sm text-muted-foreground">You're on the free plan.</p>
              </div>
              <Button variant="outline" disabled>
                Manage billing
              </Button>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>

      {profile ? (
        <EditProfileSheet open={editOpen} onOpenChange={setEditOpen} profile={profile} onSaved={setProfile} />
      ) : null}
    </div>
  )
}
