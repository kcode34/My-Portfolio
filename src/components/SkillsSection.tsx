import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SkillCategory, SkillWithProjects } from '../types/profile'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'
import { Modal } from './Modal'

const categoryLabels: Record<SkillCategory, string> = {
  hardware: 'Hardware',
  software: 'Software',
  tools: 'Tools',
}

const categoryOrder: SkillCategory[] = ['hardware', 'software', 'tools']

export function SkillsSection({ skills }: { skills: SkillWithProjects[] }) {
  const [activeSkill, setActiveSkill] = useState<SkillWithProjects | null>(null)

  const grouped = categoryOrder
    .map((category) => ({ category, items: skills.filter((skill) => skill.category === category) }))
    .filter((group) => group.items.length > 0)

  if (skills.length === 0) return null

  return (
    <section id="skills" className="border-t border-graphite/15 px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeader index="02" label="Toolkit" title="Skills" />
        <StaggerReveal className="grid gap-4 sm:grid-cols-3">
          {grouped.map((group) => (
            <StaggerItem
              key={group.category}
              className="rounded-xl border border-graphite/15 bg-canvas p-4 shadow-[3px_3px_0_rgba(19,27,46,0.05)]"
            >
              <p className="mono text-[11px] uppercase tracking-wide text-signal">
                {categoryLabels[group.category]}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {group.items.map((skill) => {
                  const hasProjects = skill.projects.length > 0
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => hasProjects && setActiveSkill(skill)}
                      aria-haspopup={hasProjects ? 'dialog' : undefined}
                      className={
                        hasProjects
                          ? 'mono rounded border border-plane/40 px-2 py-1 text-xs text-ink outline-none transition-colors hover:border-plane hover:bg-plane/10 focus-visible:ring-2 focus-visible:ring-plane'
                          : 'mono cursor-default rounded border border-graphite/20 px-2 py-1 text-xs text-graphite'
                      }
                    >
                      {skill.name}
                      {hasProjects && (
                        <span className="ml-1 text-plane" aria-hidden="true">
                          ●
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </StaggerItem>
          ))}
        </StaggerReveal>
      </div>

      <Modal
        open={!!activeSkill}
        onClose={() => setActiveSkill(null)}
        title={activeSkill?.name ?? ''}
      >
        <p className="mono mt-3 text-xs uppercase tracking-wide text-graphite">
          Learned building
        </p>
        <ul className="mt-2 space-y-2">
          {activeSkill?.projects.map((project) => (
            <li key={project.slug}>
              <Link
                to={`/projects/${project.slug}`}
                onClick={() => setActiveSkill(null)}
                className="mono flex items-center justify-between rounded-lg border border-graphite/20 px-3 py-2 text-sm text-ink outline-none transition-colors hover:border-plane hover:bg-plane/5 focus-visible:ring-2 focus-visible:ring-plane"
              >
                {project.title}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Modal>
    </section>
  )
}
