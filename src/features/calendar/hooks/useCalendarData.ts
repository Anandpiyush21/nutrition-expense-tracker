import { useMemo, useState } from 'react'
import { useMealLogs } from '@/features/meals/hooks/useMealLogs'
import { buildCalendarGrid, monthRange } from '../services/calendarService'

export function useCalendarData() {
  const [monthAnchor, setMonthAnchor] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().slice(0, 10))

  const { from, to } = monthRange(monthAnchor)
  const logsQuery = useMealLogs({ from, to })

  const grid = useMemo(() => buildCalendarGrid(monthAnchor, logsQuery.data ?? []), [monthAnchor, logsQuery.data])

  const selectedDayLogs = useMemo(
    () => (logsQuery.data ?? []).filter((l) => l.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time)),
    [logsQuery.data, selectedDate],
  )

  const goToPrevMonth = () => setMonthAnchor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
  const goToNextMonth = () => setMonthAnchor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
  const goToToday = () => {
    const today = new Date()
    setMonthAnchor(today)
    setSelectedDate(today.toISOString().slice(0, 10))
  }

  return {
    isLoading: logsQuery.isLoading,
    monthAnchor,
    grid,
    selectedDate,
    setSelectedDate,
    selectedDayLogs,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
  }
}
