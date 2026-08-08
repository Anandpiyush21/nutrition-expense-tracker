import { EMPTY_NUTRITION, type MealLog, type NutritionFacts } from '@/types/domain'

export interface DayTotals extends NutritionFacts {
  cost: number
  mealCount: number
}

export function emptyDayTotals(): DayTotals {
  return { ...EMPTY_NUTRITION, cost: 0, mealCount: 0 }
}

export function totalsForLogs(logs: MealLog[]): DayTotals {
  return logs.reduce<DayTotals>((acc, log) => {
    acc.calories += log.nutritionSnapshot.calories
    acc.protein += log.nutritionSnapshot.protein
    acc.carbs += log.nutritionSnapshot.carbs
    acc.fat += log.nutritionSnapshot.fat
    acc.fiber += log.nutritionSnapshot.fiber
    acc.sugar += log.nutritionSnapshot.sugar
    acc.sodium += log.nutritionSnapshot.sodium
    acc.cost += log.costSnapshot?.amount ?? 0
    acc.mealCount += 1
    return acc
  }, emptyDayTotals())
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10
}

export interface DayPoint {
  date: string
  totals: DayTotals
}

/** Buckets logs by date across the given inclusive [from, to] range, filling gaps with zeroed days so charts never show missing bars. */
export function bucketByDay(logs: MealLog[], from: string, to: string): DayPoint[] {
  const byDate = new Map<string, MealLog[]>()
  for (const log of logs) {
    const bucket = byDate.get(log.date) ?? []
    bucket.push(log)
    byDate.set(log.date, bucket)
  }

  const points: DayPoint[] = []
  const cursor = new Date(from)
  const end = new Date(to)
  while (cursor <= end) {
    const date = cursor.toISOString().slice(0, 10)
    points.push({ date, totals: totalsForLogs(byDate.get(date) ?? []) })
    cursor.setDate(cursor.getDate() + 1)
  }
  return points
}

export interface FoodFrequencyEntry {
  name: string
  count: number
  calories: number
}

export function mostEatenFood(logs: MealLog[]): FoodFrequencyEntry | null {
  const byName = new Map<string, FoodFrequencyEntry>()
  for (const log of logs) {
    const existing = byName.get(log.foodNameSnapshot)
    if (existing) {
      existing.count += 1
      existing.calories += log.nutritionSnapshot.calories
    } else {
      byName.set(log.foodNameSnapshot, { name: log.foodNameSnapshot, count: 1, calories: log.nutritionSnapshot.calories })
    }
  }
  let top: FoodFrequencyEntry | null = null
  for (const entry of byName.values()) {
    if (!top || entry.count > top.count) top = entry
  }
  return top
}

export function progressPct(value: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.round((value / target) * 100))
}
