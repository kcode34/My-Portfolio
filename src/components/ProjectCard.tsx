import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import type { ProjectCardData } from '../types/project'
import { AnimatedStatValue } from './AnimatedStatValue'
import { projectCategoryColors, projectCategoryLabels } from '../lib/projectCategory'

const MotionLink = motion(Link)

interface ProjectCardProps {
  project: ProjectCardData
  index: number
}

function RegistrationMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path
        d="M8 0V6M8 10V16M0 8H6M10 8H16"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  )
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const [hovered, setHovered] = useState(false)
  const reduceMotion = useReducedMotion()
  const traceActive = hovered && !reduceMotion
  const indexLabel = String(index + 1).padStart(2, '0')

  return (
    <MotionLink
      to={`/projects/${project.slug}`}
      className="group relative block overflow-hidden rounded-xl border border-graphite/15 bg-canvas shadow-[5px_5px_0_rgba(19,27,46,0.06)] outline-none focus-visible:ring-2 focus-visible:ring-plane focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <RegistrationMark className="pointer-events-none absolute left-2 top-2 h-3 w-3 text-graphite/30" />
      <RegistrationMark className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 text-graphite/30" />

      <div className="relative aspect-video border-b border-graphite/15">
        {project.heroImageUrl ? (
          <img
            src={project.heroImageUrl}
            alt={project.heroAlt ?? ''}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-canvas"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(91,100,114,0.14) 24px), repeating-linear-gradient(90deg, transparent, transparent 23px, rgba(91,100,114,0.14) 24px)',
            }}
          >
            <span className="mono text-xs tracking-wide text-graphite/60">
              MEDIA PENDING
            </span>
          </div>
        )}
        <span className="mono absolute left-3 top-3 rounded border border-graphite/20 bg-canvas/90 px-1.5 py-0.5 text-[11px] text-graphite">
          §{indexLabel}
        </span>
        <span
          className={`mono absolute right-3 top-3 rounded border bg-canvas/90 px-1.5 py-0.5 text-[11px] uppercase tracking-wide ${projectCategoryColors[project.category].border} ${projectCategoryColors[project.category].text}`}
        >
          {projectCategoryLabels[project.category]}
        </span>
      </div>

      <div className="flex flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-xl font-semibold leading-snug text-ink">
            {project.title}
          </h3>
          <p className="mt-1 text-sm text-graphite">{project.summary}</p>
        </div>

        {project.awardTitle && (
          <div className="mono inline-flex w-fit items-center gap-1.5 rounded border border-amber/40 bg-amber/10 px-2 py-1 text-[11px] text-amber">
            <span aria-hidden="true">&#9679;</span>
            {project.awardTitle}
          </div>
        )}

        <div className="relative flex flex-wrap items-center gap-y-2 py-1">
          <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-graphite/20" />
          {traceActive && (
            <motion.span
              key={hovered ? 'on' : 'off'}
              className="pointer-events-none absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-amber shadow-[0_0_6px_rgba(224,152,46,0.8)]"
              initial={{ left: '0%', opacity: 0 }}
              animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.1, ease: 'linear' }}
            />
          )}
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="mono relative z-10 mr-2 rounded border border-graphite/25 bg-canvas px-2 py-0.5 text-[11px] text-graphite transition-colors duration-200 group-hover:border-signal/50 group-hover:text-ink"
            >
              {tag}
            </span>
          ))}
        </div>

        {project.stats && project.stats.length > 0 && (
          <dl className="mono grid grid-cols-3 gap-2 border-t border-graphite/15 pt-3">
            {project.stats.map((stat) => (
              <div key={stat.label}>
                <dd className="text-base font-medium text-ink">
                  <AnimatedStatValue value={stat.value} />
                  {stat.unit && (
                    <span className="text-xs text-graphite"> {stat.unit}</span>
                  )}
                </dd>
                <dt className="text-[10px] uppercase tracking-wide text-graphite">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </div>
    </MotionLink>
  )
}
