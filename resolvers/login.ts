import { z } from "zod"
import type { FieldErrors, Resolver } from "react-hook-form"

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const loginResolver: Resolver<LoginFormValues> = (values) => {
  const result = loginSchema.safeParse(values)

  if (result.success) {
    return {
      values: result.data,
      errors: {} as Record<string, never>,
    }
  }

  const flat = result.error.flatten().fieldErrors
  const errors: FieldErrors<LoginFormValues> = {}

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
