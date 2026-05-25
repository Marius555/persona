import type { FieldErrors, FieldValues, Resolver } from "react-hook-form"
import type { ZodIssue, ZodTypeAny } from "zod"

type PathSegment = string | number

function setNested(target: Record<string, unknown>, path: PathSegment[], value: unknown) {
  let cursor: Record<string, unknown> = target
  for (let i = 0; i < path.length - 1; i++) {
    const key = String(path[i])
    const nextIsIndex = typeof path[i + 1] === "number"
    const existing = cursor[key]
    if (existing === undefined || existing === null) {
      cursor[key] = nextIsIndex ? [] : {}
    }
    cursor = cursor[key] as Record<string, unknown>
  }
  cursor[String(path[path.length - 1])] = value
}

export function makeZodResolver<TValues extends FieldValues>(
  schema: ZodTypeAny,
): Resolver<TValues> {
  return (values) => {
    const result = schema.safeParse(values)

    if (result.success) {
      return { values: result.data as TValues, errors: {} as Record<string, never> }
    }

    const errors = {} as FieldErrors<TValues>
    const issues = result.error.issues as ZodIssue[]

    for (const issue of issues) {
      const fieldError = {
        type: issue.code || "validation",
        message: issue.message,
      }

      if (issue.path.length === 0) {
        const root = (errors as Record<string, unknown>).root as
          | Record<string, unknown>
          | undefined
        ;(errors as Record<string, unknown>).root = {
          ...(root ?? {}),
          [issue.code || "validation"]: fieldError,
        }
        continue
      }

      setNested(
        errors as unknown as Record<string, unknown>,
        issue.path as PathSegment[],
        fieldError,
      )
    }

    return { values: {} as Record<string, never>, errors }
  }
}
