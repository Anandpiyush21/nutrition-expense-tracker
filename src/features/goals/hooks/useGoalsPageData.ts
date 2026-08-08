import { useMemo } from 'react'
import { useProfile } from '@/features/profile/hooks/useProfile'
import { useMealLogs } from '@/features/meals/hooks/useMealLogs'
import { useGoals } from './useGoals'
import { goalProgressValue, goalPct, goalRemaining } from '../services/goalService'
import { DEFAULT_GOALS } from '@/types/domain'

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export function useGoalsPageData() {
  const today = new Date().toISOString().slice(0, 10)
  const profileQuery = useProfile()
  const goalsQuery = useGoals()
  const logsQuery = useMealLogs({ from: daysAgo(31), to: today })

  const coreGoals = profileQuery.data?.goals ?? DEFAULT_GOALS

  const customGoals = useMemo(() => {
    const logs = logsQuery.data ?? []
    return (goalsQuery.data ?? [])
      .filter((g) => g.active)
      .map((goal) => {
        const value = goalProgressValue(goal, logs, today)
        return {
          goal,
          value,
          pct: value !== null ? goalPct(goal.target, value) : null,
          remaining: value !== null ? goalRemaining(goal.target, value) : null,
        }
      })
  }, [goalsQuery.data, logsQuery.data, today])

  return {
    isLoading: profileQuery.isLoading || goalsQuery.isLoading || logsQuery.isLoading,
    profile: profileQuery.data,
    coreGoals,
    customGoals,
  }
}
