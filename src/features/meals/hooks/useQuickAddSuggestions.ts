import { useMemo } from 'react'
import type { Food, MealLog, MealType } from '@/types/domain'

const RECENT_DAYS_WINDOW = 30
const MAX_SUGGESTIONS = 10

/**
 * Ranks foods for the Quick Add grid: foods tagged for the current meal
 * first, then foods frequently logged for this meal historically, then
 * favorites, then everything else. This is what lets "frequently used foods
 * automatically appear first" per the product spec, without needing any
 * server-side ML — just counting the user's own logs.
 */
export function useQuickAddSuggestions(foods: Food[] | undefined, mealLogs: MealLog[] | undefined, meal: MealType) {
  return useMemo(() => {
    if (!foods) return []

    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - RECENT_DAYS_WINDOW)
    const cutoffStr = cutoff.toISOString().slice(0, 10)

    const frequency = new Map<string, number>()
    for (const log of mealLogs ?? []) {
      if (log.meal !== meal || log.date < cutoffStr || !log.foodId) continue
      frequency.set(log.foodId, (frequency.get(log.foodId) ?? 0) + 1)
    }

    const score = (food: Food) => {
      let s = 0
      if (food.mealSuggestions.includes(meal)) s += 100
      s += (frequency.get(food.id) ?? 0) * 10
      if (food.favorite) s += 5
      return s
    }

    return [...foods]
      .filter((f) => !f.archived)
      .map((food) => ({ food, score: score(food) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SUGGESTIONS)
      .map((entry) => entry.food)
  }, [foods, mealLogs, meal])
}
