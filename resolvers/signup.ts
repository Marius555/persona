import { z } from "zod"
import type { FieldErrors, Resolver } from "react-hook-form"

export const signupSchema = z
  .object({
    email: z.string().min(1, "Email is required").email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export type SignupFormValues = z.infer<typeof signupSchema>

export const signupResolver: Resolver<SignupFormValues> = (values) => {
  const result = signupSchema.safeParse(values)

  if (result.success) {
    return {
      values: result.data,
      errors: {} as Record<string, never>,
    }
  }

  const flat = result.error.flatten().fieldErrors
  const errors: FieldErrors<SignupFormValues> = {}

  for (const [key, messages] of Object.entries(flat)) {
    if (messages?.[0]) {
      ;(errors as Record<string, unknown>)[key] = {
        message: messages[0],
        type: "validation",
      }
    }
  }

  return { values: {} as Record<string, never>, errors }
}
