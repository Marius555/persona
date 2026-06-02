const AUDIENCE_LABELS: Record<string, string> = {
  nano: "Nano",
  micro: "Micro",
  mid: "Mid-tier",
  macro: "Macro",
  mega: "Mega",
}

export function initialsOf(name: string): string {
  const trimmed = name?.trim()
  if (!trimmed) return "U"
  return trimmed
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

/** Title-cases a stored slug value such as a niche or platform. */
export function prettyLabel(value: string): string {
  if (!value) return ""
  return value
    .split(/[_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

export function audienceLabel(value: string): string {
  return AUDIENCE_LABELS[value] ?? prettyLabel(value)
}
