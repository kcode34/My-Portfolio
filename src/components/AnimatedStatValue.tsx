import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

const NUMERIC_PREFIX = /^-?\d+(\.\d+)?/

export function AnimatedStatValue({
  value,
  duration = 1.2,
}: {
  value: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  const reduceMotion = useReducedMotion()

  const match = value.match(NUMERIC_PREFIX)
  const numericValue = match ? parseFloat(match[0]) : null
  const prefix = match ? value.slice(0, match.index) : ''
  const suffix = match ? value.slice((match.index ?? 0) + match[0].length) : ''
  const decimals = match && match[0].includes('.') ? match[0].split('.')[1].length : 0

  const [display, setDisplay] = useState(reduceMotion || numericValue === null ? value : '0')

  useEffect(() => {
    if (reduceMotion || numericValue === null || !inView) return
    let start: number | null = null
    let raf: number
    const step = (timestamp: number) => {
      if (start === null) start = timestamp
      const progress = Math.min((timestamp - start) / (duration * 1000), 1)
      setDisplay((numericValue * progress).toFixed(decimals))
      if (progress < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, numericValue, duration, reduceMotion, decimals])

  if (numericValue === null) {
    return <span ref={ref}>{value}</span>
  }

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  )
}
