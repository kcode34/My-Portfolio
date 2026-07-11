import { Hero } from '../components/Hero'
import { AboutSection } from '../components/AboutSection'
import { SkillsSection } from '../components/SkillsSection'
import { ProjectsSection } from '../components/ProjectsSection'
import { ExperienceTimeline } from '../components/ExperienceTimeline'
import { AchievementsList } from '../components/AchievementsList'
import { ContactSection } from '../components/ContactSection'
import { useProfileData, useSkillsWithProjects } from '../lib/queries/profile'
import { useProjectsQuery } from '../lib/queries/projects'
import { useExperienceQuery } from '../lib/queries/experience'
import { useAchievementsQuery } from '../lib/queries/achievements'

export function Home() {
  const { data: profile, isLoading: profileLoading } = useProfileData()
  const { data: skillsWithProjects = [] } = useSkillsWithProjects()
  const { data: projects = [] } = useProjectsQuery()
  const { data: experience = [] } = useExperienceQuery()
  const { data: achievements = [] } = useAchievementsQuery()

  if (profileLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <p className="mono text-sm text-graphite">Loading…</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="mono text-xs text-graphite">§00</p>
        <h1 className="font-display mt-2 text-2xl font-semibold text-ink">
          Site content coming soon
        </h1>
        <p className="mt-2 text-sm text-graphite">
          Profile hasn't been published yet — check back shortly.
        </p>
      </div>
    )
  }

  return (
    <>
      <Hero profile={profile} />
      <AboutSection
        degree={profile.educationDegree}
        institution={profile.educationInstitution}
        institutionLogoUrl={profile.institutionLogoUrl}
        aboutBio={profile.aboutBio}
      />
      <SkillsSection skills={skillsWithProjects} />
      {projects.length > 0 && <ProjectsSection projects={projects} />}
      {experience.length > 0 && <ExperienceTimeline entries={experience} />}
      {achievements.length > 0 && <AchievementsList achievements={achievements} />}
      <ContactSection links={profile.contactLinks} />
    </>
  )
}
