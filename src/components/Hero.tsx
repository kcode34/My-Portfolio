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

export function Hero({ profile }: { profile: ProfileData }) {
  const reduceMotion = useReducedMotion()
  const hasPhoto = !!profile.photoUrl

  return (
    <section className="relative overflow-hidden border-b border-graphite/15 px-6 py-20 sm:py-24">
      <PerspectiveGrid />
      <motion.div
        className={`relative mx-auto max-w-5xl ${
          hasPhoto ? '' : 'max-w-3xl text-center'
        }`}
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
              {profile.title}
            </motion.p>
            <motion.h1
              variants={reduceMotion ? undefined : item}
              className="font-display mt-3 text-4xl font-semibold text-ink sm:text-5xl"
            >
              {profile.name}
            </motion.h1>
            <motion.p
              variants={reduceMotion ? undefined : item}
              className={`mt-4 text-graphite ${hasPhoto ? '' : 'mx-auto max-w-2xl'}`}
            >
              {profile.bio}
            </motion.p>
            <motion.div variants={reduceMotion ? undefined : item}>
              {profile.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  className="mono mt-6 inline-flex items-center gap-2 rounded-lg border border-graphite/25 bg-canvas px-4 py-2 text-sm text-ink shadow-[3px_3px_0_rgba(19,27,46,0.08)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plane"
                >
                  Download resume
                </a>
              ) : (
                <p className="mono mt-6 text-xs text-graphite/70">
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
