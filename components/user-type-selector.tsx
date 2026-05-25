"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useIsMobile } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogPopup,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerTrigger,
  DrawerPopup,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  UserStar01Icon,
  Building02Icon,
  User02Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons"

// ─── Data ──────────────────────────────────────────────────────────────────────

const USER_TYPES = [
  {
    id: "influencer" as const,
    label: "Creator / Influencer",
    description: "Content creators & social media personalities",
    icon: UserStar01Icon,
  },
  {
    id: "company" as const,
    label: "Brand / Company",
    description: "Brands looking to collaborate with creators",
    icon: Building02Icon,
  },
  {
    id: "user" as const,
    label: "Just Browsing",
    description: "Explore the platform as a regular user",
    icon: User02Icon,
  },
] as const

// ─── Cards ─────────────────────────────────────────────────────────────────────

function OptionCards({ onSelect }: { onSelect: (type: string) => void }) {
  return (
    <div className="flex flex-col gap-2.5 px-5 pb-6">
      {USER_TYPES.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onSelect(t.id)}
          className="flex w-full cursor-pointer items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-4 text-left transition-colors duration-100 active:bg-zinc-800"
        >
          <HugeiconsIcon
            icon={t.icon}
            className="size-5 shrink-0 text-zinc-400"
            strokeWidth={1.5}
          />
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-semibold leading-tight text-white">
              {t.label}
            </div>
            <div className="mt-0.5 text-[13px] text-zinc-500">{t.description}</div>
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            className="size-4 shrink-0 text-zinc-600"
            strokeWidth={2}
          />
        </button>
      ))}
    </div>
  )
}

// ─── Header ────────────────────────────────────────────────────────────────────

function ModalHeader({
  Title,
  Description,
}: {
  Title: React.ElementType
  Description: React.ElementType
}) {
  return (
    <>
      <div className="h-[2px] bg-gradient-to-r from-purple-500 via-pink-400 to-purple-500" />
      <div className="px-5 pt-6 pb-5">
        <Title className="text-xl font-bold leading-tight text-white">
          Join Mascon
        </Title>
        <Description className="mt-1.5 text-sm text-zinc-500">
          Choose how you&apos;d like to use the platform
        </Description>
      </div>
    </>
  )
}

// ─── Trigger ───────────────────────────────────────────────────────────────────

function TriggerLabel() {
  return (
    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text font-semibold text-transparent">
      Sign Up
    </span>
  )
}

// ─── Main export ───────────────────────────────────────────────────────────────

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
        <DrawerPopup showBar className="dark bg-zinc-950 p-0">
          <ModalHeader Title={DrawerTitle} Description={DrawerDescription} />
          <OptionCards onSelect={handleSelect} />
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
      <DialogPopup
        showCloseButton
        bottomStickOnMobile={false}
        className="dark sm:max-w-[380px] bg-zinc-950 p-0 overflow-hidden"
      >
        <ModalHeader Title={DialogTitle} Description={DialogDescription} />
        <OptionCards onSelect={handleSelect} />
      </DialogPopup>
    </Dialog>
  )
}
