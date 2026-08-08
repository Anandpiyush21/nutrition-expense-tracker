import { useMemo, useState } from 'react'
import { useFoods } from '@/features/foods/hooks/useFoods'
import { useMealLogs } from '@/features/meals/hooks/useMealLogs'
import { bucketByDay } from '@/features/dashboard/services/dashboardService'
import {
  averages,
  buildTrend,
  categoryFrequency,
  consistencyScore,
  longestStreak,
  mealDistribution,
  rangeDates,
  topFoods,
  type AnalyticsRange,
} from '../services/analyticsService'

export function useAnalyticsData() {
  const [range, setRange] = useState<AnalyticsRange>(30)
  const { from, to } = rangeDates(range)

  const foodsQuery = useFoods()
  const logsQuery = useMealLogs({ from, to })

  const derived = useMemo(() => {
    const logs = logsQuery.data ?? []
    const points = bucketByDay(logs, from, to)
    const trend = buildTrend(points)

    const categoryByFoodId = new Map((foodsQuery.data ?? []).map((f) => [f.id, f.category]))
    const loggedDates = new Set(logs.map((l) => l.date))

    return {
      trend,
      topFoods: topFoods(logs),
      mealDistribution: mealDistribution(logs),
      categoryFrequency: categoryFrequency(logs, categoryByFoodId),
      averages: averages(logs, range),
      streak: longestStreak(loggedDates),
      consistency: consistencyScore(loggedDates.size, range),
      loggedDates,
    }
  }, [logsQuery.data, foodsQuery.data, from, to, range])

  return {
    range,
    setRange,
    from,
    to,
    isLoading: logsQuery.isLoading || foodsQuery.isLoading,
    ...derived,
  }
}
