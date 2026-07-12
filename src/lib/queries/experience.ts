import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase'
import type { ExperienceRow, SkillRow } from '../../types/db'
import type { ExperienceEntry } from '../../types/experience'

export type ExperienceJoinedRow = ExperienceRow & {
  experience_skills: { skill: SkillRow | null }[]
}

const EXPERIENCE_JOIN_SELECT = '*, experience_skills(skill:skills(*))'

function mapRow(row: ExperienceJoinedRow): ExperienceEntry {
  return {
    organization: row.organization,
    role: row.role,
    location: row.location || undefined,
    logoUrl: row.logo_url ?? undefined,
    startDate: row.start_date ?? undefined,
    endDate: row.end_date ?? undefined,
    responsibilities: row.responsibilities ?? [],
    keyOutcomes: row.key_outcomes,
    isPending: row.is_pending,
    skills: (row.experience_skills ?? [])
      .map((link) => link.skill)
      .filter((skill): skill is SkillRow => Boolean(skill))
      .map((skill) => ({ category: skill.category, name: skill.name })),
  }
}

export function useExperienceQuery() {
  return useQuery({
    queryKey: ['experience'],
    queryFn: async (): Promise<ExperienceEntry[]> => {
      const { data, error } = await supabase
        .from('experience')
        .select(EXPERIENCE_JOIN_SELECT)
        .order('order_index')
      if (error) throw error
      return (data as ExperienceJoinedRow[]).map(mapRow)
    },
  })
}

export function useAdminExperienceQuery() {
  return useQuery({
    queryKey: ['admin-experience'],
    queryFn: async (): Promise<ExperienceJoinedRow[]> => {
      const { data, error } = await supabase
        .from('experience')
        .select(EXPERIENCE_JOIN_SELECT)
        .order('order_index')
      if (error) throw error
      return data as ExperienceJoinedRow[]
    },
  })
}

export interface ExperienceFormInput {
  organization: string
  role: string
  location: string
  logo_url: string | null
  start_date: string | null
  end_date: string | null
  responsibilities: string[]
  key_outcomes: string
  is_pending: boolean
  order_index: number
}

function invalidateExperienceQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ['admin-experience'] })
  queryClient.invalidateQueries({ queryKey: ['experience'] })
}

export function useSaveExperienceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: ExperienceFormInput }): Promise<string> => {
      if (id) {
        const { error } = await supabase.from('experience').update(input).eq('id', id)
        if (error) throw error
        return id
      }
      const { data, error } = await supabase.from('experience').insert(input).select('id').single()
      if (error) throw error
      return (data as { id: string }).id
    },
    onSuccess: () => invalidateExperienceQueries(queryClient),
  })
}

export function useDeleteExperienceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('experience').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => invalidateExperienceQueries(queryClient),
  })
}

export function useReplaceExperienceSkillsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      experienceId,
      skillIds,
    }: {
      experienceId: string
      skillIds: string[]
    }) => {
      const { error: deleteError } = await supabase
        .from('experience_skills')
        .delete()
        .eq('experience_id', experienceId)
      if (deleteError) throw deleteError
      if (skillIds.length > 0) {
        const { error: insertError } = await supabase
          .from('experience_skills')
          .insert(skillIds.map((skillId) => ({ experience_id: experienceId, skill_id: skillId })))
        if (insertError) throw insertError
      }
    },
    onSuccess: () => {
      invalidateExperienceQueries(queryClient)
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
    },
  })
}
