"use client"

import type React from "react"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/components/ui/drawer"

export interface ResponsiveSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  headerCenter?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function ResponsiveSheet({
  open,
  onOpenChange,
  title,
  description,
  headerCenter,
  footer,
  children,
  className,
}: ResponsiveSheetProps) {
  const isMobile = useIsMobile()

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerPopup
          showBar
          position="bottom"
          variant="default"
          className={cn("max-h-[92dvh]", className)}
        >
          <DrawerHeader>
            <div className="flex min-w-0 items-center gap-3">
              <DrawerTitle className="min-w-0 flex-1">{title}</DrawerTitle>
              {headerCenter && <div className="shrink-0">{headerCenter}</div>}
            </div>
            {description ? <DrawerDescription>{description}</DrawerDescription> : null}
          </DrawerHeader>
          <DrawerPanel>{children}</DrawerPanel>
          {footer ? (
            <DrawerFooter variant="default">
              <div className="flex w-full gap-3 [&_button]:h-12 [&_button]:flex-1 [&_button]:text-base">
                {footer}
              </div>
            </DrawerFooter>
          ) : null}
        </DrawerPopup>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup
        bottomStickOnMobile={false}
        showCloseButton
        className={cn("sm:max-w-md", className)}
      >
        <DialogHeader>
          <div className="flex min-w-0 items-center gap-3 pr-9">
            <DialogTitle className="min-w-0 flex-1">{title}</DialogTitle>
            {headerCenter && <div className="shrink-0">{headerCenter}</div>}
          </div>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <DialogPanel>{children}</DialogPanel>
        {footer ? <DialogFooter variant="default">{footer}</DialogFooter> : null}
      </DialogPopup>
    </Dialog>
  )
}
