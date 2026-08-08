import { useMemo } from 'react'
import type { TrendPoint } from '../services/analyticsService'
import { cn } from '@/lib/utils'

function intensityClass(ratio: number) {
  if (ratio <= 0) return 'bg-surface-hover'
  if (ratio < 0.25) return 'bg-accent/20'
  if (ratio < 0.5) return 'bg-accent/40'
  if (ratio < 0.75) return 'bg-accent/70'
  return 'bg-accent'
}

export function ActivityHeatmap({ data }: { data: TrendPoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.calories))

  const weeks = useMemo(() => {
    // Pad the front so the first column starts on a Sunday, matching a
    // standard contribution-graph layout.
    const first = data[0] ? new Date(`${data[0].date}T00:00:00`) : new Date()
    const padCount = first.getDay()
    const padded: (TrendPoint | null)[] = [...Array(padCount).fill(null), ...data]
    const result: (TrendPoint | null)[][] = []
    for (let i = 0; i < padded.length; i += 7) {
      result.push(padded.slice(i, i + 7))
    }
    return result
  }, [data])

  return (
    <div className="scrollbar-none flex gap-1 overflow-x-auto pb-1">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex flex-col gap-1">
          {week.map((day, di) =>
            day ? (
              <div
                key={di}
                title={`${day.label}: ${day.calories} kcal`}
                className={cn('h-3 w-3 rounded-[3px]', intensityClass(day.calories / max))}
              />
            ) : (
              <div key={di} className="h-3 w-3" />
            ),
          )}
        </div>
      ))}
    </div>
  )
}
