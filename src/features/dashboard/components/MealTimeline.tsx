import { Clock } from 'lucide-react'
import type { MealLog } from '@/types/domain'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'

export function MealTimeline({ logs }: { logs: MealLog[] }) {
  if (logs.length === 0) {
    return <EmptyState icon={Clock} title="No meals logged today" description="Head to Add Meal to log your first meal." />
  }

  return (
    <ol className="flex flex-col gap-3">
      {logs.map((log) => (
        <li key={log.id} className="flex items-start gap-3">
          <span className="mt-0.5 w-12 shrink-0 text-xs tabular-nums text-text-faint">{log.time}</span>
          <div className="flex-1 border-l border-border-subtle pb-1 pl-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-text">{log.foodNameSnapshot}</p>
              <Badge variant="default">{log.meal}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-muted">
              {log.quantity.amount}
              {log.quantity.unit} · {Math.round(log.nutritionSnapshot.calories)} kcal · P {log.nutritionSnapshot.protein}g
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
