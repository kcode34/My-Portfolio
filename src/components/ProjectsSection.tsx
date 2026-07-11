import type { ProjectDetailData } from '../types/project'
import { ProjectCard } from './ProjectCard'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'

export function ProjectsSection({ projects }: { projects: ProjectDetailData[] }) {
  return (
    <section id="projects" className="border-t border-graphite/15 bg-ink/[0.02] px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeader index="03" label="Selected Work" title="Projects" />
        <StaggerReveal className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {projects.map((project, index) => (
            <StaggerItem key={project.slug}>
              <ProjectCard project={project} index={index} />
            </StaggerItem>
          ))}
        </StaggerReveal>
      </div>
    </section>
  )
}
