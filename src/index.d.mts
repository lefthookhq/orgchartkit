export interface Staffing {
  readonly id: string
  readonly capacity: number
  readonly committed: number
}

export interface Preview {
  readonly id: string
  readonly before: number
  readonly after: number
  readonly overbooked: boolean
}

interface Profile {
  readonly id: string
  readonly name: string
  readonly role: string
  readonly managerId?: string | null
  readonly responsibility?: string
  readonly limit?: string
}

interface Unscheduled {
  readonly capacity?: never
  readonly committed?: never
}

export type Human = Profile & { readonly kind: 'human' } & (Staffing | Unscheduled)
export type Agent = Profile & Unscheduled & { readonly kind: 'agent', readonly managerId: string }
export type MemberInput = Human | Agent
export type Member = MemberInput & { readonly managerId: string | null }

export interface Directory {
  readonly id: string
  readonly members: readonly Member[]
  readonly roots: readonly Member[]
  get(memberId: string): Member
  reports(memberId: string): readonly Member[]
  ancestors(memberId: string): readonly Member[]
  escalate(memberId: string): (Member & Human) | null
  preview(memberId: string, proposedHours: number): Preview
}

export function createDirectory(input: {
  readonly id: string
  readonly members: readonly MemberInput[]
}): Directory

export function previewAssignment(
  team: readonly Staffing[], memberId: string, proposedHours: number
): Preview[]
