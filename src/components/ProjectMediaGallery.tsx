import { useState } from 'react'
import { ZoomableImage } from './ZoomableImage'

interface MediaItem {
  url: string
  type: 'image' | 'video'
  alt: string
}

export function ProjectMediaGallery({ items }: { items: MediaItem[] }) {
  const [selected, setSelected] = useState(0)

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
      <div className="relative aspect-square w-full">
        {active.type === 'image' ? (
          <ZoomableImage src={active.url} alt={active.alt} className="h-full w-full" />
        ) : (
          <video
            src={active.url}
            controls
            className="h-full w-full rounded-xl border border-graphite/15 object-cover"
          />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {items.map((item, index) => (
            <button
              key={item.url}
              type="button"
              onClick={() => setSelected(index)}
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
