import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase'
import type { AchievementRow } from '../../types/db'
import type { Achievement } from '../../types/achievement'

type AchievementJoinedRow = AchievementRow & { projects: { slug: string } | null }

function mapRow(row: AchievementJoinedRow): Achievement {
  return {
    title: row.title,
    issuingBody: row.issuing_body,
    date: row.date ?? undefined,
    description: row.description,
    linkedProjectSlug: row.projects?.slug,
  }
}

export function useAchievementsQuery() {
  return useQuery({
    queryKey: ['achievements'],
    queryFn: async (): Promise<Achievement[]> => {
      const { data, error } = await supabase
        .from('achievements')
        .select('*, projects(slug)')
        .order('order_index')
      if (error) throw error
      return (data as AchievementJoinedRow[]).map(mapRow)
    },
  })
}

export function useAdminAchievementsQuery() {
  return useQuery({
    queryKey: ['admin-achievements'],
    queryFn: async (): Promise<AchievementRow[]> => {
      const { data, error } = await supabase.from('achievements').select('*').order('order_index')
      if (error) throw error
      return data as AchievementRow[]
    },
  })
}

export interface AchievementFormInput {
  title: string
  issuing_body: string
  date: string | null
  description: string
  linked_project_id: string | null
  order_index: number
}

export function useSaveAchievementMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: AchievementFormInput }) => {
      if (id) {
        const { error } = await supabase.from('achievements').update(input).eq('id', id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('achievements').insert(input)
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-achievements'] })
      queryClient.invalidateQueries({ queryKey: ['achievements'] })
    },
  })
}

export function useDeleteAchievementMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('achievements').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-achievements'] })
      queryClient.invalidateQueries({ queryKey: ['achievements'] })
    },
  })
}
