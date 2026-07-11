import type { ExperienceEntry } from '../types/experience'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'

export function ExperienceTimeline({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <section id="experience" className="mx-auto max-w-5xl px-6 py-16">
      <SectionHeader index="04" label="Track Record" title="Experience" />
      <StaggerReveal as="ol" className="space-y-6 border-l border-graphite/20 pl-6">
        {entries.map((entry) => (
          <StaggerItem key={entry.organization} as="li" className="relative">
            <span
              className="absolute -left-[27px] top-1 h-2 w-2 rounded-full bg-plane"
              aria-hidden="true"
            />
            <p className="font-display text-lg font-semibold text-ink">
              {entry.role}
            </p>
            <p className="mono text-xs uppercase tracking-wide text-graphite">
              {entry.organization}
            </p>
            {entry.isPending ? (
              <p className="mt-2 text-sm text-graphite/70">Details pending.</p>
            ) : (
              <>
                {entry.responsibilities.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-graphite">
                    {entry.responsibilities.map((responsibility) => (
                      <li key={responsibility}>{responsibility}</li>
                    ))}
                  </ul>
                )}
                {entry.keyOutcomes && (
                  <p className="mt-2 text-sm text-ink">{entry.keyOutcomes}</p>
                )}
              </>
            )}
          </StaggerItem>
        ))}
      </StaggerReveal>
    </section>
  )
}
