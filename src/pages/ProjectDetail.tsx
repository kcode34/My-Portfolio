import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProjectBySlugQuery } from '../lib/queries/projects'
import { SectionHeader } from '../components/SectionHeader'
import { ProjectMediaGallery } from '../components/ProjectMediaGallery'
import { AnimatedStatValue } from '../components/AnimatedStatValue'
import { projectCategoryColors, projectCategoryLabels } from '../lib/projectCategory'
import type { ProjectSection } from '../types/project'

function cinemaRowClass(active: boolean) {
  return active
    ? 'relative left-1/2 grid w-screen max-w-[1400px] -translate-x-1/2 gap-10 px-6 transition-[max-width] duration-300 lg:grid-cols-[7fr_3fr]'
    : 'grid gap-10 transition-[max-width] duration-300 lg:grid-cols-2'
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

export function ProjectDetail() {
  const { slug } = useParams()
  const { data: project, isLoading } = useProjectBySlugQuery(slug)
  const [heroCinemaMode, setHeroCinemaMode] = useState(false)

  useEffect(() => {
    if (!project) return
    document.title = `${project.title} — Judah Cagasan`
    setMetaTag('name', 'description', project.summary)
    setMetaTag('property', 'og:title', project.title)
    setMetaTag('property', 'og:description', project.summary)
    if (project.heroImageUrl) {
      setMetaTag('property', 'og:image', project.heroImageUrl)
    }
    return () => {
      document.title = 'Judah Cagasan — Computer Engineering Graduate'
    }
  }, [project])

  const mediaItems = useMemo(() => {
    if (!project) return []
    const hero = project.heroImageUrl
      ? [{ url: project.heroImageUrl, type: project.heroMediaType ?? 'image', alt: project.heroAlt ?? project.title }]
      : []
    return [...hero, ...project.gallery]
  }, [project])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="mono text-sm text-graphite">Loading…</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="mono text-xs text-graphite">§404</p>
        <h1 className="font-display mt-2 text-2xl font-semibold text-ink">
          Project not found
        </h1>
        <Link
          to="/"
          className="mono mt-4 inline-block text-sm text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
        >
          ← Back to projects
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-6xl px-6 py-16">
      <Link
        to="/#projects"
        className="mono text-xs text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
      >
        ← Back to projects
      </Link>

      <div className={`mt-6 ${cinemaRowClass(heroCinemaMode)}`}>
        <div>
          <ProjectMediaGallery
            items={mediaItems}
            cinemaMode={heroCinemaMode}
            onCinemaModeChange={setHeroCinemaMode}
          />
        </div>

        <div>
          <header>
            <p className="mono text-xs uppercase tracking-wide text-plane">
              {project.tags.join(' · ')}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
                {project.title}
              </h1>
              <span
                className={`mono rounded border px-2 py-0.5 text-[11px] uppercase tracking-wide ${projectCategoryColors[project.category].border} ${projectCategoryColors[project.category].text}`}
              >
                {projectCategoryLabels[project.category]}
              </span>
            </div>
            <p className="mt-3 text-graphite">{project.summary}</p>
            {project.awardTitle && (
              <div className="mono mt-3 inline-flex items-center gap-1.5 rounded border border-amber/40 bg-amber/10 px-2 py-1 text-[11px] text-amber">
                <span aria-hidden="true">&#9679;</span>
                {project.awardTitle}
              </div>
            )}
          </header>

          {project.stats && project.stats.length > 0 && (
            <dl className="mono mt-6 grid grid-cols-3 gap-4 border-y border-graphite/15 py-6">
              {project.stats.map((stat) => (
                <div key={stat.label}>
                  <dd className="text-xl font-medium text-ink">
                    <AnimatedStatValue value={stat.value} />
                    {stat.unit && <span className="text-sm text-graphite"> {stat.unit}</span>}
                  </dd>
                  <dt className="text-[10px] uppercase tracking-wide text-graphite">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8 space-y-8">
            <section>
              <SectionHeader index="A" label="Problem" title="The Problem" />
              <p className="text-ink">{project.problem}</p>
            </section>
            <section>
              <SectionHeader index="B" label="Action" title="The Action" />
              <p className="text-ink">{project.action}</p>
              {project.actionTechStack.length > 0 && (
                <ul className="mono mt-3 flex flex-wrap gap-2 text-xs">
                  {project.actionTechStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded border border-graphite/25 px-2 py-0.5 text-graphite"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <SectionHeader index="C" label="Solution" title="The Solution" />
              <p className="text-ink">{project.solution}</p>
            </section>
          </div>
        </div>
      </div>

      {project.sections.length > 0 && (
        <div className="mt-16 space-y-16">
          {project.sections.map((section, index) => (
            <ProjectCustomSection key={section.id} index={index} section={section} />
          ))}
        </div>
      )}
    </article>
  )
}

function ProjectCustomSection({ index, section }: { index: number; section: ProjectSection }) {
  const letterIndex = String.fromCharCode('D'.charCodeAt(0) + index)
  const [cinemaMode, setCinemaMode] = useState(false)
  const header = <SectionHeader index={letterIndex} label="Section" title={section.label} />

  if (section.media.length === 0) {
    return (
      <section className="max-w-2xl">
        {header}
        {section.body && <p className="text-ink">{section.body}</p>}
      </section>
    )
  }

  return (
    <section className={cinemaRowClass(cinemaMode)}>
      <div>
        <ProjectMediaGallery
          items={section.media}
          cinemaMode={cinemaMode}
          onCinemaModeChange={setCinemaMode}
        />
      </div>
      <div>
        {header}
        {section.body && <p className="text-ink">{section.body}</p>}
      </div>
    </section>
  )
}
