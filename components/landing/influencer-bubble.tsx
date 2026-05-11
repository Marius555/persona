import { cn } from "@/lib/utils";

const RING_VARIANTS = {
  "pink-purple":   "from-pink-500 via-purple-600 to-indigo-500",
  "orange-pink":   "from-orange-500 to-pink-500",
  "cyan-blue":     "from-cyan-400 to-blue-600",
  "green-teal":    "from-green-400 to-teal-500",
  "yellow-orange": "from-yellow-400 to-orange-500",
} as const;

type RingVariant = keyof typeof RING_VARIANTS;

interface InfluencerBubbleProps {
  name: string;
  imgIndex: number;
  ring: RingVariant;
  className?: string;
}

export function InfluencerBubble({ name, imgIndex, ring, className }: InfluencerBubbleProps) {
  return (
    <div className={cn("flex flex-col items-center gap-2 cursor-pointer group", className)}>
      <div
        className={cn(
          "rounded-full p-[2.5px] bg-gradient-to-br transition-transform duration-200 group-hover:scale-105",
          RING_VARIANTS[ring]
        )}
      >
        <div className="rounded-full bg-background p-[1.5px]">
          <img
            src={`https://i.pravatar.cc/80?img=${imgIndex}`}
            alt={name}
            className="size-[48px] rounded-full object-cover"
          />
        </div>
      </div>
      <span className="text-[10px] text-muted-foreground font-medium">{name}</span>
    </div>
  );
}
