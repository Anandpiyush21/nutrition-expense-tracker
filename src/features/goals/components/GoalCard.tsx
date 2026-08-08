import { Trash2 } from 'lucide-react'
import type { Goal } from '@/types/domain'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useDeleteGoal } from '../hooks/useGoals'

export interface GoalCardProps {
  goal: Goal
  value: number | null
  pct: number | null
  remaining: number | null
}

export function GoalCard({ goal, value, pct, remaining }: GoalCardProps) {
  const deleteGoal = useDeleteGoal()

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-text">{goal.label}</p>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="default">{goal.period}</Badge>
            <span className="text-xs text-text-faint">
              Target: {goal.target} {goal.unit}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => deleteGoal.mutate(goal.id)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-danger"
          aria-label={`Delete ${goal.label}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {value !== null && pct !== null ? (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>
              {value} / {goal.target} {goal.unit}
            </span>
            <span>{remaining !== null && remaining >= 0 ? `${remaining} ${goal.unit} left` : 'Goal reached'}</span>
          </div>
          <ProgressBar value={pct} className="mt-1.5" />
        </div>
      ) : (
        <p className="mt-3 text-xs text-text-faint">Manual goal — no automatic progress tracking yet.</p>
      )}
    </Card>
  )
}
