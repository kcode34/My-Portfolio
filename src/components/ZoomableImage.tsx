import { useRef, useState } from 'react'
import type { MouseEvent } from 'react'

const ZOOM_SCALE = 2.2
const LENS_SIZE = 96

interface ZoomableImageProps {
  src: string
  alt: string
  className?: string
}

export function ZoomableImage({ src, alt, className = '' }: ZoomableImageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hovering, setHovering] = useState(false)
  const [pointer, setPointer] = useState({ x: 50, y: 50 })

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const xPct = ((event.clientX - rect.left) / rect.width) * 100
    const yPct = ((event.clientY - rect.top) / rect.height) * 100
    setPointer({
      x: Math.min(100, Math.max(0, xPct)),
      y: Math.min(100, Math.max(0, yPct)),
    })
  }

  return (
    <div
      ref={containerRef}
      className={`group relative ${className}`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onMouseMove={handleMouseMove}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full rounded-xl border border-graphite/15 object-cover"
      />

      {hovering && (
        <>
          <div
            className="pointer-events-none absolute rounded border-2 border-plane bg-plane/10"
            style={{
              width: LENS_SIZE,
              height: LENS_SIZE,
              left: `calc(${pointer.x}% - ${LENS_SIZE / 2}px)`,
              top: `calc(${pointer.y}% - ${LENS_SIZE / 2}px)`,
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-full z-20 ml-4 hidden w-full overflow-hidden rounded-xl border border-graphite/20 bg-canvas shadow-[6px_6px_0_rgba(19,27,46,0.12)] lg:block"
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: `${ZOOM_SCALE * 100}%`,
              backgroundPosition: `${pointer.x}% ${pointer.y}%`,
              backgroundRepeat: 'no-repeat',
            }}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  )
}
