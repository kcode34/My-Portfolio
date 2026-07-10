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
  heroMediaType?: 'image' | 'video'
  stats?: ProjectStat[]
  awardTitle?: string
}

export interface GalleryItem {
  url: string
  type: 'image' | 'video'
  alt: string
}

export interface ProjectDetailData extends ProjectCardData {
  problem: string
  action: string
  actionTechStack: string[]
  solution: string
  awardBody?: string
  gallery: GalleryItem[]
}
