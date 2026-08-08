import type { MealType } from '@/types/domain'
import { cn } from '@/lib/utils'

const MEALS: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'snack', label: 'Snack' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'lateNight', label: 'Late Night' },
]

export function MealTypeTabs({ value, onChange }: { value: MealType; onChange: (meal: MealType) => void }) {
  return (
    <div className="scrollbar-none flex gap-2 overflow-x-auto">
      {MEALS.map((meal) => (
        <button
          key={meal.value}
          type="button"
          onClick={() => onChange(meal.value)}
          className={cn(
            'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
            value === meal.value ? 'bg-accent text-accent-fg' : 'bg-surface-hover text-text-muted hover:text-text',
          )}
        >
          {meal.label}
        </button>
      ))}
    </div>
  )
}
