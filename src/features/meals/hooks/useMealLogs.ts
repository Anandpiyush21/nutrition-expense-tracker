import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useStorage } from '@/storage/StorageContext'
import type { DateRange, MealLog } from '@/types/domain'

export const mealLogsQueryKey = (range?: DateRange) => ['mealLogs', range?.from ?? 'all', range?.to ?? 'all'] as const

export function useMealLogs(range?: DateRange) {
  const storage = useStorage()
  return useQuery({
    queryKey: mealLogsQueryKey(range),
    queryFn: () => storage.getMealLogs(range),
  })
}

export function useMealLogsForDate(date: string) {
  return useMealLogs({ from: date, to: date })
}

export function useSaveMealLog() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (log: MealLog) => storage.saveMealLog(log),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mealLogs'] }),
  })
}

export function useDeleteMealLog() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => storage.deleteMealLog(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mealLogs'] }),
  })
}
