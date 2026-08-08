import { useMemo } from 'react'
import { useMealLogs } from '@/features/meals/hooks/useMealLogs'
import { useProfile } from '@/features/profile/hooks/useProfile'
import { DEFAULT_GOALS } from '@/types/domain'
import { bucketByDay, mostEatenFood, totalsForLogs } from '../services/dashboardService'

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

const HISTORY_DAYS = 30

export function useDashboardData() {
  const today = new Date().toISOString().slice(0, 10)
  const from = daysAgo(HISTORY_DAYS)

  const profileQuery = useProfile()
  const logsQuery = useMealLogs({ from, to: today })

  const goals = profileQuery.data?.goals ?? DEFAULT_GOALS
  const currency = profileQuery.data?.currency ?? 'INR'

  const derived = useMemo(() => {
    const logs = logsQuery.data ?? []
    const todaysLogs = logs.filter((l) => l.date === today)
    const todayTotals = totalsForLogs(todaysLogs)

    const weekFrom = daysAgo(6)
    const weekPoints = bucketByDay(logs, weekFrom, today)
    const weekTotals = totalsForLogs(logs.filter((l) => l.date >= weekFrom))

    const monthTotals = totalsForLogs(logs)
    const activeDays = new Set(logs.map((l) => l.date)).size

    const timeline = [...todaysLogs].sort((a, b) => b.time.localeCompare(a.time))

    return {
      todayTotals,
      weekPoints,
      weekTotals,
      monthTotals,
      activeDaysInWindow: activeDays,
      timeline,
      mostEatenToday: mostEatenFood(todaysLogs),
    }
  }, [logsQuery.data, today])

  return {
    isLoading: profileQuery.isLoading || logsQuery.isLoading,
    goals,
    currency,
    profile: profileQuery.data,
    ...derived,
  }
}
