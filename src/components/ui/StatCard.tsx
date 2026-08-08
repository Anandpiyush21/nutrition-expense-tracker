import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  label: string
  value: ReactNode
  unit?: string
  icon?: LucideIcon
  accentVar?: string // css var name driving icon color + progress bar, e.g. '--color-protein'
  progressPct?: number // 0-100, renders a thin progress bar under the value
  trend?: { value: number; label?: string } // positive = up, negative = down
  className?: string
}

export function StatCard({ label, value, unit, icon: Icon, accentVar = '--color-accent', progressPct, trend, className }: StatCardProps) {
  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-text-muted">{label}</span>
        {Icon && (
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full"
            style={{ background: `color-mix(in oklab, var(${accentVar}) 15%, transparent)`, color: `var(${accentVar})` }}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold tabular-nums text-text">{value}</span>
        {unit && <span className="text-xs text-text-faint">{unit}</span>}
      </div>
      {trend && (
        <div className={cn('mt-1 flex items-center gap-1 text-xs', trend.value >= 0 ? 'text-success' : 'text-danger')}>
          {trend.value >= 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          <span>{Math.abs(trend.value)}%</span>
          {trend.label && <span className="text-text-faint">{trend.label}</span>}
        </div>
      )}
      {typeof progressPct === 'number' && (
        <ProgressBar value={progressPct} colorVar={accentVar} className="mt-3" />
      )}
    </Card>
  )
}
