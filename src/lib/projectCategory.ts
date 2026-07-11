import type { ProjectCategory } from '../types/project'

export const projectCategories: ProjectCategory[] = ['hardware', 'software', 'hybrid']

export const projectCategoryLabels: Record<ProjectCategory, string> = {
  hardware: 'Hardware',
  software: 'Software',
  hybrid: 'Hybrid',
}

export const projectCategoryDescriptions: Record<ProjectCategory, string> = {
  hardware: 'Mechanical/electrical work is the focus — enclosures, circuits, actuation.',
  software: 'Code is the focus — algorithms, apps, firmware logic with minimal new hardware.',
  hybrid: 'Genuinely both — real hardware work paired with real software/firmware work.',
}

export const projectCategoryColors: Record<
  ProjectCategory,
  { text: string; border: string; bg: string }
> = {
  hardware: { text: 'text-amber', border: 'border-amber/40', bg: 'bg-amber/10' },
  software: { text: 'text-signal', border: 'border-signal/40', bg: 'bg-signal/10' },
  hybrid: { text: 'text-plane', border: 'border-plane/40', bg: 'bg-plane/10' },
}
