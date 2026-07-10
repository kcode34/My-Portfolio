import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { uploadFile } from '../../lib/storage'
import { Label } from './AdminUI'

interface FileUploadFieldProps {
  label: string
  bucket: string
  pathPrefix: string
  accept: string
  maxSizeMb: number
  currentUrl?: string | null
  onUploaded: (url: string, mimeType: string) => void
  onRemove?: () => void
}

export function FileUploadField({
  label,
  bucket,
  pathPrefix,
  accept,
  maxSizeMb,
  currentUrl,
  onUploaded,
  onRemove,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      onUploaded(url, file.type)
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
          <>
            <a
              href={currentUrl}
              target="_blank"
              rel="noreferrer"
              className="mono text-xs text-signal outline-none hover:underline focus-visible:ring-2 focus-visible:ring-plane"
            >
              Current file
            </a>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="mono text-xs text-graphite outline-none hover:text-amber focus-visible:ring-2 focus-visible:ring-plane"
              >
                Remove
              </button>
            )}
          </>
        )}
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          disabled={uploading}
          className="mono text-xs text-graphite file:mr-3 file:rounded file:border file:border-graphite/25 file:bg-canvas file:px-2 file:py-1 file:text-xs file:text-ink"
        />
        {uploading && <span className="mono text-xs text-graphite">Uploading…</span>}
      </div>
      {error && <p className="mt-1 text-xs text-amber">{error}</p>}
    </div>
  )
}
