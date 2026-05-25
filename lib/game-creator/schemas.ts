import { z } from "zod"
import {
  CONTENT_TIERS,
  CONTENT_TYPES,
  GAME_TYPES,
  ODDS_MAX,
  ODDS_MIN,
  ODDS_TOTAL,
  SEGMENT_MAX,
  SEGMENT_MIN,
  SLOT_MAX,
  SLOT_MIN,
} from "./constants"

export const collectionSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Keep titles under 100 characters"),
  tier: z.enum(CONTENT_TIERS),
})

export type CollectionValues = z.infer<typeof collectionSchema>

export const contentItemSchema = z
  .object({
    type: z.enum(CONTENT_TYPES),
    title: z.string().min(1, "Title is required").max(80, "Keep titles under 80 characters"),
    description: z.string().max(500, "Keep descriptions under 500 characters").optional().default(""),
    fileId: z.string().optional(),
    previewUrl: z.string().url().optional(),
    discountCode: z.string().max(40).optional(),
    discountPercent: z.number().int().min(1).max(100).optional(),
    membershipTier: z.string().max(60).optional(),
    membershipDurationDays: z.number().int().min(1).max(3650).optional(),
    eventDate: z.string().optional(),
    eventLocation: z.string().max(120).optional(),
    isPaid: z.boolean().default(false),
    price: z.number().nonnegative().optional(),
    tier: z.enum(CONTENT_TIERS).default("free"),
    collectionId: z.string().min(1, "Select a collection"),
  })
  .refine((v) => !v.isPaid || (v.price !== undefined && v.price > 0), {
    message: "Paid content needs a price",
    path: ["price"],
  })
  .refine((v) => !(v.type === "photo" || v.type === "video") || !!v.fileId, {
    message: "Upload a file for photo or video content",
    path: ["fileId"],
  })
  .refine((v) => v.type !== "discount" || (v.discountPercent !== undefined && v.discountPercent >= 1), {
    message: "Set a discount percent",
    path: ["discountPercent"],
  })
  .refine((v) => v.type !== "membership" || !!v.membershipTier?.trim(), {
    message: "Set a membership tier",
    path: ["membershipTier"],
  })
  .refine((v) => v.type !== "event" || !!v.eventDate, {
    message: "Pick an event date",
    path: ["eventDate"],
  })

export type ContentItemValues = z.infer<typeof contentItemSchema>
export type ContentItem = ContentItemValues & { id: string }

const slotSchema = z.object({
  contentItemId: z.string(),
  oddsPercent: z
    .number({ message: "Set the odds" })
    .int("Use whole numbers")
    .min(ODDS_MIN, `Min ${ODDS_MIN}%`)
    .max(ODDS_MAX, `Max ${ODDS_MAX}%`),
})

export type GameSlot = z.infer<typeof slotSchema>

export const lootBoxGameSchema = z
  .object({
    type: z.literal("loot-box"),
    slotCount: z.number().int().min(SLOT_MIN).max(SLOT_MAX),
    slots: z.array(slotSchema).min(SLOT_MIN).max(SLOT_MAX),
  })
  .superRefine((g, ctx) => {
    if (g.slots.length !== g.slotCount) {
      ctx.addIssue({
        code: "custom",
        message: "Slot count does not match number of slots",
        path: ["slots"],
      })
    }
    const total = g.slots.reduce((s, x) => s + (x.oddsPercent || 0), 0)
    if (total !== ODDS_TOTAL) {
      ctx.addIssue({
        code: "custom",
        message: `Odds must total ${ODDS_TOTAL} (currently ${total})`,
        path: ["slots"],
      })
    }
    const filled = g.slots.filter((s) => s.contentItemId.trim().length > 0).length
    if (filled < 1) {
      ctx.addIssue({
        code: "custom",
        message: "At least one slot must have a prize",
        path: ["slots"],
      })
    }
  })

export const spinWheelGameSchema = z
  .object({
    type: z.literal("spin-wheel"),
    segmentCount: z.number().int().min(SEGMENT_MIN).max(SEGMENT_MAX),
    segments: z.array(slotSchema).min(SEGMENT_MIN).max(SEGMENT_MAX),
  })
  .superRefine((g, ctx) => {
    if (g.segments.length !== g.segmentCount) {
      ctx.addIssue({
        code: "custom",
        message: "Segment count does not match number of segments",
        path: ["segments"],
      })
    }
    const total = g.segments.reduce((s, x) => s + (x.oddsPercent || 0), 0)
    if (total !== ODDS_TOTAL) {
      ctx.addIssue({
        code: "custom",
        message: `Odds must total ${ODDS_TOTAL} (currently ${total})`,
        path: ["segments"],
      })
    }
    const filled = g.segments.filter((s) => s.contentItemId.trim().length > 0).length
    if (filled < 1) {
      ctx.addIssue({
        code: "custom",
        message: "At least one segment must have a prize",
        path: ["segments"],
      })
    }
  })

export const gameCreatorSchema = z.discriminatedUnion("type", [
  lootBoxGameSchema,
  spinWheelGameSchema,
])

export type LootBoxGame = z.infer<typeof lootBoxGameSchema>
export type SpinWheelGame = z.infer<typeof spinWheelGameSchema>
export type GameCreatorValues = z.infer<typeof gameCreatorSchema>

export const gameTypeEnum = z.enum(GAME_TYPES)
