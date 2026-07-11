import { SectionHeader } from './SectionHeader'
import { StaggerItem, StaggerReveal } from './StaggerReveal'

interface AboutSectionProps {
  degree: string
  institution: string
  institutionLogoUrl?: string
  aboutBio?: string
}

export function AboutSection({
  degree,
  institution,
  institutionLogoUrl,
  aboutBio,
}: AboutSectionProps) {
  return (
    <section id="about" className="mx-auto max-w-5xl px-6 py-16">
      <SectionHeader index="01" label="Background" title="About" />
      <StaggerReveal>
        <StaggerItem className="flex flex-col gap-5 rounded-xl border border-graphite/15 bg-canvas p-6 shadow-[4px_4px_0_rgba(19,27,46,0.05)] sm:flex-row sm:items-start">
          {institutionLogoUrl ? (
            <img
              src={institutionLogoUrl}
              alt={institution}
              className="h-16 w-16 flex-shrink-0 rounded-lg border border-graphite/15 bg-canvas object-contain p-2"
            />
          ) : (
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg border border-graphite/15 text-graphite/40">
              <span className="mono text-[10px]">LOGO</span>
            </div>
          )}
          <div>
            <p className="mono text-xs uppercase tracking-wide text-graphite">Education</p>
            <p className="font-display mt-1 text-lg font-semibold text-ink">{degree}</p>
            <p className="text-sm text-graphite">{institution}</p>
            {aboutBio && <p className="mt-3 text-sm text-ink">{aboutBio}</p>}
          </div>
        </StaggerItem>
      </StaggerReveal>
    </section>
  )
}
