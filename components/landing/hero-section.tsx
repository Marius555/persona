import { InfluencerBubble } from "./influencer-bubble";
import { Mascot } from "./mascot";
import { ChatBox } from "./chat-box";

// ─── Decorative background SVGs ──────────────────────────────────────────────

function SpinWheelBg() {
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI * 2) / 8;
    const x2 = 160 + Math.cos(angle) * 155;
    const y2 = 160 + Math.sin(angle) * 155;
    return <line key={i} x1="160" y1="160" x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.5" />;
  });
  return (
    <svg viewBox="0 0 320 320" width="320" height="320" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-foreground">
      <circle cx="160" cy="160" r="155" stroke="currentColor" strokeWidth="2" />
      {spokes}
      <circle cx="160" cy="160" r="18" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2" />
      <polygon points="160,0 150,22 170,22" fill="currentColor" fillOpacity="0.5" />
    </svg>
  );
}

function LootBoxBg() {
  return (
    <svg viewBox="0 0 200 200" width="200" height="200" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-foreground">
      <rect x="10" y="60" width="180" height="130" rx="8" stroke="currentColor" strokeWidth="2" />
      <rect x="2" y="38" width="196" height="32" rx="8" stroke="currentColor" strokeWidth="2" />
      <line x1="100" y1="38" x2="100" y2="190" stroke="currentColor" strokeWidth="2" />
      <line x1="10" y1="54" x2="190" y2="54" stroke="currentColor" strokeWidth="2" />
      <path d="M100,90 L104,103 L118,103 L107,111 L111,124 L100,116 L89,124 L93,111 L82,103 L96,103 Z"
        stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    </svg>
  );
}

function SparkleStar({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="text-foreground">
      <path d="M12 2 L13.5 9 L20 12 L13.5 15 L12 22 L10.5 15 L4 12 L10.5 9 Z" />
    </svg>
  );
}

const SPARKLES = [
  { top: "20%", left: "7%",   size: 13, opacity: 0.07 },
  { top: "50%", left: "4%",   size: 9,  opacity: 0.05 },
  { top: "75%", left: "10%",  size: 15, opacity: 0.07 },
  { top: "25%", right: "7%",  size: 11, opacity: 0.06 },
  { top: "60%", right: "5%",  size: 17, opacity: 0.08 },
] as const;

// ─── Hero Section ─────────────────────────────────────────────────────────────

export function HeroSection() {
  return (
    <section className="relative h-screen flex flex-col bg-gradient-to-b from-card to-background">

      {/* Background decorations — own overflow-hidden so they never clip the content */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-16 -top-16 opacity-[0.05]">
          <SpinWheelBg />
        </div>
        <div className="absolute -bottom-10 -left-10 opacity-[0.07]">
          <LootBoxBg />
        </div>
        {SPARKLES.map((s, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              top: "top" in s ? s.top : undefined,
              left: "left" in s ? s.left : undefined,
              right: "right" in s ? s.right : undefined,
              opacity: s.opacity,
            }}
          >
            <SparkleStar size={s.size} />
          </div>
        ))}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: "600px",
            height: "600px",
            background: "radial-gradient(ellipse at center, oklch(0.55 0.18 295 / 0.06) 0%, transparent 65%)",
          }}
        />
      </div>

      {/* Navbar spacer — pushes content below fixed navbar */}
      <div className="h-16 shrink-0" />

      {/* Content — fills remaining viewport height, items distributed evenly */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-evenly px-6 pb-8 w-full max-w-4xl mx-auto">

        {/* Title */}
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-[family-name:var(--font-heading)] text-5xl font-bold leading-[1.05] tracking-tight text-foreground">
            Meet{" "}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Mascon
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Promote creators. Engage audiences. Win prizes.
          </p>
        </div>

        {/* Influencer bubbles — one row */}
        <div className="flex items-center justify-center gap-6">
          <InfluencerBubble name="Zara Kim" imgIndex={12} ring="pink-purple" />
          <InfluencerBubble name="Alex Chu" imgIndex={33} ring="orange-pink" />
          <InfluencerBubble name="Maya R."  imgIndex={7}  ring="cyan-blue" />
          <InfluencerBubble name="Luis V."  imgIndex={44} ring="green-teal" />
          <InfluencerBubble name="Priya S." imgIndex={22} ring="yellow-orange" />
        </div>

        {/* Mascot */}
        <Mascot size={100} />

        {/* Chat prompt */}
        <ChatBox />
      </div>
    </section>
  );
}
