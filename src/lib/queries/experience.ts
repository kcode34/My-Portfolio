import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../supabase'
import type { ExperienceRow } from '../../types/db'
import type { ExperienceEntry } from '../../types/experience'

function mapRow(row: ExperienceRow): ExperienceEntry {
  return {
    organization: row.organization,
    role: row.role,
    startDate: row.start_date ?? undefined,
    endDate: row.end_date ?? undefined,
    responsibilities: row.responsibilities ?? [],
    keyOutcomes: row.key_outcomes,
    isPending: row.is_pending,
  }
}

export function useExperienceQuery() {
  return useQuery({
    queryKey: ['experience'],
    queryFn: async (): Promise<ExperienceEntry[]> => {
      const { data, error } = await supabase.from('experience').select('*').order('order_index')
      if (error) throw error
      return (data as ExperienceRow[]).map(mapRow)
    },
  })
}

export function useAdminExperienceQuery() {
  return useQuery({
    queryKey: ['admin-experience'],
    queryFn: async (): Promise<ExperienceRow[]> => {
      const { data, error } = await supabase.from('experience').select('*').order('order_index')
      if (error) throw error
      return data as ExperienceRow[]
    },
  })
}

export interface ExperienceFormInput {
  organization: string
  role: string
  start_date: string | null
  end_date: string | null
  responsibilities: string[]
  key_outcomes: string
  is_pending: boolean
  order_index: number
}

export function useSaveExperienceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: ExperienceFormInput }) => {
      if (id) {
        const { error } = await supabase.from('experience').update(input).eq('id', id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('experience').insert(input)
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] })
      queryClient.invalidateQueries({ queryKey: ['experience'] })
    },
  })
}

export function useDeleteExperienceMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('experience').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] })
      queryClient.invalidateQueries({ queryKey: ['experience'] })
    },
  })
}
