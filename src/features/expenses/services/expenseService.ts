import type { Food, MealLog } from '@/types/domain'

export function sumCost(logs: MealLog[]): number {
  return Math.round(logs.reduce((sum, l) => sum + (l.costSnapshot?.amount ?? 0), 0) * 100) / 100
}

export interface PeriodSpending {
  today: number
  week: number
  month: number
  year: number
}

/** All four figures derived from one year-to-date fetch, sliced by date — avoids four separate queries. */
export function periodSpending(logsYearToDate: MealLog[], today: string): PeriodSpending {
  const weekFrom = (() => {
    const d = new Date(`${today}T00:00:00`)
    d.setDate(d.getDate() - 6)
    return d.toISOString().slice(0, 10)
  })()
  const monthFrom = `${today.slice(0, 7)}-01`

  return {
    today: sumCost(logsYearToDate.filter((l) => l.date === today)),
    week: sumCost(logsYearToDate.filter((l) => l.date >= weekFrom)),
    month: sumCost(logsYearToDate.filter((l) => l.date >= monthFrom)),
    year: sumCost(logsYearToDate),
  }
}

export interface CategorySpendingEntry {
  category: string
  amount: number
  pct: number
}

export function categorySpending(logs: MealLog[], categoryByFoodId: Map<string, string>, limit = 8): CategorySpendingEntry[] {
  const byCategory = new Map<string, number>()
  let total = 0
  for (const log of logs) {
    const amount = log.costSnapshot?.amount ?? 0
    if (amount <= 0) continue
    const category = (log.foodId && categoryByFoodId.get(log.foodId)) || 'Uncategorized'
    byCategory.set(category, (byCategory.get(category) ?? 0) + amount)
    total += amount
  }
  return [...byCategory.entries()]
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
      pct: total > 0 ? Math.round((amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
}

export interface FoodSpendingEntry {
  name: string
  amount: number
  count: number
}

export function topExpensiveFoods(logs: MealLog[], limit = 8): FoodSpendingEntry[] {
  const byName = new Map<string, FoodSpendingEntry>()
  for (const log of logs) {
    const amount = log.costSnapshot?.amount ?? 0
    if (amount <= 0) continue
    const existing = byName.get(log.foodNameSnapshot)
    if (existing) {
      existing.amount += amount
      existing.count += 1
    } else {
      byName.set(log.foodNameSnapshot, { name: log.foodNameSnapshot, amount, count: 1 })
    }
  }
  return [...byName.values()]
    .map((e) => ({ ...e, amount: Math.round(e.amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
}

export interface ProteinValueEntry {
  name: string
  costPerGramProtein: number
  proteinPerServing: number
  pricePerServing: number
}

/** Ranks priced, protein-containing foods by $/g of protein — cheapest first — to answer "cheapest protein source". */
export function cheapestProteinSources(foods: Food[], limit = 8): ProteinValueEntry[] {
  return foods
    .filter((f) => !f.archived && f.price && f.price.amount > 0 && f.nutrition.protein > 0)
    .map((f) => ({
      name: f.name,
      costPerGramProtein: Math.round((f.price!.amount / f.nutrition.protein) * 1000) / 1000,
      proteinPerServing: f.nutrition.protein,
      pricePerServing: f.price!.amount,
    }))
    .sort((a, b) => a.costPerGramProtein - b.costPerGramProtein)
    .slice(0, limit)
}

export function averageMealCost(logs: MealLog[]): number {
  if (logs.length === 0) return 0
  return Math.round((sumCost(logs) / logs.length) * 100) / 100
}

export function averageDailyCost(logs: MealLog[], days: number): number {
  if (days <= 0) return 0
  return Math.round((sumCost(logs) / days) * 100) / 100
}

export interface BudgetForecast {
  spentSoFar: number
  remaining: number
  pctUsed: number
  projectedTotal: number
  onTrack: boolean
}

export function budgetForecast(spentThisMonth: number, budgetMonthly: number, today = new Date()): BudgetForecast {
  const dayOfMonth = today.getDate()
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const dailyRate = dayOfMonth > 0 ? spentThisMonth / dayOfMonth : 0
  const projectedTotal = Math.round(dailyRate * daysInMonth * 100) / 100
  const remaining = Math.round((budgetMonthly - spentThisMonth) * 100) / 100

  return {
    spentSoFar: Math.round(spentThisMonth * 100) / 100,
    remaining,
    pctUsed: budgetMonthly > 0 ? Math.min(100, Math.round((spentThisMonth / budgetMonthly) * 100)) : 0,
    projectedTotal,
    onTrack: budgetMonthly <= 0 || projectedTotal <= budgetMonthly,
  }
}
