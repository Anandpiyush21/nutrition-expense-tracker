import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useStorage } from '@/storage/StorageContext'
import type { Food } from '@/types/domain'
import { duplicateFood } from '../services/foodService'

export const foodsQueryKey = ['foods'] as const

export function useFoods() {
  const storage = useStorage()
  return useQuery({
    queryKey: foodsQueryKey,
    queryFn: () => storage.getFoods(),
  })
}

export function useSaveFood() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (food: Food) => storage.saveFood(food),
    onMutate: async (food) => {
      await qc.cancelQueries({ queryKey: foodsQueryKey })
      const previous = qc.getQueryData<Food[]>(foodsQueryKey) ?? []
      const next = previous.some((f) => f.id === food.id)
        ? previous.map((f) => (f.id === food.id ? food : f))
        : [...previous, food]
      qc.setQueryData(foodsQueryKey, next)
      return { previous }
    },
    onError: (_err, _food, ctx) => {
      if (ctx) qc.setQueryData(foodsQueryKey, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: foodsQueryKey }),
  })
}

export function useDeleteFood() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => storage.deleteFood(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: foodsQueryKey })
      const previous = qc.getQueryData<Food[]>(foodsQueryKey) ?? []
      qc.setQueryData(foodsQueryKey, previous.filter((f) => f.id !== id))
      return { previous }
    },
    onError: (_err, _id, ctx) => {
      if (ctx) qc.setQueryData(foodsQueryKey, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: foodsQueryKey }),
  })
}

export function useDuplicateFood() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (food: Food) => storage.saveFood(duplicateFood(food)),
    onSuccess: () => qc.invalidateQueries({ queryKey: foodsQueryKey }),
  })
}

export function useToggleFavoriteFood() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (food: Food) => storage.saveFood({ ...food, favorite: !food.favorite, updatedAt: new Date().toISOString() }),
    onMutate: async (food) => {
      await qc.cancelQueries({ queryKey: foodsQueryKey })
      const previous = qc.getQueryData<Food[]>(foodsQueryKey) ?? []
      qc.setQueryData(
        foodsQueryKey,
        previous.map((f) => (f.id === food.id ? { ...f, favorite: !f.favorite } : f)),
      )
      return { previous }
    },
    onError: (_err, _food, ctx) => {
      if (ctx) qc.setQueryData(foodsQueryKey, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: foodsQueryKey }),
  })
}

export function useArchiveFood() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (food: Food) => storage.saveFood({ ...food, archived: true, updatedAt: new Date().toISOString() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: foodsQueryKey }),
  })
}
