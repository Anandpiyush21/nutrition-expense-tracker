import { useState } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '../services/analyticsService'
import { cn } from '@/lib/utils'

const SERIES = [
  { key: 'calories', label: 'Calories', colorVar: '--color-warning', unit: 'kcal' },
  { key: 'protein', label: 'Protein', colorVar: '--color-protein', unit: 'g' },
  { key: 'carbs', label: 'Carbs', colorVar: '--color-carbs', unit: 'g' },
  { key: 'fat', label: 'Fat', colorVar: '--color-fat', unit: 'g' },
] as const

export function NutrientTrendChart({ data }: { data: TrendPoint[] }) {
  const [active, setActive] = useState<(typeof SERIES)[number]['key']>('calories')
  const series = SERIES.find((s) => s.key === active)!

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {SERIES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setActive(s.key)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              active === s.key ? 'text-white' : 'bg-surface-hover text-text-muted hover:text-text',
            )}
            style={active === s.key ? { background: `var(${s.colorVar})` } : undefined}
          >
            {s.label}
          </button>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} minTickGap={24} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} width={36} />
          <Tooltip
            contentStyle={{
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--color-text)',
            }}
            formatter={(value) => [`${value} ${series.unit}`, series.label]}
          />
          <Line type="monotone" dataKey={series.key} stroke={`var(${series.colorVar})`} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ExpenseTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} minTickGap={24} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} width={36} />
        <Tooltip
          contentStyle={{
            background: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            fontSize: 12,
            color: 'var(--color-text)',
          }}
          formatter={(value) => [`${value}`, 'Spend']}
        />
        <Line type="monotone" dataKey="cost" stroke="var(--color-accent)" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
