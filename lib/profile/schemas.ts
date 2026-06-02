import { z } from "zod"

// Update-only schema. Every field optional, NO `.default()` — a default-bearing
// field would overwrite stored values on a partial PATCH (see CLAUDE.md Zod pitfall).
export const profileUpdateSchema = z.object({
  displayName: z.string().min(1, "Name is required").max(100, "Keep names under 100 characters").optional(),
  username: z.string().max(50, "Keep usernames under 50 characters").optional(),
  tagline: z.string().max(120, "Keep your tagline under 120 characters").optional(),
  bio: z.string().max(500, "Keep your bio under 500 characters").optional(),
  niche: z.string().max(50).optional(),
  audienceSize: z.string().max(20).optional(),
  country: z.string().max(100).optional(),
  location: z.string().max(120).optional(),
  website: z.string().max(300).optional(),
  contactEmail: z.string().max(320).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  avatarId: z.string().max(64).optional(),
  coverId: z.string().max(64).optional(),
  socialLinks: z
    .array(
      z.object({
        platform: z.string().max(40),
        url: z.string().max(300),
      }),
    )
    .optional(),
  notificationPrefs: z
    .object({
      emailUpdates: z.boolean().optional(),
      newFollowers: z.boolean().optional(),
      productNews: z.boolean().optional(),
    })
    .optional(),
})

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>

// Account-level changes go through the Appwrite Account API (session client),
// not the database. Email/password changes require the current password.
export const accountUpdateSchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    email: z.string().email("Enter a valid email").optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, "Use at least 8 characters").optional(),
  })
  .refine((v) => !(v.email || v.newPassword) || (v.currentPassword && v.currentPassword.length > 0), {
    message: "Current password is required to change email or password",
    path: ["currentPassword"],
  })

export type AccountUpdateValues = z.infer<typeof accountUpdateSchema>
