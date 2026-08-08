import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { MealDistributionEntry } from '../services/analyticsService'

const COLORS = ['var(--color-warning)', 'var(--color-protein)', 'var(--color-fiber)', 'var(--color-fat)', 'var(--color-info)']

export function MealDistributionChart({ data }: { data: MealDistributionEntry[] }) {
  return (
    <div className="flex items-center gap-4">
      <div className="h-[180px] w-[180px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="calories" nameKey="meal" innerRadius={45} outerRadius={70} paddingAngle={2} strokeWidth={0}>
              {data.map((entry, i) => (
                <Cell key={entry.meal} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'var(--color-bg-elevated)',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 12,
                color: 'var(--color-text)',
              }}
              formatter={(value, _name, item) => [`${value} kcal (${item.payload.pct}%)`, item.payload.meal]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex-1 space-y-1.5">
        {data.map((entry, i) => (
          <li key={entry.meal} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-text-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="capitalize">{entry.meal}</span>
            </span>
            <span className="font-medium text-text">{entry.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
