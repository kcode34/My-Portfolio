import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
} as const

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
} as const

const revealTags = { div: motion.div, ul: motion.ul, ol: motion.ol } as const
const plainRevealTags = { div: 'div', ul: 'ul', ol: 'ol' } as const

interface StaggerRevealProps {
  children: ReactNode
  className?: string
  as?: keyof typeof revealTags
}

export function StaggerReveal({ children, className, as = 'div' }: StaggerRevealProps) {
  const reduceMotion = useReducedMotion()
  if (reduceMotion) {
    const Plain = plainRevealTags[as]
    return <Plain className={className}>{children}</Plain>
  }
  const MotionTag = revealTags[as]
  return (
    <MotionTag
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
    >
      {children}
    </MotionTag>
  )
}

const itemTags = { div: motion.div, li: motion.li } as const
const plainItemTags = { div: 'div', li: 'li' } as const

interface StaggerItemProps {
  children: ReactNode
  className?: string
  as?: keyof typeof itemTags
}

export function StaggerItem({ children, className, as = 'div' }: StaggerItemProps) {
  const reduceMotion = useReducedMotion()
  if (reduceMotion) {
    const Plain = plainItemTags[as]
    return <Plain className={className}>{children}</Plain>
  }
  const MotionTag = itemTags[as]
  return (
    <MotionTag className={className} variants={item}>
      {children}
    </MotionTag>
  )
}
