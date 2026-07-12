import type { ExperienceEntry } from '../types/experience'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'

function formatMonthYear(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function formatDuration(startDate?: string, endDate?: string) {
  if (!startDate) return undefined
  return `${formatMonthYear(startDate)} – ${endDate ? formatMonthYear(endDate) : 'Present'}`
}

export function ExperienceTimeline({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <section id="experience" className="mx-auto max-w-5xl px-6 py-16">
      <SectionHeader index="04" label="Track Record" title="Experience" />
      <StaggerReveal className="space-y-4">
        {entries.map((entry) => {
          const duration = formatDuration(entry.startDate, entry.endDate)
          return (
            <StaggerItem
              key={entry.organization}
              className="rounded-xl border border-graphite/15 bg-canvas p-6 shadow-[4px_4px_0_rgba(19,27,46,0.05)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {entry.logoUrl && (
                    <img
                      src={entry.logoUrl}
                      alt={entry.organization}
                      className="h-12 w-12 flex-shrink-0 rounded-lg border border-graphite/15 bg-canvas object-contain p-1"
                    />
                  )}
                  <div>
                    <p className="font-display text-lg font-semibold text-ink">{entry.role}</p>
                    <p className="mono text-xs uppercase tracking-wide text-graphite">
                      {entry.organization}
                    </p>
                  </div>
                </div>
                {(duration || entry.location) && (
                  <div className="mono flex flex-col items-end gap-0.5 text-right text-xs text-graphite">
                    {duration && <span>{duration}</span>}
                    {entry.location && <span>{entry.location}</span>}
                  </div>
                )}
              </div>

              {entry.isPending ? (
                <p className="mt-3 text-sm text-graphite/70">Details pending.</p>
              ) : (
                <>
                  {entry.responsibilities.length > 0 && (
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-graphite">
                      {entry.responsibilities.map((responsibility) => (
                        <li key={responsibility}>{responsibility}</li>
                      ))}
                    </ul>
                  )}
                  {entry.keyOutcomes && <p className="mt-3 text-sm text-ink">{entry.keyOutcomes}</p>}
                  {entry.skills.length > 0 && (
                    <div className="mono mt-4 flex flex-wrap gap-2 text-xs">
                      {entry.skills.map((skill) => (
                        <span
                          key={skill.name}
                          className="rounded border border-plane/40 px-2 py-1 text-ink"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </StaggerItem>
          )
        })}
      </StaggerReveal>
    </section>
  )
}
