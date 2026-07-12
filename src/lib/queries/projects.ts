import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase'
import type {
  ProjectCategoryRow,
  ProjectMediaRow,
  ProjectRow,
  ProjectSectionMediaRow,
  ProjectSectionRow,
  ProjectSkillRow,
  ProjectStatRow,
  ProjectTagRow,
} from '../../types/db'
import type {
  ProjectCardData,
  ProjectDetailData,
  ProjectSection,
  ProjectStat,
} from '../../types/project'

type ProjectSectionJoinedRow = ProjectSectionRow & {
  project_section_media: ProjectSectionMediaRow[]
}

type ProjectJoinedRow = ProjectRow & {
  project_tags: ProjectTagRow[]
  project_stats: ProjectStatRow[]
  project_media: ProjectMediaRow[]
  project_skills: ProjectSkillRow[]
  project_sections: ProjectSectionJoinedRow[]
}

const PROJECT_JOIN_SELECT =
  '*, project_tags(tag), project_stats(*), project_media(*), project_skills(skill_id, project_id), project_sections(*, project_section_media(*))'

function mapRowToCardData(row: ProjectJoinedRow): ProjectCardData {
  const stats: ProjectStat[] = (row.project_stats ?? [])
    .slice()
    .sort((a, b) => a.order_index - b.order_index)
    .map((stat) => ({ label: stat.label, value: stat.value, unit: stat.unit ?? undefined }))

  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    summary: row.summary,
    tags: (row.project_tags ?? []).map((tag) => tag.tag),
    heroImageUrl: row.hero_media_url ?? undefined,
    heroAlt: row.title,
    heroMediaType: row.hero_media_type ?? undefined,
    stats: stats.length > 0 ? stats : undefined,
    awardTitle: row.award_title ?? undefined,
  }
}

function mapRowToDetailData(row: ProjectJoinedRow): ProjectDetailData {
  const sections: ProjectSection[] = (row.project_sections ?? [])
    .slice()
    .sort((a, b) => a.order_index - b.order_index)
    .map((section) => ({
      id: section.id,
      label: section.label,
      body: section.body,
      media: (section.project_section_media ?? [])
        .slice()
        .sort((a, b) => a.order_index - b.order_index)
        .map((media) => ({ url: media.media_url, type: media.media_type, alt: media.alt_text })),
    }))

  return {
    ...mapRowToCardData(row),
    problem: row.problem,
    action: row.action,
    actionTechStack: row.action_tech_stack ?? [],
    solution: row.solution,
    awardBody: row.award_body ?? undefined,
    gallery: (row.project_media ?? [])
      .slice()
      .sort((a, b) => a.order_index - b.order_index)
      .map((media) => ({ url: media.media_url, type: media.media_type, alt: media.alt_text })),
    sections,
  }
}

export function useProjectsQuery() {
  return useQuery({
    queryKey: ['projects-published'],
    queryFn: async (): Promise<ProjectDetailData[]> => {
      const { data, error } = await supabase
        .from('projects')
        .select(PROJECT_JOIN_SELECT)
        .eq('is_published', true)
        .order('order_index')
      if (error) throw error
      return (data as ProjectJoinedRow[]).map(mapRowToDetailData)
    },
  })
}

export function useProjectBySlugQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['project-slug', slug],
    enabled: !!slug,
    queryFn: async (): Promise<ProjectDetailData | null> => {
      const { data, error } = await supabase
        .from('projects')
        .select(PROJECT_JOIN_SELECT)
        .eq('slug', slug as string)
        .eq('is_published', true)
        .maybeSingle()
      if (error) throw error
      return data ? mapRowToDetailData(data as ProjectJoinedRow) : null
    },
  })
}

export function useAdminProjectsQuery() {
  return useQuery({
    queryKey: ['admin-projects'],
    queryFn: async (): Promise<ProjectRow[]> => {
      const { data, error } = await supabase.from('projects').select('*').order('order_index')
      if (error) throw error
      return data as ProjectRow[]
    },
  })
}

export function useAdminProjectQuery(id: string | undefined) {
  return useQuery({
    queryKey: ['admin-project', id],
    enabled: !!id,
    queryFn: async (): Promise<ProjectJoinedRow | null> => {
      const { data, error } = await supabase
        .from('projects')
        .select(PROJECT_JOIN_SELECT)
        .eq('id', id as string)
        .maybeSingle()
      if (error) throw error
      return data as ProjectJoinedRow | null
    },
  })
}

function invalidateProjectQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  projectId?: string,
) {
  queryClient.invalidateQueries({ queryKey: ['admin-projects'] })
  queryClient.invalidateQueries({ queryKey: ['projects-published'] })
  if (projectId) queryClient.invalidateQueries({ queryKey: ['admin-project', projectId] })
}

export interface ProjectFormInput {
  slug: string
  title: string
  category: ProjectCategoryRow
  summary: string
  hero_media_url: string | null
  hero_media_type: 'image' | 'video' | null
  problem: string
  action: string
  action_tech_stack: string[]
  solution: string
  award_title: string | null
  award_body: string | null
  is_published: boolean
  order_index: number
}

export function useSaveProjectMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: ProjectFormInput }): Promise<string> => {
      if (id) {
        const { error } = await supabase
          .from('projects')
          .update({ ...input, updated_at: new Date().toISOString() })
          .eq('id', id)
        if (error) throw error
        return id
      }
      const { data, error } = await supabase.from('projects').insert(input).select('id').single()
      if (error) throw error
      return (data as { id: string }).id
    },
    onSuccess: (projectId) => invalidateProjectQueries(queryClient, projectId),
  })
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('projects').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => invalidateProjectQueries(queryClient),
  })
}

export function useReplaceProjectTagsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ projectId, tags }: { projectId: string; tags: string[] }) => {
      const { error: deleteError } = await supabase
        .from('project_tags')
        .delete()
        .eq('project_id', projectId)
      if (deleteError) throw deleteError
      if (tags.length > 0) {
        const { error: insertError } = await supabase
          .from('project_tags')
          .insert(tags.map((tag) => ({ project_id: projectId, tag })))
        if (insertError) throw insertError
      }
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useReplaceProjectSkillsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ projectId, skillIds }: { projectId: string; skillIds: string[] }) => {
      const { error: deleteError } = await supabase
        .from('project_skills')
        .delete()
        .eq('project_id', projectId)
      if (deleteError) throw deleteError
      if (skillIds.length > 0) {
        const { error: insertError } = await supabase
          .from('project_skills')
          .insert(skillIds.map((skillId) => ({ project_id: projectId, skill_id: skillId })))
        if (insertError) throw insertError
      }
    },
    onSuccess: (_data, vars) => {
      invalidateProjectQueries(queryClient, vars.projectId)
      queryClient.invalidateQueries({ queryKey: ['skills-with-projects'] })
    },
  })
}

export interface StatFormInput {
  label: string
  value: string
  unit?: string
}

export function useReplaceProjectStatsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ projectId, stats }: { projectId: string; stats: StatFormInput[] }) => {
      const { error: deleteError } = await supabase
        .from('project_stats')
        .delete()
        .eq('project_id', projectId)
      if (deleteError) throw deleteError
      if (stats.length > 0) {
        const { error: insertError } = await supabase.from('project_stats').insert(
          stats.map((stat, index) => ({
            project_id: projectId,
            label: stat.label,
            value: stat.value,
            unit: stat.unit || null,
            order_index: index,
          })),
        )
        if (insertError) throw insertError
      }
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useAddProjectMediaMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      projectId: string
      mediaUrl: string
      mediaType: 'image' | 'video'
      altText: string
      orderIndex: number
    }) => {
      const { error } = await supabase.from('project_media').insert({
        project_id: input.projectId,
        media_url: input.mediaUrl,
        media_type: input.mediaType,
        alt_text: input.altText,
        order_index: input.orderIndex,
      })
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useUpdateProjectMediaAltMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, altText }: { id: string; projectId: string; altText: string }) => {
      const { error } = await supabase.from('project_media').update({ alt_text: altText }).eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useDeleteProjectMediaMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('project_media').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useReorderProjectMediaMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      projectId,
      items,
    }: {
      projectId: string
      items: { id: string; order_index: number }[]
    }) => {
      await Promise.all(
        items.map((item) =>
          supabase.from('project_media').update({ order_index: item.order_index }).eq('id', item.id),
        ),
      )
      return projectId
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useAddProjectSectionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { projectId: string; label: string; orderIndex: number }) => {
      const { error } = await supabase.from('project_sections').insert({
        project_id: input.projectId,
        label: input.label,
        order_index: input.orderIndex,
      })
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useUpdateProjectSectionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string
      projectId: string
      patch: { label?: string; body?: string }
    }) => {
      const { error } = await supabase.from('project_sections').update(patch).eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useDeleteProjectSectionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('project_sections').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useReorderProjectSectionsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      projectId,
      items,
    }: {
      projectId: string
      items: { id: string; order_index: number }[]
    }) => {
      await Promise.all(
        items.map((item) =>
          supabase.from('project_sections').update({ order_index: item.order_index }).eq('id', item.id),
        ),
      )
      return projectId
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useAddProjectSectionMediaMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      projectId: string
      sectionId: string
      mediaUrl: string
      mediaType: 'image' | 'video'
      altText: string
      orderIndex: number
    }) => {
      const { error } = await supabase.from('project_section_media').insert({
        section_id: input.sectionId,
        media_url: input.mediaUrl,
        media_type: input.mediaType,
        alt_text: input.altText,
        order_index: input.orderIndex,
      })
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useUpdateProjectSectionMediaAltMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, altText }: { id: string; projectId: string; altText: string }) => {
      const { error } = await supabase
        .from('project_section_media')
        .update({ alt_text: altText })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useDeleteProjectSectionMediaMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id }: { id: string; projectId: string }) => {
      const { error } = await supabase.from('project_section_media').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}

export function useReorderProjectSectionMediaMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      projectId,
      items,
    }: {
      projectId: string
      items: { id: string; order_index: number }[]
    }) => {
      await Promise.all(
        items.map((item) =>
          supabase
            .from('project_section_media')
            .update({ order_index: item.order_index })
            .eq('id', item.id),
        ),
      )
      return projectId
    },
    onSuccess: (_data, vars) => invalidateProjectQueries(queryClient, vars.projectId),
  })
}
