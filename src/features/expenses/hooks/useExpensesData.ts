import { useMemo } from 'react'
import { useFoods } from '@/features/foods/hooks/useFoods'
import { useMealLogs } from '@/features/meals/hooks/useMealLogs'
import { useProfile } from '@/features/profile/hooks/useProfile'
import { DEFAULT_GOALS } from '@/types/domain'
import {
  averageDailyCost,
  averageMealCost,
  budgetForecast,
  categorySpending,
  cheapestProteinSources,
  periodSpending,
  topExpensiveFoods,
} from '../services/expenseService'

export function useExpensesData() {
  const today = new Date().toISOString().slice(0, 10)
  const yearStart = `${today.slice(0, 4)}-01-01`

  const profileQuery = useProfile()
  const logsQuery = useMealLogs({ from: yearStart, to: today })
  const foodsQuery = useFoods()

  const goals = profileQuery.data?.goals ?? DEFAULT_GOALS
  const currency = profileQuery.data?.currency ?? 'INR'

  const derived = useMemo(() => {
    const logs = logsQuery.data ?? []
    const foods = foodsQuery.data ?? []
    const categoryByFoodId = new Map(foods.map((f) => [f.id, f.category]))

    const monthFrom = `${today.slice(0, 7)}-01`
    const monthLogs = logs.filter((l) => l.date >= monthFrom)
    const dayOfMonth = new Date().getDate()

    return {
      period: periodSpending(logs, today),
      categoryBreakdown: categorySpending(monthLogs, categoryByFoodId),
      topExpensive: topExpensiveFoods(monthLogs),
      cheapestProtein: cheapestProteinSources(foods),
      avgMealCost: averageMealCost(monthLogs),
      avgDailyCost: averageDailyCost(monthLogs, dayOfMonth),
      forecast: budgetForecast(
        monthLogs.reduce((s, l) => s + (l.costSnapshot?.amount ?? 0), 0),
        goals.budgetMonthly,
      ),
    }
  }, [logsQuery.data, foodsQuery.data, today, goals.budgetMonthly])

  return {
    isLoading: profileQuery.isLoading || logsQuery.isLoading || foodsQuery.isLoading,
    currency,
    budgetMonthly: goals.budgetMonthly,
    ...derived,
  }
}
