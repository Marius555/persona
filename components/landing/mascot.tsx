import { cn } from "@/lib/utils";

interface MascotProps {
  className?: string;
  size?: number;
}

export function Mascot({ className, size = 160 }: MascotProps) {
  const height = Math.round(size * 1.5);
  return (
    <div className={cn("animate-float drop-shadow-2xl select-none", className)}>
      <svg
        viewBox="0 0 200 300"
        width={size}
        height={height}
        aria-label="Mascon mascot"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Glow halo behind character */}
          <radialGradient id="halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c084fc" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
          </radialGradient>
          {/* Eye shine gradient */}
          <radialGradient id="eyeShine" cx="35%" cy="30%" r="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor="#e9d5ff" stopOpacity="0.3" />
          </radialGradient>
        </defs>

        {/* Halo glow */}
        <ellipse cx="100" cy="115" rx="78" ry="78" fill="url(#halo)" />

        {/* Hair tufts peeking above head */}
        <circle cx="80" cy="32" r="14" fill="#4c1d95" />
        <circle cx="100" cy="26" r="16" fill="#5b21b6" />
        <circle cx="120" cy="32" r="13" fill="#4c1d95" />

        {/* Head */}
        <circle cx="100" cy="108" r="82" fill="#c084fc" />

        {/* Left eye — white sclera */}
        <circle cx="76" cy="100" r="22" fill="url(#eyeShine)" />
        {/* Left iris */}
        <circle cx="76" cy="100" r="13" fill="#3b0764" />
        {/* Left pupil highlight */}
        <circle cx="81" cy="95" r="5" fill="#ffffff" />
        {/* Left sparkle star */}
        <path
          d="M 71,88 L 72.2,91.2 L 75,91.2 L 72.9,93.1 L 73.5,96.5 L 71,94.6 L 68.5,96.5 L 69.1,93.1 L 67,91.2 L 69.8,91.2 Z"
          fill="#fef9c3"
          opacity="0.9"
        />

        {/* Right eye — white sclera */}
        <circle cx="124" cy="100" r="22" fill="url(#eyeShine)" />
        {/* Right iris */}
        <circle cx="124" cy="100" r="13" fill="#3b0764" />
        {/* Right pupil highlight */}
        <circle cx="129" cy="95" r="5" fill="#ffffff" />
        {/* Right sparkle star */}
        <path
          d="M 119,88 L 120.2,91.2 L 123,91.2 L 120.9,93.1 L 121.5,96.5 L 119,94.6 L 116.5,96.5 L 117.1,93.1 L 115,91.2 L 117.8,91.2 Z"
          fill="#fef9c3"
          opacity="0.9"
        />

        {/* Rosy cheeks */}
        <ellipse cx="66" cy="122" rx="13" ry="8" fill="#f9a8d4" opacity="0.55" />
        <ellipse cx="134" cy="122" rx="13" ry="8" fill="#f9a8d4" opacity="0.55" />

        {/* Smile */}
        <path
          d="M 84,130 Q 100,144 116,130"
          stroke="#7c3aed"
          strokeWidth="2.8"
          fill="none"
          strokeLinecap="round"
        />

        {/* Tiny nose dot */}
        <circle cx="100" cy="118" r="3" fill="#a855f7" opacity="0.5" />

        {/* Body */}
        <rect x="72" y="182" width="56" height="48" rx="12" fill="#7c3aed" />

        {/* Left arm */}
        <rect
          x="52"
          y="186"
          width="24"
          height="16"
          rx="8"
          fill="#7c3aed"
          transform="rotate(-15 64 194)"
        />

        {/* Right arm */}
        <rect
          x="124"
          y="186"
          width="24"
          height="16"
          rx="8"
          fill="#7c3aed"
          transform="rotate(15 136 194)"
        />

        {/* Body shine highlight */}
        <rect x="80" y="188" width="20" height="8" rx="4" fill="#a855f7" opacity="0.4" />

        {/* Legs / feet stubs */}
        <rect x="78" y="224" width="18" height="20" rx="9" fill="#6d28d9" />
        <rect x="104" y="224" width="18" height="20" rx="9" fill="#6d28d9" />
      </svg>
    </div>
  );
}
