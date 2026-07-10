export interface ProjectStat {
  label: string
  value: string
  unit?: string
}

export interface ProjectCardData {
  slug: string
  title: string
  summary: string
  tags: string[]
  heroImageUrl?: string
  heroAlt?: string
  stats?: ProjectStat[]
  awardTitle?: string
}
