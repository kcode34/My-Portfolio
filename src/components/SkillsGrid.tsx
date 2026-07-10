import type { Skill, SkillCategory } from '../types/profile'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'

const categoryLabels: Record<SkillCategory, string> = {
  hardware: 'Hardware',
  software: 'Software',
  tools: 'Tools',
}

const categoryOrder: SkillCategory[] = ['hardware', 'software', 'tools']

interface SkillsGridProps {
  skills: Skill[]
  education: { institution: string; degree: string }
}

export function SkillsGrid({ skills, education }: SkillsGridProps) {
  const grouped = categoryOrder
    .map((category) => ({
      category,
      items: skills.filter((skill) => skill.category === category),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <section id="about" className="mx-auto max-w-5xl px-6 py-16">
      <SectionHeader index="01" label="Background" title="About" />
      <StaggerReveal className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <StaggerItem className="rounded-xl border border-graphite/15 bg-canvas p-5 shadow-[4px_4px_0_rgba(19,27,46,0.05)]">
          <p className="mono text-xs uppercase tracking-wide text-graphite">
            Education
          </p>
          <p className="font-display mt-2 text-lg font-semibold text-ink">
            {education.degree}
          </p>
          <p className="text-sm text-graphite">{education.institution}</p>
        </StaggerItem>
        <div className="grid gap-4 sm:grid-cols-3">
          {grouped.map((group) => (
            <StaggerItem
              key={group.category}
              className="rounded-xl border border-graphite/15 bg-canvas p-4 shadow-[3px_3px_0_rgba(19,27,46,0.05)]"
            >
              <p className="mono text-[11px] uppercase tracking-wide text-signal">
                {categoryLabels[group.category]}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((skill) => (
                  <li key={skill.name} className="text-sm text-ink">
                    {skill.name}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}
        </div>
      </StaggerReveal>
    </section>
  )
}
