import { useState } from 'react'
import {
  useAdminAchievementsQuery,
  useDeleteAchievementMutation,
  useSaveAchievementMutation,
} from '../../lib/queries/achievements'
import { useAdminProjectsQuery } from '../../lib/queries/projects'
import type { AchievementRow } from '../../types/db'
import { Button, Input, Label, Select, Textarea } from '../../components/admin/AdminUI'

interface FormState {
  title: string
  issuing_body: string
  date: string
  description: string
  linked_project_id: string
}

const emptyForm: FormState = {
  title: '',
  issuing_body: '',
  date: '',
  description: '',
  linked_project_id: '',
}

function rowToForm(row: AchievementRow): FormState {
  return {
    title: row.title,
    issuing_body: row.issuing_body,
    date: row.date ?? '',
    description: row.description,
    linked_project_id: row.linked_project_id ?? '',
  }
}

export function AchievementsManager() {
  const { data: achievements = [], isLoading } = useAdminAchievementsQuery()
  const { data: projects = [] } = useAdminProjectsQuery()
  const saveAchievement = useSaveAchievementMutation()
  const deleteAchievement = useDeleteAchievementMutation()
  const [editingId, setEditingId] = useState<string | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const startNew = () => {
    setForm(emptyForm)
    setEditingId('new')
  }

  const startEdit = (row: AchievementRow) => {
    setForm(rowToForm(row))
    setEditingId(row.id)
  }

  const handleSave = async () => {
    await saveAchievement.mutateAsync({
      id: editingId === 'new' ? undefined : (editingId ?? undefined),
      input: {
        title: form.title,
        issuing_body: form.issuing_body,
        date: form.date || null,
        description: form.description,
        linked_project_id: form.linked_project_id || null,
        order_index: achievements.length,
      },
    })
    setEditingId(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-ink">Achievements</h1>
        </div>
        {editingId === null && (
          <Button type="button" onClick={startNew}>
            New achievement
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="mono mt-6 text-sm text-graphite">Loading…</p>
      ) : (
        <ul className="mt-6 space-y-2">
          {achievements.map((achievement) => (
            <li
              key={achievement.id}
              className="rounded-xl border border-graphite/15 bg-canvas p-4 shadow-[3px_3px_0_rgba(19,27,46,0.05)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display font-semibold text-ink">{achievement.title}</p>
                  <p className="mono text-xs text-graphite">{achievement.issuing_body}</p>
                </div>
                <div className="mono flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => startEdit(achievement)}
                    className="text-plane hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete "${achievement.title}"?`))
                        deleteAchievement.mutate(achievement.id)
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
            <Label htmlFor="achievement-title">Title</Label>
            <Input
              id="achievement-title"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="issuing-body">Issuing body / competition</Label>
            <Input
              id="issuing-body"
              value={form.issuing_body}
              onChange={(event) => setForm((prev) => ({ ...prev, issuing_body: event.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="achievement-date">Date</Label>
            <Input
              id="achievement-date"
              type="date"
              value={form.date}
              onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="linked-project">Linked project (optional)</Label>
            <Select
              id="linked-project"
              value={form.linked_project_id}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, linked_project_id: event.target.value }))
              }
            >
              <option value="">None</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" onClick={handleSave} disabled={saveAchievement.isPending}>
              {saveAchievement.isPending ? 'Saving…' : 'Save changes'}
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
