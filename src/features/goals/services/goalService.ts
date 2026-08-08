import type { Goal, GoalPeriod, MealLog } from '@/types/domain'
import { totalsForLogs } from '@/features/dashboard/services/dashboardService'

export const KNOWN_GOAL_TYPES = ['calories', 'protein', 'carbs', 'fat', 'fiber', 'budget'] as const
export type KnownGoalType = (typeof KNOWN_GOAL_TYPES)[number]

export function isKnownGoalType(type: string): type is KnownGoalType {
  return (KNOWN_GOAL_TYPES as readonly string[]).includes(type)
}

function periodRange(period: GoalPeriod, today: string): { from: string; to: string } {
  if (period === 'daily') return { from: today, to: today }
  if (period === 'weekly') {
    const d = new Date(`${today}T00:00:00`)
    d.setDate(d.getDate() - 6)
    return { from: d.toISOString().slice(0, 10), to: today }
  }
  return { from: `${today.slice(0, 7)}-01`, to: today }
}

/**
 * Computes current progress for a goal from already-fetched meal logs
 * (expects logs covering at least the last 31 days). Returns null for goal
 * types with no automatic data source (e.g. weight, or a fully custom
 * label) — those render as target-only, no progress bar.
 */
export function goalProgressValue(goal: Goal, logsLast31Days: MealLog[], today: string): number | null {
  if (!isKnownGoalType(goal.type)) return null

  const { from, to } = periodRange(goal.period, today)
  const inRange = logsLast31Days.filter((l) => l.date >= from && l.date <= to)
  const totals = totalsForLogs(inRange)

  switch (goal.type) {
    case 'calories': return totals.calories
    case 'protein': return totals.protein
    case 'carbs': return totals.carbs
    case 'fat': return totals.fat
    case 'fiber': return totals.fiber
    case 'budget': return totals.cost
    default: return null
  }
}

export function goalRemaining(target: number, value: number): number {
  return Math.round((target - value) * 100) / 100
}

export function goalPct(target: number, value: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.round((value / target) * 100))
}
