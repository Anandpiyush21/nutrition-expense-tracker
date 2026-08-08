import { useState } from 'react'
import { Copy, Trash2, CopyPlus, CalendarX } from 'lucide-react'
import type { MealLog } from '@/types/domain'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useDeleteMealLog, useSaveMealLog } from '@/features/meals/hooks/useMealLogs'
import { useToast } from '@/providers/ToastProvider'
import { totalsForLogs } from '@/features/dashboard/services/dashboardService'

export interface DayDetailListProps {
  date: string
  logs: MealLog[]
}

export function DayDetailList({ date, logs }: DayDetailListProps) {
  const deleteMealLog = useDeleteMealLog()
  const saveMealLog = useSaveMealLog()
  const { toast } = useToast()
  const [pendingDelete, setPendingDelete] = useState<MealLog | null>(null)

  const today = new Date().toISOString().slice(0, 10)
  const totals = totalsForLogs(logs)

  const duplicate = (log: MealLog) => {
    saveMealLog.mutate(
      { ...log, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
      { onSuccess: () => toast({ title: 'Entry duplicated', description: log.foodNameSnapshot }) },
    )
  }

  const copyToToday = (log: MealLog) => {
    saveMealLog.mutate(
      { ...log, id: crypto.randomUUID(), date: today, createdAt: new Date().toISOString() },
      { onSuccess: () => toast({ title: 'Copied to today', description: log.foodNameSnapshot, variant: 'success' }) },
    )
  }

  if (logs.length === 0) {
    return <EmptyState icon={CalendarX} title="No meals logged" description={`Nothing recorded on ${date}.`} />
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-text-muted">
        {Math.round(totals.calories)} kcal · P {Math.round(totals.protein)}g · {logs.length} item{logs.length === 1 ? '' : 's'}
      </p>
      {logs.map((log) => (
        <Card key={log.id} className="flex items-start justify-between gap-2 p-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-medium text-text">{log.foodNameSnapshot}</p>
              <Badge variant="default">{log.meal}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-text-muted">
              {log.time} · {log.quantity.amount}
              {log.quantity.unit} · {Math.round(log.nutritionSnapshot.calories)} kcal
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => duplicate(log)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-text"
              aria-label={`Duplicate ${log.foodNameSnapshot}`}
              title="Duplicate on this day"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            {date !== today && (
              <button
                type="button"
                onClick={() => copyToToday(log)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-text"
                aria-label={`Copy ${log.foodNameSnapshot} to today`}
                title="Copy to today"
              >
                <CopyPlus className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setPendingDelete(log)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-danger"
              aria-label={`Delete ${log.foodNameSnapshot}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </Card>
      ))}

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete this entry?"
        description={pendingDelete ? `"${pendingDelete.foodNameSnapshot}" will be removed from ${date}.` : undefined}
        confirmLabel="Delete"
        destructive
        loading={deleteMealLog.isPending}
        onConfirm={() => {
          if (!pendingDelete) return
          deleteMealLog.mutate(pendingDelete.id, {
            onSuccess: () => {
              toast({ title: 'Entry deleted' })
              setPendingDelete(null)
            },
          })
        }}
      />
    </div>
  )
}
