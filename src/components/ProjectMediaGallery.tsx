import { useEffect, useState } from 'react'
import { ZoomableImage } from './ZoomableImage'

interface MediaItem {
  url: string
  type: 'image' | 'video'
  alt: string
}

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path
        d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ShrinkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path
        d="M9 3v3a2 2 0 0 1-2 2H4M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M15 21v-3a2 2 0 0 1 2-2h3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface ProjectMediaGalleryProps {
  items: MediaItem[]
  cinemaMode?: boolean
  onCinemaModeChange?: (active: boolean) => void
}

export function ProjectMediaGallery({
  items,
  cinemaMode = false,
  onCinemaModeChange,
}: ProjectMediaGalleryProps) {
  const [selected, setSelected] = useState(0)
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    if (!cinemaMode || !onCinemaModeChange) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCinemaModeChange(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cinemaMode, onCinemaModeChange])

  const activeType = items[Math.min(selected, items.length - 1)]?.type

  useEffect(() => {
    if (items.length <= 1 || cinemaMode || isHovering || activeType === 'video') return
    const timer = setInterval(() => {
      setSelected((prev) => {
        let next = (prev + 1) % items.length
        for (let i = 0; i < items.length && items[next].type === 'video'; i++) {
          next = (next + 1) % items.length
        }
        return next
      })
    }, 10000)
    return () => clearInterval(timer)
  }, [items, cinemaMode, isHovering, activeType])

  if (items.length === 0) {
    return (
      <div
        className="flex aspect-square w-full items-center justify-center rounded-xl border border-graphite/15"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 23px, rgba(91,100,114,0.14) 24px), repeating-linear-gradient(90deg, transparent, transparent 23px, rgba(91,100,114,0.14) 24px)',
        }}
      >
        <span className="mono text-xs tracking-wide text-graphite/60">MEDIA PENDING</span>
      </div>
    )
  }

  const active = items[Math.min(selected, items.length - 1)]

  return (
    <div>
      <div
        className={`relative w-full ${cinemaMode ? 'aspect-video' : 'aspect-square'}`}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {active.type === 'image' ? (
          <ZoomableImage src={active.url} alt={active.alt} className="h-full w-full" />
        ) : (
          <div className="relative h-full w-full">
            <video
              key={active.url}
              src={active.url}
              controls
              autoPlay
              className="h-full w-full rounded-xl border border-graphite/15 bg-ink object-cover"
            />
            {onCinemaModeChange && (
              <button
                type="button"
                onClick={() => onCinemaModeChange(!cinemaMode)}
                aria-label={cinemaMode ? 'Exit cinema mode' : 'Enter cinema mode'}
                title="Cinema mode"
                className="absolute right-2 top-2 z-10 rounded-lg border border-graphite/20 bg-ink/70 p-1.5 text-canvas backdrop-blur transition-colors hover:bg-ink focus-visible:ring-2 focus-visible:ring-plane"
              >
                {cinemaMode ? <ShrinkIcon /> : <ExpandIcon />}
              </button>
            )}
          </div>
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {items.map((item, index) => (
            <button
              key={item.url}
              type="button"
              onClick={() => {
                setSelected(index)
                if (cinemaMode && item.type !== 'video') onCinemaModeChange?.(false)
              }}
              aria-label={`Show media ${index + 1}`}
              aria-current={index === selected}
              className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-plane ${
                index === selected
                  ? 'border-plane ring-1 ring-plane/50'
                  : 'border-graphite/20 hover:border-graphite/40'
              }`}
            >
              {item.type === 'image' ? (
                <img src={item.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="mono flex h-full w-full items-center justify-center bg-canvas text-[9px] text-graphite">
                  VIDEO
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
