export type SkillCategory = 'hardware' | 'software' | 'tools'

export interface Skill {
  category: SkillCategory
  name: string
}

export type ContactLinkType = 'email' | 'linkedin' | 'github'

export interface ContactLink {
  type: ContactLinkType
  label: string
  url: string
  isPending: boolean
}

export interface ProfileData {
  name: string
  title: string
  bio: string
  educationInstitution: string
  educationDegree: string
  resumeUrl?: string
  photoUrl?: string
  skills: Skill[]
  contactLinks: ContactLink[]
}
