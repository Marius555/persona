import { z } from "zod"

export const membershipSchema = z.object({
  name: z.string().min(1, "Name is required").max(80, "Keep name under 80 characters"),
  description: z.string().max(500, "Keep description under 500 characters").optional().default(""),
  price: z.number().nonnegative("Price must be 0 or more"),
  currency: z.string().length(3).optional().default("USD"),
  paymentType: z.enum(["subscription", "one_time"]).optional().default("subscription"),
  durationDays: z.number().int().min(1).max(36500).nullable().optional(),
  contentAccess: z.array(z.string()).optional().default([]),
  maxMembers: z.number().int().min(1).nullable().optional(),
  isActive: z.boolean().optional().default(true),
  color: z.string().max(20).optional().default("purple"),
  perksJson: z.string().optional().default("[]"),
  sortOrder: z.number().int().optional().default(0),
})

export type MembershipValues = z.infer<typeof membershipSchema>

export const updateMembershipSchema = z.object({
  name: z.string().min(1, "Name is required").max(80, "Keep name under 80 characters").optional(),
  description: z.string().max(500, "Keep description under 500 characters").optional(),
  price: z.number().nonnegative("Price must be 0 or more").optional(),
  currency: z.string().length(3).optional(),
  paymentType: z.enum(["subscription", "one_time"]).optional(),
  durationDays: z.number().int().min(1).max(36500).nullable().optional(),
  contentAccess: z.array(z.string()).optional(),
  maxMembers: z.number().int().min(1).nullable().optional(),
  isActive: z.boolean().optional(),
  color: z.string().max(20).optional(),
  perksJson: z.string().optional(),
  sortOrder: z.number().int().optional(),
})
export type UpdateMembershipValues = z.infer<typeof updateMembershipSchema>
