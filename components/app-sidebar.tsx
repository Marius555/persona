"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavSecondary } from "@/components/nav-secondary"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ChartRingIcon,
  CommandIcon,
  CropIcon,
  Crown02Icon,
  FolderLibraryIcon,
  GameController01Icon,
  MapsIcon,
  PieChartIcon,
  SentIcon,
  Settings05Icon,
} from "@hugeicons/core-free-icons"

const navSecondary = [
  {
    title: "Support",
    url: "#",
    icon: <HugeiconsIcon icon={ChartRingIcon} strokeWidth={2} />,
  },
  {
    title: "Feedback",
    url: "#",
    icon: <HugeiconsIcon icon={SentIcon} strokeWidth={2} />,
  },
]

const projects = [
  {
    name: "Design Engineering",
    url: "#",
    icon: <HugeiconsIcon icon={CropIcon} strokeWidth={2} />,
  },
  {
    name: "Sales & Marketing",
    url: "#",
    icon: <HugeiconsIcon icon={PieChartIcon} strokeWidth={2} />,
  },
  {
    name: "Travel",
    url: "#",
    icon: <HugeiconsIcon icon={MapsIcon} strokeWidth={2} />,
  },
]

export function AppSidebar({
  userId,
  ...props
}: React.ComponentProps<typeof Sidebar> & { userId: string }) {
  const navMain = [
    {
      title: "Games",
      url: `/auth/${userId}/dashboard`,
      icon: <HugeiconsIcon icon={GameController01Icon} strokeWidth={2} />,
    },
    {
      title: "Content",
      url: `/auth/${userId}/content`,
      icon: <HugeiconsIcon icon={FolderLibraryIcon} strokeWidth={2} />,
    },
    {
      title: "Memberships",
      url: `/auth/${userId}/memberships`,
      icon: <HugeiconsIcon icon={Crown02Icon} strokeWidth={2} />,
    },
    {
      title: "Settings",
      url: "#",
      icon: <HugeiconsIcon icon={Settings05Icon} strokeWidth={2} />,
      items: [
        { title: "General", url: "#" },
        { title: "Billing", url: "#" },
      ],
    },
  ]
  return (
    <Sidebar
      className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <a href="#" className="flex flex-row gap-3">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <HugeiconsIcon icon={CommandIcon} strokeWidth={2} className="size-4" />
                </div>
                <div className="grid flex-1 flex-row text-left text-sm leading-tight">
                  <span className="truncate font-medium">Acme Inc</span>
                  <span className="truncate text-xs">Enterprise</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavProjects projects={projects} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
    </Sidebar>
  )
}
