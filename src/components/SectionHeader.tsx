import { motion, useReducedMotion } from 'framer-motion'

interface SectionHeaderProps {
  index: string
  label: string
  title: string
}

export function SectionHeader({ index, label, title }: SectionHeaderProps) {
  const reduceMotion = useReducedMotion()

  return (
    <div className="mb-8">
      <div className="flex items-baseline gap-3">
        <span className="mono text-xs text-plane">§{index}</span>
        <div>
          <p className="mono text-xs uppercase tracking-wide text-graphite">
            {label}
          </p>
          <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            {title}
          </h2>
        </div>
      </div>
      <motion.div
        className="mt-3 h-px w-full origin-left bg-gradient-to-r from-plane via-graphite/25 to-transparent"
        initial={reduceMotion ? undefined : { scaleX: 0 }}
        whileInView={reduceMotion ? undefined : { scaleX: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  )
}
