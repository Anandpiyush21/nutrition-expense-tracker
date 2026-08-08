import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useStorage } from '@/storage/StorageContext'
import type { Goal } from '@/types/domain'

export const goalsQueryKey = ['goals'] as const

export function useGoals() {
  const storage = useStorage()
  return useQuery({ queryKey: goalsQueryKey, queryFn: () => storage.getGoals() })
}

export function useSaveGoal() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (goal: Goal) => storage.saveGoal(goal),
    onSuccess: () => qc.invalidateQueries({ queryKey: goalsQueryKey }),
  })
}

export function useDeleteGoal() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => storage.deleteGoal(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: goalsQueryKey }),
  })
}
