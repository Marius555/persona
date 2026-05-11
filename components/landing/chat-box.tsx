"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HugeiconsIcon } from "@hugeicons/react";
import { Navigation03Icon } from "@hugeicons/core-free-icons";

export function ChatBox() {
  const [input, setInput] = useState("");

  function handleSend() {
    if (!input.trim()) return;
    setInput("");
  }

  return (
    <div className="mx-auto w-full max-w-[600px]">
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-3.5 shadow-xl">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask Mascon anything..."
          className="flex-1 border-0 bg-transparent text-foreground placeholder:text-muted-foreground focus-visible:ring-0 shadow-none"
        />
        <Button
          size="icon"
          onClick={handleSend}
          className="shrink-0 size-8 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 border-0 hover:opacity-90 text-white"
        >
          <HugeiconsIcon icon={Navigation03Icon} size={15} />
        </Button>
      </div>
    </div>
  );
}
