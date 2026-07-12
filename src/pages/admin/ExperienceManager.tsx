import { useState } from 'react'
import {
  useAdminExperienceQuery,
  useDeleteExperienceMutation,
  useReplaceExperienceSkillsMutation,
  useSaveExperienceMutation,
} from '../../lib/queries/experience'
import type { ExperienceJoinedRow } from '../../lib/queries/experience'
import { useAdminSkills, useCreateSkillMutation } from '../../lib/queries/profile'
import type { SkillCategoryRow, SkillRow } from '../../types/db'
import { Button, Checkbox, Input, Label, Select, Textarea } from '../../components/admin/AdminUI'
import { TagInput } from '../../components/admin/TagInput'
import { ImageUploadField } from '../../components/admin/ImageUploadField'

const skillCategoryOrder: SkillCategoryRow[] = ['hardware', 'software', 'tools']

interface FormState {
  organization: string
  role: string
  location: string
  logo_url: string | null
  start_date: string
  end_date: string
  responsibilities: string[]
  key_outcomes: string
  is_pending: boolean
  skillIds: string[]
}

const emptyForm: FormState = {
  organization: '',
  role: '',
  location: '',
  logo_url: null,
  start_date: '',
  end_date: '',
  responsibilities: [],
  key_outcomes: '',
  is_pending: false,
  skillIds: [],
}

function rowToForm(row: ExperienceJoinedRow): FormState {
  return {
    organization: row.organization,
    role: row.role,
    location: row.location ?? '',
    logo_url: row.logo_url,
    start_date: row.start_date ?? '',
    end_date: row.end_date ?? '',
    responsibilities: row.responsibilities ?? [],
    key_outcomes: row.key_outcomes,
    is_pending: row.is_pending,
    skillIds: (row.experience_skills ?? [])
      .map((link) => link.skill?.id)
      .filter((id): id is string => Boolean(id)),
  }
}

export function ExperienceManager() {
  const { data: entries = [], isLoading } = useAdminExperienceQuery()
  const { data: allSkills = [] } = useAdminSkills()
  const saveEntry = useSaveExperienceMutation()
  const deleteEntry = useDeleteExperienceMutation()
  const replaceSkills = useReplaceExperienceSkillsMutation()
  const [editingId, setEditingId] = useState<string | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)

  const startNew = () => {
    setForm(emptyForm)
    setEditingId('new')
  }

  const startEdit = (row: ExperienceJoinedRow) => {
    setForm(rowToForm(row))
    setEditingId(row.id)
  }

  const handleSave = async () => {
    const savedId = await saveEntry.mutateAsync({
      id: editingId === 'new' ? undefined : (editingId ?? undefined),
      input: {
        organization: form.organization,
        role: form.role,
        location: form.location,
        logo_url: form.logo_url,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        responsibilities: form.responsibilities,
        key_outcomes: form.key_outcomes,
        is_pending: form.is_pending,
        order_index: entries.length,
      },
    })
    await replaceSkills.mutateAsync({ experienceId: savedId, skillIds: form.skillIds })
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
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="e.g. Maasin City, Southern Leyte"
              value={form.location}
              onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
            />
          </div>
          <ImageUploadField
            label="Organization logo"
            bucket="project-media"
            pathPrefix="experience"
            maxSizeMb={5}
            currentUrl={form.logo_url}
            onUploaded={(url) => setForm((prev) => ({ ...prev, logo_url: url }))}
            onRemove={() => setForm((prev) => ({ ...prev, logo_url: null }))}
          />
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
          <ExperienceSkillsPicker
            allSkills={allSkills}
            selectedIds={form.skillIds}
            onChange={(skillIds) => setForm((prev) => ({ ...prev, skillIds }))}
          />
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

function ExperienceSkillsPicker({
  allSkills,
  selectedIds,
  onChange,
}: {
  allSkills: SkillRow[]
  selectedIds: string[]
  onChange: (skillIds: string[]) => void
}) {
  const createSkill = useCreateSkillMutation()
  const [newSkillName, setNewSkillName] = useState('')
  const [newSkillCategory, setNewSkillCategory] = useState<SkillCategoryRow>('software')

  const toggle = (skillId: string) => {
    onChange(
      selectedIds.includes(skillId)
        ? selectedIds.filter((id) => id !== skillId)
        : [...selectedIds, skillId],
    )
  }

  const handleAddSkill = async () => {
    const name = newSkillName.trim()
    if (!name) return
    const existing = allSkills.find((skill) => skill.name.toLowerCase() === name.toLowerCase())
    if (existing) {
      if (!selectedIds.includes(existing.id)) onChange([...selectedIds, existing.id])
      setNewSkillName('')
      return
    }
    const newId = await createSkill.mutateAsync({
      category: newSkillCategory,
      name,
      order_index: allSkills.length,
    })
    onChange([...selectedIds, newId])
    setNewSkillName('')
  }

  return (
    <div>
      <Label>Technologies learned here</Label>
      {allSkills.length > 0 && (
        <div className="mt-1 grid gap-3 sm:grid-cols-3">
          {skillCategoryOrder.map((category) => {
            const skillsInCategory = allSkills.filter((skill) => skill.category === category)
            if (skillsInCategory.length === 0) return null
            return (
              <div key={category} className="rounded-xl border border-graphite/15 bg-canvas p-3">
                <p className="mono text-[11px] uppercase tracking-wide text-signal">{category}</p>
                <div className="mt-2 space-y-1">
                  {skillsInCategory.map((skill) => (
                    <Checkbox
                      key={skill.id}
                      label={skill.name}
                      checked={selectedIds.includes(skill.id)}
                      onChange={() => toggle(skill.id)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
      <div className="mt-2 flex flex-wrap items-end gap-2">
        <div>
          <Label htmlFor="new-skill-category">New skill category</Label>
          <Select
            id="new-skill-category"
            value={newSkillCategory}
            onChange={(event) => setNewSkillCategory(event.target.value as SkillCategoryRow)}
            className="w-36"
          >
            {skillCategoryOrder.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </div>
        <Input
          placeholder="Add a skill not listed above"
          value={newSkillName}
          onChange={(event) => setNewSkillName(event.target.value)}
          className="flex-1"
        />
        <Button type="button" variant="secondary" onClick={handleAddSkill}>
          Add
        </Button>
      </div>
      <p className="mono mt-1 text-[11px] text-graphite">
        New skills are added to the Skills section automatically.
      </p>
    </div>
  )
}
