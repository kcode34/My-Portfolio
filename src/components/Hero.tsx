import { motion, useReducedMotion } from 'framer-motion'
import type { ProfileData } from '../types/profile'
import { PerspectiveGrid } from './PerspectiveGrid'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
} as const

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
} as const

const buttonBase =
  'mono inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-plane'

export function Hero({ profile }: { profile: ProfileData }) {
  const reduceMotion = useReducedMotion()
  const hasPhoto = !!profile.photoUrl

  return (
    <section
      className={`relative flex min-h-[640px] items-center overflow-hidden border-b border-graphite/15 px-6 py-16 sm:min-h-[760px] sm:py-20`}
    >
      <PerspectiveGrid hasPhoto={hasPhoto} />
      <motion.div
        className={`relative mx-auto w-full max-w-5xl ${hasPhoto ? '' : 'max-w-3xl text-center'}`}
        variants={reduceMotion ? undefined : container}
        initial={reduceMotion ? undefined : 'hidden'}
        animate={reduceMotion ? undefined : 'show'}
      >
        <div className={hasPhoto ? 'grid items-center gap-10 sm:grid-cols-[1.1fr_0.9fr]' : ''}>
          <div>
            <motion.p
              variants={reduceMotion ? undefined : item}
              className="mono text-xs uppercase tracking-wide text-plane"
            >
              {profile.title.toUpperCase()} · EMBEDDED SYSTEMS / IOT / AUTOMATION
            </motion.p>
            <motion.p
              variants={reduceMotion ? undefined : item}
              className="font-display mt-4 text-xl font-medium text-graphite sm:text-2xl"
            >
              Hi there,
            </motion.p>
            <motion.h1
              variants={reduceMotion ? undefined : item}
              className="font-display mt-1 text-5xl font-bold leading-[1.05] text-ink text-balance sm:text-6xl lg:text-7xl"
            >
              I'm {profile.name}
            </motion.h1>
            <motion.p
              variants={reduceMotion ? undefined : item}
              className={`mt-5 text-graphite ${hasPhoto ? '' : 'mx-auto max-w-2xl'}`}
            >
              {profile.bio}
            </motion.p>
            <motion.div
              variants={reduceMotion ? undefined : item}
              className={`mt-7 flex flex-wrap gap-3 ${hasPhoto ? '' : 'justify-center'}`}
            >
              <a
                href="#projects"
                className={`${buttonBase} border border-graphite/25 bg-ink text-canvas shadow-[3px_3px_0_rgba(19,27,46,0.15)] hover:-translate-y-1 hover:shadow-[5px_5px_0_rgba(19,27,46,0.22)]`}
              >
                View my work
              </a>
              {profile.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  className={`${buttonBase} border border-graphite/25 bg-canvas text-ink shadow-[3px_3px_0_rgba(19,27,46,0.08)] hover:-translate-y-1 hover:shadow-[5px_5px_0_rgba(19,27,46,0.15)]`}
                >
                  Download resume
                </a>
              ) : (
                <p className="mono flex items-center text-xs text-graphite/70">
                  Resume PDF pending upload
                </p>
              )}
            </motion.div>
          </div>

          {hasPhoto && (
            <motion.div
              variants={reduceMotion ? undefined : item}
              className="relative h-[440px] overflow-hidden sm:h-[600px]"
            >
              <img
                src={profile.photoUrl}
                alt={profile.name}
                className="absolute left-1/2 top-0 h-[122%] w-auto -translate-x-1/2 object-contain object-top sm:left-auto sm:right-0 sm:translate-x-0"
              />
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  )
}
