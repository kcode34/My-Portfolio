import { useState } from 'react'
import { Label } from './AdminUI'

interface TagInputProps {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

export function TagInput({ label, values, onChange, placeholder }: TagInputProps) {
  const [draft, setDraft] = useState('')

  const addTag = () => {
    const trimmed = draft.trim()
    if (trimmed && !values.includes(trimmed)) {
      onChange([...values, trimmed])
    }
    setDraft('')
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1 flex flex-wrap items-center gap-2 rounded-lg border border-graphite/25 bg-canvas p-2">
        {values.map((value) => (
          <span
            key={value}
            className="mono inline-flex items-center gap-1 rounded border border-graphite/25 px-2 py-0.5 text-xs text-ink"
          >
            {value}
            <button
              type="button"
              onClick={() => onChange(values.filter((v) => v !== value))}
              className="text-graphite hover:text-amber"
              aria-label={`Remove ${value}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault()
              addTag()
            }
          }}
          onBlur={addTag}
          placeholder={placeholder}
          className="mono min-w-[8ch] flex-1 bg-transparent text-sm text-ink outline-none"
        />
      </div>
    </div>
  )
}
