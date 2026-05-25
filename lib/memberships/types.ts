export type PaymentType = "subscription" | "one_time"

export interface MembershipTier {
  id: string
  userId: string
  name: string
  description: string
  price: number
  currency: string
  paymentType: PaymentType
  durationDays: number | null
  contentAccess: string[]
  maxMembers: number | null
  isActive: boolean
  color: string
  perksJson: string
  sortOrder: number
  createdAt?: string
}

export type CreateMembershipValues = {
  name: string
  description?: string
  price: number
  currency?: string
  paymentType?: PaymentType
  durationDays?: number | null
  contentAccess?: string[]
  maxMembers?: number | null
  isActive?: boolean
  color?: string
  perksJson?: string
  sortOrder?: number
}

export type UpdateMembershipValues = Partial<CreateMembershipValues>
