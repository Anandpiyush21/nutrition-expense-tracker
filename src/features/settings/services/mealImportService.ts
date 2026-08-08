import { z } from 'zod'
import type { Food, MealLog, MealType, Quantity, QuantityUnit } from '@/types/domain'
import { scaleNutrition, scaleCost, inferMealFromTime, todayDateString, nowTimeString } from '@/features/meals/services/mealService'

// The shape a structured AI response (or a hand-written JSON file) is
// expected to provide — matches the "Import from AI" requirement. AI output
// is never perfectly consistent (different unit words, "Breakfast" vs
// "breakfast", "08/08/2026" vs "2026-08-08", a wrapper object instead of a
// bare array...), so every entry is normalized leniently *before*
// validation, and — critically — each entry is validated independently.
// One malformed entry must never block the other 19 from importing.
const mealImportEntrySchema = z.object({
  food: z.string().trim().min(1),
  quantity: z.coerce.number().positive().default(1),
  unit: z.enum(['g', 'ml', 'piece', 'serving']).default('serving'),
  meal: z.enum(['breakfast', 'lunch', 'snack', 'dinner', 'lateNight']).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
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

export type MealImportEntry = z.infer<typeof mealImportEntrySchema>

export interface ResolvedImportEntry {
  entry: MealImportEntry
  log: MealLog
  matchedFood: Food | null
}

export interface UnresolvedImportEntry {
  raw: unknown
  reason: string
}

export interface MealImportResult {
  resolved: ResolvedImportEntry[]
  unresolved: UnresolvedImportEntry[]
}

const UNIT_ALIASES: Record<string, QuantityUnit> = {
  g: 'g', gram: 'g', grams: 'g', gm: 'g', gms: 'g',
  ml: 'ml', milliliter: 'ml', milliliters: 'ml', millilitre: 'ml', millilitres: 'ml',
  piece: 'piece', pieces: 'piece', pc: 'piece', pcs: 'piece', item: 'piece', items: 'piece', unit: 'piece', units: 'piece', whole: 'piece',
  serving: 'serving', servings: 'serving', portion: 'serving', portions: 'serving', bowl: 'serving', bowls: 'serving', plate: 'serving', plates: 'serving', cup: 'serving', cups: 'serving',
}

const MEAL_ALIASES: Record<string, MealType> = {
  breakfast: 'breakfast',
  lunch: 'lunch',
  snack: 'snack', snacks: 'snack', evening: 'snack', 'evening snack': 'snack',
  dinner: 'dinner', supper: 'dinner',
  latenight: 'lateNight', 'late night': 'lateNight', 'late-night': 'lateNight', midnight: 'lateNight',
}

/** Accepts YYYY-MM-DD as-is; otherwise tries a generic Date parse (handles "08/08/2026", "Aug 8 2026", ISO timestamps, ...) and reformats. Returns undefined (caller falls back to today) if truly unparseable. */
function normalizeDate(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return undefined
  // Non-ISO strings like "08/08/2026" are parsed by Date as LOCAL midnight.
  // Reading back with local getters (not the UTC/toISOString ones) avoids a
  // day-boundary shift for users east/west of UTC.
  const y = parsed.getFullYear()
  const m = String(parsed.getMonth() + 1).padStart(2, '0')
  const d = String(parsed.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Accepts HH:mm as-is; strips seconds ("20:30:00"); converts "8:30 PM"/"8:30am" to 24h. Returns undefined (caller falls back to now) if unparseable. */
function normalizeTime(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  const trimmed = value.trim()
  if (/^\d{2}:\d{2}$/.test(trimmed)) return trimmed
  if (/^\d{1,2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed.slice(0, trimmed.lastIndexOf(':')).padStart(5, '0')

  const ampm = trimmed.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i)
  if (ampm) {
    let hour = Number(ampm[1]) % 12
    if (ampm[3].toLowerCase() === 'pm') hour += 12
    return `${String(hour).padStart(2, '0')}:${ampm[2]}`
  }
  return undefined
}

function normalizeUnit(value: unknown): QuantityUnit | undefined {
  if (typeof value !== 'string') return undefined
  return UNIT_ALIASES[value.trim().toLowerCase()]
}

function normalizeMeal(value: unknown): MealType | undefined {
  if (typeof value !== 'string') return undefined
  return MEAL_ALIASES[value.trim().toLowerCase()]
}

function firstDefined<T>(...values: (T | undefined)[]): T | undefined {
  return values.find((v) => v !== undefined)
}

/** Loosens common AI response quirks (aliased keys, wrong-cased enums, varied date/time formats) into the shape mealImportEntrySchema expects — or returns null if the record is too malformed to salvage (e.g. no food name at all). */
function preprocessEntry(raw: unknown): Record<string, unknown> | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>

  const food = firstDefined(r.food, r.name, r.item, r.foodName, r.food_name)
  if (typeof food !== 'string' || !food.trim()) return null

  return {
    food,
    quantity: firstDefined(r.quantity, r.amount, r.qty),
    unit: normalizeUnit(firstDefined(r.unit, r.units)) ?? undefined,
    meal: normalizeMeal(r.meal),
    date: normalizeDate(r.date),
    time: normalizeTime(firstDefined(r.time, r.loggedAt)),
    calories: firstDefined(r.calories, r.kcal, r.energy),
    protein: r.protein,
    carbs: firstDefined(r.carbs, r.carbohydrates),
    fat: r.fat,
    fiber: firstDefined(r.fiber, r.fibre),
    sugar: r.sugar,
    sodium: r.sodium,
    cost: firstDefined(r.cost, r.price, r.amount_spent, r.cost_inr),
    notes: r.notes,
  }
}

/** Unwraps a top-level object with a common wrapper key ({"meals": [...]}, {"entries": [...]}, ...) into a bare array, so users/AI don't need to know the exact expected envelope. */
function extractArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'object' && raw !== null) {
    for (const key of ['meals', 'entries', 'items', 'data', 'logs', 'foods']) {
      const value = (raw as Record<string, unknown>)[key]
      if (Array.isArray(value)) return value
    }
  }
  return null
}

export interface ParseMealImportOutcome {
  ok: boolean
  entries: unknown[]
  error?: string
}

/** Top-level entry point: turns arbitrary JSON into a list of raw records to resolve, or a clear top-level error if the JSON isn't even array-shaped. */
export function parseMealImportJson(raw: unknown): ParseMealImportOutcome {
  const array = extractArray(raw)
  if (!array) {
    return { ok: false, entries: [], error: 'Expected a JSON array of meal entries (or an object containing one under "meals"/"entries"/"items").' }
  }
  if (array.length === 0) {
    return { ok: false, entries: [], error: 'The array is empty — nothing to import.' }
  }
  return { ok: true, entries: array }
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

export function resolveMealImportEntries(rawEntries: unknown[], foods: Food[]): MealImportResult {
  const resolved: ResolvedImportEntry[] = []
  const unresolved: UnresolvedImportEntry[] = []
  const today = todayDateString()
  const now = nowTimeString()

  for (const raw of rawEntries) {
    const preprocessed = preprocessEntry(raw)
    if (!preprocessed) {
      unresolved.push({ raw, reason: 'Missing a food name ("food") — could not identify what this entry is.' })
      continue
    }

    const parsed = mealImportEntrySchema.safeParse(preprocessed)
    if (!parsed.success) {
      unresolved.push({ raw, reason: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') })
      continue
    }

    const entry = parsed.data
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
      // nutrition figures (e.g. an AI estimate) — log it standalone, same
      // as Quick Add's ad-hoc entries (foodId: null).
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
      raw,
      reason: `No food named "${entry.food}" found in your database, and no nutrition figures were provided to log it standalone. Add it to Food Database first, or include at least "calories" in the entry.`,
    })
  }

  return { resolved, unresolved }
}
