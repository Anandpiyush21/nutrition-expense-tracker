import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useStorage } from '@/storage/StorageContext'
import type { ExportPayload } from '@/types/domain'

export function useExportData() {
  const storage = useStorage()
  return useMutation({ mutationFn: () => storage.exportData() })
}

export function useImportData() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: ExportPayload) => storage.importData(payload),
    onSuccess: () => qc.invalidateQueries(),
  })
}

export function useResetAllData() {
  const storage = useStorage()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => storage.resetAll(),
    onSuccess: () => qc.invalidateQueries(),
  })
}
