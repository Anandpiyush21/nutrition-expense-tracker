import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useStorage } from '@/storage/StorageContext'
import type { UserProfile } from '@/types/domain'

export const profileQueryKey = ['profile'] as const

export function useProfile() {
  const storage = useStorage()
  return useQuery({
    queryKey: profileQueryKey,
    queryFn: () => storage.getProfile(),
  })
}

export function useSaveProfile() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (profile: UserProfile) => storage.saveProfile(profile),
    onSuccess: (profile) => qc.setQueryData(profileQueryKey, profile),
  })
}
