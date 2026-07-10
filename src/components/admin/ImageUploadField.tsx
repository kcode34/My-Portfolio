import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { uploadFile } from '../../lib/storage'
import { Label } from './AdminUI'

const CHECKER_BG =
  'repeating-conic-gradient(rgba(91,100,114,0.12) 0% 25%, transparent 0% 50%) 0 0 / 12px 12px'

interface ImageUploadFieldProps {
  label: string
  bucket: string
  pathPrefix: string
  maxSizeMb: number
  currentUrl?: string | null
  onUploaded: (url: string) => void
  onRemove?: () => void
}

export function ImageUploadField({
  label,
  bucket,
  pathPrefix,
  maxSizeMb,
  currentUrl,
  onUploaded,
  onRemove,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hovering, setHovering] = useState(false)

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError(null)

    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`File exceeds ${maxSizeMb}MB limit`)
      return
    }

    setUploading(true)
    try {
      const path = `${pathPrefix}/${Date.now()}-${file.name}`
      const url = await uploadFile(bucket, path, file)
      onUploaded(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        {currentUrl && (
          <div
            className="relative"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
          >
            <img
              src={currentUrl}
              alt=""
              className="h-14 w-14 rounded-lg border border-graphite/20 object-cover"
              style={{ background: CHECKER_BG }}
            />
            {hovering && (
              <div className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 -translate-x-1/2 rounded-lg border border-graphite/20 bg-canvas p-2 shadow-[6px_6px_0_rgba(19,27,46,0.12)]">
                <img
                  src={currentUrl}
                  alt=""
                  className="h-56 w-56 rounded object-contain"
                  style={{ background: CHECKER_BG }}
                />
              </div>
            )}
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={handleChange}
          disabled={uploading}
          className="mono text-xs text-graphite file:mr-3 file:rounded file:border file:border-graphite/25 file:bg-canvas file:px-2 file:py-1 file:text-xs file:text-ink"
        />
        {onRemove && currentUrl && (
          <button
            type="button"
            onClick={onRemove}
            className="mono text-xs text-graphite outline-none hover:text-amber focus-visible:ring-2 focus-visible:ring-plane"
          >
            Remove
          </button>
        )}
        {uploading && <span className="mono text-xs text-graphite">Uploading…</span>}
      </div>
      {error && <p className="mt-1 text-xs text-amber">{error}</p>}
    </div>
  )
}
