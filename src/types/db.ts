export interface ProfileRow {
  id: string
  name: string
  title: string
  bio: string
  education_institution: string
  education_degree: string
  resume_pdf_url: string | null
  photo_url: string | null
  about_bio: string | null
  institution_logo_url: string | null
  updated_at: string
}

export type SkillCategoryRow = 'hardware' | 'software' | 'tools'

export interface SkillRow {
  id: string
  category: SkillCategoryRow
  name: string
  order_index: number
  created_at: string
}

export type ContactLinkTypeRow = 'email' | 'linkedin' | 'github'

export interface ContactLinkRow {
  id: string
  type: ContactLinkTypeRow
  label: string
  url: string
  is_pending: boolean
  created_at: string
}

export type ProjectCategoryRow = 'hardware' | 'software' | 'hybrid'

export interface ProjectRow {
  id: string
  slug: string
  title: string
  category: ProjectCategoryRow
  summary: string
  hero_media_url: string | null
  hero_media_type: 'image' | 'video' | null
  problem: string
  action: string
  action_tech_stack: string[]
  solution: string
  award_title: string | null
  award_body: string | null
  og_image_url: string | null
  is_published: boolean
  order_index: number
  created_at: string
  updated_at: string
}

export interface ProjectSkillRow {
  project_id: string
  skill_id: string
}

export interface ProjectTagRow {
  id: string
  project_id: string
  tag: string
}

export interface ProjectMediaRow {
  id: string
  project_id: string
  media_url: string
  media_type: 'image' | 'video'
  alt_text: string
  order_index: number
}

export interface ProjectSectionRow {
  id: string
  project_id: string
  label: string
  body: string
  order_index: number
  created_at: string
}

export interface ProjectSectionMediaRow {
  id: string
  section_id: string
  media_url: string
  media_type: 'image' | 'video'
  alt_text: string
  order_index: number
}

export interface ProjectStatRow {
  id: string
  project_id: string
  label: string
  value: string
  unit: string | null
  order_index: number
}

export interface ExperienceRow {
  id: string
  organization: string
  role: string
  location: string
  logo_url: string | null
  start_date: string | null
  end_date: string | null
  responsibilities: string[]
  key_outcomes: string
  is_pending: boolean
  order_index: number
  created_at: string
}

export interface ExperienceSkillRow {
  experience_id: string
  skill_id: string
}

export interface AchievementRow {
  id: string
  title: string
  issuing_body: string
  date: string | null
  description: string
  linked_project_id: string | null
  order_index: number
  created_at: string
}
