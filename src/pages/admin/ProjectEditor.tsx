import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  useAddProjectMediaMutation,
  useAddProjectSectionMediaMutation,
  useAddProjectSectionMutation,
  useAdminProjectQuery,
  useDeleteProjectMediaMutation,
  useDeleteProjectSectionMediaMutation,
  useDeleteProjectSectionMutation,
  useReorderProjectMediaMutation,
  useReorderProjectSectionMediaMutation,
  useReorderProjectSectionsMutation,
  useReplaceProjectSkillsMutation,
  useReplaceProjectStatsMutation,
  useReplaceProjectTagsMutation,
  useSaveProjectMutation,
  useUpdateProjectMediaAltMutation,
  useUpdateProjectSectionMediaAltMutation,
  useUpdateProjectSectionMutation,
} from '../../lib/queries/projects'
import { useAdminSkills } from '../../lib/queries/profile'
import type {
  ProjectCategoryRow,
  ProjectMediaRow,
  ProjectSectionMediaRow,
  ProjectSectionRow,
  SkillCategoryRow,
  SkillRow,
} from '../../types/db'
import { Button, Checkbox, Input, Label, Select, Textarea } from '../../components/admin/AdminUI'
import { TagInput } from '../../components/admin/TagInput'
import { FileUploadField } from '../../components/admin/FileUploadField'
import {
  projectCategories,
  projectCategoryLabels,
} from '../../lib/projectCategory'

const skillCategoryOrder: SkillCategoryRow[] = ['hardware', 'software', 'tools']

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

interface StatFieldState {
  label: string
  value: string
  unit: string
}

interface ProjectFormState {
  slug: string
  title: string
  category: ProjectCategoryRow
  summary: string
  problem: string
  action: string
  actionTechStack: string[]
  solution: string
  awardTitle: string
  awardBody: string
  isPublished: boolean
  heroMediaUrl: string | null
  heroMediaType: 'image' | 'video' | null
  tags: string[]
  stats: StatFieldState[]
  skillIds: string[]
}

const emptyForm: ProjectFormState = {
  slug: '',
  title: '',
  category: 'hybrid',
  summary: '',
  problem: '',
  action: '',
  actionTechStack: [],
  solution: '',
  awardTitle: '',
  awardBody: '',
  isPublished: false,
  heroMediaUrl: null,
  heroMediaType: null,
  tags: [],
  stats: [],
  skillIds: [],
}

export function ProjectEditor() {
  const { id } = useParams<{ id: string }>()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()
  const location = useLocation()
  const { data: project, isLoading } = useAdminProjectQuery(isNew ? undefined : id)

  const saveProject = useSaveProjectMutation()
  const replaceTags = useReplaceProjectTagsMutation()
  const replaceStats = useReplaceProjectStatsMutation()
  const replaceSkills = useReplaceProjectSkillsMutation()
  const { data: allSkills = [] } = useAdminSkills()

  const presetCategory = (location.state as { category?: ProjectCategoryRow } | null)?.category
  const [form, setForm] = useState<ProjectFormState>(
    presetCategory ? { ...emptyForm, category: presetCategory } : emptyForm,
  )
  const [slugTouched, setSlugTouched] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (project) {
      setForm({
        slug: project.slug,
        title: project.title,
        category: project.category,
        summary: project.summary,
        problem: project.problem,
        action: project.action,
        actionTechStack: project.action_tech_stack ?? [],
        solution: project.solution,
        awardTitle: project.award_title ?? '',
        awardBody: project.award_body ?? '',
        isPublished: project.is_published,
        heroMediaUrl: project.hero_media_url,
        heroMediaType: project.hero_media_type,
        tags: (project.project_tags ?? []).map((tag) => tag.tag),
        stats: (project.project_stats ?? [])
          .slice()
          .sort((a, b) => a.order_index - b.order_index)
          .map((stat) => ({ label: stat.label, value: stat.value, unit: stat.unit ?? '' })),
        skillIds: (project.project_skills ?? []).map((link) => link.skill_id),
      })
      setSlugTouched(true)
    }
  }, [project])

  if (!isNew && isLoading) {
    return <p className="mono text-sm text-graphite">Loading…</p>
  }

  const handleSave = async () => {
    const savedId = await saveProject.mutateAsync({
      id: isNew ? undefined : id,
      input: {
        slug: form.slug,
        title: form.title,
        category: form.category,
        summary: form.summary,
        hero_media_url: form.heroMediaUrl,
        hero_media_type: form.heroMediaType,
        problem: form.problem,
        action: form.action,
        action_tech_stack: form.actionTechStack,
        solution: form.solution,
        award_title: form.awardTitle || null,
        award_body: form.awardBody || null,
        is_published: form.isPublished,
        order_index: project?.order_index ?? 0,
      },
    })
    await replaceTags.mutateAsync({ projectId: savedId, tags: form.tags })
    await replaceStats.mutateAsync({
      projectId: savedId,
      stats: form.stats
        .filter((stat) => stat.label && stat.value)
        .map((stat) => ({ label: stat.label, value: stat.value, unit: stat.unit || undefined })),
    })
    await replaceSkills.mutateAsync({ projectId: savedId, skillIds: form.skillIds })
    setSaved(true)
    if (isNew) navigate(`/admin/projects/${savedId}`, { replace: true })
  }

  return (
    <div>
      <p className="mono text-xs uppercase tracking-wide text-plane">§Admin</p>
      <h1 className="font-display mt-1 text-2xl font-semibold text-ink">
        {isNew ? 'New project' : 'Edit project'}
      </h1>

      <div className="mt-6 grid max-w-2xl gap-4">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={form.title}
            onChange={(event) => {
              const title = event.target.value
              setForm((prev) => ({
                ...prev,
                title,
                slug: slugTouched ? prev.slug : slugify(title),
              }))
            }}
          />
        </div>
        <div>
          <Label htmlFor="category">Category</Label>
          <Select
            id="category"
            value={form.category}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, category: event.target.value as ProjectCategoryRow }))
            }
            className="w-48"
          >
            {projectCategories.map((category) => (
              <option key={category} value={category}>
                {projectCategoryLabels[category]}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true)
              setForm((prev) => ({ ...prev, slug: slugify(event.target.value) }))
            }}
          />
        </div>
        <div>
          <Label htmlFor="summary">Summary (one line, for the card view)</Label>
          <Textarea
            id="summary"
            rows={2}
            value={form.summary}
            onChange={(event) => setForm((prev) => ({ ...prev, summary: event.target.value }))}
          />
        </div>

        <FileUploadField
          label="Hero media"
          bucket="project-media"
          pathPrefix="hero"
          accept="image/*,video/*"
          maxSizeMb={50}
          currentUrl={form.heroMediaUrl}
          onUploaded={(url, mimeType) =>
            setForm((prev) => ({
              ...prev,
              heroMediaUrl: url,
              heroMediaType: mimeType.startsWith('video') ? 'video' : 'image',
            }))
          }
          onRemove={() =>
            setForm((prev) => ({ ...prev, heroMediaUrl: null, heroMediaType: null }))
          }
        />

        <TagInput
          label="Tags"
          values={form.tags}
          onChange={(tags) => setForm((prev) => ({ ...prev, tags }))}
          placeholder="Add a tag and press Enter"
        />

        <div>
          <Label htmlFor="problem">The Problem</Label>
          <Textarea
            id="problem"
            rows={3}
            value={form.problem}
            onChange={(event) => setForm((prev) => ({ ...prev, problem: event.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="action">The Action</Label>
          <Textarea
            id="action"
            rows={3}
            value={form.action}
            onChange={(event) => setForm((prev) => ({ ...prev, action: event.target.value }))}
          />
        </div>
        <TagInput
          label="Tech stack (for this project)"
          values={form.actionTechStack}
          onChange={(actionTechStack) => setForm((prev) => ({ ...prev, actionTechStack }))}
          placeholder="Add a technology and press Enter"
        />
        <SkillsChecklist
          allSkills={allSkills}
          selectedIds={form.skillIds}
          onChange={(skillIds) => setForm((prev) => ({ ...prev, skillIds }))}
        />

        <div>
          <Label htmlFor="solution">The Solution</Label>
          <Textarea
            id="solution"
            rows={3}
            value={form.solution}
            onChange={(event) => setForm((prev) => ({ ...prev, solution: event.target.value }))}
          />
        </div>

        <div>
          <Label htmlFor="award-title">Award title (optional)</Label>
          <Input
            id="award-title"
            value={form.awardTitle}
            onChange={(event) => setForm((prev) => ({ ...prev, awardTitle: event.target.value }))}
          />
        </div>
        <div>
          <Label htmlFor="award-body">Award detail (optional)</Label>
          <Textarea
            id="award-body"
            rows={2}
            value={form.awardBody}
            onChange={(event) => setForm((prev) => ({ ...prev, awardBody: event.target.value }))}
          />
        </div>

        <StatsEditor
          stats={form.stats}
          onChange={(stats) => setForm((prev) => ({ ...prev, stats }))}
        />

        <Checkbox
          label="Published"
          checked={form.isPublished}
          onChange={(event) => setForm((prev) => ({ ...prev, isPublished: event.target.checked }))}
        />

        <div className="flex items-center gap-3">
          <Button type="button" onClick={handleSave} disabled={saveProject.isPending}>
            {saveProject.isPending ? 'Saving…' : form.isPublished ? 'Publish' : 'Save changes'}
          </Button>
          {saved && (
            <span className="mono text-xs text-signal">
              {form.isPublished ? 'Published' : 'Saved'}
            </span>
          )}
        </div>
      </div>

      {!isNew && id && (
        <GalleryEditor projectId={id} media={project?.project_media ?? []} />
      )}

      {!isNew && id && (
        <SectionsEditor projectId={id} sections={project?.project_sections ?? []} />
      )}
    </div>
  )
}

function StatsEditor({
  stats,
  onChange,
}: {
  stats: StatFieldState[]
  onChange: (stats: StatFieldState[]) => void
}) {
  const updateStat = (index: number, patch: Partial<StatFieldState>) => {
    onChange(stats.map((stat, i) => (i === index ? { ...stat, ...patch } : stat)))
  }

  return (
    <div>
      <Label>Stats (leave empty if there's no real data)</Label>
      <div className="mt-1 space-y-2">
        {stats.map((stat, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
            <Input
              placeholder="Label"
              value={stat.label}
              onChange={(event) => updateStat(index, { label: event.target.value })}
            />
            <Input
              placeholder="Value"
              value={stat.value}
              onChange={(event) => updateStat(index, { value: event.target.value })}
            />
            <Input
              placeholder="Unit"
              value={stat.unit}
              onChange={(event) => updateStat(index, { unit: event.target.value })}
            />
            <Button
              type="button"
              variant="danger"
              onClick={() => onChange(stats.filter((_, i) => i !== index))}
            >
              Remove
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="secondary"
        className="mt-2"
        onClick={() => onChange([...stats, { label: '', value: '', unit: '' }])}
      >
        Add stat
      </Button>
    </div>
  )
}

function SkillsChecklist({
  allSkills,
  selectedIds,
  onChange,
}: {
  allSkills: SkillRow[]
  selectedIds: string[]
  onChange: (skillIds: string[]) => void
}) {
  const toggle = (skillId: string) => {
    onChange(
      selectedIds.includes(skillId)
        ? selectedIds.filter((id) => id !== skillId)
        : [...selectedIds, skillId],
    )
  }

  if (allSkills.length === 0) {
    return (
      <p className="mono text-xs text-graphite">
        No skills yet — add some in the Profile section first, then come back to link them here.
      </p>
    )
  }

  return (
    <div>
      <Label>Skills this project taught you</Label>
      <div className="mt-1 grid gap-3 sm:grid-cols-3">
        {skillCategoryOrder.map((category) => {
          const skillsInCategory = allSkills.filter((skill) => skill.category === category)
          if (skillsInCategory.length === 0) return null
          return (
            <div
              key={category}
              className="rounded-xl border border-graphite/15 bg-canvas p-3"
            >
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
    </div>
  )
}

function GalleryEditor({ projectId, media }: { projectId: string; media: ProjectMediaRow[] }) {
  const addMedia = useAddProjectMediaMutation()
  const deleteMedia = useDeleteProjectMediaMutation()
  const reorderMedia = useReorderProjectMediaMutation()
  const updateAlt = useUpdateProjectMediaAltMutation()
  const sorted = media.slice().sort((a, b) => a.order_index - b.order_index)

  const move = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= sorted.length) return
    const reordered = sorted.slice()
    const [item] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, item)
    reorderMedia.mutate({
      projectId,
      items: reordered.map((entry, i) => ({ id: entry.id, order_index: i })),
    })
  }

  return (
    <section className="mt-10 max-w-2xl">
      <p className="mono text-xs uppercase tracking-wide text-plane">§Gallery</p>
      <h2 className="font-display mt-1 text-xl font-semibold text-ink">Media gallery</h2>

      <div className="mt-4 space-y-2">
        {sorted.map((item, index) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-graphite/15 bg-canvas p-3"
          >
            {item.media_type === 'image' ? (
              <img
                src={item.media_url}
                alt={item.alt_text}
                className="h-14 w-14 rounded border border-graphite/20 object-cover"
              />
            ) : (
              <span className="mono text-xs text-graphite">video</span>
            )}
            <Input
              defaultValue={item.alt_text}
              placeholder="Alt text"
              className="flex-1"
              onBlur={(event) =>
                updateAlt.mutate({ id: item.id, projectId, altText: event.target.value })
              }
            />
            <div className="mono flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => move(index, -1)}
                className="text-graphite hover:text-ink"
                aria-label="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                className="text-graphite hover:text-ink"
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => deleteMedia.mutate({ id: item.id, projectId })}
                className="text-graphite hover:text-amber"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <FileUploadField
          label="Add image"
          bucket="project-media"
          pathPrefix="gallery"
          accept="image/*"
          maxSizeMb={5}
          onUploaded={(url) =>
            addMedia.mutate({
              projectId,
              mediaUrl: url,
              mediaType: 'image',
              altText: '',
              orderIndex: sorted.length,
            })
          }
        />
        <FileUploadField
          label="Add video"
          bucket="project-media"
          pathPrefix="gallery"
          accept="video/*"
          maxSizeMb={50}
          onUploaded={(url) =>
            addMedia.mutate({
              projectId,
              mediaUrl: url,
              mediaType: 'video',
              altText: '',
              orderIndex: sorted.length,
            })
          }
        />
      </div>
    </section>
  )
}

type SectionWithMedia = ProjectSectionRow & { project_section_media: ProjectSectionMediaRow[] }

function SectionsEditor({
  projectId,
  sections,
}: {
  projectId: string
  sections: SectionWithMedia[]
}) {
  const addSection = useAddProjectSectionMutation()
  const reorderSections = useReorderProjectSectionsMutation()
  const sorted = sections.slice().sort((a, b) => a.order_index - b.order_index)

  const move = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= sorted.length) return
    const reordered = sorted.slice()
    const [item] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, item)
    reorderSections.mutate({
      projectId,
      items: reordered.map((entry, i) => ({ id: entry.id, order_index: i })),
    })
  }

  return (
    <section className="mt-10 max-w-2xl">
      <p className="mono text-xs uppercase tracking-wide text-plane">§Sections</p>
      <h2 className="font-display mt-1 text-xl font-semibold text-ink">Custom sections</h2>
      <p className="mt-1 text-xs text-graphite">
        Appended after Solution. Give each one a label, and optionally text, media, or both.
      </p>

      <div className="mt-4 space-y-4">
        {sorted.map((section, index) => (
          <SectionEditorCard
            key={section.id}
            projectId={projectId}
            section={section}
            onMoveUp={() => move(index, -1)}
            onMoveDown={() => move(index, 1)}
            canMoveUp={index > 0}
            canMoveDown={index < sorted.length - 1}
          />
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        onClick={() =>
          addSection.mutate({ projectId, label: 'New section', orderIndex: sorted.length })
        }
      >
        Add section
      </Button>
    </section>
  )
}

function SectionEditorCard({
  projectId,
  section,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}: {
  projectId: string
  section: SectionWithMedia
  onMoveUp: () => void
  onMoveDown: () => void
  canMoveUp: boolean
  canMoveDown: boolean
}) {
  const updateSection = useUpdateProjectSectionMutation()
  const deleteSection = useDeleteProjectSectionMutation()
  const addMedia = useAddProjectSectionMediaMutation()
  const deleteMedia = useDeleteProjectSectionMediaMutation()
  const reorderMedia = useReorderProjectSectionMediaMutation()
  const updateAlt = useUpdateProjectSectionMediaAltMutation()

  const media = (section.project_section_media ?? [])
    .slice()
    .sort((a, b) => a.order_index - b.order_index)

  const moveMedia = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= media.length) return
    const reordered = media.slice()
    const [item] = reordered.splice(index, 1)
    reordered.splice(targetIndex, 0, item)
    reorderMedia.mutate({
      projectId,
      items: reordered.map((entry, i) => ({ id: entry.id, order_index: i })),
    })
  }

  return (
    <div className="rounded-xl border border-graphite/15 bg-canvas p-4">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <Label htmlFor={`section-label-${section.id}`}>Label</Label>
          <Input
            id={`section-label-${section.id}`}
            defaultValue={section.label}
            onBlur={(event) => {
              const label = event.target.value
              if (label !== section.label) {
                updateSection.mutate({ id: section.id, projectId, patch: { label } })
              }
            }}
          />
        </div>
        <div className="mono mt-6 flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={!canMoveUp}
            className="text-graphite hover:text-ink disabled:opacity-30"
            aria-label="Move section up"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={!canMoveDown}
            className="text-graphite hover:text-ink disabled:opacity-30"
            aria-label="Move section down"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => deleteSection.mutate({ id: section.id, projectId })}
            className="text-graphite hover:text-amber"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="mt-3">
        <Label htmlFor={`section-body-${section.id}`}>Text (optional)</Label>
        <Textarea
          id={`section-body-${section.id}`}
          rows={3}
          defaultValue={section.body}
          onBlur={(event) => {
            const body = event.target.value
            if (body !== section.body) {
              updateSection.mutate({ id: section.id, projectId, patch: { body } })
            }
          }}
        />
      </div>

      <div className="mt-3">
        <Label>Media (optional)</Label>
        <div className="mt-1 space-y-2">
          {media.map((item, index) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-graphite/15 bg-white/40 p-2"
            >
              {item.media_type === 'image' ? (
                <img
                  src={item.media_url}
                  alt={item.alt_text}
                  className="h-12 w-12 rounded border border-graphite/20 object-cover"
                />
              ) : (
                <span className="mono text-xs text-graphite">video</span>
              )}
              <Input
                defaultValue={item.alt_text}
                placeholder="Alt text"
                className="flex-1"
                onBlur={(event) =>
                  updateAlt.mutate({ id: item.id, projectId, altText: event.target.value })
                }
              />
              <div className="mono flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => moveMedia(index, -1)}
                  className="text-graphite hover:text-ink"
                  aria-label="Move media up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveMedia(index, 1)}
                  className="text-graphite hover:text-ink"
                  aria-label="Move media down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => deleteMedia.mutate({ id: item.id, projectId })}
                  className="text-graphite hover:text-amber"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <FileUploadField
            label="Add image"
            bucket="project-media"
            pathPrefix="sections"
            accept="image/*"
            maxSizeMb={5}
            onUploaded={(url) =>
              addMedia.mutate({
                projectId,
                sectionId: section.id,
                mediaUrl: url,
                mediaType: 'image',
                altText: '',
                orderIndex: media.length,
              })
            }
          />
          <FileUploadField
            label="Add video"
            bucket="project-media"
            pathPrefix="sections"
            accept="video/*"
            maxSizeMb={50}
            onUploaded={(url) =>
              addMedia.mutate({
                projectId,
                sectionId: section.id,
                mediaUrl: url,
                mediaType: 'video',
                altText: '',
                orderIndex: media.length,
              })
            }
          />
        </div>
      </div>
    </div>
  )
}
