import { useMemo, useState } from 'react'
import type { ProjectCategory, ProjectDetailData } from '../types/project'
import { ProjectCard } from './ProjectCard'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'
import { projectCategories, projectCategoryLabels } from '../lib/projectCategory'

type FilterValue = 'all' | ProjectCategory

export function ProjectsSection({ projects }: { projects: ProjectDetailData[] }) {
  const [filter, setFilter] = useState<FilterValue>('all')

  const filtered = useMemo(
    () => (filter === 'all' ? projects : projects.filter((project) => project.category === filter)),
    [projects, filter],
  )

  const filters: FilterValue[] = ['all', ...projectCategories]

  return (
    <section id="projects" className="border-t border-graphite/15 bg-ink/[0.02] px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeader index="03" label="Selected Work" title="Projects" />

        <div className="mono mb-6 flex flex-wrap gap-2 text-xs">
          {filters.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-full border px-3 py-1 uppercase tracking-wide outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plane ${
                filter === value
                  ? 'border-ink bg-ink text-canvas'
                  : 'border-graphite/25 text-graphite hover:border-graphite/50 hover:text-ink'
              }`}
            >
              {value === 'all' ? 'All' : projectCategoryLabels[value]}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mono text-sm text-graphite">No projects in this category yet.</p>
        ) : (
          <StaggerReveal className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {filtered.map((project, index) => (
              <StaggerItem key={project.slug}>
                <ProjectCard project={project} index={index} />
              </StaggerItem>
            ))}
          </StaggerReveal>
        )}
      </div>
    </section>
  )
}
