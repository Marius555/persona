"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useIsMobile } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogPanel,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerTrigger,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerPanel,
} from "@/components/ui/drawer"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  UserStar01Icon,
  Building02Icon,
  User02Icon,
} from "@hugeicons/core-free-icons"

const USER_TYPES = [
  {
    id: "influencer",
    label: "Creator / Influencer",
    description: "Content creators & social media personalities",
    icon: UserStar01Icon,
  },
  {
    id: "company",
    label: "Brand / Company",
    description: "Brands looking to collaborate with creators",
    icon: Building02Icon,
  },
  {
    id: "user",
    label: "Just Browsing",
    description: "Explore the platform as a regular user",
    icon: User02Icon,
  },
] as const

function ChevronRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

function TypeCards({ onSelect }: { onSelect: (type: string) => void }) {
  return (
    <div className="overflow-hidden rounded-xl border divide-y">
      {USER_TYPES.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onSelect(t.id)}
          className="group flex w-full cursor-pointer items-center gap-3.5 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-muted/50"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted transition-colors group-hover:bg-muted/70">
            <HugeiconsIcon
              icon={t.icon}
              className="size-4.5 text-foreground/60 transition-colors group-hover:text-foreground/90"
              strokeWidth={1.5}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{t.label}</div>
            <div className="mt-0.5 text-xs text-muted-foreground leading-snug">
              {t.description}
            </div>
          </div>
          <span className="shrink-0 text-muted-foreground/30 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-muted-foreground/60">
            <ChevronRight />
          </span>
        </button>
      ))}
    </div>
  )
}

const TriggerLabel = () => (
  <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text font-semibold text-transparent">
    Sign Up
  </span>
)

export function UserTypeSelector() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const isMobile = useIsMobile()

  function handleSelect(type: string) {
    setOpen(false)
    router.push(`/signup?type=${type}`)
  }

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger
          render={<Button variant="ghost" className="hover:bg-foreground/10" />}
        >
          <TriggerLabel />
        </DrawerTrigger>
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>Join Mascon</DrawerTitle>
            <DrawerDescription>
              Choose how you&apos;d like to use the platform
            </DrawerDescription>
          </DrawerHeader>
          <DrawerPanel className="pb-6" scrollable={false}>
            <TypeCards onSelect={handleSelect} />
          </DrawerPanel>
        </DrawerPopup>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="ghost" className="hover:bg-foreground/10" />}
      >
        <TriggerLabel />
      </DialogTrigger>
      <DialogPopup showCloseButton bottomStickOnMobile={false} className="sm:max-w-[360px]">
        <DialogHeader className="pb-2">
          <DialogTitle>Join Mascon</DialogTitle>
          <DialogDescription>
            Choose how you&apos;d like to use the platform
          </DialogDescription>
        </DialogHeader>
        <DialogPanel className="pt-0 pb-5">
          <TypeCards onSelect={handleSelect} />
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  )
}
