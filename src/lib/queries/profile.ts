import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase'
import type {
  ContactLinkRow,
  ContactLinkTypeRow,
  ProfileRow,
  SkillCategoryRow,
  SkillRow,
} from '../../types/db'
import type { ContactLink, ProfileData, Skill, SkillWithProjects } from '../../types/profile'

function mapSkillRow(row: SkillRow): Skill {
  return { category: row.category, name: row.name }
}

function mapContactLinkRow(row: ContactLinkRow): ContactLink {
  return { type: row.type, label: row.label, url: row.url, isPending: row.is_pending }
}

export function useProfileData() {
  return useQuery({
    queryKey: ['profile-data'],
    queryFn: async (): Promise<ProfileData | null> => {
      const [profileResult, skillsResult, linksResult] = await Promise.all([
        supabase.from('profile').select('*').maybeSingle(),
        supabase.from('skills').select('*').order('order_index'),
        supabase.from('contact_links').select('*').order('created_at'),
      ])
      if (profileResult.error) throw profileResult.error
      if (skillsResult.error) throw skillsResult.error
      if (linksResult.error) throw linksResult.error
      if (!profileResult.data) return null

      const row = profileResult.data as ProfileRow
      return {
        name: row.name,
        title: row.title,
        bio: row.bio,
        educationInstitution: row.education_institution,
        educationDegree: row.education_degree,
        resumeUrl: row.resume_pdf_url ?? undefined,
        photoUrl: row.photo_url ?? undefined,
        aboutBio: row.about_bio ?? undefined,
        institutionLogoUrl: row.institution_logo_url ?? undefined,
        skills: (skillsResult.data as SkillRow[]).map(mapSkillRow),
        contactLinks: (linksResult.data as ContactLinkRow[]).map(mapContactLinkRow),
      }
    },
  })
}

export function useAdminProfileRow() {
  return useQuery({
    queryKey: ['admin-profile-row'],
    queryFn: async (): Promise<ProfileRow | null> => {
      const { data, error } = await supabase.from('profile').select('*').maybeSingle()
      if (error) throw error
      return data as ProfileRow | null
    },
  })
}

export interface ProfileFormInput {
  name: string
  title: string
  bio: string
  education_institution: string
  education_degree: string
  resume_pdf_url: string | null
  photo_url: string | null
  about_bio: string | null
  institution_logo_url: string | null
}

export function useSaveProfileMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: ProfileFormInput }) => {
      if (id) {
        const { error } = await supabase
          .from('profile')
          .update({ ...input, updated_at: new Date().toISOString() })
          .eq('id', id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('profile').insert(input)
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile-row'] })
      queryClient.invalidateQueries({ queryKey: ['profile-data'] })
    },
  })
}

export function useAdminSkills() {
  return useQuery({
    queryKey: ['admin-skills'],
    queryFn: async (): Promise<SkillRow[]> => {
      const { data, error } = await supabase.from('skills').select('*').order('order_index')
      if (error) throw error
      return data as SkillRow[]
    },
  })
}

export function useCreateSkillMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      category: SkillCategoryRow
      name: string
      order_index: number
    }): Promise<string> => {
      const { data, error } = await supabase.from('skills').insert(input).select('id').single()
      if (error) throw error
      return (data as { id: string }).id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
      queryClient.invalidateQueries({ queryKey: ['profile-data'] })
    },
  })
}

export function useDeleteSkillMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('skills').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
      queryClient.invalidateQueries({ queryKey: ['profile-data'] })
    },
  })
}

export function useAdminContactLinks() {
  return useQuery({
    queryKey: ['admin-contact-links'],
    queryFn: async (): Promise<ContactLinkRow[]> => {
      const { data, error } = await supabase.from('contact_links').select('*').order('created_at')
      if (error) throw error
      return data as ContactLinkRow[]
    },
  })
}

export function useCreateContactLinkMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      type: ContactLinkTypeRow
      label: string
      url: string
      is_pending: boolean
    }) => {
      const { error } = await supabase.from('contact_links').insert(input)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contact-links'] })
      queryClient.invalidateQueries({ queryKey: ['profile-data'] })
    },
  })
}

export function useUpdateContactLinkMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string
      input: { label: string; url: string; is_pending: boolean }
    }) => {
      const { error } = await supabase.from('contact_links').update(input).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contact-links'] })
      queryClient.invalidateQueries({ queryKey: ['profile-data'] })
    },
  })
}

export function useDeleteContactLinkMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contact_links').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contact-links'] })
      queryClient.invalidateQueries({ queryKey: ['profile-data'] })
    },
  })
}

type SkillProjectJoinRow = SkillRow & {
  project_skills: { project: { slug: string; title: string; is_published: boolean } | null }[]
}

export function useSkillsWithProjects() {
  return useQuery({
    queryKey: ['skills-with-projects'],
    queryFn: async (): Promise<SkillWithProjects[]> => {
      const { data, error } = await supabase
        .from('skills')
        .select('*, project_skills(project:projects(slug, title, is_published))')
        .order('order_index')
      if (error) throw error
      return (data as SkillProjectJoinRow[]).map((row) => ({
        category: row.category,
        name: row.name,
        projects: row.project_skills
          .map((link) => link.project)
          .filter((project): project is { slug: string; title: string; is_published: boolean } =>
            Boolean(project?.is_published),
          )
          .map((project) => ({ slug: project.slug, title: project.title })),
      }))
    },
  })
}
