import { z } from 'zod'
import type { Food, MealLog, MealType, Quantity } from '@/types/domain'
import { scaleNutrition, scaleCost, inferMealFromTime, todayDateString, nowTimeString } from '@/features/meals/services/mealService'

// The shape a structured AI response (or a hand-written JSON file) is
// expected to provide — matches the "Import from AI" requirement: import
// structured JSON/CSV-derived records and validate before saving, without
// requiring every field. Anything my own app didn't already know about a
// food (its nutrition) can be supplied inline per-entry.
export const mealImportEntrySchema = z.object({
  food: z.string().trim().min(1, 'food name is required'),
  quantity: z.coerce.number().positive().default(1),
  unit: z.enum(['g', 'ml', 'piece', 'serving']).default('serving'),
  meal: z.enum(['breakfast', 'lunch', 'snack', 'dinner', 'lateNight']).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD').optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'time must be HH:mm').optional(),
  calories: z.coerce.number().min(0).optional(),
  protein: z.coerce.number().min(0).optional(),
  carbs: z.coerce.number().min(0).optional(),
  fat: z.coerce.number().min(0).optional(),
  fiber: z.coerce.number().min(0).optional(),
  sugar: z.coerce.number().min(0).optional(),
  sodium: z.coerce.number().min(0).optional(),
  cost: z.coerce.number().min(0).optional(),
  notes: z.string().trim().max(500).optional(),
})

export const mealImportSchema = z.array(mealImportEntrySchema).min(1, 'Provide at least one entry')

export type MealImportEntry = z.infer<typeof mealImportEntrySchema>

export interface ResolvedImportEntry {
  entry: MealImportEntry
  log: MealLog
  matchedFood: Food | null
}

export interface UnresolvedImportEntry {
  entry: MealImportEntry
  reason: string
}

export interface MealImportResult {
  resolved: ResolvedImportEntry[]
  unresolved: UnresolvedImportEntry[]
}

function normalize(name: string): string {
  return name.trim().toLowerCase()
}

/** Exact match first, then substring match (either direction), preferring the closest length match when several foods contain the query. */
function findMatchingFood(query: string, foods: Food[]): Food | null {
  const target = normalize(query)
  const exact = foods.find((f) => normalize(f.name) === target)
  if (exact) return exact

  const candidates = foods.filter((f) => {
    const name = normalize(f.name)
    return name.includes(target) || target.includes(name)
  })
  if (candidates.length === 0) return null

  candidates.sort((a, b) => Math.abs(a.name.length - target.length) - Math.abs(b.name.length - target.length))
  return candidates[0]
}

export function resolveMealImportEntries(entries: MealImportEntry[], foods: Food[]): MealImportResult {
  const resolved: ResolvedImportEntry[] = []
  const unresolved: UnresolvedImportEntry[] = []
  const today = todayDateString()
  const now = nowTimeString()

  for (const entry of entries) {
    const date = entry.date ?? today
    const time = entry.time ?? now
    const meal: MealType = entry.meal ?? inferMealFromTime(new Date(`${date}T${time}:00`))
    const quantity: Quantity = { amount: entry.quantity, unit: entry.unit }
    const matchedFood = findMatchingFood(entry.food, foods)

    if (matchedFood) {
      resolved.push({
        entry,
        matchedFood,
        log: {
          id: crypto.randomUUID(),
          date,
          time,
          meal,
          foodId: matchedFood.id,
          sourceType: 'food',
          foodNameSnapshot: matchedFood.name,
          quantity,
          nutritionSnapshot: scaleNutrition(matchedFood, quantity),
          costSnapshot: entry.cost !== undefined ? { amount: entry.cost, currency: matchedFood.price?.currency ?? 'INR' } : scaleCost(matchedFood, quantity),
          notes: entry.notes,
          deleted: false,
          createdAt: new Date().toISOString(),
        },
      })
      continue
    }

    if (entry.calories !== undefined) {
      // No matching food in the database, but the entry carries its own
      // nutrition figures (e.g. from an AI estimate) — log it standalone,
      // same as Quick Add's ad-hoc entries (foodId: null).
      resolved.push({
        entry,
        matchedFood: null,
        log: {
          id: crypto.randomUUID(),
          date,
          time,
          meal,
          foodId: null,
          sourceType: 'food',
          foodNameSnapshot: entry.food,
          quantity,
          nutritionSnapshot: {
            calories: entry.calories,
            protein: entry.protein ?? 0,
            carbs: entry.carbs ?? 0,
            fat: entry.fat ?? 0,
            fiber: entry.fiber ?? 0,
            sugar: entry.sugar ?? 0,
            sodium: entry.sodium ?? 0,
          },
          costSnapshot: entry.cost !== undefined ? { amount: entry.cost, currency: 'INR' } : undefined,
          notes: entry.notes,
          deleted: false,
          createdAt: new Date().toISOString(),
        },
      })
      continue
    }

    unresolved.push({
      entry,
      reason: `No food named "${entry.food}" found in your database, and no nutrition figures were provided to log it standalone. Add it to Food Database first, or include at least "calories" in the entry.`,
    })
  }

  return { resolved, unresolved }
}
