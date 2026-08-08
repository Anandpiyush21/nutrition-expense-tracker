import type { MealLog, MealType } from '@/types/domain'
import { totalsForLogs, type DayPoint } from '@/features/dashboard/services/dashboardService'

export type AnalyticsRange = 7 | 30 | 90

export function rangeDates(days: AnalyticsRange): { from: string; to: string } {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (days - 1))
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) }
}

export interface TrendPoint {
  date: string
  label: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  cost: number
}

export function buildTrend(points: DayPoint[]): TrendPoint[] {
  return points.map((p) => ({
    date: p.date,
    label: new Date(`${p.date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    calories: Math.round(p.totals.calories),
    protein: Math.round(p.totals.protein * 10) / 10,
    carbs: Math.round(p.totals.carbs * 10) / 10,
    fat: Math.round(p.totals.fat * 10) / 10,
    fiber: Math.round(p.totals.fiber * 10) / 10,
    cost: Math.round(p.totals.cost * 100) / 100,
  }))
}

export interface FoodRank {
  name: string
  count: number
  calories: number
  protein: number
  cost: number
}

export function topFoods(logs: MealLog[], limit = 8): FoodRank[] {
  const byName = new Map<string, FoodRank>()
  for (const log of logs) {
    const existing = byName.get(log.foodNameSnapshot)
    if (existing) {
      existing.count += 1
      existing.calories += log.nutritionSnapshot.calories
      existing.protein += log.nutritionSnapshot.protein
      existing.cost += log.costSnapshot?.amount ?? 0
    } else {
      byName.set(log.foodNameSnapshot, {
        name: log.foodNameSnapshot,
        count: 1,
        calories: log.nutritionSnapshot.calories,
        protein: log.nutritionSnapshot.protein,
        cost: log.costSnapshot?.amount ?? 0,
      })
    }
  }
  return [...byName.values()].sort((a, b) => b.count - a.count).slice(0, limit)
}

export interface MealDistributionEntry {
  meal: MealType
  calories: number
  pct: number
}

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'snack', 'dinner', 'lateNight']

export function mealDistribution(logs: MealLog[]): MealDistributionEntry[] {
  const byMeal = new Map<MealType, number>()
  let total = 0
  for (const log of logs) {
    byMeal.set(log.meal, (byMeal.get(log.meal) ?? 0) + log.nutritionSnapshot.calories)
    total += log.nutritionSnapshot.calories
  }
  const meals = [...new Set([...MEAL_ORDER, ...byMeal.keys()])].filter((m) => byMeal.has(m))
  return meals.map((meal) => {
    const calories = byMeal.get(meal) ?? 0
    return { meal, calories: Math.round(calories), pct: total > 0 ? Math.round((calories / total) * 100) : 0 }
  })
}

export interface CategoryFrequencyEntry {
  category: string
  count: number
}

export function categoryFrequency(logs: MealLog[], categoryByFoodId: Map<string, string>, limit = 8): CategoryFrequencyEntry[] {
  const byCategory = new Map<string, number>()
  for (const log of logs) {
    const category = (log.foodId && categoryByFoodId.get(log.foodId)) || 'Uncategorized'
    byCategory.set(category, (byCategory.get(category) ?? 0) + 1)
  }
  return [...byCategory.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function averages(logs: MealLog[], days: number) {
  const totals = totalsForLogs(logs)
  const safeDays = Math.max(1, days)
  return {
    avgCalories: Math.round(totals.calories / safeDays),
    avgProtein: Math.round((totals.protein / safeDays) * 10) / 10,
    avgSpend: Math.round((totals.cost / safeDays) * 100) / 100,
  }
}

/** Longest run of consecutive days (up to today) with at least one meal logged. */
export function longestStreak(loggedDates: Set<string>): number {
  if (loggedDates.size === 0) return 0
  let longest = 0
  let current = 0
  const cursor = new Date()
  // Walk backwards from today; stop once we hit a gap AND we're past the current run start check.
  // Simpler: walk backwards up to 400 days, counting consecutive logged days from the most recent run and tracking the max run seen.
  for (let i = 0; i < 400; i++) {
    const dateStr = cursor.toISOString().slice(0, 10)
    if (loggedDates.has(dateStr)) {
      current += 1
      longest = Math.max(longest, current)
    } else {
      current = 0
    }
    cursor.setDate(cursor.getDate() - 1)
  }
  return longest
}

export function consistencyScore(loggedDaysInRange: number, rangeDays: number): number {
  if (rangeDays <= 0) return 0
  return Math.round((loggedDaysInRange / rangeDays) * 100)
}
