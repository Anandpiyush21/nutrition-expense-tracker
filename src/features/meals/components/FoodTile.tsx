import { Check } from 'lucide-react'
import type { Food } from '@/types/domain'
import { cn } from '@/lib/utils'

export interface FoodTileProps {
  food: Food
  selected: boolean
  onClick: () => void
}

export function FoodTile({ food, selected, onClick }: FoodTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex flex-col items-start gap-1 rounded-[var(--radius-card)] border p-3 text-left transition-colors',
        selected ? 'border-accent bg-accent-soft' : 'border-border bg-surface hover:bg-surface-hover',
      )}
    >
      {selected && (
        <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-accent-fg">
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
      )}
      <span className="line-clamp-2 pr-4 text-sm font-medium text-text">{food.name}</span>
      <span className="text-xs text-text-faint">
        {food.nutrition.calories} kcal · {food.servingSize.amount}
        {food.servingSize.unit}
      </span>
    </button>
  )
}
