import type { MealLog } from '@/types/domain'
import { totalsForLogs, type DayTotals } from '@/features/dashboard/services/dashboardService'

export interface CalendarCell {
  date: string // YYYY-MM-DD
  inCurrentMonth: boolean
  totals: DayTotals
}

/** Builds a full 6-row calendar grid (42 cells) for the month containing `monthAnchor`, starting on Sunday. */
export function buildCalendarGrid(monthAnchor: Date, logs: MealLog[]): CalendarCell[] {
  const byDate = new Map<string, MealLog[]>()
  for (const log of logs) {
    const bucket = byDate.get(log.date) ?? []
    bucket.push(log)
    byDate.set(log.date, bucket)
  }

  const year = monthAnchor.getFullYear()
  const month = monthAnchor.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const gridStart = new Date(firstOfMonth)
  gridStart.setDate(gridStart.getDate() - firstOfMonth.getDay())

  const cells: CalendarCell[] = []
  const cursor = new Date(gridStart)
  for (let i = 0; i < 42; i++) {
    const date = cursor.toISOString().slice(0, 10)
    cells.push({
      date,
      inCurrentMonth: cursor.getMonth() === month,
      totals: totalsForLogs(byDate.get(date) ?? []),
    })
    cursor.setDate(cursor.getDate() + 1)
  }
  return cells
}

export function monthLabel(monthAnchor: Date): string {
  return monthAnchor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

export function monthRange(monthAnchor: Date): { from: string; to: string } {
  const year = monthAnchor.getFullYear()
  const month = monthAnchor.getMonth()
  const gridStart = new Date(year, month, 1)
  gridStart.setDate(gridStart.getDate() - gridStart.getDay())
  const gridEnd = new Date(gridStart)
  gridEnd.setDate(gridEnd.getDate() + 41)
  return { from: gridStart.toISOString().slice(0, 10), to: gridEnd.toISOString().slice(0, 10) }
}
