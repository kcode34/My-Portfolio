import { useState } from 'react'
import {
  useAdminExperienceQuery,
  useDeleteExperienceMutation,
  useSaveExperienceMutation,
} from '../../lib/queries/experience'
import type { ExperienceRow } from '../../types/db'
import { Button, Checkbox, Input, Label, Textarea } from '../../components/admin/AdminUI'
import { TagInput } from '../../components/admin/TagInput'

interface FormState {
  organization: string
  role: string
  start_date: string
  end_date: string
  responsibilities: string[]
  key_outcomes: string
  is_pending: boolean
}

const emptyForm: FormState = {
  organization: '',
  role: '',
  start_date: '',
  end_date: '',
  responsibilities: [],
  key_outcomes: '',
  is_pending: false,
}

function rowToForm(row: ExperienceRow): FormState {
  return {
    organization: row.organization,
    role: row.role,
    start_date: row.start_date ?? '',
    end_date: row.end_date ?? '',
    responsibilities: row.responsibilities ?? [],
    key_outcomes: row.key_outcomes,
    is_pending: row.is_pending,
  }
}

export function ExperienceManager() {
  const { data: entries = [], isLoading } = useAdminExperienceQuery()
  const saveEntry = useSaveExperienceMutation()
  const deleteEntry = useDeleteExperienceMutation()
  const [editingId, setEditingId] = useState<string | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const startNew = () => {
    setForm(emptyForm)
    setEditingId('new')
  }

  const startEdit = (row: ExperienceRow) => {
    setForm(rowToForm(row))
    setEditingId(row.id)
  }

  const handleSave = async () => {
    await saveEntry.mutateAsync({
      id: editingId === 'new' ? undefined : (editingId ?? undefined),
      input: {
        organization: form.organization,
        role: form.role,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        responsibilities: form.responsibilities,
        key_outcomes: form.key_outcomes,
        is_pending: form.is_pending,
        order_index: entries.length,
      },
    })
    setEditingId(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-ink">Experience</h1>
        </div>
        {editingId === null && (
          <Button type="button" onClick={startNew}>
            New entry
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="mono mt-6 text-sm text-graphite">Loading…</p>
      ) : (
        <ul className="mt-6 space-y-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-xl border border-graphite/15 bg-canvas p-4 shadow-[3px_3px_0_rgba(19,27,46,0.05)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display font-semibold text-ink">{entry.role}</p>
                  <p className="mono text-xs text-graphite">
                    {entry.organization} {entry.is_pending && '· pending'}
                  </p>
                </div>
                <div className="mono flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => startEdit(entry)}
                    className="text-plane hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete "${entry.role}"?`)) deleteEntry.mutate(entry.id)
                    }}
                    className="text-graphite hover:text-amber"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editingId !== null && (
        <div className="mt-6 grid max-w-xl gap-4 rounded-xl border border-graphite/15 bg-canvas p-5">
          <div>
            <Label htmlFor="organization">Organization</Label>
            <Input
              id="organization"
              value={form.organization}
              onChange={(event) => setForm((prev) => ({ ...prev, organization: event.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="role">Role</Label>
            <Input
              id="role"
              value={form.role}
              onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="start-date">Start date</Label>
              <Input
                id="start-date"
                type="date"
                value={form.start_date}
                onChange={(event) => setForm((prev) => ({ ...prev, start_date: event.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="end-date">End date (blank = present)</Label>
              <Input
                id="end-date"
                type="date"
                value={form.end_date}
                onChange={(event) => setForm((prev) => ({ ...prev, end_date: event.target.value }))}
              />
            </div>
          </div>
          <TagInput
            label="Responsibilities"
            values={form.responsibilities}
            onChange={(responsibilities) => setForm((prev) => ({ ...prev, responsibilities }))}
            placeholder="Add a responsibility and press Enter"
          />
          <div>
            <Label htmlFor="key-outcomes">Key outcomes</Label>
            <Textarea
              id="key-outcomes"
              rows={3}
              value={form.key_outcomes}
              onChange={(event) => setForm((prev) => ({ ...prev, key_outcomes: event.target.value }))}
            />
          </div>
          <Checkbox
            label="Details pending"
            checked={form.is_pending}
            onChange={(event) => setForm((prev) => ({ ...prev, is_pending: event.target.checked }))}
          />
          <div className="flex items-center gap-3">
            <Button type="button" onClick={handleSave} disabled={saveEntry.isPending}>
              {saveEntry.isPending ? 'Saving…' : 'Save changes'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
