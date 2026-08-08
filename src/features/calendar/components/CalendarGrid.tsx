import { cn } from '@/lib/utils'
import type { CalendarCell } from '../services/calendarService'

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function intensityClass(calories: number, max: number) {
  if (calories <= 0) return ''
  const ratio = calories / Math.max(1, max)
  if (ratio < 0.25) return 'bg-accent/10'
  if (ratio < 0.5) return 'bg-accent/20'
  if (ratio < 0.75) return 'bg-accent/30'
  return 'bg-accent/40'
}

export function CalendarGrid({ cells, selectedDate, onSelect }: { cells: CalendarCell[]; selectedDate: string; onSelect: (date: string) => void }) {
  const today = new Date().toISOString().slice(0, 10)
  const max = Math.max(1, ...cells.map((c) => c.totals.calories))

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-text-faint">
        {WEEKDAY_LABELS.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const isSelected = cell.date === selectedDate
          const isToday = cell.date === today
          const dayNum = Number(cell.date.slice(8, 10))
          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => onSelect(cell.date)}
              className={cn(
                'flex aspect-square flex-col items-center justify-center gap-0.5 rounded-[10px] text-xs transition-colors',
                cell.inCurrentMonth ? 'text-text' : 'text-text-faint/50',
                intensityClass(cell.totals.calories, max),
                isSelected && 'ring-2 ring-accent',
                isToday && !isSelected && 'ring-1 ring-border',
                !isSelected && 'hover:bg-surface-hover',
              )}
            >
              <span className={cn(isToday && 'font-semibold text-accent')}>{dayNum}</span>
              {cell.totals.mealCount > 0 && <span className="h-1 w-1 rounded-full bg-accent" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
