import { Hero } from '../components/Hero'
import { SkillsGrid } from '../components/SkillsGrid'
import { ProjectsSection } from '../components/ProjectsSection'
import { ExperienceTimeline } from '../components/ExperienceTimeline'
import { AchievementsList } from '../components/AchievementsList'
import { ContactSection } from '../components/ContactSection'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { experience } from '../content/experience'
import { achievements } from '../content/achievements'

export function Home() {
  return (
    <>
      <Hero profile={profile} />
      <SkillsGrid
        skills={profile.skills}
        education={{
          institution: profile.educationInstitution,
          degree: profile.educationDegree,
        }}
      />
      <ProjectsSection projects={projects} />
      <ExperienceTimeline entries={experience} />
      <AchievementsList achievements={achievements} />
      <ContactSection links={profile.contactLinks} />
    </>
  )
}
