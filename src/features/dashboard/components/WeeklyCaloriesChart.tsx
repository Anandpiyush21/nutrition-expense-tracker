import { Bar, BarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DayPoint } from '../services/dashboardService'

function formatDayLabel(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`)
  return d.toLocaleDateString(undefined, { weekday: 'short' })
}

export function WeeklyCaloriesChart({ points, goal }: { points: DayPoint[]; goal: number }) {
  const data = points.map((p) => ({
    day: formatDayLabel(p.date),
    calories: Math.round(p.totals.calories),
  }))

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <XAxis
          dataKey="day"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }}
        />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} width={36} />
        <Tooltip
          cursor={{ fill: 'var(--color-surface-hover)' }}
          contentStyle={{
            background: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            fontSize: 12,
            color: 'var(--color-text)',
          }}
          formatter={(value) => [`${value} kcal`, 'Calories']}
        />
        <Bar dataKey="calories" radius={[6, 6, 0, 0]} fill="var(--color-accent)" maxBarSize={28} />
        {goal > 0 && (
          <ReferenceLine y={goal} stroke="var(--color-warning)" strokeDasharray="4 4" strokeWidth={1.5} />
        )}
      </BarChart>
    </ResponsiveContainer>
  )
}
