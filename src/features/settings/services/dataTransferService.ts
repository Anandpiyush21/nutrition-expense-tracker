import { z } from 'zod'
import type { ExportPayload } from '@/types/domain'

// Deliberately loose on nested shapes (.passthrough()) — this validates that
// an uploaded file is structurally an export of *this* app (right top-level
// arrays, right version) without becoming brittle against minor schema
// evolution across app versions. Per-record correctness is the storage
// provider's problem (it just upserts by id).
const recordSchema = z.object({ id: z.string() }).passthrough()

export const exportPayloadSchema = z.object({
  exportedAt: z.string(),
  version: z.literal(1),
  profile: z.object({}).passthrough().nullable(),
  foods: z.array(recordSchema),
  recipes: z.array(recordSchema),
  mealLogs: z.array(recordSchema),
  dailySummaries: z.array(z.object({ date: z.string() }).passthrough()),
  goals: z.array(recordSchema),
})

export interface ImportValidationResult {
  valid: boolean
  payload?: ExportPayload
  error?: string
  counts?: { foods: number; recipes: number; mealLogs: number; goals: number }
}

export function validateExportPayload(json: unknown): ImportValidationResult {
  const result = exportPayloadSchema.safeParse(json)
  if (!result.success) {
    return { valid: false, error: result.error.issues[0]?.message ?? 'File is not a valid backup.' }
  }
  const payload = result.data as unknown as ExportPayload
  return {
    valid: true,
    payload,
    counts: {
      foods: payload.foods.length,
      recipes: payload.recipes.length,
      mealLogs: payload.mealLogs.length,
      goals: payload.goals.length,
    },
  }
}

export function readFileAsJson(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)))
      } catch {
        reject(new Error('File is not valid JSON.'))
      }
    }
    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.readAsText(file)
  })
}

export function downloadExportPayload(payload: ExportPayload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const date = payload.exportedAt.slice(0, 10)
  a.href = url
  a.download = `nutrition-tracker-backup-${date}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
