import { cn } from '@/lib/utils'
import type { AnalyticsRange } from '../services/analyticsService'

const OPTIONS: { value: AnalyticsRange; label: string }[] = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

export function RangeTabs({ value, onChange }: { value: AnalyticsRange; onChange: (range: AnalyticsRange) => void }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-surface-hover p-1">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            'rounded-[calc(var(--radius-control)-4px)] px-3 py-1.5 text-sm font-medium transition-colors',
            value === opt.value ? 'bg-surface text-text shadow-[var(--shadow-soft)]' : 'text-text-muted hover:text-text',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
