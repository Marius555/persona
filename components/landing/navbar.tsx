"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link"
import { UserTypeSelector } from "@/components/user-type-selector"


const NAV_LINKS = ["Creators", "Companies", "Games", "Pricing"];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/85 backdrop-blur-md border-b border-border"
          : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <span className="font-[family-name:var(--font-heading)] text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent select-none">
          Mascon
        </span>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-foreground/60 hover:text-foreground transition-colors duration-150"
            >
              {link}
            </a>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="flex items-center gap-3" >
          <Button
            asChild
            variant="ghost"
            className="text-foreground/80 hover:text-foreground hover:bg-foreground/10"
          >
            <Link href="/login">Login</Link>
          </Button>
          <UserTypeSelector />
        </div>
      </nav>
    </header>
  );
}
