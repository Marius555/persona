"use client"

import {
  Layers01Icon,
  Location01Icon,
  Mail01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { InfluencerProfile } from "@/lib/profile/types"
import { SOCIAL_ICON_BY_ID } from "@/lib/profile/constants"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { prettyLabel } from "./utils"

function Panel({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-xs", className)}>
      <h3 className="mb-4 text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </div>
  )
}

function Row({
  icon,
  label,
  children,
}: {
  icon: typeof Mail01Icon
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="text-sm text-foreground">{children}</div>
      </div>
    </div>
  )
}

export function ProfileAbout({ profile }: { profile: InfluencerProfile }) {
  const location = [profile.location, profile.country].filter(Boolean).join(", ")
  const hasDetails = profile.niche || location
  const links = [
    ...profile.socialLinks.filter((l) => l.url.trim().length > 0),
    ...(profile.website.trim() ? [{ platform: "website", url: profile.website.trim() }] : []),
  ]
  const hasContact = links.length > 0 || profile.contactEmail.trim().length > 0

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title="Bio" className="md:col-span-2">
        {profile.bio ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{profile.bio}</p>
        ) : (
          <p className="text-sm text-muted-foreground">No bio yet. Add one in Edit profile.</p>
        )}
      </Panel>

      <Panel title="Details">
        {hasDetails ? (
          <div className="-my-2.5 divide-y divide-border">
            {profile.niche ? (
              <Row icon={Layers01Icon} label="Category">
                {prettyLabel(profile.niche)}
              </Row>
            ) : null}
            {location ? (
              <Row icon={Location01Icon} label="Location">
                {location}
              </Row>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Add your category and location in Edit profile.</p>
        )}
      </Panel>

      <Panel title="Links & contact">
        {hasContact ? (
          <div className="flex flex-col gap-3">
            {links.length > 0 ? (
              <div className="flex flex-col gap-2">
                {links.map((l) => (
                  <a
                    key={l.platform}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 text-sm transition-colors hover:bg-muted"
                  >
                    <HugeiconsIcon
                      icon={SOCIAL_ICON_BY_ID[l.platform] ?? SOCIAL_ICON_BY_ID.website}
                      strokeWidth={1.8}
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="shrink-0 font-medium text-foreground">{prettyLabel(l.platform)}</span>
                    <span className="ml-auto truncate text-muted-foreground">{l.url}</span>
                  </a>
                ))}
              </div>
            ) : null}
            {profile.contactEmail.trim() ? (
              <>
                {links.length > 0 ? <Separator /> : null}
                <Row icon={Mail01Icon} label="Contact">
                  <a href={`mailto:${profile.contactEmail}`} className="text-foreground hover:underline">
                    {profile.contactEmail}
                  </a>
                </Row>
              </>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Add your social links, website and contact email in Edit profile.</p>
        )}
      </Panel>
    </div>
  )
}
