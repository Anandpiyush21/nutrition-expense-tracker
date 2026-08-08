import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCalendarData } from '../hooks/useCalendarData'
import { CalendarGrid } from '../components/CalendarGrid'
import { DayDetailList } from '../components/DayDetailList'
import { monthLabel } from '../services/calendarService'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'

export function CalendarPage() {
  const { isLoading, monthAnchor, grid, selectedDate, setSelectedDate, selectedDayLogs, goToPrevMonth, goToNextMonth, goToToday } =
    useCalendarData()

  const selectedLabel = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text">Calendar</h1>
          <p className="mt-1 text-sm text-text-muted">Browse and edit past days.</p>
        </div>
        <Button variant="outline" size="sm" onClick={goToToday}>
          Today
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={goToPrevMonth}
              className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface-hover"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="text-sm font-medium text-text">{monthLabel(monthAnchor)}</p>
            <button
              type="button"
              onClick={goToNextMonth}
              className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface-hover"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {isLoading ? <Skeleton className="h-64 w-full" /> : <CalendarGrid cells={grid} selectedDate={selectedDate} onSelect={setSelectedDate} />}
        </CardContent>
      </Card>

      <div>
        <p className="mb-2 text-sm font-medium text-text">{selectedLabel}</p>
        {isLoading ? <Skeleton className="h-24 w-full" /> : <DayDetailList date={selectedDate} logs={selectedDayLogs} />}
      </div>
    </div>
  )
}
