import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  useAdminContactLinks,
  useAdminProfileRow,
  useAdminSkills,
  useCreateContactLinkMutation,
  useCreateSkillMutation,
  useDeleteContactLinkMutation,
  useDeleteSkillMutation,
  useSaveProfileMutation,
  useUpdateContactLinkMutation,
} from '../../lib/queries/profile'
import type { ContactLinkTypeRow, SkillCategoryRow } from '../../types/db'
import { Button, Checkbox, Input, Label, Select, Textarea } from '../../components/admin/AdminUI'
import { FileUploadField } from '../../components/admin/FileUploadField'
import { ImageUploadField } from '../../components/admin/ImageUploadField'

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  title: z.string().min(1, 'Title is required'),
  bio: z.string().min(1, 'Bio is required'),
  education_institution: z.string().min(1, 'Institution is required'),
  education_degree: z.string().min(1, 'Degree is required'),
  about_bio: z.string().optional(),
})

type ProfileFormValues = z.infer<typeof profileSchema>

const skillCategories: SkillCategoryRow[] = ['hardware', 'software', 'tools']
const contactTypes: ContactLinkTypeRow[] = ['email', 'linkedin', 'github']

export function ProfileEditor() {
  const { data: profileRow, isLoading: profileLoading } = useAdminProfileRow()
  const saveProfile = useSaveProfileMutation()
  const [resumeUrl, setResumeUrl] = useState<string | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema) })

  useEffect(() => {
    if (profileRow) {
      reset({
        name: profileRow.name,
        title: profileRow.title,
        bio: profileRow.bio,
        education_institution: profileRow.education_institution,
        education_degree: profileRow.education_degree,
        about_bio: profileRow.about_bio ?? '',
      })
      setResumeUrl(profileRow.resume_pdf_url)
      setPhotoUrl(profileRow.photo_url)
      setLogoUrl(profileRow.institution_logo_url)
    }
  }, [profileRow, reset])

  const onSubmit = async (values: ProfileFormValues) => {
    setSaved(false)
    await saveProfile.mutateAsync({
      id: profileRow?.id,
      input: {
        ...values,
        about_bio: values.about_bio || null,
        resume_pdf_url: resumeUrl,
        photo_url: photoUrl,
        institution_logo_url: logoUrl,
      },
    })
    setSaved(true)
  }

  if (profileLoading) {
    return <p className="mono text-sm text-graphite">Loading…</p>
  }

  return (
    <div className="space-y-12">
      <section>
        <p className="mono text-xs uppercase tracking-wide text-plane">§01</p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-ink">Profile</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 grid max-w-xl gap-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register('name')} />
            {errors.name && <p className="mt-1 text-xs text-amber">{errors.name.message}</p>}
          </div>
          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register('title')} />
            {errors.title && <p className="mt-1 text-xs text-amber">{errors.title.message}</p>}
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" rows={4} {...register('bio')} />
            {errors.bio && <p className="mt-1 text-xs text-amber">{errors.bio.message}</p>}
          </div>
          <div>
            <Label htmlFor="education_degree">Degree</Label>
            <Input id="education_degree" {...register('education_degree')} />
            {errors.education_degree && (
              <p className="mt-1 text-xs text-amber">{errors.education_degree.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="education_institution">Institution</Label>
            <Input id="education_institution" {...register('education_institution')} />
            {errors.education_institution && (
              <p className="mt-1 text-xs text-amber">{errors.education_institution.message}</p>
            )}
          </div>
          <ImageUploadField
            label="Institution logo"
            bucket="project-media"
            pathPrefix="profile"
            maxSizeMb={5}
            currentUrl={logoUrl}
            onUploaded={setLogoUrl}
            onRemove={() => setLogoUrl(null)}
          />
          <div>
            <Label htmlFor="about_bio">About / history (shown on the About card)</Label>
            <Textarea id="about_bio" rows={4} {...register('about_bio')} />
          </div>
          <FileUploadField
            label="Resume PDF"
            bucket="resume"
            pathPrefix="resume"
            accept="application/pdf"
            maxSizeMb={5}
            currentUrl={resumeUrl}
            onUploaded={setResumeUrl}
          />
          <ImageUploadField
            label="Profile photo"
            bucket="project-media"
            pathPrefix="profile"
            maxSizeMb={10}
            currentUrl={photoUrl}
            onUploaded={setPhotoUrl}
            onRemove={() => setPhotoUrl(null)}
          />
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </Button>
            {saved && <span className="mono text-xs text-signal">Profile saved</span>}
          </div>
        </form>
      </section>

      <SkillsManager />
      <ContactLinksManager />
    </div>
  )
}

function SkillsManager() {
  const { data: skills = [] } = useAdminSkills()
  const createSkill = useCreateSkillMutation()
  const deleteSkill = useDeleteSkillMutation()
  const [category, setCategory] = useState<SkillCategoryRow>('hardware')
  const [name, setName] = useState('')

  const handleAdd = async () => {
    const trimmed = name.trim()
    if (!trimmed) return
    await createSkill.mutateAsync({ category, name: trimmed, order_index: skills.length })
    setName('')
  }

  return (
    <section>
      <p className="mono text-xs uppercase tracking-wide text-plane">§02</p>
      <h2 className="font-display mt-1 text-xl font-semibold text-ink">Skills</h2>

      <div className="mt-4 flex flex-wrap items-end gap-2">
        <div>
          <Label htmlFor="skill-category">Category</Label>
          <Select
            id="skill-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as SkillCategoryRow)}
            className="w-40"
          >
            {skillCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex-1">
          <Label htmlFor="skill-name">Skill name</Label>
          <Input
            id="skill-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                handleAdd()
              }
            }}
          />
        </div>
        <Button type="button" variant="secondary" onClick={handleAdd}>
          Add skill
        </Button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {skillCategories.map((cat) => (
          <div key={cat} className="rounded-xl border border-graphite/15 bg-canvas p-3">
            <p className="mono text-[11px] uppercase tracking-wide text-signal">{cat}</p>
            <ul className="mt-2 space-y-1">
              {skills
                .filter((skill) => skill.category === cat)
                .map((skill) => (
                  <li key={skill.id} className="flex items-center justify-between text-sm text-ink">
                    {skill.name}
                    <button
                      type="button"
                      onClick={() => deleteSkill.mutate(skill.id)}
                      className="mono text-xs text-graphite hover:text-amber"
                      aria-label={`Delete ${skill.name}`}
                    >
                      Delete
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function ContactLinksManager() {
  const { data: links = [] } = useAdminContactLinks()
  const createLink = useCreateContactLinkMutation()
  const updateLink = useUpdateContactLinkMutation()
  const deleteLink = useDeleteContactLinkMutation()
  const [type, setType] = useState<ContactLinkTypeRow>('email')
  const [label, setLabel] = useState('')
  const [url, setUrl] = useState('')
  const [isPending, setIsPending] = useState(true)

  const handleAdd = async () => {
    if (!label.trim()) return
    await createLink.mutateAsync({ type, label: label.trim(), url: url.trim(), is_pending: isPending })
    setLabel('')
    setUrl('')
    setIsPending(true)
  }

  return (
    <section>
      <p className="mono text-xs uppercase tracking-wide text-plane">§03</p>
      <h2 className="font-display mt-1 text-xl font-semibold text-ink">Contact links</h2>

      <div className="mt-4 space-y-3">
        {links.map((link) => (
          <div
            key={link.id}
            className="grid grid-cols-1 items-end gap-2 rounded-xl border border-graphite/15 bg-canvas p-3 sm:grid-cols-[auto_1fr_1fr_auto_auto]"
          >
            <span className="mono text-xs uppercase tracking-wide text-graphite">{link.type}</span>
            <Input
              defaultValue={link.label}
              onBlur={(event) =>
                updateLink.mutate({
                  id: link.id,
                  input: { label: event.target.value, url: link.url, is_pending: link.is_pending },
                })
              }
            />
            <Input
              defaultValue={link.url}
              placeholder="https://…"
              onBlur={(event) =>
                updateLink.mutate({
                  id: link.id,
                  input: { label: link.label, url: event.target.value, is_pending: link.is_pending },
                })
              }
            />
            <Checkbox
              label="Pending"
              defaultChecked={link.is_pending}
              onChange={(event) =>
                updateLink.mutate({
                  id: link.id,
                  input: { label: link.label, url: link.url, is_pending: event.target.checked },
                })
              }
            />
            <Button type="button" variant="danger" onClick={() => deleteLink.mutate(link.id)}>
              Delete
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 items-end gap-2 sm:grid-cols-[auto_1fr_1fr_auto_auto]">
        <div>
          <Label htmlFor="link-type">Type</Label>
          <Select
            id="link-type"
            value={type}
            onChange={(event) => setType(event.target.value as ContactLinkTypeRow)}
          >
            {contactTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="link-label">Label</Label>
          <Input id="link-label" value={label} onChange={(event) => setLabel(event.target.value)} />
        </div>
        <div>
          <Label htmlFor="link-url">URL</Label>
          <Input
            id="link-url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://…"
          />
        </div>
        <Checkbox label="Pending" checked={isPending} onChange={(event) => setIsPending(event.target.checked)} />
        <Button type="button" variant="secondary" onClick={handleAdd}>
          Add link
        </Button>
      </div>
    </section>
  )
}
