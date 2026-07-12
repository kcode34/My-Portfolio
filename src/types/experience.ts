import type { Skill } from './profile'

export interface ExperienceEntry {
  organization: string
  role: string
  location?: string
  logoUrl?: string
  startDate?: string
  endDate?: string
  responsibilities: string[]
  keyOutcomes: string
  isPending: boolean
  skills: Skill[]
}
