import { Link } from 'react-router-dom'
import type { Achievement } from '../types/achievement'
import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'

export function AchievementsList({ achievements }: { achievements: Achievement[] }) {
  return (
    <section id="achievements" className="border-t border-graphite/15 px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeader index="04" label="Recognition" title="Achievements" />
        <StaggerReveal as="ul" className="grid gap-4 sm:grid-cols-2">
          {achievements.map((achievement) => (
            <StaggerItem
              key={achievement.title}
              as="li"
              className="rounded-xl border border-amber/30 bg-amber/5 p-4 shadow-[3px_3px_0_rgba(19,27,46,0.05)]"
            >
              <p className="font-display font-semibold text-ink">
                {achievement.title}
              </p>
              <p className="mono text-xs text-graphite">
                {achievement.issuingBody}
              </p>
              <p className="mt-2 text-sm text-graphite">
                {achievement.description}
              </p>
              {achievement.linkedProjectSlug && (
                <Link
                  to={`/projects/${achievement.linkedProjectSlug}`}
                  className="mono mt-2 inline-block text-xs text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
                >
                  View related project →
                </Link>
              )}
            </StaggerItem>
          ))}
        </StaggerReveal>
      </div>
    </section>
  )
}
